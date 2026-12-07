import type { NewRequest, Request } from './request.entity.ts';

export interface IRequestRepository {
  list(): Promise<Request[]>;
  create(input: NewRequest): Promise<Request>;
}
