import { InMemoryRequestRepository } from '../request/request.repository.memory.ts';
import { RequestService } from '../request/request.service.ts';
import { InMemorySiteAssessmentRepository } from '../site-assessment/site-assessment.repository.memory.ts';
import { SiteAssessmentService } from '../site-assessment/site-assessment.service.ts';
import { IntakeOrchestrationService } from './intake.orchestration.service.ts';
import { IntakeController } from './intake.controller.ts';

// Step 5 composition root: two untouched stacks, one orchestrator, one controller.
const requests = new RequestService(new InMemoryRequestRepository());
const siteAssessments = new SiteAssessmentService(new InMemorySiteAssessmentRepository());
const controller = new IntakeController(requests, new IntakeOrchestrationService(requests, siteAssessments));

// simple: the controller sends this straight to RequestService
console.log(await controller.create({ customerName: 'Acme', projectName: 'Budget only', createdBy: 'matt' }));
// compound: both rows land
console.log(await controller.create({ customerName: 'Acme', projectName: 'DC expansion', createdBy: 'matt', siteName: 'Columbus DC1' }));
// compound that fails on the second write: the first write is undone
console.log(await controller.create({ customerName: 'Globex', projectName: 'Edge', createdBy: 'matt', siteName: ' ' }));

console.log('requests left:', (await requests.listRequests()).map(r => `${r.id} ${r.projectName}`));
console.log('assessments left:', (await siteAssessments.listSiteAssessments()).map(a => `${a.id} ${a.siteName}`));
