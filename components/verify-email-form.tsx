'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { authClient } from '@/lib/auth/client';
import { runAuthAction } from '@/lib/auth/run';

const inputClass =
  'mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20';

export function VerifyEmailForm({ initialEmail }: { initialEmail: string }) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function verifyEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setNotice(null);

    const verified = await runAuthAction(() =>
      authClient.emailOtp.verifyEmail({ email, otp: code })
    );

    setPending(false);

    if (verified.error) {
      setError(verified.error);
      return;
    }

    router.push('/onboarding');
    router.refresh();
  }

  async function resendCode() {
    setPending(true);
    setError(null);
    setNotice(null);

    const sent = await runAuthAction(() =>
      authClient.emailOtp.sendVerificationOtp({
        email,
        type: 'email-verification',
      })
    );

    setPending(false);

    if (sent.error) {
      setError(sent.error);
      return;
    }

    setNotice('A new verification code was sent. It expires in 5 minutes.');
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-sm font-bold text-emerald-600">
            T
          </span>
          <span className="text-base font-semibold tracking-tight">Teamspace</span>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight">Verify your email</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Enter the 6-digit code sent to {email || 'your email address'}. Invitations require a
          verified email address.
        </p>

        <form onSubmit={verifyEmail} className="mt-6 space-y-4">
          {!initialEmail && (
            <div>
              <label htmlFor="verify-email" className="block text-sm font-medium text-zinc-700">
                Email
              </label>
              <input
                id="verify-email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className={inputClass}
              />
            </div>
          )}

          <div>
            <label htmlFor="code" className="block text-sm font-medium text-zinc-700">
              Verification code
            </label>
            <input
              id="code"
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="123456"
              className={inputClass}
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}
          {notice && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
              {notice}
            </div>
          )}

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending ? 'Verifying...' : 'Verify email'}
          </button>
        </form>

        <div className="mt-4 flex items-center justify-between text-sm">
          <button
            type="button"
            disabled={pending || !email}
            onClick={resendCode}
            className="font-medium text-emerald-700 hover:underline disabled:opacity-50"
          >
            Resend code
          </button>
          <Link href="/auth/sign-in" className="text-zinc-600 hover:underline">
            Back to sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
