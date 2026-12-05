import type sql from 'mssql';
import { RequestRepository } from '../request/request.repository.ts';
import { RequestService } from '../request/request.service.ts';
import { RequestController } from '../request/request.controller.ts';
import { SiteAssessmentRepository } from '../site-assessment/site-assessment.repository.ts';
import { SiteAssessmentService } from '../site-assessment/site-assessment.service.ts';
import { SiteAssessmentController } from '../site-assessment/site-assessment.controller.ts';
import { RelationshipRepository } from '../orchestration/relationship.repository.ts';
import { OrchestrationService } from '../orchestration/orchestration.service.ts';
import { OrchestrationController } from '../orchestration/orchestration.controller.ts';

export function createApp(pool: sql.ConnectionPool) {
  const requests = new RequestService(new RequestRepository(pool));
  const siteAssessments = new SiteAssessmentService(new SiteAssessmentRepository(pool));

  // a new kind: a new stack above, and one entry here
  const orchestration = new OrchestrationService({
    request: async () => (await requests.listRequests())
      .map(r => ({ ref: { kind: 'request', id: r.id }, title: `${r.customerName}: ${r.projectName}` })),
    'site-assessment': async () => (await siteAssessments.listSiteAssessments())
      .map(a => ({ ref: { kind: 'site-assessment', id: a.id }, title: `${a.customerName}: ${a.siteName}` })),
  }, new RelationshipRepository(pool));

  return {
    requests: new RequestController(requests),
    siteAssessments: new SiteAssessmentController(siteAssessments),
    orchestration: new OrchestrationController(orchestration),
  };
}
