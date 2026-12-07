// One row on the "everything" list. A new kind is one more string here
// and one more entry in index.ts. No existing stack changes.
export type ItemKind = 'request' | 'site-assessment';

export interface Item {
  kind: ItemKind;
  id: number;
  title: string;
}

// One function per kind that fetches that kind's rows. index.ts supplies them,
// so this folder imports nothing from request/ or site-assessment/.
export type ItemSources = Record<ItemKind, () => Promise<Item[]>>;
