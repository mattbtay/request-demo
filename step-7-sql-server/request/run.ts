import { InMemoryRequestRepository } from './request.repository.memory.ts';
import { RequestService } from './request.service.ts';
import { RequestController } from './request.controller.ts';

// Step 3: controller over service over repository. Composition root:
const controller = new RequestController(new RequestService(new InMemoryRequestRepository()));

console.log(await controller.create({ customerName: 'Acme', projectName: 'DC expansion', createdBy: 'matt' }));
console.log(await controller.update(1, { projectName: 'DC expansion, phase 2' }));
console.log(await controller.get(99));
console.log(await controller.create({ customerName: ' ', projectName: 'x', createdBy: 'matt' }));
console.log(await controller.list());
