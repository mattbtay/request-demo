import type { Request as HttpRequest, Response as HttpResponse } from 'express';
import { InvalidRequest, RequestService } from './request.service.ts';
import type { Logger } from '../logging/logger.ts';
import { fromBody, toJson } from './request.http.mapper.ts';

// Bound to Express on purpose: it reads the HTTP request and writes the HTTP
// response. The service below it knows nothing about HTTP.
export class RequestController {
  constructor(private readonly service: RequestService, private readonly log: Logger) {}

  list = async (_req: HttpRequest, res: HttpResponse) => {
    this.log.info('GET list');
    const requests = await this.service.listRequests();
    res.status(200).json(requests.map(toJson));
  };

  create = async (req: HttpRequest, res: HttpResponse) => {
    this.log.info('POST create');
    try {
      const created = await this.service.createRequest(fromBody(req.body));
      res.status(201).json(toJson(created));
    } catch (e) {
      if (e instanceof InvalidRequest) {
        this.log.info({ reason: e.message }, 'rejected');
        return res.status(400).json({ error: e.message });
      }
      throw e;
    }
  };
}
