'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { signInWithEmail } from '@/app/auth/sign-in/actions';
import { signUpWithEmail } from '@/app/auth/sign-up/actions';

const inputClass =
  'mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20';

export function AuthForm({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const isSignUp = mode === 'sign-up';
  const [state, formAction, pending] = useActionState(
    isSignUp ? signUpWithEmail : signInWithEmail,
    null
  );

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-sm font-bold text-emerald-600">
            T
          </span>
          <span className="text-base font-semibold tracking-tight">Teamspace</span>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight">
          {isSignUp ? 'Create your account' : 'Sign in to Teamspace'}
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          {isSignUp
            ? 'Start with a workspace for your projects and teammates.'
            : 'Use the email and password you signed up with.'}
        </p>

        <form action={formAction} className="mt-6 space-y-4">
          {isSignUp && (
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-zinc-700">
                Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                placeholder="Alex Rivera"
                className={inputClass}
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-zinc-700">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="alex@example.com"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-zinc-700">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              placeholder="At least 8 characters"
              className={inputClass}
            />
          </div>

          {state?.error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {state.error}
            </div>
          )}

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending ? 'Please wait...' : isSignUp ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-600">
          {isSignUp ? (
            <>
              Already have an account?{' '}
              <Link href="/auth/sign-in" className="font-medium text-emerald-700 hover:underline">
                Sign in
              </Link>
            </>
          ) : (
            <>
              New to Teamspace?{' '}
              <Link href="/auth/sign-up" className="font-medium text-emerald-700 hover:underline">
                Create an account
              </Link>
            </>
          )}
        </p>

        {!isSignUp && (
          <p className="mt-2 text-center text-sm">
            <Link href="/auth/verify-email" className="text-zinc-500 hover:underline">
              Need to verify your email?
            </Link>
          </p>
        )}
      </div>
    </main>
  );
}
