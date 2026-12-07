# request-poc

Bottom-up POC for Site Scope 2.0 (#1065). Each step folder is the previous one plus one idea.
Nothing is shared between step folders; copy forward and diff to see what a step adds.

| Step | Adds |
|---|---|
| 1 repository | table, entity, repository interface, SQL Server repository, row mapper file |
| 2 service | one rule (`customerName is required`), one typed error |
| 3 controller | Express-bound controller; `fromBody` and `toJson` mappers |
| 4 api | routes file (path + controller method only), `db/pool.ts`, `index.ts` bootstrap |
| 5 site-assessment | second stack, same shape, zero imports between the two stacks |
| 6 drizzle | `drizzle-orm/node-mssql` repositories swapped in at the bootstrap; services, controllers, routes untouched |
| 7 logging | pino; one child logger per layer, injected; trace in repository, debug in service, info in controller |
| 8 orchestration | `GET /items`: one list over every kind. Orchestrator is handed one list function per kind by `index.ts`; imports no stack |
| 9 relationships | `item_relationships` pairs table (Drizzle), `POST /items:link`, each list row carries `parent` or null |

Nothing here is meant to run. The point is the shape and organisation of the code.
`npm run typecheck` is the only script and covers every step.

Rules kept from the 12-04 and 12-07 reviews:
- request and site assessment are individual things; a site assessment can exist with no request;
- each layer knows only the one below it; the service is the HTTP-free layer;
- `index.ts` is the only file that writes `new`; `db/pool.ts` only opens the pool;
- mappers are their own files; shared helpers across stacks are allowed;
- routes follow the Google API Design Guide (AIP): plural collections, standard methods, `:verb` custom methods; mounted on `/api` and `/api/v1`.

Not decided, for Aman:
- copying shared fields (customer name) when linking: UI prefill, or the orchestrator;
- "linked" peers vs parent/child only (today: parent/child only);
- rules on a link (self-link, missing item, second parent, cycle): none yet;
- deleting an item that has children;
- which layer holds permissions (controller, service, repository);
- logging: keep pino; console only or also disk; the viewer is a separate project.
No tenancy, no transaction (nothing writes to two tables in one action).

Drizzle note: stable drizzle-orm (0.45) has no SQL Server driver. Step 6 uses `drizzle-orm@1.0.0-beta`,
which ships `node-mssql`. The beta pins an older `@types/mssql`, installed with `--legacy-peer-deps`.
