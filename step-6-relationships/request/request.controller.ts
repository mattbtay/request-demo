import type { NewRequest } from './request.entity.ts';
import { InvalidRequest, RequestService } from './request.service.ts';

export interface Result {
  status: number;
  body: unknown;
}

// No Express here: a plain class that returns what a route would send.
export class RequestController {
  constructor(private readonly service: RequestService) {}

  async list(): Promise<Result> {
    return { status: 200, body: await this.service.listRequests() };
  }

  async create(input: NewRequest): Promise<Result> {
    try {
      return { status: 201, body: await this.service.createRequest(input) };
    } catch (e) {
      if (e instanceof InvalidRequest) return { status: 400, body: { error: e.message } };
      throw e;
    }
  }
}
