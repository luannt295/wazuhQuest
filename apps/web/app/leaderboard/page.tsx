'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '../app-shell';
import { api } from '../api';

type Row = { totalXp: number; rank: string; level: number; user: { username: string; profile?: { displayName: string } } };

export default function LeaderboardPage() {
  const [rows, setRows] = useState<Row[]>([]);
  useEffect(() => {
    void api<Row[]>('/leaderboard').then(setRows);
  }, []);
  return (
    <AppShell>
      <h1 className="text-3xl font-bold text-white">Leaderboard</h1>
      <div className="mt-6 overflow-hidden rounded-md border border-line bg-panel">
        {rows.map((row, index) => (
          <div key={row.user.username} className="grid grid-cols-[60px_1fr_120px_120px] gap-3 border-b border-line p-4 text-sm last:border-0">
            <span>#{index + 1}</span>
            <span className="font-semibold text-white">{row.user.profile?.displayName ?? row.user.username}</span>
            <span>{row.rank}</span>
            <span>{row.totalXp} XP</span>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
