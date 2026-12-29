'use client';

import { useState } from 'react';
import { authClient } from '@/lib/auth/client';
import { runAuthAction } from '@/lib/auth/run';

type Invitation = {
  id: string;
  email: string;
  role: string;
  organizationId: string;
  organizationName: string;
};

export function InvitationsInbox({ invitations: initialInvitations }: { invitations: Invitation[] }) {
  const [invitations, setInvitations] = useState(initialInvitations);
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

    setPending(false);

    if (rejected.error) {
      setError(rejected.error);
      return;
    }

    setInvitations((current) => current.filter((item) => item.id !== invitation.id));
  }

  if (invitations.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-sm text-zinc-600">
        You have no pending invitations.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}

      {invitations.map((invitation) => (
        <div
          key={invitation.id}
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm"
        >
          <div>
            <p className="text-sm font-semibold text-zinc-900">{invitation.organizationName}</p>
            <p className="mt-0.5 text-xs text-zinc-500">
              Invited as {invitation.role} · {invitation.email}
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
    </div>
  );
}
