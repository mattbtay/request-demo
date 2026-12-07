import type { Db } from '../db/drizzle.ts';
import type { NewRequest, Request } from './request.entity.ts';
import type { IRequestRepository } from './request.repository.interface.ts';
import { requests } from './request.schema.ts';

// Same contract as request.repository.ts, Drizzle instead of hand-written SQL.
// The schema already names the columns in camelCase, so no row mapper is needed.
export class DrizzleRequestRepository implements IRequestRepository {
  constructor(private readonly db: Db) {}

  list(): Promise<Request[]> {
    return this.db.select().from(requests);
  }

  async create(input: NewRequest): Promise<Request> {
    const [created] = await this.db.insert(requests).output().values(input);
    return created;
  }
}
