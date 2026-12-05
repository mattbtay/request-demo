import sql from 'mssql';
import type { SiteAssessment, NewSiteAssessment, SiteAssessmentChanges } from './site-assessment.entity.ts';
import type { DatabaseSiteAssessment } from './site-assessment.model.ts';
import type { ISiteAssessmentRepository } from './site-assessment.repository.interface.ts';
import { toSiteAssessment } from './site-assessment.mapper.ts';
import type { Queryable } from '../db/queryable.ts';

const COLUMNS = 'id, customer_name, site_name, assessed_by, created_at';
const OUT = COLUMNS.replace(/, /g, ', INSERTED.');

export class SqlSiteAssessmentRepository implements ISiteAssessmentRepository {
  constructor(private readonly db: Queryable) {}

  async findById(id: number): Promise<SiteAssessment | null> {
    const r = await this.db.request().input('id', sql.Int, id)
      .query<DatabaseSiteAssessment>(`SELECT ${COLUMNS} FROM site_assessments WHERE id = @id`);
    return r.recordset[0] ? toSiteAssessment(r.recordset[0]) : null;
  }

  async list(): Promise<SiteAssessment[]> {
    const r = await this.db.request()
      .query<DatabaseSiteAssessment>(`SELECT ${COLUMNS} FROM site_assessments ORDER BY created_at`);
    return r.recordset.map(toSiteAssessment);
  }

  async create(input: NewSiteAssessment): Promise<SiteAssessment> {
    const r = await this.db.request()
      .input('customerName', sql.NVarChar(255), input.customerName)
      .input('siteName', sql.NVarChar(255), input.siteName)
      .input('assessedBy', sql.NVarChar(255), input.assessedBy)
      .query<DatabaseSiteAssessment>(
        `INSERT INTO site_assessments (customer_name, site_name, assessed_by)
         OUTPUT INSERTED.${OUT}
         VALUES (@customerName, @siteName, @assessedBy)`,
      );
    return toSiteAssessment(r.recordset[0]);
  }

  async update(id: number, changes: SiteAssessmentChanges): Promise<SiteAssessment> {
    const sets: string[] = [];
    const q = this.db.request().input('id', sql.Int, id);
    if ('customerName' in changes) { sets.push('customer_name = @customerName'); q.input('customerName', sql.NVarChar(255), changes.customerName); }
    if ('siteName' in changes) { sets.push('site_name = @siteName'); q.input('siteName', sql.NVarChar(255), changes.siteName); }
    if (!sets.length) return (await this.findById(id))!;
    const r = await q.query<DatabaseSiteAssessment>(
      `UPDATE site_assessments SET ${sets.join(', ')} OUTPUT INSERTED.${OUT} WHERE id = @id`,
    );
    if (!r.recordset[0]) throw new Error(`site assessment ${id} not found`);
    return toSiteAssessment(r.recordset[0]);
  }

  async delete(id: number): Promise<void> {
    await this.db.request().input('id', sql.Int, id).query('DELETE FROM site_assessments WHERE id = @id');
  }
}
