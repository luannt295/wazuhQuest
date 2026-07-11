import Link from 'next/link';
import { AppShell } from '../app-shell';

const links = [
  { href: '/instructor/classes', title: 'Classes' },
  { href: '/instructor/students', title: 'Students' },
  { href: '/instructor/reports', title: 'Reports' }
] as const;

export default function InstructorPage() {
  return (
    <AppShell>
      <h1 className="text-3xl font-bold text-white">Instructor portal</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="rounded-md border border-line bg-panel p-5 font-semibold text-white">
            {link.title}
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
