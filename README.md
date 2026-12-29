<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://neon.com/brand/neon-logo-dark-color.svg">
  <source media="(prefers-color-scheme: light)" srcset="https://neon.com/brand/neon-logo-light-color.svg">
  <img width="250px" alt="Neon Logo fallback" src="https://neon.com/brand/neon-logo-dark-color.svg">
</picture>

### Teamspace: Multi-Tenant Workspaces with Managed Better Auth Organizations

A Next.js App Router project workspace app that creates a workspace during onboarding, invites teammates, assigns owner, admin, and member roles, and scopes projects to the active workspace with Managed Better Auth organizations and Postgres.

---

A multi-tenant SaaS app needs more than a user table. Each customer needs a workspace, users can belong to several workspaces, teammates join through invitations, and roles decide who can manage members and settings. The [Organization plugin](https://neon.com/docs/auth/guides/plugins/organization) in [Managed Better Auth](https://neon.com/docs/auth/overview) provides organizations, memberships, invitations, and role checks without a separate auth service.

This repository demonstrates how to build that flow:

1.  **Identity and workspaces (Managed Better Auth):** Handles email and password sign-up, email verification codes, sessions, organizations, members, and invitations. The active workspace is stored on the session as `activeOrganizationId`.
2.  **Onboarding:** Checks pending invitations before creating a personal workspace, so an invited user joins the existing workspace instead of creating another one first.
3.  **Tenant scoping (Drizzle + Postgres):** Stores projects with the active workspace ID in a `uuid` column and verifies workspace membership on the server before every read or write.
4.  **Role-based UI:** Uses `checkRolePermission()` to show member, role, invitation, and workspace controls based on the user's role in the active workspace.

Follow the full guide on [Neon: Build a multi-tenant SaaS workspace app with Managed Better Auth organizations](https://neon.com/guides/multi-tenant-workspaces-nextjs) for a step-by-step walkthrough.

## ✨ Key features

-   **Email verification with OTP:** Sign-up and sign-in require a verified email address, which the Organization plugin requires before listing or accepting invitations.
-   **Invitation-aware onboarding:** New users see pending workspace invitations before the create-workspace form.
-   **Multiple workspaces:** Users can create up to five workspaces, switch the active one from the header, and keep the current workspace active when creating another.
-   **Workspace-scoped projects:** Every project is stored with `organization_id`, and server actions check membership and filter by the active workspace.
-   **Members and roles:** Owners and admins can invite members, change roles, remove members, and cancel invitations. Members can view the member list and leave a workspace.
-   **Invitations inbox:** Signed-in users can accept or decline pending invitations from `/invitations` without going back through onboarding.
-   **Database cleanup:** A foreign key from `projects.organization_id` to `neon_auth.organization(id)` with `ON DELETE CASCADE` removes a workspace's projects when the workspace is deleted.
-   **Type-safe migrations:** Drizzle ORM defines the `projects` table and a custom migration adds the foreign key to the managed `neon_auth` schema.

## 🚀 Get started

### Prerequisites

Before you start, you'll need:

1.  A **[Neon account](https://console.neon.tech)**. Managed Better Auth is available in AWS regions only.
2.  **[Node.js](https://nodejs.org/)** (v22+) installed locally.
3.  The **Neon CLI**, installed and authenticated:

    ```bash
    npm i -g neon@latest
    neon login
    ```

### Initial setup

Clone this repository and install the dependencies.

```bash
# Clone the repository
git clone https://github.com/dhanushreddy291/multi-tenant-workspaces-nextjs.git
cd multi-tenant-workspaces-nextjs

# Install dependencies
npm install
```

### Configure Neon

Link the app directory to a new Neon project. `neon link` creates the project, writes `.neon`, and pulls the Postgres variables into `.env.local`:

```bash
neon link
```

Follow the prompts:

1.  **Organization:** Select your Neon organization.
2.  **Project:** Choose **Create new project** and name it `teamspace`.
3.  **Region:** Choose an AWS region, such as **AWS US East (Ohio)** (`aws-us-east-2`).
4.  **Setup as code:** Skip the `neon.ts` prompt. The app uses the CLI commands below.

Enable Managed Better Auth, require email verification for password sign-up, and configure the Organization plugin:

```bash
neon neon-auth enable
neon neon-auth config email-password update --enabled --require-email-verification
neon neon-auth config organization update --enabled --limit 5 --creator-role owner
neon env pull --service postgres --service auth --file .env.local
printf '\nNEON_AUTH_COOKIE_SECRET=%s\n' "$(openssl rand -base64 32)" >> .env.local
```

The commands configure the branch with:

-   Email verification required for password sign-up, using 6-digit verification codes. In development, Managed Better Auth's shared email provider sends the code. Use an email address you can access when testing. Before production, configure a [custom SMTP provider](https://neon.com/docs/auth/production-checklist#email-provider).
-   An organization limit of 5 workspaces per user and a creator role of `owner`.
-   Invitation emails left off, because `send_invitation_email` defaults to `false`. The app shows pending invitations in the UI instead.

Your `.env.local` should contain these variables, plus branch metadata variables written by the CLI:

```env
DATABASE_URL="postgresql://neondb_owner:password@ep-example-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require"
DATABASE_URL_UNPOOLED="postgresql://neondb_owner:password@ep-example.us-east-2.aws.neon.tech/neondb?sslmode=require"
NEON_AUTH_BASE_URL="https://ep-example.neonauth.us-east-2.aws.neon.tech/neondb/auth"
NEON_AUTH_COOKIE_SECRET="your-generated-cookie-secret"
```

Use `DATABASE_URL_UNPOOLED` for migrations and `DATABASE_URL` for app queries.

### Database setup

Apply the Drizzle migrations in `drizzle/`. They create the `projects` table, its workspace index, and the foreign key to `neon_auth.organization(id)` with `ON DELETE CASCADE`:

```bash
npx drizzle-kit migrate
```

The foreign key requires `neon_auth.organization` to exist, so Managed Better Auth must already be enabled.

### Run the application

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000` and run through the flows:

1.  Sign up as Alice with an email address you can access, verify the 6-digit code, and create **Alice Rivera's workspace**.
2.  Create a project named **Website redesign** on the dashboard.
3.  Open **Members**, invite Bob as **admin**, and confirm the invitation appears under **Pending invitations**.
4.  Sign up as Bob in a private window, verify the email, and accept the invitation on onboarding. Bob lands in Alice's workspace and sees **Website redesign**.
5.  As Alice, create a second workspace named **Acme Labs** from the dashboard sidebar. It appears in the switcher while Alice's workspace stays active. Switch to it, create a project, and switch back to confirm each workspace shows only its own projects.
6.  Change Bob's role from admin to member and reload his members page. As a member, he sees the member list but not role controls or pending invitations. Change him back to admin, then remove him.
7.  Invite Bob again after he creates his own workspace, and accept or decline from **Invitations**. Cancel a pending invitation from the members page and confirm it disappears.
8.  As the only owner, try **Leave workspace** to see the plugin's last-owner error. Delete a workspace and confirm its projects are removed from Postgres.

## ⚙️ How it works

### Authentication and workspaces

`lib/auth/server.ts` creates the Managed Better Auth server client, and `lib/auth/client.ts` creates the browser client. Server pages read the fresh session with `disableCookieCache: 'true'`, so email verification, workspace switches, and membership changes take effect immediately. `proxy.ts` redirects signed-out users to `/auth/sign-in`.

Creating an organization makes it active unless `keepCurrentActiveOrganization: true` is passed. Switching workspaces calls `organization.setActive()`, and the dashboard activates the first workspace when a fresh session has no active organization.

### Tenant scoping and authorization

`lib/auth/membership.ts` verifies the session and reads the user's role from `neon_auth.member` for the active workspace. Server actions in `app/actions/projects.ts` call `requireActiveMembership()` before every query and filter deletes by both project ID and active workspace ID:

```typescript
const { session, organizationId } = await requireActiveMembership();

await db.insert(projects).values({
    organizationId,
    name,
    description,
    createdBy: session.user.id,
});
```

The UI uses `checkRolePermission()` from the Organization plugin to decide which controls to show, while the plugin and server actions enforce permissions on the server.

### Invitations

Onboarding calls `listUserInvitations()` on the server and shows pending invitations before the workspace form. Accepting an invitation calls `acceptInvitation()` and then `setActive()` so the user lands in the new workspace. Members can list members but not invitations, so `WorkspaceSettings` only fetches pending invitations when the role can manage them.

### Workspace cleanup

The custom migration in `drizzle/0001_organization_fk.sql` adds the foreign key that cascades workspace deletion to projects:

```sql
ALTER TABLE "projects"
  ADD CONSTRAINT "projects_organization_id_fkey"
  FOREIGN KEY ("organization_id")
  REFERENCES "neon_auth"."organization"("id")
  ON DELETE CASCADE;
```

## 📚 Learn more

-   [Neon Guide: Build a multi-tenant SaaS workspace app with Managed Better Auth organizations](https://neon.com/guides/multi-tenant-workspaces-nextjs)
-   [Managed Better Auth Organization plugin](https://neon.com/docs/auth/guides/plugins/organization)
-   [Managed Better Auth overview](https://neon.com/docs/auth/overview)
-   [Email verification](https://neon.com/docs/auth/guides/email-verification)
-   [Next.js server SDK reference](https://neon.com/docs/auth/reference/nextjs-server)
-   [Client SDK reference](https://neon.com/docs/auth/reference/javascript-sdk)
-   [Managed Better Auth webhooks](https://neon.com/docs/auth/guides/webhooks)
-   [Branching authentication](https://neon.com/docs/auth/branching-authentication)
-   [Build a multi-tenant search app with Postgres RLS](https://neon.com/guides/multi-tenant-search-postgres-rls)
-   [neon-auth-orgs-example](https://github.com/neondatabase/neon-js/tree/main/examples/neon-auth-orgs-example)
