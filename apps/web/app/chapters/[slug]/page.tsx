import { AppShell } from '../../app-shell';

export default function ChapterPage({ params }: { params: { slug: string } }) {
  return (
    <AppShell>
      <h1 className="text-3xl font-bold text-white">Chapter: {params.slug}</h1>
      <p className="mt-3 text-slate-400">Chapter lessons are available from the learning path map.</p>
    </AppShell>
  );
}
