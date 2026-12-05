import sql from 'mssql';
import type { ItemRef, Relationship } from './relationship.entity.ts';
import type { IRelationshipRepository } from './relationship.repository.interface.ts';
import type { Queryable } from '../db/queryable.ts';

interface Row { parent_kind: ItemRef['kind']; parent_id: number; child_kind: ItemRef['kind']; child_id: number }

const bind = (q: sql.Request, prefix: string, r: ItemRef) =>
  q.input(`${prefix}Kind`, sql.NVarChar(50), r.kind).input(`${prefix}Id`, sql.Int, r.id);

export class SqlRelationshipRepository implements IRelationshipRepository {
  constructor(private readonly db: Queryable) {}

  async add(row: Relationship): Promise<Relationship> {
    const q = bind(bind(this.db.request(), 'parent', row.parent), 'child', row.child);
    // The unique index on (child_kind, child_id) refuses a second parent even
    // when two callers pass RelationshipService's check at the same moment.
    await q.query(`INSERT INTO item_relationships (parent_kind, parent_id, child_kind, child_id)
                   VALUES (@parentKind, @parentId, @childKind, @childId)`);
    return row;
  }

  async remove(row: Relationship): Promise<void> {
    const q = bind(bind(this.db.request(), 'parent', row.parent), 'child', row.child);
    await q.query(`DELETE FROM item_relationships
                   WHERE parent_kind = @parentKind AND parent_id = @parentId
                     AND child_kind = @childKind AND child_id = @childId`);
  }

  async childrenOf(parent: ItemRef): Promise<ItemRef[]> {
    const r = await bind(this.db.request(), 'parent', parent)
      .query<Row>(`SELECT child_kind, child_id FROM item_relationships
                   WHERE parent_kind = @parentKind AND parent_id = @parentId ORDER BY id`);
    return r.recordset.map(x => ({ kind: x.child_kind, id: x.child_id }));
  }

  async parentOf(child: ItemRef): Promise<ItemRef | null> {
    const r = await bind(this.db.request(), 'child', child)
      .query<Row>(`SELECT parent_kind, parent_id FROM item_relationships
                   WHERE child_kind = @childKind AND child_id = @childId`);
    const x = r.recordset[0];
    return x ? { kind: x.parent_kind, id: x.parent_id } : null;
  }
}
