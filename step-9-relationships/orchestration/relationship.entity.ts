import type { ItemRef } from './item.ts';

// The only place two items are connected. No main table has a column for it.
export interface Relationship {
  parent: ItemRef;
  child: ItemRef;
}
