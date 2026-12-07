import { int, mssqlTable, nvarchar } from 'drizzle-orm/mssql-core';

// The table, described to Drizzle. Mirrors sql/requests.sql.
export const requests = mssqlTable('requests', {
  id: int('id').identity().primaryKey(),
  customerName: nvarchar('customer_name', { length: 255 }).notNull(),
  projectName: nvarchar('project_name', { length: 255 }).notNull(),
});
