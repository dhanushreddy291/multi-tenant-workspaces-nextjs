import Link from 'next/link';
import { signOut } from '@/app/actions/auth';
import { WorkspaceSwitcher } from '@/components/workspace-switcher';

type Organization = { id: string; name: string; slug: string };

export function WorkspaceHeader({
  organizations,
  activeOrganizationId,
  userEmail,
}: {
  organizations: Organization[];
  activeOrganizationId: string;
  userEmail: string;
}) {
  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-sm font-bold text-emerald-600"
          >
            T
          </Link>
          <WorkspaceSwitcher
            organizations={organizations}
            activeOrganizationId={activeOrganizationId}
          />
        </div>

        <nav className="flex items-center gap-4 text-sm text-zinc-600">
          <Link href="/dashboard" className="hover:text-zinc-900">
            Projects
          </Link>
          <Link href="/dashboard/members" className="hover:text-zinc-900">
            Members
          </Link>
          <Link href="/invitations" className="hover:text-zinc-900">
            Invitations
          </Link>
          <span className="hidden text-zinc-500 sm:inline">{userEmail}</span>
          <form action={signOut}>
            <button type="submit" className="font-medium text-zinc-900 hover:underline">
              Sign out
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
