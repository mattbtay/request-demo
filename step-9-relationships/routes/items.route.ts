import { Router } from 'express';
import type { OrchestrationController } from '../orchestration/orchestration.controller.ts';

export function itemRoutes(controller: OrchestrationController) {
  return Router()
    .get('/items', controller.list)              // List
    .post(/^\/items:link$/, controller.link);    // custom method (AIP-136): POST /items:link. Regex because Express reads a bare `:link` as a parameter.
}
