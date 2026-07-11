'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../api';
import { AppShell } from '../app-shell';
import { useLanguage } from '../language';

type Dashboard = {
  username: string;
  progress?: { totalXp: number; rank: string; level: number };
  streak?: { currentStreak: number; longestStreak: number; freezeCount: number };
  lessonProgress: Array<{ lesson: { title: string; slug: string } }>;
  flagSubmissions: Array<{ success: boolean; challenge: { title: string } }>;
  achievements: Array<{ achievement: { title: string } }>;
};

export function DashboardClient() {
  const [data, setData] = useState<Dashboard | null>(null);
  const { t } = useLanguage();
  useEffect(() => {
    void api<Dashboard>('/dashboard').then(setData);
  }, []);

  return (
    <AppShell>
      <div className="grid gap-5">
        <header>
          <p className="text-sm text-accent">{t('studentDashboard')}</p>
          <h1 className="text-3xl font-bold text-white">{t('welcomeBack')}{data ? `, ${data.username}` : ''}</h1>
        </header>
        <div className="grid gap-4 md:grid-cols-4">
          <Metric label="XP" value={data?.progress?.totalXp ?? 0} />
          <Metric label={t('rank')} value={data?.progress?.rank ?? 'Log Rookie'} />
          <Metric label={t('streak')} value={`${data?.streak?.currentStreak ?? 0} ${t('days')}`} />
          <Metric label={t('freeze')} value={data?.streak?.freezeCount ?? 0} />
        </div>
        <section className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="rounded-md border border-line bg-panel p-5">
            <h2 className="font-semibold text-white">{t('continueLearning')}</h2>
            <p className="mt-2 text-sm text-slate-400">{t('startSevenDay')}</p>
            <Link className="mt-4 inline-block rounded-md bg-accent px-4 py-2 font-semibold text-slate-950" href="/paths/7-day">
              {t('openPath')}
            </Link>
            <div className="mt-5 grid gap-2">
              {data?.lessonProgress.map((item) => (
                <Link key={item.lesson.slug} className="rounded-md border border-line p-3 text-sm" href={`/lessons/${item.lesson.slug}`}>
                  {item.lesson.title}
                </Link>
              ))}
            </div>
          </div>
          <div className="rounded-md border border-line bg-panel p-5">
            <h2 className="font-semibold text-white">{t('recentWins')}</h2>
            <div className="mt-4 grid gap-2 text-sm text-slate-300">
              {data?.flagSubmissions.map((item, index) => <p key={index}>{item.success ? t('accepted') : t('failed')}: {item.challenge.title}</p>)}
              {data?.achievements.map((item) => <p key={item.achievement.title}>{item.achievement.title}</p>)}
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-md border border-line bg-panel p-4">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-bold text-white">{value}</p>
    </div>
  );
}
