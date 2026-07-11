import { createHash } from 'node:crypto';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@wazuquest/database';
import {
  calculateXp,
  generateDynamicFlag,
  rankForXp,
  runWazuhSimulation,
  safeCompare,
  updateStreak
} from '@wazuquest/shared';
import { PrismaService } from './prisma.service.js';
import type { RevealFlagDto } from './wazuquest.dto.js';

@Injectable()
export class WazuQuestService {
  constructor(private readonly prisma: PrismaService) {}

  health() {
    return { ok: true, service: 'wazuquest-api', time: new Date().toISOString() };
  }

  async ready() {
    await this.prisma.$queryRaw`SELECT 1`;
    return { ok: true, database: 'ready' };
  }

  dashboard(userId: string) {
    return this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        profile: true,
        progress: true,
        streak: true,
        xpTransactions: { orderBy: { createdAt: 'desc' }, take: 8 },
        lessonProgress: { where: { completedAt: { not: null } }, take: 8, include: { lesson: true } },
        flagSubmissions: { orderBy: { submittedAt: 'desc' }, take: 5, include: { challenge: true } },
        achievements: { include: { achievement: true }, take: 8 }
      }
    });
  }

  paths() {
    return this.prisma.learningPath.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { durationDays: 'asc' },
      include: {
        chapters: {
          orderBy: { order: 'asc' },
          include: { lessons: { orderBy: { order: 'asc' }, include: { challenges: true } } }
        }
      }
    });
  }

  async path(slug: string, userId: string) {
    const path = await this.prisma.learningPath.findUnique({
      where: { slug },
      include: {
        chapters: {
          orderBy: { order: 'asc' },
          include: {
            lessons: {
              orderBy: { order: 'asc' },
              include: {
                progress: { where: { userId } },
                challenges: true
              }
            }
          }
        }
      }
    });
    if (!path) throw new NotFoundException('Learning path not found');
    return path;
  }

  async lesson(slug: string, userId: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { slug },
      include: {
        chapter: true,
        blocks: { orderBy: { order: 'asc' } },
        quizzes: { include: { questions: { include: { options: true } } } },
        challenges: { include: { hints: { orderBy: { level: 'asc' } } } },
        progress: { where: { userId } }
      }
    });
    if (!lesson) throw new NotFoundException('Lesson not found');
    return lesson;
  }

  async completeLesson(userId: string, slug: string) {
    const lesson = await this.prisma.lesson.findUniqueOrThrow({ where: { slug } });
    return this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      await tx.lessonProgress.upsert({
        where: { userId_lessonId: { userId, lessonId: lesson.id } },
        update: { completedAt: new Date(), score: 100 },
        create: { userId, lessonId: lesson.id, completedAt: new Date(), score: 100 }
      });
      await this.grantXp(tx, userId, 'LESSON', lesson.id, lesson.xpReward, `Completed ${lesson.title}`);
      await this.touchStreak(tx, userId, lesson.xpReward);
      await this.grantAchievement(tx, userId, 'first-lesson');
      return { ok: true, xpAwarded: lesson.xpReward };
    });
  }

  async startChallenge(userId: string, slug: string) {
    const challenge = await this.prisma.challenge.findUnique({
      where: { slug },
      include: { hints: { orderBy: { level: 'asc' } } }
    });
    if (!challenge) throw new NotFoundException('Challenge not found');
    const session = await this.prisma.challengeSession.create({
      data: {
        userId,
        challengeId: challenge.id,
        expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000)
      }
    });
    return {
      session,
      challenge,
      dynamicFlagPreviewAvailable: false
    };
  }

  async useHint(userId: string, slug: string, level: number) {
    const challenge = await this.prisma.challenge.findUnique({ where: { slug }, include: { hints: true } });
    const hint = challenge?.hints.find((item: { level: number }) => item.level === level);
    if (!challenge || !hint) throw new NotFoundException('Hint not found');
    await this.prisma.auditLog.create({
      data: { userId, action: 'challenge.hint.used', metadata: { challengeId: challenge.id, hintId: hint.id } }
    });
    return { hint: { level: hint.level, body: hint.body, xpCost: hint.xpCost } };
  }

  async simulate(userId: string, log: string, sessionId?: string) {
    const result = runWazuhSimulation(log);
    if (userId && sessionId && result.alert) {
      await this.prisma.challengeSession.updateMany({
        where: { id: sessionId, userId, status: 'ACTIVE' },
        data: { conditionSatisfied: true }
      });
    }
    return result;
  }

  async submitFlag(userId: string, slug: string, sessionId: string, submittedFlag: string, userAgent?: string, ipAddress?: string) {
    const session = await this.prisma.challengeSession.findFirst({
      where: { id: sessionId, userId, status: 'ACTIVE' },
      include: { challenge: true, submissions: true }
    });
    if (!session || session.challenge.slug !== slug) throw new NotFoundException('Challenge session not found');
    if (session.expiresAt.getTime() < Date.now()) throw new BadRequestException('Challenge session expired');

    const expectedDynamic = generateDynamicFlag({
      userId,
      challengeId: session.challengeId,
      sessionId: session.id,
      challengeSlug: session.challenge.slug,
      secret: process.env.FLAG_HMAC_SECRET ?? 'dev-flag-secret'
    });
    const condition = session.challenge.condition as { expectedStaticFlag?: string };
    const staticFlag = condition.expectedStaticFlag;
    const success =
      session.conditionSatisfied &&
      (safeCompare(submittedFlag, expectedDynamic) || (staticFlag ? safeCompare(submittedFlag, staticFlag) : false));
    const attemptNumber = session.submissions.length + 1;
    const hash = createHash('sha256').update(submittedFlag).digest('hex');

    return this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      await tx.flagSubmission.create({
        data: {
          userId,
          challengeId: session.challengeId,
          challengeSessionId: session.id,
          submittedFlagHash: hash,
          success,
          attemptNumber,
          userAgent,
          ipAddress
        }
      });
      if (!success) return { success: false, message: 'FLAG chưa đúng hoặc điều kiện lab chưa đạt.' };
      await tx.challengeSession.update({ where: { id: session.id }, data: { status: 'COMPLETED' } });
      const xp = calculateXp({
        difficulty: session.challenge.difficulty,
        usedHints: 0,
        firstAttempt: attemptNumber === 1
      });
      await this.grantXp(tx, userId, 'FLAG', session.challengeId, xp, `Solved ${session.challenge.title}`);
      await this.touchStreak(tx, userId, xp);
      await this.grantAchievement(tx, userId, 'first-flag');
      if (session.challenge.slug.includes('7')) await this.grantAchievement(tx, userId, 'brute-force-hunter');
      return { success: true, xpAwarded: xp, message: 'FLAG accepted. XP granted.' };
    });
  }

  async revealFlag(userId: string, slug: string, body: RevealFlagDto) {
    const session = await this.prisma.challengeSession.findFirst({
      where: { id: body.sessionId, userId, status: 'ACTIVE' },
      include: { challenge: true }
    });
    if (!session || session.challenge.slug !== slug) throw new NotFoundException('Challenge session not found');
    if (session.expiresAt.getTime() < Date.now()) throw new BadRequestException('Challenge session expired');

    const condition = session.challenge.condition as {
      requiredDecoder?: string;
      requiredRuleId?: string;
      requiredSrcip?: string;
      requiredUser?: string;
      requiredDirtySignal?: string;
    };
    if (
      !condition.requiredDecoder ||
      !condition.requiredRuleId ||
      !condition.requiredSrcip ||
      !condition.requiredUser ||
      !condition.requiredDirtySignal
    ) {
      throw new BadRequestException('This challenge does not support evidence-based FLAG reveal.');
    }
    const normalize = (value: string) => value.trim().toLowerCase();
    const dirtySignal = normalize(body.dirtySignal);
    const matches =
      normalize(body.decoder) === normalize(condition.requiredDecoder ?? '') &&
      normalize(body.ruleId) === normalize(condition.requiredRuleId ?? '') &&
      normalize(body.srcip) === normalize(condition.requiredSrcip ?? '') &&
      normalize(body.user) === normalize(condition.requiredUser ?? '') &&
      dirtySignal.includes(normalize(condition.requiredDirtySignal ?? ''));

    if (!matches) throw new BadRequestException('Evidence answers do not match the simulator output yet.');

    await this.prisma.challengeSession.update({
      where: { id: session.id },
      data: { conditionSatisfied: true }
    });

    return {
      flag: generateDynamicFlag({
        userId,
        challengeId: session.challengeId,
        sessionId: session.id,
        challengeSlug: session.challenge.slug,
        secret: process.env.FLAG_HMAC_SECRET ?? 'dev-flag-secret'
      })
    };
  }

  leaderboard() {
    return this.prisma.userProgress.findMany({
      orderBy: { totalXp: 'desc' },
      take: 25,
      include: { user: { select: { username: true, profile: true } } }
    });
  }

  adminContent() {
    return this.prisma.learningPath.findMany({
      include: { chapters: { include: { lessons: { include: { challenges: true } } } } }
    });
  }

  private async grantXp(
    tx: Prisma.TransactionClient,
    userId: string,
    sourceType: string,
    sourceId: string,
    amount: number,
    reason: string
  ) {
    const idempotencyKey = `${userId}:${sourceType}:${sourceId}`;
    const existing = await tx.xpTransaction.findUnique({ where: { idempotencyKey } });
    if (existing) return existing;
    const transaction = await tx.xpTransaction.create({
      data: { userId, sourceType, sourceId, amount, reason, idempotencyKey }
    });
    const aggregate = await tx.xpTransaction.aggregate({ where: { userId }, _sum: { amount: true } });
    const totalXp = aggregate._sum.amount ?? 0;
    const ranked = rankForXp(totalXp);
    await tx.userProgress.upsert({
      where: { userId },
      update: { totalXp, level: ranked.level, rank: ranked.rank },
      create: { userId, totalXp, level: ranked.level, rank: ranked.rank }
    });
    return transaction;
  }

  private async touchStreak(
    tx: Prisma.TransactionClient,
    userId: string,
    xpEarned: number
  ) {
    const today = new Date().toISOString().slice(0, 10);
    const streak = await tx.streak.upsert({ where: { userId }, update: {}, create: { userId, freezeCount: 1 } });
    const next = updateStreak({
      lastActivityDate: streak.lastActivityDate,
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      freezeCount: streak.freezeCount,
      activityDate: today
    });
    await tx.streak.update({
      where: { userId },
      data: {
        currentStreak: next.currentStreak,
        longestStreak: next.longestStreak,
        freezeCount: Math.min(2, next.freezeCount),
        lastActivityDate: today
      }
    });
    await tx.streakDay.upsert({
      where: { userId_date: { userId, date: today } },
      update: { xpEarned: { increment: xpEarned }, usedFreeze: next.usedFreeze },
      create: { userId, date: today, xpEarned, usedFreeze: next.usedFreeze }
    });
  }

  private async grantAchievement(
    tx: Prisma.TransactionClient,
    userId: string,
    slug: string
  ) {
    const achievement = await tx.achievement.findUnique({ where: { slug } });
    if (!achievement) return;
    await tx.userAchievement.upsert({
      where: { userId_achievementId: { userId, achievementId: achievement.id } },
      update: {},
      create: { userId, achievementId: achievement.id }
    });
  }
}
