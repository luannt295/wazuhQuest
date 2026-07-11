'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell } from '../app-shell';
import { api } from '../api';
import { useLanguage } from '../language';

type Path = { slug: string; title: string; description: string; durationDays: number };

export default function PathsPage() {
  const [paths, setPaths] = useState<Path[]>([]);
  const { t } = useLanguage();
  useEffect(() => {
    void api<Path[]>('/paths').then(setPaths);
  }, []);
  return (
    <AppShell>
      <h1 className="text-3xl font-bold text-white">{t('learningPaths')}</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {paths.map((path) => (
          <Link key={path.slug} href={`/paths/${path.slug}`} className="rounded-md border border-line bg-panel p-5">
            <p className="text-sm text-accent">{path.durationDays} {t('days')}</p>
            <h2 className="mt-2 text-xl font-semibold text-white">{path.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">{path.description}</p>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
