'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { authClient } from '@/lib/auth/client';
import { runAuthAction } from '@/lib/auth/run';

type Organization = { id: string; name: string; slug: string };

export function WorkspaceSwitcher({
  organizations,
  activeOrganizationId,
}: {
  organizations: Organization[];
  activeOrganizationId: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function switchWorkspace(organizationId: string) {
    if (organizationId === activeOrganizationId) {
      return;
    }

    setPending(true);
    const result = await runAuthAction(() =>
      authClient.organization.setActive({ organizationId })
    );
    setPending(false);

    if (result.error) {
      window.alert(result.error);
      return;
    }

    router.refresh();
  }

  return (
    <select
      aria-label="Active workspace"
      value={activeOrganizationId}
      disabled={pending}
      onChange={(event) => switchWorkspace(event.target.value)}
      className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-50"
    >
      {organizations.map((organization) => (
        <option key={organization.id} value={organization.id}>
          {organization.name}
        </option>
      ))}
    </select>
  );
}
