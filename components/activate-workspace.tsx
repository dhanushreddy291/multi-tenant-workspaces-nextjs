'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { authClient } from '@/lib/auth/client';
import { runAuthAction } from '@/lib/auth/run';

export function ActivateWorkspace({ organizationId }: { organizationId: string }) {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    async function activate() {
      await runAuthAction(() =>
        authClient.organization.setActive({ organizationId })
      );

      if (!cancelled) {
        router.refresh();
      }
    }

    activate();

    return () => {
      cancelled = true;
    };
  }, [organizationId, router]);

  return (
    <main className="flex min-h-screen items-center justify-center text-sm text-zinc-500">
      Opening your workspace...
    </main>
  );
}
