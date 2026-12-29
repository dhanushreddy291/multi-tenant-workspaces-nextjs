ALTER TABLE "projects"
  ADD CONSTRAINT "projects_organization_id_fkey"
  FOREIGN KEY ("organization_id")
  REFERENCES "neon_auth"."organization"("id")
  ON DELETE CASCADE;
