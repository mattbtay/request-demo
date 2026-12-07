import { Router } from 'express';
import type { OrchestrationController } from '../orchestration/orchestration.controller.ts';

// `items` is the collection of every top-level thing of every kind.
export function itemRoutes(controller: OrchestrationController) {
  return Router()
    .get('/items', controller.list);   // List
}
