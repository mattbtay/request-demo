import type { Logger } from '../logging/logger.ts';
import type { Item, ItemKind, ItemRef, ItemSources } from './item.ts';
import type { IRelationshipRepository } from './relationship.repository.interface.ts';

export class OrchestrationService {
  constructor(
    private readonly sources: ItemSources,
    private readonly relationships: IRelationshipRepository,
    private readonly log: Logger,
  ) {}

  // Connect two items that already exist, either kind on either side. No rules yet.
  link(parent: ItemRef, child: ItemRef): Promise<void> {
    this.log.debug({ parent, child }, 'link');
    return this.relationships.add({ parent, child });
  }

  async listItems(): Promise<Item[]> {
    this.log.debug('list every kind, with parents');
    const rels = await this.relationships.list();
    const parentOf = (ref: ItemRef) =>
      rels.find(r => r.child.kind === ref.kind && r.child.id === ref.id)?.parent ?? null;

    const kinds = Object.keys(this.sources) as ItemKind[];
    const perKind = await Promise.all(kinds.map(kind => this.sources[kind]()));
    return perKind.flat().map(item => ({ ...item, parent: parentOf(item) }));
  }
}
