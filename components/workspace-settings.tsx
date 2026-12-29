'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { authClient } from '@/lib/auth/client';
import { runAuthAction } from '@/lib/auth/run';

type Member = {
  id: string;
  userId: string;
  role: string;
  user: { id: string; name: string; email: string };
};

type Invitation = {
  id: string;
  email: string;
  role: string;
  status: string;
  expiresAt: string | Date;
};

const inputClass =
  'mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20';

export function WorkspaceSettings({
  organizationId,
  organizationName,
  activeRole,
  currentUserId,
}: {
  organizationId: string;
  organizationName: string;
  activeRole: 'owner' | 'admin' | 'member';
  currentUserId: string;
}) {
  const router = useRouter();
  const [members, setMembers] = useState<Member[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [name, setName] = useState(organizationName);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'owner' | 'admin' | 'member'>('member');

  const canManageMembers = authClient.organization.checkRolePermission({
    permissions: { member: ['update', 'delete'] },
    role: activeRole,
  });
  const canManageInvitations = authClient.organization.checkRolePermission({
    permissions: { invitation: ['create', 'cancel'] },
    role: activeRole,
  });
  const canUpdateOrganization = authClient.organization.checkRolePermission({
    permissions: { organization: ['update'] },
    role: activeRole,
  });
  const canDeleteOrganization = authClient.organization.checkRolePermission({
    permissions: { organization: ['delete'] },
    role: activeRole,
  });

  const load = useCallback(async () => {
    const membersResult = await runAuthAction(() =>
      authClient.organization.listMembers({
        query: { organizationId, limit: 100 },
      })
    );

    if (membersResult.error) {
      setError(membersResult.error);
    } else {
      setMembers(membersResult.data?.members ?? []);
    }

    if (canManageInvitations) {
      const invitationsResult = await runAuthAction(() =>
        authClient.organization.listInvitations({
          query: { organizationId },
        })
      );

      if (invitationsResult.error) {
        setError(invitationsResult.error);
      } else {
        setInvitations(
          (invitationsResult.data ?? []).filter((invitation) => invitation.status === 'pending')
        );
      }
    } else {
      setInvitations([]);
    }

    setLoading(false);
  }, [canManageInvitations, organizationId]);

  useEffect(() => {
    queueMicrotask(load);
  }, [load]);

  async function saveOrganizationName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setNotice(null);

    const updated = await runAuthAction(() =>
      authClient.organization.update({
        data: { name },
        organizationId,
      })
    );

    setPending(false);

    if (updated.error) {
      setError(updated.error);
      return;
    }

    setNotice('Workspace name updated.');
    router.refresh();
  }

  async function inviteMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setNotice(null);

    const invited = await runAuthAction(() =>
      authClient.organization.inviteMember({
        email: inviteEmail,
        role: inviteRole,
        organizationId,
      })
    );

    setPending(false);

    if (invited.error) {
      setError(invited.error);
      return;
    }

    setInviteEmail('');
    setNotice(`Invitation created for ${inviteEmail}. They will see it under Invitations.`);
    await load();
  }

  async function cancelInvitation(invitationId: string) {
    setPending(true);
    setError(null);
    setNotice(null);

    const canceled = await runAuthAction(() =>
      authClient.organization.cancelInvitation({ invitationId })
    );

    setPending(false);

    if (canceled.error) {
      setError(canceled.error);
      return;
    }

    setNotice('Invitation canceled.');
    await load();
  }

  async function changeRole(memberId: string, role: string) {
    setPending(true);
    setError(null);
    setNotice(null);

    const updated = await runAuthAction(() =>
      authClient.organization.updateMemberRole({
        memberId,
        role,
        organizationId,
      })
    );

    setPending(false);

    if (updated.error) {
      setError(updated.error);
      return;
    }

    setNotice('Member role updated.');
    await load();
  }

  async function removeMember(member: Member) {
    setPending(true);
    setError(null);
    setNotice(null);

    const removed = await runAuthAction(() =>
      authClient.organization.removeMember({
        memberIdOrEmail: member.id,
        organizationId,
      })
    );

    setPending(false);

    if (removed.error) {
      setError(removed.error);
      return;
    }

    setNotice(`${member.user.email} was removed from the workspace.`);
    await load();
  }

  async function leaveOrganization() {
    if (!window.confirm(`Leave ${organizationName}?`)) {
      return;
    }

    setPending(true);
    setError(null);
    setNotice(null);

    const left = await runAuthAction(() =>
      authClient.organization.leave({ organizationId })
    );

    if (left.error) {
      setError(left.error);
      setPending(false);
      return;
    }

    await runAuthAction(() =>
      authClient.organization.setActive({ organizationId: null })
    );

    setPending(false);
    window.location.assign('/onboarding');
  }

  async function deleteOrganization() {
    if (!window.confirm(`Delete ${organizationName}? This cannot be undone.`)) {
      return;
    }

    setPending(true);
    setError(null);
    setNotice(null);

    const deleted = await runAuthAction(() =>
      authClient.organization.delete({ organizationId })
    );

    if (deleted.error) {
      setError(deleted.error);
      setPending(false);
      return;
    }

    await runAuthAction(() =>
      authClient.organization.setActive({ organizationId: null })
    );

    setPending(false);
    window.location.assign('/onboarding');
  }

  return (
    <div className="space-y-6">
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

      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold tracking-tight">Workspace</h2>
        <form onSubmit={saveOrganizationName} className="mt-4 flex flex-wrap items-end gap-3">
          <div className="min-w-[240px] flex-1">
            <label htmlFor="organization-name" className="block text-sm font-medium text-zinc-700">
              Workspace name
            </label>
            <input
              id="organization-name"
              name="name"
              type="text"
              required
              disabled={!canUpdateOrganization}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
            />
          </div>
          {canUpdateOrganization && (
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
            >
              Save name
            </button>
          )}
        </form>
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold tracking-tight">Members</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Your role in this workspace is <span className="font-medium">{activeRole}</span>.
        </p>

        {loading ? (
          <p className="mt-4 text-sm text-zinc-500">Loading members...</p>
        ) : (
          <ul className="mt-4 divide-y divide-zinc-200">
            {members.map((member) => (
              <li key={member.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium text-zinc-900">
                    {member.user.name}
                    {member.userId === currentUserId && (
                      <span className="ml-2 text-xs font-normal text-zinc-500">you</span>
                    )}
                  </p>
                  <p className="text-xs text-zinc-500">{member.user.email}</p>
                </div>

                <div className="flex items-center gap-2">
                  {canManageMembers && member.userId !== currentUserId ? (
                    <select
                      aria-label={`Role for ${member.user.email}`}
                      value={member.role}
                      disabled={pending}
                      onChange={(event) => changeRole(member.id, event.target.value)}
                      className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium"
                    >
                      <option value="member">member</option>
                      <option value="admin">admin</option>
                      <option value="owner">owner</option>
                    </select>
                  ) : (
                    <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
                      {member.role}
                    </span>
                  )}

                  {canManageMembers && member.userId !== currentUserId && (
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => removeMember(member)}
                      className="rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold tracking-tight">Invite a teammate</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Invitation emails are off for this app. The invited person signs in with this email and
          accepts the invitation from their Invitations page.
        </p>

        {canManageInvitations ? (
          <form onSubmit={inviteMember} className="mt-4 flex flex-wrap items-end gap-3">
            <div className="min-w-[240px] flex-1">
              <label htmlFor="invite-email" className="block text-sm font-medium text-zinc-700">
                Email
              </label>
              <input
                id="invite-email"
                name="email"
                type="email"
                required
                value={inviteEmail}
                onChange={(event) => setInviteEmail(event.target.value)}
                placeholder="teammate@example.com"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="invite-role" className="block text-sm font-medium text-zinc-700">
                Role
              </label>
              <select
                id="invite-role"
                name="role"
                value={inviteRole}
                onChange={(event) => setInviteRole(event.target.value as 'owner' | 'admin' | 'member')}
                className={inputClass}
              >
                <option value="member">member</option>
                <option value="admin">admin</option>
                <option value="owner">owner</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
            >
              Send invitation
            </button>
          </form>
        ) : (
          <p className="mt-3 text-sm text-zinc-500">
            Only owners and admins can invite members.
          </p>
        )}

        <div className="mt-5">
          <h3 className="text-sm font-semibold text-zinc-900">Pending invitations</h3>
          {!canManageInvitations ? (
            <p className="mt-2 text-sm text-zinc-500">
              Only owners and admins can view pending invitations.
            </p>
          ) : invitations.length === 0 ? (
            <p className="mt-2 text-sm text-zinc-500">No pending invitations.</p>
          ) : (
            <ul className="mt-2 divide-y divide-zinc-200">
              {invitations.map((invitation) => (
                <li
                  key={invitation.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-2.5"
                >
                  <div>
                    <p className="text-sm text-zinc-900">{invitation.email}</p>
                    <p className="text-xs text-zinc-500">
                      role: {invitation.role} · status: {invitation.status}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => cancelInvitation(invitation.id)}
                    className="rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-red-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold tracking-tight text-red-700">Danger zone</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Leaving or deleting a workspace removes your access to its projects.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={pending}
            onClick={leaveOrganization}
            className="rounded-lg border border-zinc-300 px-3.5 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-50"
          >
            Leave workspace
          </button>
          {canDeleteOrganization && (
            <button
              type="button"
              disabled={pending}
              onClick={deleteOrganization}
              className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-2 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
            >
              Delete workspace
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
