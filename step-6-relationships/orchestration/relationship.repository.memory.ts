import { sameRef, type ItemRef, type Relationship } from './relationship.entity.ts';
import type { IRelationshipRepository } from './relationship.repository.interface.ts';

export class InMemoryRelationshipRepository implements IRelationshipRepository {
  private rows: Relationship[] = [];

  async add(row: Relationship): Promise<Relationship> {
    this.rows.push(row);
    return row;
  }

  async remove(row: Relationship): Promise<void> {
    this.rows = this.rows.filter(r => !(sameRef(r.parent, row.parent) && sameRef(r.child, row.child)));
  }

  async childrenOf(parent: ItemRef): Promise<ItemRef[]> {
    return this.rows.filter(r => sameRef(r.parent, parent)).map(r => r.child);
  }

  async parentOf(child: ItemRef): Promise<ItemRef | null> {
    return this.rows.find(r => sameRef(r.child, child))?.parent ?? null;
  }
}
