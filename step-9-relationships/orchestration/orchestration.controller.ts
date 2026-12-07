import type { Request as HttpRequest, Response as HttpResponse } from 'express';
import type { Logger } from '../logging/logger.ts';
import type { ItemRef } from './item.ts';
import { OrchestrationService } from './orchestration.service.ts';

export class OrchestrationController {
  constructor(private readonly service: OrchestrationService, private readonly log: Logger) {}

  list = async (_req: HttpRequest, res: HttpResponse) => {
    this.log.info('GET items');
    res.status(200).json(await this.service.listItems());
  };

  // Body: { parent: { kind, id }, child: { kind, id } }
  link = async (req: HttpRequest, res: HttpResponse) => {
    this.log.info('POST items:link');
    const { parent, child } = req.body as { parent: ItemRef; child: ItemRef };
    await this.service.link(parent, child);
    res.status(201).end();
  };
}
