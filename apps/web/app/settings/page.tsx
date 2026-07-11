import { AppShell } from '../app-shell';

export default function SettingsPage() {
  return (
    <AppShell>
      <h1 className="text-3xl font-bold text-white">Settings</h1>
      <p className="mt-3 text-slate-400">Dark mode is the default. API URL is configured through environment variables.</p>
    </AppShell>
  );
}
