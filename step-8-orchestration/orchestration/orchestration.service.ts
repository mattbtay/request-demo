import type { Logger } from '../logging/logger.ts';
import type { Item, ItemKind, ItemSources } from './item.ts';

// Above the stacks. The only code that knows there is more than one kind.
export class OrchestrationService {
  constructor(private readonly sources: ItemSources, private readonly log: Logger) {}

  async listItems(): Promise<Item[]> {
    this.log.debug('list every kind');
    const kinds = Object.keys(this.sources) as ItemKind[];
    const perKind = await Promise.all(kinds.map(kind => this.sources[kind]()));
    return perKind.flat();
  }
}
