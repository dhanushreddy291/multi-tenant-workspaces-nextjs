import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-12">
      <div className="w-full max-w-xl rounded-2xl border border-zinc-200 bg-white p-10 shadow-sm">
        <h1 className="text-3xl font-semibold tracking-tight">
          Teamspace: multi-tenant workspaces on Neon
        </h1>
        <p className="mt-3 text-base leading-7 text-zinc-600">
          Create workspaces, invite teammates, assign roles, and keep every project scoped to the
          active workspace.
        </p>
        <div className="mt-7 flex gap-3">
          <Link
            href="/auth/sign-up"
            className="rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800"
          >
            Create an account
          </Link>
          <Link
            href="/auth/sign-in"
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
          >
            Sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
