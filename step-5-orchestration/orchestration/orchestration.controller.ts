import { OrchestrationService } from './orchestration.service.ts';

export interface Result {
  status: number;
  body: unknown;
}

export class OrchestrationController {
  constructor(private readonly service: OrchestrationService) {}

  async list(): Promise<Result> {
    return { status: 200, body: await this.service.listItems() };
  }
}
