import Link from 'next/link';
import { AuthForm } from '../auth-form';

export default function LoginPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-6">
      <div className="grid w-full place-items-center gap-4">
        <AuthForm mode="login" />
        <Link className="text-sm text-accent" href="/forgot-password">
          Forgot password?
        </Link>
      </div>
    </main>
  );
}
