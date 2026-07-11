export default function ForgotPasswordPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-6">
      <section className="w-full max-w-md rounded-md border border-line bg-panel p-6">
        <h1 className="text-2xl font-bold text-white">Password recovery</h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">This UI is ready for SMTP integration. The backend auth architecture already separates token handling from the browser.</p>
        <input className="mt-5 w-full rounded-md border border-line bg-background px-3 py-3" placeholder="email" type="email" />
        <button className="mt-4 w-full rounded-md bg-accent px-4 py-3 font-semibold text-slate-950">Request reset link</button>
      </section>
    </main>
  );
}
