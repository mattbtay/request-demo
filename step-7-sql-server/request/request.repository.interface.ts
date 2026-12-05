import type { Request, NewRequest, RequestChanges } from './request.entity.ts';

// The contract. Anything that stores requests implements this:
// in-memory today, SQL Server or Drizzle later. Callers never see which.
export interface IRequestRepository {
  findById(id: number): Promise<Request | null>;
  list(): Promise<Request[]>;
  create(input: NewRequest): Promise<Request>;
  update(id: number, changes: RequestChanges): Promise<Request>;
  delete(id: number): Promise<void>;
}
