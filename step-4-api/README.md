# Step 4: API and bootstrap

Step 3 plus the server shape: routes, the connection, and the bootstrap that builds everything in order.

New files
- `routes/requests.route.ts`: path and verb to controller method. Nothing else. `GET /requests` (List),
  `POST /requests` (Create), per the Google API Design Guide.
- `db/pool.ts`: opens the SQL Server pool from env vars. Builds nothing else.
- `index.ts`: the bootstrap. Pool, repository, service, controller, routes, listen. The only file that writes `new`.

Notice
- Read `index.ts` top to bottom: each line needs what the line above made.
- Routers are mounted on both `/api` and `/api/v1`, as the main repo does.
- Not meant to run. The shape is the point.
