// The ONLY place two items are connected. Neither main table has a column
// for this. One table, rows not columns: a third kind is a new string, not a
// new table or a new column.
export type ItemKind = 'request' | 'site-assessment';

export interface ItemRef {
  kind: ItemKind;
  id: number;
}

export interface Relationship {
  parent: ItemRef;
  child: ItemRef;
}

export const sameRef = (a: ItemRef, b: ItemRef) => a.kind === b.kind && a.id === b.id;
export const refKey = (r: ItemRef) => `${r.kind}:${r.id}`;
