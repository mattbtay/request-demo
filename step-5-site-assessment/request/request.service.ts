import type { NewRequest, Request } from './request.entity.ts';
import type { IRequestRepository } from './request.repository.interface.ts';

export class RequestService {
  constructor(private readonly requests: IRequestRepository) {}

  listRequests(): Promise<Request[]> {
    return this.requests.list();
  }

  createRequest(input: NewRequest): Promise<Request> {
    if (!input.customerName) throw new InvalidRequest('customerName is required');
    return this.requests.create(input);
  }
}

export class InvalidRequest extends Error {}
