import { int, mssqlTable, nvarchar } from 'drizzle-orm/mssql-core';

export const siteAssessments = mssqlTable('site_assessments', {
  id: int('id').identity().primaryKey(),
  customerName: nvarchar('customer_name', { length: 255 }).notNull(),
  siteName: nvarchar('site_name', { length: 255 }).notNull(),
});
