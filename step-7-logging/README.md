# Step 7: logging

Step 6 plus a logger in every layer.

New file
- `logging/logger.ts`: creates the pino root. Level from `LOG_LEVEL` (default `info`), pretty-printed
  outside production.

Changed
- Every Drizzle repository, service and controller takes a `Logger` as its last constructor argument.
  Repository logs at `trace` (each query), service at `debug` (each call, with input), controller at `info`
  (each HTTP call, and each 400).
- `index.ts`: creates the root and passes `log.child({ layer, kind })` to each `new`.

Notice
- The logger is injected like any other dependency. Every line carries `layer` and `kind`, so a viewer
  can filter by either.
- Open for Aman: keep pino, console only or also disk, and the viewer (a separate project).
