'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AppShell } from '../../app-shell';
import { api } from '../../api';
import { useLanguage } from '../../language';

type Lesson = { slug: string; title: string; progress: Array<{ completedAt: string | null }>; challenges: Array<{ slug: string }> };
type Path = { title: string; chapters: Array<{ title: string; lessons: Lesson[] }> };

export default function PathPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const [path, setPath] = useState<Path | null>(null);
  const [error, setError] = useState('');
  const { t } = useLanguage();
  useEffect(() => {
    void api<Path>(`/paths/${slug}`).then(setPath).catch((err: unknown) => {
      setError(err instanceof Error ? err.message : t('cannotLoadPath'));
    });
  }, [slug, t]);
  return (
    <AppShell>
      <h1 className="text-3xl font-bold text-white">{path?.title ?? t('learningPath')}</h1>
      {error ? <p className="mt-4 rounded-md border border-danger/60 bg-danger/10 p-3 text-sm text-rose-200">{error}</p> : null}
      <div className="mt-6 grid gap-6">
        {path?.chapters.map((chapter) => (
          <section key={chapter.title}>
            <h2 className="mb-3 text-lg font-semibold text-accent">{chapter.title}</h2>
            <div className="grid gap-3 md:grid-cols-3">
              {chapter.lessons.map((lesson, index) => {
                const complete = Boolean(lesson.progress[0]?.completedAt);
                return (
                  <Link key={lesson.slug} href={`/lessons/${lesson.slug}`} className="rounded-md border border-line bg-panel p-4">
                    <p className="text-xs uppercase text-slate-500">{complete ? t('completed') : index === 0 ? t('available') : t('missionNode')}</p>
                    <h3 className="mt-2 font-semibold text-white">{lesson.title}</h3>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
