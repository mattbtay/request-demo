# request-poc

Bottom-up POC for #1065 (Aman, 2026-12-04). Each step folder is the previous
step plus one layer, so `diff -r step-N step-N+1` shows exactly what a layer adds.

    npm run step-1    request repository: entity + contract + in-memory store
    npm run step-2    + request service (rules, typed errors)
    npm run step-3    + request controller (no Express; returns { status, body })
    npm run step-4    + site-assessment stack, same three layers, imports nothing from request/
    npm run step-5    + orchestration service above both: compound create, all or nothing, and the
                        controller that decides compound-vs-simple
    npm run step-6    + relationship table (one table, parent/child by {kind,id}) and the list derived from it
    npm run step-7    + SQL Server: a *.repository.sql.ts beside every in-memory store (mssql, parameterized),
                        IIntakeTransaction with Sql (BEGIN/COMMIT/ROLLBACK) and InMemory (snapshot/restore)
                        implementations, db/database.ts as the composition root, sql/001_tables.sql
    npm run step-7:sql  the same scenario against a real SQL Server (DB_HOST/DB_USER/DB_PASSWORD/DB_NAME)
    npm run typecheck   tsc over every step

Rules kept throughout:
- a main table knows nothing about any other main table;
- only the orchestration layer knows more than one stack, and it talks to services, never repositories;
- relationships live in one table of their own; the list screen is DERIVED (no parent row = top level),
  nothing is copied into a list table;
- the orchestrator's `transaction.run(scope => ...)` is the transaction boundary (steps 5-6 approximated it
  with an undo stack; step 7 makes it a seam with a SQL and an in-memory implementation);
- a repository is built over a `Queryable` (pool or transaction), so the same class serves both.

Not decided, for Aman:
- deleting a request that has children: cascade, refuse, or promote the children;
- the compound intake shape (today: a request plus `siteName`; the creator becomes the assessor).
No Drizzle, no tenancy.
