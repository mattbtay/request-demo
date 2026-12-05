import { InMemorySiteAssessmentRepository } from './site-assessment.repository.memory.ts';
import { SiteAssessmentService } from './site-assessment.service.ts';
import { SiteAssessmentController } from './site-assessment.controller.ts';

// Step 4: the site assessment stack. Imports nothing from ../request.
const controller = new SiteAssessmentController(
  new SiteAssessmentService(new InMemorySiteAssessmentRepository()),
);

console.log(await controller.create({ customerName: 'Globex', siteName: 'Edge site 7', assessedBy: 'matt' }));
console.log(await controller.get(99));
console.log(await controller.create({ customerName: 'Globex', siteName: '', assessedBy: 'matt' }));
console.log(await controller.list());
