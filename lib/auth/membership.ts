import { sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth/server';

export async function requireSession() {
  const { data: session } = await auth.getSession({
    query: { disableCookieCache: 'true' },
  });

  if (!session?.user) {
    throw new Error('You must be signed in.');
  }

  return session;
}

export async function getMembershipRole(userId: string, organizationId: string) {
  const result = await db.execute(sql`
    select role
    from neon_auth.member
    where "userId" = ${userId}
      and "organizationId" = ${organizationId}
    limit 1
  `);

  const row = result.rows[0] as { role?: string } | undefined;
  return row?.role ?? null;
}

export async function requireActiveMembership() {
  const session = await requireSession();
  const organizationId = session.session.activeOrganizationId;

  if (!organizationId) {
    throw new Error('Select a workspace first.');
  }

  const role = await getMembershipRole(session.user.id, organizationId);

  if (!role) {
    throw new Error('You are not a member of the active workspace.');
  }

  return { session, organizationId, role };
}
