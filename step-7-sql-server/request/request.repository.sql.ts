import sql from 'mssql';
import type { Request, NewRequest, RequestChanges } from './request.entity.ts';
import type { DatabaseRequest } from './request.model.ts';
import type { IRequestRepository } from './request.repository.interface.ts';
import { toRequest } from './request.mapper.ts';
import type { Queryable } from '../db/queryable.ts';

const COLUMNS = 'id, customer_name, project_name, created_by, created_at';

// One parameterized statement per method. Same contract as the in-memory
// store; nothing above this file can tell them apart.
export class SqlRequestRepository implements IRequestRepository {
  constructor(private readonly db: Queryable) {}

  async findById(id: number): Promise<Request | null> {
    const r = await this.db.request().input('id', sql.Int, id)
      .query<DatabaseRequest>(`SELECT ${COLUMNS} FROM requests WHERE id = @id`);
    return r.recordset[0] ? toRequest(r.recordset[0]) : null;
  }

  async list(): Promise<Request[]> {
    const r = await this.db.request()
      .query<DatabaseRequest>(`SELECT ${COLUMNS} FROM requests ORDER BY created_at`);
    return r.recordset.map(toRequest);
  }

  async create(input: NewRequest): Promise<Request> {
    const r = await this.db.request()
      .input('customerName', sql.NVarChar(255), input.customerName)
      .input('projectName', sql.NVarChar(255), input.projectName)
      .input('createdBy', sql.NVarChar(255), input.createdBy)
      .query<DatabaseRequest>(
        `INSERT INTO requests (customer_name, project_name, created_by)
         OUTPUT INSERTED.${COLUMNS.replace(/, /g, ', INSERTED.')}
         VALUES (@customerName, @projectName, @createdBy)`,
      );
    return toRequest(r.recordset[0]);
  }

  async update(id: number, changes: RequestChanges): Promise<Request> {
    const sets: string[] = [];
    const q = this.db.request().input('id', sql.Int, id);
    if ('customerName' in changes) { sets.push('customer_name = @customerName'); q.input('customerName', sql.NVarChar(255), changes.customerName); }
    if ('projectName' in changes) { sets.push('project_name = @projectName'); q.input('projectName', sql.NVarChar(255), changes.projectName); }
    if (!sets.length) return (await this.findById(id))!;
    const r = await q.query<DatabaseRequest>(
      `UPDATE requests SET ${sets.join(', ')}
       OUTPUT INSERTED.${COLUMNS.replace(/, /g, ', INSERTED.')}
       WHERE id = @id`,
    );
    if (!r.recordset[0]) throw new Error(`request ${id} not found`);
    return toRequest(r.recordset[0]);
  }

  async delete(id: number): Promise<void> {
    await this.db.request().input('id', sql.Int, id).query('DELETE FROM requests WHERE id = @id');
  }
}
