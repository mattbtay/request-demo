import sql from 'mssql';
import type { ItemKind } from './item.ts';
import type { Relationship } from './relationship.entity.ts';
import type { IRelationshipRepository } from './relationship.repository.interface.ts';

interface Row { parent_kind: ItemKind; parent_id: number; child_kind: ItemKind; child_id: number }

export class RelationshipRepository implements IRelationshipRepository {
  constructor(private readonly pool: sql.ConnectionPool) {}

  async list(): Promise<Relationship[]> {
    const result = await this.pool.request()
      .query<Row>('SELECT parent_kind, parent_id, child_kind, child_id FROM item_relationships');
    return result.recordset.map(r => ({
      parent: { kind: r.parent_kind, id: r.parent_id },
      child: { kind: r.child_kind, id: r.child_id },
    }));
  }

  async add(rel: Relationship): Promise<Relationship> {
    await this.pool.request()
      .input('parentKind', sql.NVarChar(50), rel.parent.kind)
      .input('parentId', sql.Int, rel.parent.id)
      .input('childKind', sql.NVarChar(50), rel.child.kind)
      .input('childId', sql.Int, rel.child.id)
      .query(`INSERT INTO item_relationships (parent_kind, parent_id, child_kind, child_id)
              VALUES (@parentKind, @parentId, @childKind, @childId)`);
    return rel;
  }
}
