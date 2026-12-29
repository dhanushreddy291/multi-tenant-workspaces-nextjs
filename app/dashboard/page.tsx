import { desc, eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { deleteProject } from '@/app/actions/projects';
import { ActivateWorkspace } from '@/components/activate-workspace';
import { CreateProjectForm } from '@/components/create-project-form';
import { CreateWorkspaceForm } from '@/components/create-workspace-form';
import { WorkspaceHeader } from '@/components/workspace-header';
import { auth } from '@/lib/auth/server';
import { db } from '@/lib/db';
import { projects } from '@/lib/db/schema';

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center text-sm text-zinc-500">
          Loading workspace...
        </main>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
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

  const projectRows = await db
    .select()
    .from(projects)
    .where(eq(projects.organizationId, activeOrganizationId))
    .orderBy(desc(projects.createdAt));

  return (
    <div className="min-h-screen">
      <WorkspaceHeader
        organizations={orgs.map((org) => ({ id: org.id, name: org.name, slug: org.slug }))}
        activeOrganizationId={activeOrganizationId}
        userEmail={session.user.email}
      />

      <main className="mx-auto max-w-5xl px-4 py-8">
        <p className="text-sm font-medium text-emerald-700">Active workspace</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          {activeOrganization.name}
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Projects below are filtered by this workspace&apos;s ID.
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_280px]">
          <div className="space-y-6">
            <CreateProjectForm />

            <section>
              <h2 className="text-base font-semibold tracking-tight">Projects</h2>
              {projectRows.length === 0 ? (
                <p className="mt-3 rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-sm text-zinc-600">
                  No projects in this workspace yet. Create one above.
                </p>
              ) : (
                <ul className="mt-3 space-y-3">
                  {projectRows.map((project) => (
                    <li
                      key={project.id}
                      className="flex items-start justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm"
                    >
                      <div>
                        <p className="text-sm font-semibold text-zinc-900">{project.name}</p>
                        {project.description && (
                          <p className="mt-1 text-sm text-zinc-600">{project.description}</p>
                        )}
                        <p className="mt-2 text-xs text-zinc-500">
                          Created {project.createdAt.toLocaleDateString()}
                        </p>
                      </div>
                      <form action={deleteProject}>
                        <input type="hidden" name="projectId" value={project.id} />
                        <button
                          type="submit"
                          className="rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                        >
                          Delete
                        </button>
                      </form>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <aside className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold tracking-tight">Add a workspace</h2>
            <p className="mt-1 text-sm text-zinc-600">
              Create another workspace without switching away from {activeOrganization.name}.
            </p>
            <div className="mt-4">
              <CreateWorkspaceForm />
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
