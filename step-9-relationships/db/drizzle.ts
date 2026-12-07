import type sql from 'mssql';
import { drizzle } from 'drizzle-orm/node-mssql';

// Wraps the same mssql pool in Drizzle. The pool is still opened by pool.ts.
export const drizzleOver = (pool: sql.ConnectionPool) => drizzle({ client: pool });
export type Db = ReturnType<typeof drizzleOver>;
