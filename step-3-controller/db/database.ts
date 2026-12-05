import type sql from 'mssql';
import { RequestRepository } from '../request/request.repository.ts';
import { RequestService } from '../request/request.service.ts';
import { RequestController } from '../request/request.controller.ts';

// The one file that wires the layers together.
export function createApp(pool: sql.ConnectionPool) {
  const requests = new RequestService(new RequestRepository(pool));
  return {
    requests: new RequestController(requests),
  };
}
