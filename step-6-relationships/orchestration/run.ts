import { InMemoryRequestRepository } from '../request/request.repository.memory.ts';
import { RequestService } from '../request/request.service.ts';
import { InMemorySiteAssessmentRepository } from '../site-assessment/site-assessment.repository.memory.ts';
import { SiteAssessmentService } from '../site-assessment/site-assessment.service.ts';
import { InMemoryRelationshipRepository } from './relationship.repository.memory.ts';
import { RelationshipService } from './relationship.service.ts';
import { IntakeOrchestrationService } from './intake.orchestration.service.ts';
import { IntakeController } from './intake.controller.ts';

// Step 6 composition root: three repositories, three services, one orchestrator, one controller.
const requestRepo = new InMemoryRequestRepository();
const assessmentRepo = new InMemorySiteAssessmentRepository();
const requests = new RequestService(requestRepo);
const siteAssessments = new SiteAssessmentService(assessmentRepo);
const relationships = new RelationshipService(new InMemoryRelationshipRepository(), {
  request: async id => (await requestRepo.findById(id)) !== null,
  'site-assessment': async id => (await assessmentRepo.findById(id)) !== null,
});
const controller = new IntakeController(requests, new IntakeOrchestrationService(requests, siteAssessments, relationships));

const show = (label: string, r: { status: number; body: unknown }) =>
  console.log(label.padEnd(34), r.status, r.status >= 400 ? r.body : '');

// 1. a request with a child assessment (compound)
show('compound create', await controller.create({ customerName: 'Acme', projectName: 'DC expansion', createdBy: 'matt', siteName: 'Columbus DC1' }));
// 2. a standalone assessment, straight through its own service, no orchestrator
await siteAssessments.createSiteAssessment({ customerName: 'Globex', siteName: 'Edge 7', assessedBy: 'matt' });
// 3. a second child on request 1
show('add child', await controller.addSiteAssessment(1, { customerName: 'Acme', siteName: 'Columbus DC2', assessedBy: 'matt' }));
// 4. a child on a request that does not exist: nothing is left behind
show('add child to missing request', await controller.addSiteAssessment(99, { customerName: 'x', siteName: 'y', assessedBy: 'matt' }));
// 5. link the standalone assessment under request 1 after the fact
show('link existing', await controller.link({ kind: 'request', id: 1 }, { kind: 'site-assessment', id: 2 }));
// 6. refusals: second parent, missing item, cycle
show('second parent', await controller.link({ kind: 'request', id: 1 }, { kind: 'site-assessment', id: 2 }));
show('missing item', await controller.link({ kind: 'request', id: 1 }, { kind: 'site-assessment', id: 42 }));
show('cycle', await controller.link({ kind: 'site-assessment', id: 2 }, { kind: 'request', id: 1 }));

const list = await controller.list();
console.log('list screen:', (list.body as Array<{ ref: { kind: string; id: number }; title: string }>).map(w => `${w.ref.kind}#${w.ref.id} ${w.title}`));
console.log('children of request 1:', (await relationships.childrenOf({ kind: 'request', id: 1 })).map(c => `${c.kind}#${c.id}`));
console.log('assessments in store:', (await siteAssessments.listSiteAssessments()).map(a => `${a.id} ${a.siteName}`));
