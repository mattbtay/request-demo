import type { Request, NewRequest, RequestChanges } from './request.entity.ts';
import type { IRequestRepository } from './request.repository.interface.ts';

// Business rules for one request. Knows nothing about HTTP or storage.
// The repository is injected, so this runs the same over a Map or SQL Server.
export class RequestService {
  constructor(private readonly requests: IRequestRepository) {}

  async getRequest(id: number): Promise<Request> {
    const request = await this.requests.findById(id);
    if (!request) throw new RequestNotFound(id);
    return request;
  }

  listRequests(): Promise<Request[]> {
    return this.requests.list();
  }

  createRequest(input: NewRequest): Promise<Request> {
    requireText(input.customerName, 'customerName');
    requireText(input.projectName, 'projectName');
    return this.requests.create(input);
  }

  async updateRequest(id: number, changes: RequestChanges): Promise<Request> {
    await this.getRequest(id); // 404 before 400: the row must exist
    // 'in' catches an explicit undefined, which would otherwise blank the column
    if ('customerName' in changes) requireText(changes.customerName, 'customerName');
    if ('projectName' in changes) requireText(changes.projectName, 'projectName');
    return this.requests.update(id, changes);
  }

  async deleteRequest(id: number): Promise<void> {
    await this.getRequest(id); // 404 if it is already gone
    return this.requests.delete(id);
  }
}

// One rule, one place: a text field is a non-blank string. A missing field
// and a blank one are both a 400, never a TypeError.
function requireText(value: unknown, field: string): asserts value is string {
  if (typeof value !== 'string' || !value.trim()) throw new InvalidRequest(`${field} is required`);
}

// Typed errors so the layer above can map them (404, 400) without string matching.
export class RequestNotFound extends Error {
  constructor(public readonly id: number) {
    super(`request ${id} not found`);
  }
}
export class InvalidRequest extends Error {}
