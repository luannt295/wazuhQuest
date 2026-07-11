import Link from 'next/link';
import { AppShell } from '../app-shell';

export default function AdminPage() {
  return (
    <AppShell>
      <h1 className="text-3xl font-bold text-white">Admin portal</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-5">
        {['users', 'content', 'challenges', 'labs', 'analytics'].map((item) => (
          <Link key={item} href={`/admin/${item}`} className="rounded-md border border-line bg-panel p-5 font-semibold capitalize text-white">
            {item}
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
