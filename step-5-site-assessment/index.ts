import express, { Router } from 'express';
import { connect } from './db/pool.ts';
import { RequestRepository } from './request/request.repository.ts';
import { RequestService } from './request/request.service.ts';
import { RequestController } from './request/request.controller.ts';
import { requestRoutes } from './routes/requests.route.ts';
import { SiteAssessmentRepository } from './site-assessment/site-assessment.repository.ts';
import { SiteAssessmentService } from './site-assessment/site-assessment.service.ts';
import { SiteAssessmentController } from './site-assessment/site-assessment.controller.ts';
import { siteAssessmentRoutes } from './routes/site-assessments.route.ts';

// Two stacks, wired side by side. This file is the only place they meet.
const pool = await connect();

const requestRepository = new RequestRepository(pool);
const requestService = new RequestService(requestRepository);
const requestController = new RequestController(requestService);

const siteAssessmentRepository = new SiteAssessmentRepository(pool);
const siteAssessmentService = new SiteAssessmentService(siteAssessmentRepository);
const siteAssessmentController = new SiteAssessmentController(siteAssessmentService);

const port = Number(process.env.PORT ?? 3100);
const api = Router()
  .use(requestRoutes(requestController))
  .use(siteAssessmentRoutes(siteAssessmentController));

express()
  .use(express.json())
  .use(['/api', '/api/v1'], api)   // same routers on both prefixes, as the main repo does
  .listen(port, () => console.log(`request-poc step 5 listening on http://localhost:${port}/api`));
