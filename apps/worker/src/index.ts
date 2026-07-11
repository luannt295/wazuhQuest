import { Queue, Worker } from 'bullmq';
import { PrismaClient } from '@wazuquest/database';

const connection = { url: process.env.REDIS_URL ?? 'redis://localhost:6379' };
const prisma = new PrismaClient();

export const streakQueue = new Queue('streak-checks', { connection });

new Worker(
  'streak-checks',
  async () => {
    const activeUsers = await prisma.user.count({ where: { deletedAt: null } });
    console.log(JSON.stringify({ event: 'streak-check.tick', activeUsers, at: new Date().toISOString() }));
  },
  { connection }
);

console.log(JSON.stringify({ event: 'worker.started', queue: 'streak-checks' }));
