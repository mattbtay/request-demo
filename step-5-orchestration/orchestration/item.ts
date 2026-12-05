// A row on the list screen. Each kind is an individual thing with its own
// stack; a new kind is a new string here and one more entry in ItemSources.
export type ItemKind = 'request' | 'site-assessment';

export interface ItemRef {
  kind: ItemKind;
  id: number;
}

export interface Item {
  ref: ItemRef;
  title: string;
}

// How the orchestration layer reads each kind, supplied by database.ts.
// The orchestrator imports nothing from any stack.
export type ItemSources = Record<ItemKind, () => Promise<Item[]>>;
