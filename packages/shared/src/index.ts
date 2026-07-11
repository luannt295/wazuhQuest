import { createHmac, timingSafeEqual } from 'node:crypto';

export type Difficulty = 'THEORY' | 'EASY' | 'MEDIUM' | 'HARD' | 'BOSS' | 'DAILY';

export const xpBase: Record<Difficulty, number> = {
  THEORY: 10,
  EASY: 25,
  MEDIUM: 50,
  HARD: 100,
  BOSS: 200,
  DAILY: 30
};

export function calculateXp(input: {
  difficulty: Difficulty;
  usedHints: number;
  firstAttempt: boolean;
}): number {
  let amount = xpBase[input.difficulty];
  if (input.usedHints === 0) amount *= 1.2;
  if (input.firstAttempt) amount *= 1.1;
  return Math.round(amount);
}

export const ranks = [
  { name: 'Log Rookie', minXp: 0 },
  { name: 'Agent Operator', minXp: 100 },
  { name: 'Alert Analyst', minXp: 300 },
  { name: 'Rule Crafter', minXp: 700 },
  { name: 'Threat Hunter', minXp: 1300 },
  { name: 'Wazuh Engineer', minXp: 2200 },
  { name: 'Detection Architect', minXp: 3600 },
  { name: 'Wazuh Expert', minXp: 5500 }
] as const;

export function rankForXp(xp: number): { rank: string; level: number; nextXp: number | null } {
  let currentIndex = 0;
  for (let index = 0; index < ranks.length; index += 1) {
    if (xp >= ranks[index]!.minXp) currentIndex = index;
  }
  const current = ranks[Math.max(0, currentIndex)] ?? ranks[0];
  const next = ranks[currentIndex + 1];
  return { rank: current.name, level: currentIndex + 1, nextXp: next?.minXp ?? null };
}

export function generateDynamicFlag(input: {
  userId: string;
  challengeId: string;
  sessionId: string;
  challengeSlug: string;
  secret: string;
}): string {
  const digest = createHmac('sha256', input.secret)
    .update(`${input.userId}:${input.challengeId}:${input.sessionId}`)
    .digest('hex')
    .slice(0, 6);
  return `FLAG{${input.challengeSlug}_${digest}}`;
}

export function safeCompare(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) return false;
  return timingSafeEqual(leftBuffer, rightBuffer);
}

export type SimulatorPhase = {
  name: 'Phase 1: Pre-decoding' | 'Phase 2: Decoding' | 'Phase 3: Rule matching';
  details: Record<string, string | number | string[] | null>;
};

export type SimulationDecoder = {
  name: string;
  prematch: string;
  regex: string;
  order: string[];
};

export type SimulationRule = {
  id: string;
  level: number;
  description: string;
  decoderName: string;
  groups: string[];
  mitre: string[];
  match?: string;
};

export const sampleDecoders: SimulationDecoder[] = [
  {
    name: 'sshd',
    prematch: 'sshd',
    regex: 'Failed password for (?<user>\\S+) from (?<srcip>\\d+\\.\\d+\\.\\d+\\.\\d+)',
    order: ['user', 'srcip']
  },
  {
    name: 'sshd-success',
    prematch: 'Accepted password',
    regex: 'Accepted password for (?<user>\\S+) from (?<srcip>\\d+\\.\\d+\\.\\d+\\.\\d+)',
    order: ['user', 'srcip']
  },
  {
    name: 'sudo',
    prematch: 'sudo:',
    regex: 'sudo: +(?<user>\\S+) : .* COMMAND=(?<command>.+)$',
    order: ['user', 'command']
  },
  {
    name: 'nginx-404',
    prematch: 'GET',
    regex: '"GET (?<url>\\S+) HTTP/[^"]+" 404 .* "(?<agent>[^"]*)"$',
    order: ['url', 'agent']
  },
  {
    name: 'fim',
    prematch: 'File modified',
    regex: 'File modified: (?<path>\\S+)',
    order: ['path']
  },
  {
    name: 'agent-disconnect',
    prematch: 'Agent disconnected',
    regex: 'Agent disconnected: (?<agent>\\S+)',
    order: ['agent']
  },
  {
    name: 'windows-failed-login',
    prematch: 'EventID=4625',
    regex: 'Account=(?<user>\\S+) Source=(?<srcip>\\d+\\.\\d+\\.\\d+\\.\\d+)',
    order: ['user', 'srcip']
  },
  {
    name: 'firewall-deny',
    prematch: 'DENY',
    regex: 'DENY src=(?<srcip>\\d+\\.\\d+\\.\\d+\\.\\d+) dst=(?<dstip>\\d+\\.\\d+\\.\\d+\\.\\d+)',
    order: ['srcip', 'dstip']
  }
];

export const sampleRules: SimulationRule[] = [
  {
    id: '5710',
    level: 5,
    description: 'Attempt to login using a non-existent or invalid SSH user',
    decoderName: 'sshd',
    groups: ['authentication_failed', 'sshd'],
    mitre: ['T1110']
  },
  {
    id: '5715',
    level: 3,
    description: 'SSH successful login',
    decoderName: 'sshd-success',
    groups: ['authentication_success', 'sshd'],
    mitre: ['T1078']
  },
  {
    id: '5402',
    level: 3,
    description: 'User executed sudo command',
    decoderName: 'sudo',
    groups: ['sudo', 'privilege_escalation'],
    mitre: ['T1548']
  },
  {
    id: '31151',
    level: 7,
    description: 'Nginx 404 scan activity',
    decoderName: 'nginx-404',
    groups: ['web', 'recon'],
    mitre: ['T1595']
  },
  {
    id: '550',
    level: 7,
    description: 'File modified',
    decoderName: 'fim',
    groups: ['fim', 'file_modified'],
    mitre: ['T1105']
  },
  {
    id: '503',
    level: 8,
    description: 'Wazuh agent disconnected',
    decoderName: 'agent-disconnect',
    groups: ['agent', 'availability'],
    mitre: ['T1489']
  },
  {
    id: '60122',
    level: 8,
    description: 'Windows failed login',
    decoderName: 'windows-failed-login',
    groups: ['windows', 'authentication_failed'],
    mitre: ['T1110']
  },
  {
    id: '41001',
    level: 6,
    description: 'Firewall denied network traffic',
    decoderName: 'firewall-deny',
    groups: ['firewall', 'network'],
    mitre: ['T1046']
  }
];

export function runWazuhSimulation(log: string): {
  phases: SimulatorPhase[];
  decoder: string | null;
  fields: Record<string, string>;
  alert: Record<string, unknown> | null;
} {
  const timestampMatch = log.match(/^(\w{3}\s+\d+\s+\d+:\d+:\d+)/);
  const phase1: SimulatorPhase = {
    name: 'Phase 1: Pre-decoding',
    details: {
      timestamp: timestampMatch?.[1] ?? null,
      hostname: log.split(' ')[3] ?? null,
      program: log.includes('sshd') ? 'sshd' : null
    }
  };

  for (const decoder of sampleDecoders) {
    if (!log.includes(decoder.prematch)) continue;
    const match = log.match(new RegExp(decoder.regex));
    if (!match?.groups) continue;
    const fields = Object.fromEntries(decoder.order.map((key) => [key, match.groups?.[key] ?? '']));
    const rule = sampleRules.find((candidate) => candidate.decoderName === decoder.name);
    const alert = rule
      ? {
          rule: {
            id: rule.id,
            level: rule.level,
            description: rule.description,
            groups: rule.groups,
            mitre: rule.mitre
          },
          decoder: { name: decoder.name },
          data: fields,
          full_log: log
        }
      : null;
    return {
      phases: [
        phase1,
        { name: 'Phase 2: Decoding', details: { decoder: decoder.name, ...fields } },
        {
          name: 'Phase 3: Rule matching',
          details: {
            ruleId: rule?.id ?? null,
            level: rule?.level ?? null,
            groups: rule?.groups ?? []
          }
        }
      ],
      decoder: decoder.name,
      fields,
      alert
    };
  }

  return {
    phases: [
      phase1,
      { name: 'Phase 2: Decoding', details: { decoder: null } },
      { name: 'Phase 3: Rule matching', details: { ruleId: null, level: null, groups: [] } }
    ],
    decoder: null,
    fields: {},
    alert: null
  };
}

export function updateStreak(input: {
  lastActivityDate: string | null;
  currentStreak: number;
  longestStreak: number;
  freezeCount: number;
  activityDate: string;
}): { currentStreak: number; longestStreak: number; freezeCount: number; usedFreeze: boolean } {
  if (input.lastActivityDate === input.activityDate) {
    return {
      currentStreak: input.currentStreak,
      longestStreak: input.longestStreak,
      freezeCount: input.freezeCount,
      usedFreeze: false
    };
  }
  const last = input.lastActivityDate ? new Date(`${input.lastActivityDate}T00:00:00Z`) : null;
  const current = new Date(`${input.activityDate}T00:00:00Z`);
  const diffDays = last ? Math.round((current.getTime() - last.getTime()) / 86_400_000) : 0;
  let currentStreak = !last || diffDays === 1 ? input.currentStreak + 1 : 1;
  let freezeCount = input.freezeCount;
  let usedFreeze = false;
  if (last && diffDays === 2 && freezeCount > 0) {
    freezeCount -= 1;
    currentStreak = input.currentStreak + 1;
    usedFreeze = true;
  }
  return {
    currentStreak,
    longestStreak: Math.max(input.longestStreak, currentStreak),
    freezeCount,
    usedFreeze
  };
}
