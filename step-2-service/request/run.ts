import { InMemoryRequestRepository } from './request.repository.memory.ts';
import { RequestService, RequestNotFound, InvalidRequest } from './request.service.ts';

// Step 2: a service over the repository. This block is the composition root.
const requests = new InMemoryRequestRepository();
const service = new RequestService(requests);

const a = await service.createRequest({ customerName: 'Acme', projectName: 'DC expansion', createdBy: 'matt' });
await service.updateRequest(a.id, { projectName: 'DC expansion, phase 2' });
console.log(await service.getRequest(a.id));

try {
  await service.getRequest(99);
} catch (e) {
  console.log(e instanceof RequestNotFound ? `not found: ${e.id}` : e);
}

try {
  await service.createRequest({ customerName: '  ', projectName: 'x', createdBy: 'matt' });
} catch (e) {
  console.log(e instanceof InvalidRequest ? `invalid: ${e.message}` : e);
}
