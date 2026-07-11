'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '../../app-shell';
import { api } from '../../api';

export default function AdminContentPage() {
  const [content, setContent] = useState<unknown[]>([]);
  useEffect(() => {
    void api<unknown[]>('/admin/content').then(setContent);
  }, []);
  return (
    <AppShell>
      <h1 className="text-3xl font-bold text-white">Content editor</h1>
      <p className="mt-3 text-slate-400">Draft/publish/archive architecture is in the database; this MVP view lists seeded content.</p>
      <pre className="terminal mt-5 max-h-[520px] overflow-auto rounded-md p-4 text-xs">{JSON.stringify(content, null, 2)}</pre>
    </AppShell>
  );
}
