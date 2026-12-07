# Step 1: repository

The smallest thing that can read and write one request.

New files
- `sql/requests.sql`: the table. An id the database assigns, a customer name, a project name.
- `request/request.entity.ts`: the same three fields in TypeScript. `NewRequest` is a request before it has an id.
- `request/request.repository.interface.ts`: the promise. Something can `list()` requests and `create()` one.
- `request/request.mapper.ts`: row in, entity out. The one place snake_case meets camelCase.
- `request/request.repository.ts`: the SQL Server queries that keep the promise.

Notice
- The repository is handed its connection pool through the constructor. It never opens one.
- Everything above this layer will depend on the interface, not on this SQL class.
