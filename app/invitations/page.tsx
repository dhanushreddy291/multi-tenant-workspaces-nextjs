import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { signOut } from '@/app/actions/auth';
import { InvitationsInbox } from '@/components/invitations-inbox';
import { auth } from '@/lib/auth/server';

export default function InvitationsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center text-sm text-zinc-500">
          Loading invitations...
        </main>
      }
    >
      <InvitationsContent />
    </Suspense>
  );
}

async function InvitationsContent() {
  const { data: session } = await auth.getSession({
    query: { disableCookieCache: 'true' },
  });

  if (!session?.user) {
    redirect('/auth/sign-in');
  }

  if (!session.user.emailVerified) {
    redirect(`/auth/verify-email?email=${encodeURIComponent(session.user.email)}`);
  }

  const { data: invitations } = await auth.organization.listUserInvitations();
  const pending = (invitations ?? []).filter((invitation) => invitation.status === 'pending');

  return (
    <div className="min-h-screen">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3">
          <Link
            href="/dashboard"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-sm font-bold text-emerald-600"
          >
            T
          </Link>
          <nav className="flex items-center gap-4 text-sm text-zinc-600">
            <Link href="/dashboard" className="hover:text-zinc-900">
              Dashboard
            </Link>
            <span className="hidden text-zinc-500 sm:inline">{session.user.email}</span>
            <form action={signOut}>
              <button type="submit" className="font-medium text-zinc-900 hover:underline">
                Sign out
              </button>
            </form>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="text-3xl font-semibold tracking-tight">Your invitations</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Accept an invitation to join a workspace, or decline it to ignore the invite.
        </p>

        <div className="mt-8">
          <InvitationsInbox
            invitations={pending.map((invitation) => ({
              id: invitation.id,
              email: invitation.email,
              role: invitation.role,
              organizationId: invitation.organizationId,
              organizationName: invitation.organizationName,
            }))}
          />
        </div>
      </main>
    </div>
  );
}
