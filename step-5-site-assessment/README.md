# Step 5: second stack

Step 4 plus site assessments, built exactly the same way.

New files
- `sql/site_assessments.sql`: its own table. Its own `customer_name`; nothing shared with requests.
- `site-assessment/`: entity, mapper, repository interface, repository, service (`siteName is required`),
  http mapper, controller. The same seven shapes as `request/`.
- `routes/site-assessments.route.ts`: `GET` and `POST /site-assessments`.

Changed
- `index.ts`: builds the second stack beside the first and mounts both routers.

Notice
- `request/` and `site-assessment/` never import from each other. `index.ts` is the only file that sees both.
- A site assessment can exist with no request. That is why it carries its own customer name.
