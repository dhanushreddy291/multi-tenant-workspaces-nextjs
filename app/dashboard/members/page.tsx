import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { ActivateWorkspace } from '@/components/activate-workspace';
import { WorkspaceHeader } from '@/components/workspace-header';
import { WorkspaceSettings } from '@/components/workspace-settings';
import { getMembershipRole } from '@/lib/auth/membership';
import { auth } from '@/lib/auth/server';

export default function MembersPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center text-sm text-zinc-500">
          Loading members...
        </main>
      }
    >
      <MembersContent />
    </Suspense>
  );
}

async function MembersContent() {
  const { data: session } = await auth.getSession({
    query: { disableCookieCache: 'true' },
  });

  if (!session?.user) {
    redirect('/auth/sign-in');
  }

  const { data: organizations } = await auth.organization.list();
  const orgs = organizations ?? [];

  if (orgs.length === 0) {
    redirect('/onboarding');
  }

  const activeOrganizationId = session.session.activeOrganizationId;

  if (!activeOrganizationId || !orgs.some((org) => org.id === activeOrganizationId)) {
    return <ActivateWorkspace organizationId={orgs[0].id} />;
  }

  const activeOrganization = orgs.find((org) => org.id === activeOrganizationId)!;
  const role = await getMembershipRole(session.user.id, activeOrganizationId);

  if (!role) {
    redirect('/onboarding');
  }

  return (
    <div className="min-h-screen">
      <WorkspaceHeader
        organizations={orgs.map((org) => ({ id: org.id, name: org.name, slug: org.slug }))}
        activeOrganizationId={activeOrganizationId}
        userEmail={session.user.email}
      />

      <main className="mx-auto max-w-5xl px-4 py-8">
        <p className="text-sm font-medium text-emerald-700">Workspace settings</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          Members and invitations
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Manage {activeOrganization.name}, its members, roles, and pending invitations.
        </p>

        <div className="mt-8">
          <WorkspaceSettings
            key={activeOrganizationId}
            organizationId={activeOrganizationId}
            organizationName={activeOrganization.name}
            activeRole={role as 'owner' | 'admin' | 'member'}
            currentUserId={session.user.id}
          />
        </div>
      </main>
    </div>
  );
}
