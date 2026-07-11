import { AppShell } from '../app-shell';

export default function ProfilePage() {
  return (
    <AppShell>
      <h1 className="text-3xl font-bold text-white">Profile</h1>
      <p className="mt-3 text-slate-400">Timezone, display name, learning history, and account security settings.</p>
    </AppShell>
  );
}
