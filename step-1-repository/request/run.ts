import { InMemoryRequestRepository } from './request.repository.memory.ts';

// Step 1: the repository alone. No service, no controller yet.
const requests = new InMemoryRequestRepository();

const a = await requests.create({ customerName: 'Acme', projectName: 'DC expansion', createdBy: 'matt' });
const b = await requests.create({ customerName: 'Globex', projectName: 'Edge site', createdBy: 'matt' });
await requests.update(a.id, { projectName: 'DC expansion, phase 2' });

console.log(await requests.findById(a.id));
console.log(await requests.findById(99));
console.log((await requests.list()).map(r => `${r.id} ${r.customerName}`));
