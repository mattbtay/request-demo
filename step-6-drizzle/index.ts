import express, { Router } from 'express';
import { connect } from './db/pool.ts';
import { drizzleOver } from './db/drizzle.ts';
import { DrizzleRequestRepository } from './request/request.drizzle.repository.ts';
import { RequestService } from './request/request.service.ts';
import { RequestController } from './request/request.controller.ts';
import { requestRoutes } from './routes/requests.route.ts';
import { DrizzleSiteAssessmentRepository } from './site-assessment/site-assessment.drizzle.repository.ts';
import { SiteAssessmentService } from './site-assessment/site-assessment.service.ts';
import { SiteAssessmentController } from './site-assessment/site-assessment.controller.ts';
import { siteAssessmentRoutes } from './routes/site-assessments.route.ts';

// Drizzle swap: two import lines and two `new` lines changed. Services, controllers, routes untouched.
const pool = await connect();
const db = drizzleOver(pool);

const requestRepository = new DrizzleRequestRepository(db);
const requestService = new RequestService(requestRepository);
const requestController = new RequestController(requestService);

const siteAssessmentRepository = new DrizzleSiteAssessmentRepository(db);
const siteAssessmentService = new SiteAssessmentService(siteAssessmentRepository);
const siteAssessmentController = new SiteAssessmentController(siteAssessmentService);

const port = Number(process.env.PORT ?? 3100);
const api = Router()
  .use(requestRoutes(requestController))
  .use(siteAssessmentRoutes(siteAssessmentController));

express()
  .use(express.json())
  .use(['/api', '/api/v1'], api)   // same routers on both prefixes, as the main repo does
  .listen(port, () => console.log(`request-poc step 6 listening on http://localhost:${port}/api`));
