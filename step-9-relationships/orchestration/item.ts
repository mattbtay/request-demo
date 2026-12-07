export type ItemKind = 'request' | 'site-assessment';

export interface ItemRef {
  kind: ItemKind;
  id: number;
}

// What a stack hands over: who the item is and what to call it.
export interface ItemSummary extends ItemRef {
  title: string;
}

// One row on the "everything" list: every item of every kind, plus its parent if it has one.
export interface Item extends ItemSummary {
  parent: ItemRef | null;
}

export type ItemSources = Record<ItemKind, () => Promise<ItemSummary[]>>;
