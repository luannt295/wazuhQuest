import { describe, expect, it } from 'vitest';
import { calculateXp, generateDynamicFlag, rankForXp, runWazuhSimulation, updateStreak } from './index.js';

describe('shared domain logic', () => {
  it('calculates XP bonuses', () => {
    expect(calculateXp({ difficulty: 'EASY', usedHints: 0, firstAttempt: true })).toBe(33);
  });

  it('generates stable dynamic flags', () => {
    const flag = generateDynamicFlag({
      userId: 'u1',
      challengeId: 'c1',
      sessionId: 's1',
      challengeSlug: 'ssh_bruteforce',
      secret: 'secret'
    });
    expect(flag).toMatch(/^FLAG\{ssh_bruteforce_[a-f0-9]{6}\}$/);
  });

  it('maps rank by XP', () => {
    expect(rankForXp(750).rank).toBe('Rule Crafter');
  });

  it('simulates SSH failed login', () => {
    const result = runWazuhSimulation(
      'Jul 11 11:05:10 server sshd[2312]: Failed password for admin from 10.10.10.20 port 50122 ssh2'
    );
    expect(result.decoder).toBe('sshd');
    expect(result.alert?.rule).toMatchObject({ id: '5710', level: 5 });
  });

  it('uses freeze for a single missed day', () => {
    expect(
      updateStreak({
        lastActivityDate: '2026-07-09',
        activityDate: '2026-07-11',
        currentStreak: 5,
        longestStreak: 5,
        freezeCount: 1
      })
    ).toMatchObject({ currentStreak: 6, freezeCount: 0, usedFreeze: true });
  });
});
