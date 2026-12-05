import { createIntakeInMemory } from '../db/database.ts';

// Step 7, in memory: same scenario as step 6, now through the transaction seam.
const { controller, scope } = createIntakeInMemory();
const show = (label: string, r: { status: number; body: unknown }) =>
  console.log(label.padEnd(34), r.status, r.status >= 400 ? r.body : '');

show('compound create', await controller.create({ customerName: 'Acme', projectName: 'DC expansion', createdBy: 'matt', siteName: 'Columbus DC1' }));
await scope.siteAssessments.createSiteAssessment({ customerName: 'Globex', siteName: 'Edge 7', assessedBy: 'matt' });
show('add child', await controller.addSiteAssessment(1, { customerName: 'Acme', siteName: 'Columbus DC2', assessedBy: 'matt' }));
show('add child to missing request', await controller.addSiteAssessment(99, { customerName: 'x', siteName: 'y', assessedBy: 'matt' }));
show('compound, bad site name', await controller.create({ customerName: 'Initech', projectName: 'Lab', createdBy: 'matt', siteName: ' ' }));
show('link existing', await controller.link({ kind: 'request', id: 1 }, { kind: 'site-assessment', id: 2 }));
show('second parent', await controller.link({ kind: 'request', id: 1 }, { kind: 'site-assessment', id: 2 }));
show('cycle', await controller.link({ kind: 'site-assessment', id: 2 }, { kind: 'request', id: 1 }));

const list = await controller.list();
console.log('list screen:', (list.body as Array<{ ref: { kind: string; id: number }; title: string }>).map(w => `${w.ref.kind}#${w.ref.id} ${w.title}`));
console.log('requests in store:', (await scope.requests.listRequests()).map(r => `${r.id} ${r.projectName}`));
console.log('assessments in store:', (await scope.siteAssessments.listSiteAssessments()).map(a => `${a.id} ${a.siteName}`));
