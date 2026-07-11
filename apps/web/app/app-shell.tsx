'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Award, BarChart3, BookOpen, Flame, LayoutDashboard, Shield, Users } from 'lucide-react';
import { LanguageToggle, useLanguage } from './language';

const nav = [
  { href: '/dashboard', labelKey: 'dashboard', icon: LayoutDashboard },
  { href: '/paths', labelKey: 'paths', icon: BookOpen },
  { href: '/daily-mission', labelKey: 'daily', icon: Flame },
  { href: '/leaderboard', labelKey: 'leaderboard', icon: BarChart3 },
  { href: '/achievements', labelKey: 'badges', icon: Award },
  { href: '/instructor', labelKey: 'instructor', icon: Users },
  { href: '/admin', labelKey: 'admin', icon: Shield }
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t } = useLanguage();
  return (
    <main className="min-h-screen bg-background text-slate-100">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-4 md:grid-cols-[220px_1fr]">
        <aside className="rounded-md border border-line bg-panel p-3 md:sticky md:top-4 md:h-[calc(100vh-2rem)]">
          <div className="mb-4 flex items-center justify-between gap-2 px-2">
            <Link href="/dashboard" className="text-xl font-bold text-white">
              WazuQuest
            </Link>
            <LanguageToggle />
          </div>
          <nav className="grid gap-1">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm ${
                  pathname === item.href ? 'bg-accent text-slate-950' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <item.icon className="h-4 w-4" />
                {t(item.labelKey)}
              </Link>
            ))}
          </nav>
        </aside>
        <section>{children}</section>
      </div>
    </main>
  );
}
