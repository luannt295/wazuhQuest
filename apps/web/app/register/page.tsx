import Link from 'next/link';
import { AuthForm } from '../auth-form';

export default function RegisterPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-6">
      <div className="grid w-full place-items-center gap-4">
        <AuthForm mode="register" />
        <Link className="text-sm text-accent" href="/login">
          Already have an account?
        </Link>
      </div>
    </main>
  );
}
