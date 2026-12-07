# Plan after the 12-07 review (DRAFT, not final)

Status 12-07: steps 1-9 are BUILT and typecheck (orchestration and relationships un-parked at the owner's request, after logging). Nothing is meant to run; the POC is code shape only.

Source: Aman's 12-07 walkthrough of steps 1-6. Steps 1-4 accepted as the shape for the whole
codebase. Old steps 5-6 were parked, then rebuilt as steps 8-9 at the owner's request. One new step inserted, order changed.

## New step order

| Step | Folder | One idea | State |
|---|---|---|---|
| 1 | step-1-repository | table, entity, repository interface, SQL repository, **mapper file** | built |
| 2 | step-2-service | one rule in a service | built |
| 3 | step-3-controller | controller takes Express `req`/`res`; body -> `NewRequest` and entity -> JSON mappers | built |
| 4 | step-4-api | `routes` (URL + controller name only), `db/pool.ts` (opens the pool, nothing else), `index.ts` (wires in sequence, starts Express) | built |
| 5 | step-5-site-assessment | second stack, same shape, no imports between stacks | built |
| 6 | step-6-drizzle | Drizzle repository swapped in at the bootstrap; service and controller untouched. **Needs drizzle-orm 1.0 beta: stable has no SQL Server driver.** | built |
| 7 | step-7-logging | Pino in every layer: trace in repository, debug in service, info in controller | built |
| 8 | step-8-orchestration | `GET /items` over every kind; orchestrator handed one function per kind | built (owner asked to bring it back 12-07, minimum form) |
| 9 | step-9-relationships | pairs table via Drizzle, `POST /items:link`, `parent` on each list row | built |

## Decisions taken on the call (not up for re-argument)

- Controller is Express-bound. The service is the HTTP-free layer a worker or test calls.
- Routes file is a table: path, verb, controller method. No logic.
- Bootstrap lives in `index.ts`, not in a database file. `db/pool.ts` only connects.
- Shared helpers across stacks are allowed. The "import nothing" rule was over-applied.
- Orchestration and relationships come after logging (steps 8 and 9), in minimum form; Aman has not yet re-reviewed them.

## Open after the call

- **Logging:** keep Pino (the main repo's library) or re-evaluate; console only or also disk; the viewer is a separate project.
- **Permissions:** which layer. Aman leaned "lowest is safest". Architect's note: service fits best once Drizzle owns the repository and the controller is HTTP-bound. Discussion, not a decision.
- **Naming:** Aman said "work on the names" for controller/handler. Keep `controller` until he says otherwise.
- The open questions on relationships stay in README.md.

## Next review

End of day or first thing tomorrow, per Aman. Goal: agree 1-7, then plan the port into site-scope.
