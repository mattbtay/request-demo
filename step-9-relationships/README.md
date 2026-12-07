# Step 9: relationships

Step 8 plus "this belongs to that", stored in a third table neither main table knows about.

New files
- `sql/item_relationships.sql`: parent kind, parent id, child kind, child id. No foreign keys, no primary
  key, no uniqueness. Deliberately bare.
- `orchestration/relationship.entity.ts`: `{ parent, child }`, each a kind and an id.
- `orchestration/relationship.repository.interface.ts`: `list()` and `add()`.
- `orchestration/relationship.schema.ts`, `orchestration/relationship.drizzle.repository.ts`: the table for
  Drizzle and the repository that keeps the promise.

Changed
- `orchestration/item.ts`: a list row gains `parent: ItemRef | null`. Stacks still hand over rows without it.
- `orchestration/orchestration.service.ts`: takes the relationship repository; `link(parent, child)` writes one
  row; `listItems()` fills in each row's parent.
- `orchestration/orchestration.controller.ts`, `routes/items.route.ts`: `POST /items:link`, the AIP custom
  method. A regex route because Express reads a bare `:link` as a URL parameter.
- `index.ts`: passes the relationship repository to the orchestrator.

Notice
- `request/` and `site-assessment/` are untouched. Connecting two things is not either thing's business.
- No rules on a link: self-link, two parents, missing ids and cross-customer links are all accepted today.
  Which rules we want, and whether they live in code or the table, is the question for Aman.
