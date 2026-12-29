'use server';

import { revalidatePath } from 'next/cache';
import { and, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { projects } from '@/lib/db/schema';
import { requireActiveMembership } from '@/lib/auth/membership';

export type ProjectFormState = { error: string | null };

export async function createProject(
  _prevState: ProjectFormState,
  formData: FormData
): Promise<ProjectFormState> {
  const { session, organizationId } = await requireActiveMembership();

  const name = String(formData.get('name') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim();

  if (!name) {
    return { error: 'Project name is required.' };
  }

  await db.insert(projects).values({
    organizationId,
    name,
    description,
    createdBy: session.user.id,
  });

  revalidatePath('/dashboard');
  return { error: null };
}

export async function deleteProject(formData: FormData) {
  const { organizationId } = await requireActiveMembership();
  const projectId = String(formData.get('projectId') ?? '');

  if (!projectId) {
    return;
  }

  await db
    .delete(projects)
    .where(and(eq(projects.id, projectId), eq(projects.organizationId, organizationId)));

  revalidatePath('/dashboard');
}
