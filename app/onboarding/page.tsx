import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { OnboardingClient } from '@/components/onboarding-client';
import { auth } from '@/lib/auth/server';

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center text-sm text-zinc-500">
          Loading your workspaces...
        </main>
      }
    >
      <OnboardingContent />
    </Suspense>
  );
}

async function OnboardingContent() {
  const { data: session } = await auth.getSession({
    query: { disableCookieCache: 'true' },
  });

  if (!session?.user) {
    redirect('/auth/sign-in');
  }

  if (!session.user.emailVerified) {
    redirect(`/auth/verify-email?email=${encodeURIComponent(session.user.email)}`);
  }

  const { data: organizations } = await auth.organization.list();
  const { data: invitations } = await auth.organization.listUserInvitations();

  const orgs = organizations ?? [];
  const pendingInvitations = (invitations ?? []).filter(
    (invitation) => invitation.status === 'pending'
  );

  if (orgs.length > 0 && pendingInvitations.length === 0) {
    redirect('/dashboard');
  }

  return (
    <OnboardingClient
      user={{ id: session.user.id, name: session.user.name, email: session.user.email }}
      organizations={orgs.map((org) => ({ id: org.id, name: org.name, slug: org.slug }))}
      invitations={pendingInvitations.map((invitation) => ({
        id: invitation.id,
        email: invitation.email,
        role: invitation.role,
        organizationId: invitation.organizationId,
        organizationName: invitation.organizationName,
      }))}
    />
  );
}
