import type { NewRequest, RequestChanges } from './request.entity.ts';
import { RequestService, RequestNotFound, InvalidRequest } from './request.service.ts';

// What any transport gets back. Express maps it to res.status().json();
// a worker or a test reads it directly. No req/res in here.
export interface Result<T = unknown> {
  status: number;
  body: T | { error: string };
}

// Thin: parse, call the service, map typed errors to status codes.
export class RequestController {
  constructor(private readonly service: RequestService) {}

  get(id: number): Promise<Result> {
    return this.respond(200, () => this.service.getRequest(id));
  }

  list(): Promise<Result> {
    return this.respond(200, () => this.service.listRequests());
  }

  create(input: NewRequest): Promise<Result> {
    return this.respond(201, () => this.service.createRequest(input));
  }

  update(id: number, changes: RequestChanges): Promise<Result> {
    return this.respond(200, () => this.service.updateRequest(id, changes));
  }

  private async respond(okStatus: number, work: () => Promise<unknown>): Promise<Result> {
    try {
      return { status: okStatus, body: await work() };
    } catch (e) {
      if (e instanceof RequestNotFound) return { status: 404, body: { error: e.message } };
      if (e instanceof InvalidRequest) return { status: 400, body: { error: e.message } };
      throw e; // anything else is a 500 and the transport's problem
    }
  }
}
