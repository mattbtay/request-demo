import { refKey, sameRef, type ItemKind, type ItemRef, type Relationship } from './relationship.entity.ts';
import type { IRelationshipRepository } from './relationship.repository.interface.ts';

// How the service checks that a ref points at a real row, one function per
// kind, supplied by the composition root. The service never imports a stack.
export type ItemExists = Record<ItemKind, (id: number) => Promise<boolean>>;

export class RelationshipService {
  constructor(
    private readonly relationships: IRelationshipRepository,
    private readonly exists: ItemExists,
  ) {}

  async link(parent: ItemRef, child: ItemRef): Promise<Relationship> {
    if (sameRef(parent, child)) throw new InvalidRelationship('an item cannot be its own child');
    if (!(await this.exists[parent.kind](parent.id))) throw new ItemNotFound(parent);
    if (!(await this.exists[child.kind](child.id))) throw new ItemNotFound(child);
    if (await this.relationships.parentOf(child)) throw new InvalidRelationship(`${refKey(child)} already has a parent`);
    if (await this.isAncestor(child, parent)) throw new InvalidRelationship('linking would create a cycle');
    // NOTE: two concurrent links of one child can both pass the parentOf check.
    // In SQL that is a unique index on (child_kind, child_id); not modelled here.
    return this.relationships.add({ parent, child });
  }

  unlink(parent: ItemRef, child: ItemRef): Promise<void> {
    return this.relationships.remove({ parent, child });
  }

  childrenOf(parent: ItemRef): Promise<ItemRef[]> {
    return this.relationships.childrenOf(parent);
  }

  parentOf(child: ItemRef): Promise<ItemRef | null> {
    return this.relationships.parentOf(child);
  }

  // Walk up from `node`; true if `candidate` is somewhere above it.
  private async isAncestor(candidate: ItemRef, node: ItemRef): Promise<boolean> {
    for (let p = await this.relationships.parentOf(node); p; p = await this.relationships.parentOf(p)) {
      if (sameRef(p, candidate)) return true;
    }
    return false;
  }
}

export class InvalidRelationship extends Error {}
export class ItemNotFound extends Error {
  constructor(public readonly ref: ItemRef) {
    super(`${refKey(ref)} not found`);
  }
}
