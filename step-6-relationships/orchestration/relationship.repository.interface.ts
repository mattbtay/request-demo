import type { Relationship } from './relationship.entity.ts';

export interface IRelationshipRepository {
  list(): Promise<Relationship[]>;
  add(relationship: Relationship): Promise<Relationship>;
}
