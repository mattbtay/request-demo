import type { Item, ItemKind, ItemSources } from './item.ts';

// Above the stacks. The only code that knows there is more than one kind.
export class OrchestrationService {
  constructor(private readonly sources: ItemSources) {}

  async listItems(): Promise<Item[]> {
    const kinds = Object.keys(this.sources) as ItemKind[];
    const perKind = await Promise.all(kinds.map(kind => this.sources[kind]()));
    return perKind.flat();
  }
}
