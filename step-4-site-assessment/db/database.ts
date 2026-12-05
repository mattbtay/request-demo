import type sql from 'mssql';
import { RequestRepository } from '../request/request.repository.ts';
import { RequestService } from '../request/request.service.ts';
import { RequestController } from '../request/request.controller.ts';
import { SiteAssessmentRepository } from '../site-assessment/site-assessment.repository.ts';
import { SiteAssessmentService } from '../site-assessment/site-assessment.service.ts';
import { SiteAssessmentController } from '../site-assessment/site-assessment.controller.ts';

// The one file that wires the layers together. The two stacks never meet
// anywhere else.
export function createApp(pool: sql.ConnectionPool) {
  const requests = new RequestService(new RequestRepository(pool));
  const siteAssessments = new SiteAssessmentService(new SiteAssessmentRepository(pool));
  return {
    requests: new RequestController(requests),
    siteAssessments: new SiteAssessmentController(siteAssessments),
  };
}
