import sql from 'mssql';
import type { NewSiteAssessment, SiteAssessment } from './site-assessment.entity.ts';
import type { ISiteAssessmentRepository } from './site-assessment.repository.interface.ts';

interface Row { id: number; customer_name: string; site_name: string }
const toSiteAssessment = (r: Row): SiteAssessment => ({ id: r.id, customerName: r.customer_name, siteName: r.site_name });

export class SiteAssessmentRepository implements ISiteAssessmentRepository {
  constructor(private readonly pool: sql.ConnectionPool) {}

  async list(): Promise<SiteAssessment[]> {
    const result = await this.pool.request().query<Row>('SELECT id, customer_name, site_name FROM site_assessments');
    return result.recordset.map(toSiteAssessment);
  }

  async create(input: NewSiteAssessment): Promise<SiteAssessment> {
    const result = await this.pool.request()
      .input('customerName', sql.NVarChar(255), input.customerName)
      .input('siteName', sql.NVarChar(255), input.siteName)
      .query<Row>(`INSERT INTO site_assessments (customer_name, site_name)
                   OUTPUT INSERTED.id, INSERTED.customer_name, INSERTED.site_name
                   VALUES (@customerName, @siteName)`);
    return toSiteAssessment(result.recordset[0]);
  }
}
