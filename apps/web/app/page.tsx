import Link from 'next/link';
import { Activity, ShieldCheck, TerminalSquare, Trophy } from 'lucide-react';

const cards = [
  { icon: ShieldCheck, title: 'Wazuh-only path', body: 'Architecture, agents, alerts, rules, decoders, FIM, active response.' },
  { icon: TerminalSquare, title: 'Hands-on simulator', body: 'Run logtest phases without executing commands on your host.' },
  { icon: Trophy, title: 'FLAG and XP', body: 'Earn XP, streaks, achievements, ranks, and mastery from backend events.' },
  { icon: Activity, title: 'Ops dashboard', body: 'Continue lessons, inspect missions, and track Wazuh learning progress.' }
];

export default function Page() {
  return (
    <main className="min-h-screen bg-background">
      <section className="mx-auto grid min-h-[92vh] max-w-6xl content-center gap-8 px-6 py-10">
        <div className="max-w-3xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-accent">Cyber Operations Learning Game</p>
          <h1 className="text-5xl font-bold tracking-normal text-white md:text-7xl">WazuQuest</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
            Learn Wazuh step by step through missions, labs, CTF-style FLAGs, and a safe simulator for logs, decoders, rules, and incident response.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="rounded-md bg-accent px-5 py-3 font-semibold text-slate-950" href="/register">
              Start learning
            </Link>
            <Link className="rounded-md border border-line px-5 py-3 font-semibold text-slate-100" href="/login">
              Login
            </Link>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          {cards.map((card) => (
            <article key={card.title} className="rounded-md border border-line bg-panel p-4">
              <card.icon className="mb-4 h-6 w-6 text-accent" />
              <h2 className="font-semibold text-white">{card.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">{card.body}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
