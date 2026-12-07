# Step 8: orchestration

Step 7 plus one list over every kind: `GET /api/items`.

New files
- `orchestration/item.ts`: one list row is `kind`, `id`, `title`. `ItemSources` is one fetch function per kind;
  the `Record<ItemKind, …>` type means the typecheck fails if a kind is added and not wired.
- `orchestration/orchestration.service.ts`: calls every kind's function, flattens the results.
- `orchestration/orchestration.controller.ts`: `GET` handler returning the list.
- `routes/items.route.ts`: `GET /items`.

Changed
- `index.ts`: builds the two fetch functions from the existing services (this is where a request or an
  assessment becomes a list row) and hands them to the orchestrator.

Notice
- `orchestration/` imports nothing from `request/` or `site-assessment/`.
- A new kind is one string in `ItemKind`, its own folder, and one entry in `index.ts`.
