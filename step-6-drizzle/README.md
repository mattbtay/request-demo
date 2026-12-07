# Step 6: Drizzle

Step 5 with the hand-written SQL replaced by Drizzle. Nothing above the repository changes.

New files
- `db/drizzle.ts`: wraps the same pool in Drizzle.
- `request/request.schema.ts`, `site-assessment/site-assessment.schema.ts`: each table described to Drizzle.
  Column names are camelCase here, so the row mapper is no longer needed on this path.
- `request/request.drizzle.repository.ts`, `site-assessment/site-assessment.drizzle.repository.ts`:
  same repository interfaces, no SQL strings. `insert().output()` is `OUTPUT INSERTED.*`.

Changed
- `index.ts`: two import lines and two `new` lines. Services, controllers, routes untouched.
- The step 1 SQL repositories stay on disk for comparison. They are not wired.

Notice
- Stable drizzle-orm (0.45) has no SQL Server driver. This uses `drizzle-orm@1.0.0-beta` (`node-mssql`),
  installed with `--legacy-peer-deps` because the beta pins an older `@types/mssql`. Decision for Aman.
