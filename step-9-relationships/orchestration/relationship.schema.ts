import { int, mssqlTable, nvarchar } from 'drizzle-orm/mssql-core';

// Mirrors sql/item_relationships.sql. No foreign keys: either side can be any main table.
export const itemRelationships = mssqlTable('item_relationships', {
  parentKind: nvarchar('parent_kind', { length: 50 }).notNull(),
  parentId: int('parent_id').notNull(),
  childKind: nvarchar('child_kind', { length: 50 }).notNull(),
  childId: int('child_id').notNull(),
});
