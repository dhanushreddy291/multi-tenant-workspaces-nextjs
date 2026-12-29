'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { authClient } from '@/lib/auth/client';
import { runAuthAction } from '@/lib/auth/run';

type Organization = { id: string; name: string; slug: string };
type Invitation = {
  id: string;
  email: string;
  role: string;
  organizationId: string;
  organizationName: string;
};

const inputClass =
  'mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20';

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'workspace'
  );
}

export function OnboardingClient({
  user,
  organizations,
  invitations: initialInvitations,
}: {
  user: { id: string; name: string; email: string };
  organizations: Organization[];
  invitations: Invitation[];
}) {
  const defaultName = `${user.name}'s workspace`;
  const [invitations, setInvitations] = useState(initialInvitations);
  const [name, setName] = useState(defaultName);
  const [slug, setSlug] = useState(`${slugify(user.name)}-${user.id.slice(0, 6)}`);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function acceptInvitation(invitation: Invitation) {
    setPending(true);
    setError(null);

    const accepted = await runAuthAction(() =>
      authClient.organization.acceptInvitation({ invitationId: invitation.id })
    );

    if (accepted.error) {
      setError(accepted.error);
      setPending(false);
      return;
    }

    await runAuthAction(() =>
      authClient.organization.setActive({ organizationId: invitation.organizationId })
    );

    setPending(false);
    window.location.assign('/dashboard');
  }

  async function rejectInvitation(invitation: Invitation) {
    setPending(true);
    setError(null);

    const rejected = await runAuthAction(() =>
      authClient.organization.rejectInvitation({ invitationId: invitation.id })
    );

    if (rejected.error) {
      setError(rejected.error);
      setPending(false);
      return;
    }

    const remaining = invitations.filter((item) => item.id !== invitation.id);
    setInvitations(remaining);
    setPending(false);

    if (remaining.length === 0 && organizations.length > 0) {
      window.location.assign('/dashboard');
    }
  }

  async function createWorkspace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const created = await runAuthAction(() =>
      authClient.organization.create({ name, slug })
    );

    if (created.error) {
      setError(created.error);
      setPending(false);
      return;
    }

    setPending(false);
    window.location.assign('/dashboard');
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-sm font-bold text-emerald-600">
            T
          </span>
          <span className="text-base font-semibold tracking-tight">Teamspace</span>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight">
          {invitations.length > 0 ? 'You have workspace invitations' : 'Create your first workspace'}
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Signed in as {user.email}.{' '}
          {invitations.length > 0
            ? 'Accept an invitation to join an existing workspace, or decline it to create your own.'
            : 'This workspace holds your projects and teammates. You become its owner.'}
        </p>

        {error && (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        {invitations.length > 0 && (
          <div className="mt-6 space-y-3">
            {invitations.map((invitation) => (
              <div
                key={invitation.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-zinc-200 p-4"
              >
                <div>
                  <p className="text-sm font-medium text-zinc-900">
                    {invitation.organizationName}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    Invitation for {invitation.email} as {invitation.role}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => acceptInvitation(invitation)}
                    className="rounded-lg bg-zinc-900 px-3 py-2 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => rejectInvitation(invitation)}
                    className="rounded-lg border border-zinc-300 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}

            {organizations.length > 0 && (
              <Link
                href="/dashboard"
                className="inline-block text-sm font-medium text-emerald-700 hover:underline"
              >
                Continue to your existing workspaces
              </Link>
            )}
          </div>
        )}

        {invitations.length === 0 && (
          <form onSubmit={createWorkspace} className="mt-6 space-y-4">
            <div>
              <label htmlFor="workspace-name" className="block text-sm font-medium text-zinc-700">
                Workspace name
              </label>
              <input
                id="workspace-name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="workspace-slug" className="block text-sm font-medium text-zinc-700">
                Workspace slug
              </label>
              <input
                id="workspace-slug"
                name="slug"
                type="text"
                required
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                className={inputClass}
              />
              <p className="mt-1 text-xs text-zinc-500">
                Lowercase letters, numbers, and hyphens. Must be unique across workspaces.
              </p>
            </div>

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending ? 'Creating workspace...' : 'Create workspace'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
