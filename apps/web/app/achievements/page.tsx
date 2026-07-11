import { AppShell } from '../app-shell';

const achievements = ['First Login', 'First Lesson', 'First FLAG', 'First Decoder', 'First Custom Rule', 'Brute Force Hunter', 'FIM Guardian', 'Wazuh Expert'];

export default function AchievementsPage() {
  return (
    <AppShell>
      <h1 className="text-3xl font-bold text-white">Achievements</h1>
      <div className="mt-6 grid gap-3 md:grid-cols-4">
        {achievements.map((item) => (
          <div key={item} className="rounded-md border border-line bg-panel p-4">
            <p className="font-semibold text-white">{item}</p>
            <p className="mt-2 text-sm text-slate-400">Unlocked by backend events.</p>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
