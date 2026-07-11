import argon2 from 'argon2';
import { PrismaClient } from '@prisma/client';
import { sampleDecoders, sampleRules } from '@wazuquest/shared';

const prisma = new PrismaClient();

const password = process.env.SEED_PASSWORD ?? 'WazuQuest123!';

type SeedRoleName = 'STUDENT' | 'INSTRUCTOR' | 'CONTENT_EDITOR' | 'ADMIN';

async function role(name: SeedRoleName, permissions: string[]) {
  return prisma.role.upsert({
    where: { name },
    update: {},
    create: {
      name,
      permissions: { create: permissions.map((action) => ({ action })) }
    }
  });
}

async function user(input: { email: string; username: string; roleId: string; displayName: string }) {
  const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
  return prisma.user.upsert({
    where: { email: input.email },
    update: {},
    create: {
      email: input.email,
      username: input.username,
      passwordHash,
      profile: { create: { displayName: input.displayName } },
      roles: { create: { roleId: input.roleId } },
      progress: { create: {} },
      streak: { create: { freezeCount: 1 } }
    }
  });
}

async function main() {
  const [studentRole, instructorRole, editorRole, adminRole] = await Promise.all([
    role('STUDENT', ['learn:read', 'challenge:submit']),
    role('INSTRUCTOR', ['classroom:manage', 'reports:grade']),
    role('CONTENT_EDITOR', ['content:manage']),
    role('ADMIN', ['*'])
  ]);

  await user({
    email: process.env.ADMIN_EMAIL ?? 'admin@wazuquest.local',
    username: 'admin',
    displayName: 'WazuQuest Admin',
    roleId: adminRole.id
  });
  await user({
    email: process.env.INSTRUCTOR_EMAIL ?? 'instructor@wazuquest.local',
    username: 'instructor',
    displayName: 'Instructor Zero',
    roleId: instructorRole.id
  });
  await user({
    email: 'student1@wazuquest.local',
    username: 'student1',
    displayName: 'Student One',
    roleId: studentRole.id
  });
  await user({
    email: 'student2@wazuquest.local',
    username: 'student2',
    displayName: 'Student Two',
    roleId: studentRole.id
  });
  void editorRole;

  const sevenDay = await prisma.learningPath.upsert({
    where: { slug: '7-day' },
    update: {},
    create: {
      slug: '7-day',
      title: '7-Day Wazuh Operator Sprint',
      description: 'A focused Wazuh-only sprint from architecture to brute-force boss fight.',
      durationDays: 7
    }
  });
  const thirtyDay = await prisma.learningPath.upsert({
    where: { slug: '30-day' },
    update: {},
    create: {
      slug: '30-day',
      title: '30-Day Wazuh Defender Path',
      description: 'Six Wazuh chapters from Beginner to Expert.',
      durationDays: 30
    }
  });

  const chapters = [
    ['wazuh-foundation', 'Wazuh Foundation', sevenDay.id],
    ['agent-operations', 'Agent Operations', sevenDay.id],
    ['log-collection', 'Log Collection', sevenDay.id],
    ['alert-investigation', 'Alert Investigation', sevenDay.id],
    ['detection-engineering', 'Detection Engineering', sevenDay.id],
    ['endpoint-monitoring', 'Endpoint Monitoring', sevenDay.id],
    ['incident-response', 'Incident Response', sevenDay.id],
    ['beginner', 'Beginner', thirtyDay.id],
    ['log-operator', 'Log Operator', thirtyDay.id],
    ['detection-builder', 'Detection Builder', thirtyDay.id],
    ['endpoint-defender', 'Endpoint Defender', thirtyDay.id],
    ['incident-responder', 'Incident Responder', thirtyDay.id],
    ['expert', 'Expert', thirtyDay.id]
  ] as const;

  const chapterRecords = [];
  for (const [index, item] of chapters.entries()) {
    const [slug, title, learningPathId] = item;
    chapterRecords.push(
      await prisma.chapter.upsert({
        where: { slug },
        update: { learningPathId, title, order: index + 10, description: `${title} missions focused on Wazuh operations.` },
        create: {
          slug,
          title,
          learningPathId,
          order: index + 10,
          description: `${title} missions focused on Wazuh operations.`
        }
      })
    );
  }

  const flags = [
    'wazuh_architecture_unlocked',
    'first_agent_connected',
    'alert_detective',
    'log_collector_ready',
    'custom_rule_triggered',
    'file_change_detected',
    'bruteforce_defeated'
  ];

  const levelLessonPlan = [
    {
      level: 'Fresher',
      chapterSlug: 'level-fresher',
      chapterTitle: 'Fresher: Wazuh Foundations',
      description: 'Start from zero: what Wazuh is, how agents report events, and how alerts are structured.',
      lessons: [
        {
          slug: 'fresher-wazuh-overview',
          title: 'Fresher 1: Wazuh Overview',
          summary: 'Understand Wazuh manager, agent, indexer, dashboard, and the event flow.',
          challengeTitle: 'Architecture Unlock',
          flag: 'FLAG{fresher_wazuh_overview}'
        },
        {
          slug: 'fresher-agent-enrollment',
          title: 'Fresher 2: Agent Enrollment',
          summary: 'Read agent status and explain connected, disconnected, and restart states.',
          challengeTitle: 'First Agent Check',
          flag: 'FLAG{fresher_agent_ready}'
        },
        {
          slug: 'fresher-alert-json',
          title: 'Fresher 3: Alert JSON Detective',
          summary: 'Identify rule ID, level, agent name, source IP, and description from Wazuh alerts.',
          challengeTitle: 'Alert Field Detective',
          flag: 'FLAG{fresher_alert_detective}'
        }
      ]
    },
    {
      level: 'Junior',
      chapterSlug: 'level-junior',
      chapterTitle: 'Junior: Log and Detection Operator',
      description: 'Work with localfile collection, decoders, custom rules, and logtest verification.',
      lessons: [
        {
          slug: 'junior-log-collection',
          title: 'Junior 1: Log Collection',
          summary: 'Configure localfile location and log_format for Linux auth logs and custom app logs.',
          challengeTitle: 'Collector Repair',
          flag: 'FLAG{junior_log_collector}'
        },
        {
          slug: 'junior-decoder-builder',
          title: 'Junior 2: Decoder Builder',
          summary: 'Use prematch, regex, and order to extract srcip, user, and command fields.',
          challengeTitle: 'Decoder Match',
          flag: 'FLAG{junior_decoder_match}'
        },
        {
          slug: 'junior-rule-builder',
          title: 'Junior 3: Custom Rule Builder',
          summary: 'Create a local rule with level, group, MITRE mapping, and simulator validation.',
          challengeTitle: 'Rule Trigger',
          flag: 'FLAG{junior_custom_rule}'
        }
      ]
    },
    {
      level: 'Expert',
      chapterSlug: 'level-expert',
      chapterTitle: 'Expert: Incident and Response Lab',
      description: 'Correlate brute force activity, tune noisy detections, and write incident response evidence.',
      lessons: [
        {
          slug: 'expert-bruteforce-correlation',
          title: 'Expert 1: SSH Brute Force Correlation',
          summary: 'Find attacker IP, affected user, rule ID, level, and build a correlation rule.',
          challengeTitle: 'Brute Force Boss',
          flag: 'FLAG{expert_bruteforce_defeated}'
        },
        {
          slug: 'expert-false-positive-tuning',
          title: 'Expert 2: False Positive Clinic',
          summary: 'Reduce alert noise while preserving Wazuh detection coverage for real attacks.',
          challengeTitle: 'Noise Tamer',
          flag: 'FLAG{expert_noise_tamed}'
        },
        {
          slug: 'expert-incident-report',
          title: 'Expert 3: Mini Incident Report',
          summary: 'Write evidence, timeline, MITRE technique, impact, response, and recommendations.',
          challengeTitle: 'Incident Report Pass',
          flag: 'FLAG{expert_report_complete}'
        }
      ]
    }
  ] as const;

  for (const [chapterIndex, level] of levelLessonPlan.entries()) {
    const chapter = await prisma.chapter.upsert({
      where: { slug: level.chapterSlug },
      update: {
        title: level.chapterTitle,
        description: level.description,
        learningPathId: sevenDay.id,
        order: chapterIndex + 1
      },
      create: {
        slug: level.chapterSlug,
        title: level.chapterTitle,
        description: level.description,
        learningPathId: sevenDay.id,
        order: chapterIndex + 1
      }
    });

    for (const [lessonIndex, levelLesson] of level.lessons.entries()) {
      const lesson = await prisma.lesson.upsert({
        where: { slug: levelLesson.slug },
        update: {
          chapterId: chapter.id,
          title: levelLesson.title,
          summary: levelLesson.summary,
          order: lessonIndex + 1,
          xpReward: level.level === 'Expert' ? 30 : level.level === 'Junior' ? 20 : 10
        },
        create: {
          chapterId: chapter.id,
          slug: levelLesson.slug,
          title: levelLesson.title,
          summary: levelLesson.summary,
          order: lessonIndex + 1,
          xpReward: level.level === 'Expert' ? 30 : level.level === 'Junior' ? 20 : 10,
          blocks: {
            create: [
              {
                type: 'RECOGNIZE',
                title: 'Recognize',
                body: `Identify the Wazuh evidence in this ${level.level} mission.`,
                order: 1
              },
              {
                type: 'EXPLAIN',
                title: 'Explain',
                body: 'Explain how Wazuh decoders, rules, and alert fields process the signal.',
                order: 2
              },
              {
                type: 'CONFIGURE',
                title: 'Configure',
                body: 'Repair or improve the Wazuh XML, decoder, or rule snippet.',
                order: 3
              },
              {
                type: 'VERIFY',
                title: 'Verify',
                body: 'Run the log through the simulator and inspect phase 1, phase 2, and phase 3.',
                order: 4
              },
              {
                type: 'DEFEND',
                title: 'Defend',
                body: 'Choose the next response, tuning, or detection engineering action.',
                order: 5
              }
            ]
          },
          quizzes: {
            create: {
              title: `${levelLesson.title} Quiz`,
              questions: {
                create: {
                  prompt: 'Which Wazuh workflow should you use to verify a custom decoder or rule?',
                  type: 'SINGLE_CHOICE',
                  options: {
                    create: [
                      { label: 'wazuh-logtest phases', isCorrect: true },
                      { label: 'Browser local storage', isCorrect: false },
                      { label: 'Random port scan', isCorrect: false }
                    ]
                  }
                }
              }
            }
          }
        }
      });

      const quiz = await prisma.quiz.findFirst({ where: { lessonId: lesson.id } });
      if (quiz) {
        const existingQuestionCount = await prisma.quizQuestion.count({ where: { quizId: quiz.id } });
        if (existingQuestionCount < 3) {
          const levelQuestions = [
            {
              prompt: 'Which Wazuh component evaluates decoded events against detection logic?',
              options: [
                ['Rules engine', true],
                ['Browser cache', false],
                ['SMTP relay', false]
              ]
            },
            {
              prompt: 'After running wazuh-logtest on the sample SSH log, which decoder should match?',
              options: [
                ['sshd', true],
                ['nginx-404', false],
                ['firewall-deny', false]
              ]
            },
            {
              prompt: 'Which field identifies the attacker IP extracted from the alert?',
              options: [
                ['srcip', true],
                ['hostname', false],
                ['sessionId', false]
              ]
            }
          ];

          for (const question of levelQuestions.slice(existingQuestionCount)) {
            await prisma.quizQuestion.create({
              data: {
                quizId: quiz.id,
                prompt: question.prompt,
                type: 'SINGLE_CHOICE',
                options: {
                  create: question.options.map(([label, isCorrect]) => ({
                    label: String(label),
                    isCorrect: Boolean(isCorrect)
                  }))
                }
              }
            });
          }
        }
      }

      const challenge = await prisma.challenge.upsert({
        where: { slug: `${levelLesson.slug}-challenge` },
        update: {
          lessonId: lesson.id,
          title: levelLesson.challengeTitle,
          prompt: `Complete the ${level.level} Wazuh lesson, run the simulator, identify the dirty log evidence, then reveal the FLAG.`,
          condition: {
            requiredDecoder: 'sshd',
            requiredRuleId: '5710',
            requiredSrcip: '10.10.10.20',
            requiredUser: 'admin',
            requiredDirtySignal: 'failed password'
          }
        },
        create: {
          lessonId: lesson.id,
          slug: `${levelLesson.slug}-challenge`,
          title: levelLesson.challengeTitle,
          prompt: `Complete the ${level.level} Wazuh lesson, run the simulator, identify the dirty log evidence, then reveal the FLAG.`,
          type: level.level === 'Expert' ? 'BOSS_FIGHT' : level.level === 'Junior' ? 'RULE_BUILDER' : 'LOG_DETECTIVE',
          difficulty: level.level === 'Expert' ? 'HARD' : level.level === 'Junior' ? 'MEDIUM' : 'EASY',
          condition: {
            requiredDecoder: 'sshd',
            requiredRuleId: '5710',
            requiredSrcip: '10.10.10.20',
            requiredUser: 'admin',
            requiredDirtySignal: 'failed password'
          },
          hints: {
            create: [
              { level: 1, body: 'Start with decoder and alert fields.', xpCost: 5 },
              { level: 2, body: 'Compare rule ID, level, groups, and MITRE mapping.', xpCost: 10 },
              { level: 3, body: 'Run the provided log through the simulator before submitting.', xpCost: 15 },
              { level: 4, body: 'Confirm the dirty signal, account, and source IP from the decoded alert before revealing the FLAG.', xpCost: 20 }
            ]
          }
        }
      });

      await prisma.challengeHint.upsert({
        where: { challengeId_level: { challengeId: challenge.id, level: 4 } },
        update: {
          body: 'Confirm the dirty signal, account, and source IP from the decoded alert before revealing the FLAG.',
          xpCost: 20
        },
        create: {
          challengeId: challenge.id,
          level: 4,
          body: 'Confirm the dirty signal, account, and source IP from the decoded alert before revealing the FLAG.',
          xpCost: 20
        }
      });
    }
  }

  for (let i = 1; i <= 30; i += 1) {
    const chapter = chapterRecords[i <= 7 ? i - 1 : 7 + Math.floor((i - 8) / 5)] ?? chapterRecords[0];
    if (!chapter) throw new Error('Seed requires at least one chapter');
    const lesson = await prisma.lesson.upsert({
      where: { slug: `day-${i}-wazuh-mission` },
      update: {},
      create: {
        chapterId: chapter.id,
        slug: `day-${i}-wazuh-mission`,
        title: `Day ${i}: Wazuh Mission`,
        summary: `Recognize, explain, configure, verify, and defend a Wazuh scenario for day ${i}.`,
        order: i,
        xpReward: 10,
        blocks: {
          create: [
            {
              type: 'RECOGNIZE',
              title: 'Recognize',
              body: 'Identify the Wazuh signal, component, alert field, or configuration problem.',
              order: 1
            },
            {
              type: 'EXPLAIN',
              title: 'Explain',
              body: 'Explain how the Wazuh manager, decoder, rule, or agent processes this evidence.',
              order: 2
            },
            {
              type: 'CONFIGURE',
              title: 'Configure',
              body: 'Adjust the localfile, decoder, or rule snippet for this mission.',
              order: 3
            },
            {
              type: 'VERIFY',
              title: 'Verify',
              body: 'Run the sample log through the Wazuh simulator and inspect the three phases.',
              order: 4
            },
            {
              type: 'DEFEND',
              title: 'Defend',
              body: 'Choose the next defensive action and document the detection decision.',
              order: 5
            }
          ]
        },
        quizzes: {
          create: {
            title: `Day ${i} Wazuh Checkpoint`,
            questions: {
              create: {
                prompt: 'Which Wazuh component evaluates decoded events against detection logic?',
                type: 'SINGLE_CHOICE',
                options: {
                  create: [
                    { label: 'Rules engine', isCorrect: true },
                    { label: 'Browser cache', isCorrect: false },
                    { label: 'SMTP relay', isCorrect: false }
                  ]
                }
              }
            }
          }
        }
      }
    });

    await prisma.challenge.upsert({
      where: { slug: `day-${i}-flag` },
      update: {},
      create: {
        lessonId: lesson.id,
        slug: `day-${i}-flag`,
        title: `Day ${i} FLAG Challenge`,
        prompt:
          i === 7
            ? 'Investigate SSH brute force, identify srcip and submit the dynamic FLAG after simulator verification.'
            : 'Use the simulator and lesson evidence to satisfy the challenge condition, then submit the FLAG.',
        type: i === 7 ? 'BOSS_FIGHT' : 'LOG_DETECTIVE',
        difficulty: i === 7 ? 'BOSS' : i % 3 === 0 ? 'MEDIUM' : 'EASY',
        condition: {
          requiredDecoder: i === 7 ? 'sshd' : undefined,
          requiredRuleId: i === 7 ? '5710' : undefined,
          expectedStaticFlag: flags[i - 1] ? `FLAG{${flags[i - 1]}}` : undefined
        },
        hints: {
          create: [
            { level: 1, body: 'Kiểm tra phần decoder.', xpCost: 5 },
            { level: 2, body: 'Xem lại prematch, regex và field được extract.', xpCost: 10 },
            { level: 3, body: 'So sánh rule ID, level và group trong phase 3.', xpCost: 15 }
          ]
        }
      }
    });
  }

  for (const decoder of sampleDecoders) {
    await prisma.simulationDecoder.upsert({
      where: { name: decoder.name },
      update: decoder,
      create: decoder
    });
  }
  for (const rule of sampleRules) {
    await prisma.simulationRule.upsert({
      where: { ruleId: rule.id },
      update: {
        level: rule.level,
        description: rule.description,
        decoderName: rule.decoderName,
        groups: rule.groups,
        mitre: rule.mitre
      },
      create: {
        ruleId: rule.id,
        level: rule.level,
        description: rule.description,
        decoderName: rule.decoderName,
        groups: rule.groups,
        mitre: rule.mitre
      }
    });
  }

  const logs = [
    [
      'ssh-failed',
      'SSH failed login',
      'Jul 11 11:05:10 server sshd[2312]: Failed password for admin from 10.10.10.20 port 50122 ssh2'
    ],
    [
      'ssh-success',
      'SSH successful login',
      'Jul 11 11:08:10 server sshd[2312]: Accepted password for analyst from 10.10.10.21 port 50122 ssh2'
    ],
    ['sudo', 'Sudo usage', 'Jul 11 11:11:10 server sudo: analyst : TTY=pts/0 ; PWD=/home/analyst ; COMMAND=/bin/cat /etc/shadow'],
    ['nginx-404', 'Nginx 404 scan', '10.0.0.5 - - [11/Jul/2026:11:12:00 +0700] "GET /wp-admin HTTP/1.1" 404 153 "-" "scanner"'],
    ['fim', 'File modification', 'File modified: /etc/ssh/sshd_config'],
    ['agent-disconnected', 'Agent disconnected', 'Agent disconnected: web-server'],
    ['windows-failed', 'Windows failed login', 'EventID=4625 Account=Administrator Source=192.168.56.44'],
    ['firewall-deny', 'Firewall deny', 'DENY src=172.16.1.10 dst=10.0.0.50 proto=tcp dpt=22'],
    ['web-attack', 'Web attack attempt', '10.0.0.5 - - [11/Jul/2026:11:13:00 +0700] "GET /?q=../etc/passwd HTTP/1.1" 404 153 "-" "scanner"'],
    ['user-created', 'Linux user creation', 'Jul 11 11:20:10 server useradd[3301]: new user: name=backup, UID=1003']
  ] as const;
  for (const [slug, title, body] of logs) {
    await prisma.simulationLog.upsert({ where: { slug }, update: { title, body }, create: { slug, title, body } });
  }

  for (const achievement of [
    ['first-login', 'First Login'],
    ['first-lesson', 'First Lesson'],
    ['first-flag', 'First FLAG'],
    ['first-perfect-quiz', 'First Perfect Quiz'],
    ['three-day-streak', 'Three Day Streak'],
    ['seven-day-streak', 'Seven Day Streak'],
    ['first-decoder', 'First Decoder'],
    ['first-custom-rule', 'First Custom Rule'],
    ['brute-force-hunter', 'Brute Force Hunter'],
    ['fim-guardian', 'FIM Guardian'],
    ['false-positive-tamer', 'False Positive Tamer'],
    ['no-hint-hero', 'No Hint Hero'],
    ['wazuh-beginner', 'Wazuh Beginner'],
    ['wazuh-operator', 'Wazuh Operator'],
    ['wazuh-detection-builder', 'Wazuh Detection Builder'],
    ['wazuh-expert', 'Wazuh Expert']
  ] as const) {
    await prisma.achievement.upsert({
      where: { slug: achievement[0] },
      update: {},
      create: { slug: achievement[0], title: achievement[1], description: `${achievement[1]} unlocked.` }
    });
  }

  await prisma.dailyMission.upsert({
    where: { slug: 'daily-find-highest-alert' },
    update: {},
    create: {
      slug: 'daily-find-highest-alert',
      title: 'Find the highest alert level',
      prompt: 'Inspect today’s Wazuh alerts and identify the highest rule level.',
      date: new Date().toISOString().slice(0, 10)
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log(`Seed completed. Demo password: ${password}`);
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
