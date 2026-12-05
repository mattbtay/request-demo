import type { ItemRef } from './item.ts';
import { OrchestrationService } from './orchestration.service.ts';

export interface Result {
  status: number;
  body: unknown;
}

export class OrchestrationController {
  constructor(private readonly service: OrchestrationService) {}

  async link(parent: ItemRef, child: ItemRef): Promise<Result> {
    return { status: 201, body: await this.service.link(parent, child) };
  }

  async list(): Promise<Result> {
    return { status: 200, body: await this.service.listItems() };
  }
}
