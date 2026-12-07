# Step 2: service

Step 1 plus the place where rules live.

New file
- `request/request.service.ts`: `listRequests()` passes through. `createRequest()` applies one rule,
  "customerName is required", and throws a named `InvalidRequest` error if it fails.

Notice
- The service asks for `IRequestRepository`, the interface, not the SQL class. It cannot tell SQL Server
  from Drizzle from a fake in a test.
- The named error lets the layer above tell "bad input" from "something broke".
