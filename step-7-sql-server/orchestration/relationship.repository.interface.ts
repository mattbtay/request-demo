import type { ItemRef, Relationship } from './relationship.entity.ts';

// Storage only. The rules (no cycles, one parent, both ends exist) live in
// RelationshipService, so a SQL implementation never has to re-derive them.
export interface IRelationshipRepository {
  add(row: Relationship): Promise<Relationship>;
  remove(row: Relationship): Promise<void>;
  childrenOf(parent: ItemRef): Promise<ItemRef[]>;
  parentOf(child: ItemRef): Promise<ItemRef | null>;
}
