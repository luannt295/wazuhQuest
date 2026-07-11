import { AppShell } from '../app-shell';

export default function DailyMissionPage() {
  return (
    <AppShell>
      <section className="rounded-md border border-line bg-panel p-6">
        <p className="text-sm text-accent">Daily Wazuh Mission</p>
        <h1 className="mt-2 text-3xl font-bold text-white">Find the highest alert level</h1>
        <p className="mt-3 max-w-2xl text-slate-400">Inspect the Wazuh alert JSON, identify the highest rule level, and map the evidence to a defensive action.</p>
      </section>
    </AppShell>
  );
}
