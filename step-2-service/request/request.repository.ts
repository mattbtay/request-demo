import sql from 'mssql';
import type { NewRequest, Request } from './request.entity.ts';
import type { IRequestRepository } from './request.repository.interface.ts';

interface Row { id: number; customer_name: string; project_name: string }
const toRequest = (r: Row): Request => ({ id: r.id, customerName: r.customer_name, projectName: r.project_name });

export class RequestRepository implements IRequestRepository {
  constructor(private readonly pool: sql.ConnectionPool) {}

  async list(): Promise<Request[]> {
    const result = await this.pool.request().query<Row>('SELECT id, customer_name, project_name FROM requests');
    return result.recordset.map(toRequest);
  }

  async create(input: NewRequest): Promise<Request> {
    const result = await this.pool.request()
      .input('customerName', sql.NVarChar(255), input.customerName)
      .input('projectName', sql.NVarChar(255), input.projectName)
      .query<Row>(`INSERT INTO requests (customer_name, project_name)
                   OUTPUT INSERTED.id, INSERTED.customer_name, INSERTED.project_name
                   VALUES (@customerName, @projectName)`);
    return toRequest(result.recordset[0]);
  }
}
