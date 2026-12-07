# Step 3: controller

Step 2 plus the piece that speaks HTTP.

New files
- `request/request.http.mapper.ts`: `fromBody()` turns whatever the client sent into a `NewRequest`;
  `toJson()` turns an entity into the response shape. Identical today, named so it stays a decision.
- `request/request.controller.ts`: one method per route. Takes Express `req` and `res`, calls the service,
  writes a status code and JSON. `InvalidRequest` becomes a 400; anything else is rethrown.

Notice
- Bound to Express on purpose (Aman, 12-07): a controller that returns status codes is already HTTP-shaped.
- HTTP stops here. The service has never heard of a status code.
- Methods are arrow functions so a route can pass `controller.list` by reference.
