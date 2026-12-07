import type { NewRequest, Request } from './request.entity.ts';
import type { Logger } from '../logging/logger.ts';
import type { IRequestRepository } from './request.repository.interface.ts';

export class RequestService {
  constructor(private readonly requests: IRequestRepository, private readonly log: Logger) {}

  listRequests(): Promise<Request[]> {
    this.log.debug('list');
    return this.requests.list();
  }

  createRequest(input: NewRequest): Promise<Request> {
    this.log.debug({ input }, 'create');
    if (!input.customerName) throw new InvalidRequest('customerName is required');
    return this.requests.create(input);
  }
}

export class InvalidRequest extends Error {}
