import express, { Router } from 'express';
import { connect } from './db/pool.ts';
import { RequestRepository } from './request/request.repository.ts';
import { RequestService } from './request/request.service.ts';
import { RequestController } from './request/request.controller.ts';
import { requestRoutes } from './routes/requests.route.ts';

// The bootstrap. The only file that writes `new`. Read top to bottom:
// pool -> repository -> service -> controller -> routes -> listen.
const pool = await connect();

const requestRepository = new RequestRepository(pool);
const requestService = new RequestService(requestRepository);
const requestController = new RequestController(requestService);

const port = Number(process.env.PORT ?? 3100);
const api = Router()
  .use(requestRoutes(requestController));

express()
  .use(express.json())
  .use(['/api', '/api/v1'], api)   // same routers on both prefixes, as the main repo does
  .listen(port, () => console.log(`request-poc step 4 listening on http://localhost:${port}/api/requests`));
