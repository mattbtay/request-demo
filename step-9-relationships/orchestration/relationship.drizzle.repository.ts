import type { Db } from '../db/drizzle.ts';
import type { Logger } from '../logging/logger.ts';
import type { ItemKind } from './item.ts';
import type { Relationship } from './relationship.entity.ts';
import type { IRelationshipRepository } from './relationship.repository.interface.ts';
import { itemRelationships } from './relationship.schema.ts';

export class DrizzleRelationshipRepository implements IRelationshipRepository {
  constructor(private readonly db: Db, private readonly log: Logger) {}

  async list(): Promise<Relationship[]> {
    this.log.trace('select all');
    const rows = await this.db.select().from(itemRelationships);
    return rows.map(r => ({
      parent: { kind: r.parentKind as ItemKind, id: r.parentId },
      child: { kind: r.childKind as ItemKind, id: r.childId },
    }));
  }

  async add(rel: Relationship): Promise<void> {
    this.log.trace({ rel }, 'insert');
    await this.db.insert(itemRelationships).values({
      parentKind: rel.parent.kind, parentId: rel.parent.id,
      childKind: rel.child.kind, childId: rel.child.id,
    });
  }
}
