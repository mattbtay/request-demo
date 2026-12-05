export type ItemKind = 'request' | 'site-assessment';

export interface ItemRef {
  kind: ItemKind;
  id: number;
}

// A row on the list screen: every item of every kind, and its parent if it has one.
export interface Item {
  ref: ItemRef;
  title: string;
  parent: ItemRef | null;
}

export type ItemSources = Record<ItemKind, () => Promise<Omit<Item, 'parent'>[]>>;
