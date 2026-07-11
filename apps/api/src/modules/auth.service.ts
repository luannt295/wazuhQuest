import argon2 from 'argon2';
import { randomBytes, createHash } from 'node:crypto';
import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { rankForXp } from '@wazuquest/shared';
import { PrismaService } from './prisma.service.js';

type UserRoleWithRole = { role: { name: string } };

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService
  ) {}

  async register(email: string, username: string, password: string) {
    const existing = await this.prisma.user.findFirst({ where: { OR: [{ email }, { username }] } });
    if (existing) throw new ConflictException('Email or username already exists');
    const studentRole = await this.prisma.role.upsert({
      where: { name: 'STUDENT' },
      update: {},
      create: { name: 'STUDENT' }
    });
    const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
    const ranked = rankForXp(0);
    const user = await this.prisma.user.create({
      data: {
        email,
        username,
        passwordHash,
        profile: { create: { displayName: username } },
        roles: { create: { roleId: studentRole.id } },
        progress: { create: { totalXp: 0, level: ranked.level, rank: ranked.rank } },
        streak: { create: { freezeCount: 1 } }
      },
      include: { roles: { include: { role: true } }, progress: true }
    });
    await this.prisma.auditLog.create({ data: { userId: user.id, action: 'auth.register' } });
    return this.issueTokens(user.id, user.email, user.roles.map((role: UserRoleWithRole) => role.role.name));
  }

  async login(email: string, password: string, userAgent?: string, ipAddress?: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { roles: { include: { role: true } } }
    });
    if (!user || !(await argon2.verify(user.passwordHash, password))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    await this.prisma.auditLog.create({ data: { userId: user.id, action: 'auth.login', userAgent, ipAddress } });
    return this.issueTokens(user.id, user.email, user.roles.map((role: UserRoleWithRole) => role.role.name), userAgent, ipAddress);
  }

  async me(userId: string) {
    return this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        timezone: true,
        profile: true,
        progress: true,
        streak: true,
        roles: { include: { role: true } }
      }
    });
  }

  private async issueTokens(userId: string, email: string, roles: string[], userAgent?: string, ipAddress?: string) {
    const session = await this.prisma.session.create({ data: { userId, userAgent, ipAddress } });
    const payload = { sub: userId, email, roles };
    const accessToken = await this.jwt.signAsync(payload, {
      secret: process.env.JWT_ACCESS_SECRET ?? 'dev-access-secret',
      expiresIn: (process.env.ACCESS_TOKEN_TTL ?? '900s') as `${number}${'s' | 'm' | 'h' | 'd'}`
    });
    const refreshToken = randomBytes(48).toString('hex');
    await this.prisma.refreshToken.create({
      data: {
        userId,
        sessionId: session.id,
        tokenHash: this.hash(refreshToken),
        expiresAt: new Date(Date.now() + 30 * 86_400_000)
      }
    });
    return { accessToken, refreshToken, user: await this.me(userId) };
  }

  private hash(value: string): string {
    return createHash('sha256').update(value).digest('hex');
  }
}
