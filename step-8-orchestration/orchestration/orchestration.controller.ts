import type { Request as HttpRequest, Response as HttpResponse } from 'express';
import type { Logger } from '../logging/logger.ts';
import { OrchestrationService } from './orchestration.service.ts';

export class OrchestrationController {
  constructor(private readonly service: OrchestrationService, private readonly log: Logger) {}

  list = async (_req: HttpRequest, res: HttpResponse) => {
    this.log.info('GET items');
    res.status(200).json(await this.service.listItems());   // Item is already the JSON shape
  };
}
