import express, { Router } from 'express';
import { connect } from './db/pool.ts';
import { drizzleOver } from './db/drizzle.ts';
import { createLogger } from './logging/logger.ts';
import { DrizzleRequestRepository } from './request/request.drizzle.repository.ts';
import { RequestService } from './request/request.service.ts';
import { RequestController } from './request/request.controller.ts';
import { requestRoutes } from './routes/requests.route.ts';
import { DrizzleSiteAssessmentRepository } from './site-assessment/site-assessment.drizzle.repository.ts';
import { SiteAssessmentService } from './site-assessment/site-assessment.service.ts';
import { SiteAssessmentController } from './site-assessment/site-assessment.controller.ts';
import { siteAssessmentRoutes } from './routes/site-assessments.route.ts';

// Logging: one root logger, one child per layer, handed in like any other dependency.
const log = createLogger();
const pool = await connect();
log.info('database connected');
const db = drizzleOver(pool);

const requestRepository = new DrizzleRequestRepository(db, log.child({ layer: 'repository', kind: 'request' }));
const requestService = new RequestService(requestRepository, log.child({ layer: 'service', kind: 'request' }));
const requestController = new RequestController(requestService, log.child({ layer: 'controller', kind: 'request' }));

const siteAssessmentRepository = new DrizzleSiteAssessmentRepository(db, log.child({ layer: 'repository', kind: 'site-assessment' }));
const siteAssessmentService = new SiteAssessmentService(siteAssessmentRepository, log.child({ layer: 'service', kind: 'site-assessment' }));
const siteAssessmentController = new SiteAssessmentController(siteAssessmentService, log.child({ layer: 'controller', kind: 'site-assessment' }));

const port = Number(process.env.PORT ?? 3100);
const api = Router()
  .use(requestRoutes(requestController))
  .use(siteAssessmentRoutes(siteAssessmentController));

express()
  .use(express.json())
  .use(['/api', '/api/v1'], api)   // same routers on both prefixes, as the main repo does
  .listen(port, () => log.info(`request-poc step 7 listening on http://localhost:${port}/api`));
