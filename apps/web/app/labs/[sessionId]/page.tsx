import { AppShell } from '../../app-shell';

export default function LabPage({ params }: { params: { sessionId: string } }) {
  return (
    <AppShell>
      <h1 className="text-3xl font-bold text-white">Lab session</h1>
      <p className="mt-3 text-slate-400">Session: {params.sessionId}</p>
      <pre className="terminal mt-5 rounded-md p-4">help{'\n'}wazuh-logtest{'\n'}show-alerts{'\n'}submit-flag FLAG&#123;...&#125;</pre>
    </AppShell>
  );
}
