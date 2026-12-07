import { Router } from 'express';
import type { SiteAssessmentController } from '../site-assessment/site-assessment.controller.ts';

// Google AIP standard methods on the `site-assessments` collection.
export function siteAssessmentRoutes(controller: SiteAssessmentController) {
  return Router()
    .get('/site-assessments', controller.list)      // List
    .post('/site-assessments', controller.create);  // Create
}
