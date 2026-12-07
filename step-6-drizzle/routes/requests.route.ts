import { Router } from 'express';
import type { RequestController } from '../request/request.controller.ts';

// Path and verb to controller method. Nothing else lives here.
// Google AIP standard methods on the `requests` collection (AIP-131/132/133):
export function requestRoutes(controller: RequestController) {
  return Router()
    .get('/requests', controller.list)      // List
    .post('/requests', controller.create);  // Create
}
