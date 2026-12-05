import sql from 'mssql';
import type { Queryable } from './queryable.ts';
import { RequestService } from '../request/request.service.ts';
import { SqlRequestRepository } from '../request/request.repository.sql.ts';
import { InMemoryRequestRepository } from '../request/request.repository.memory.ts';
import { SiteAssessmentService } from '../site-assessment/site-assessment.service.ts';
import { SqlSiteAssessmentRepository } from '../site-assessment/site-assessment.repository.sql.ts';
import { InMemorySiteAssessmentRepository } from '../site-assessment/site-assessment.repository.memory.ts';
import { RelationshipService } from '../orchestration/relationship.service.ts';
import { SqlRelationshipRepository } from '../orchestration/relationship.repository.sql.ts';
import { InMemoryRelationshipRepository } from '../orchestration/relationship.repository.memory.ts';
import { IntakeOrchestrationService } from '../orchestration/intake.orchestration.service.ts';
import { IntakeController } from '../orchestration/intake.controller.ts';
import {
  InMemoryIntakeTransaction, SqlIntakeTransaction, type IntakeScope,
} from '../orchestration/intake.transaction.ts';

// SQL Server. scopeOver is called once with the pool (reads) and once per
// transaction (writes); the services are the same classes either way.
export function createIntakeOverSql(pool: sql.ConnectionPool) {
  const scopeOver = (db: Queryable): IntakeScope => {
    const requestRepo = new SqlRequestRepository(db);
    const assessmentRepo = new SqlSiteAssessmentRepository(db);
    return {
      requests: new RequestService(requestRepo),
      siteAssessments: new SiteAssessmentService(assessmentRepo),
      relationships: new RelationshipService(new SqlRelationshipRepository(db), {
        request: async id => (await requestRepo.findById(id)) !== null,
        'site-assessment': async id => (await assessmentRepo.findById(id)) !== null,
      }),
    };
  };
  const reads = scopeOver(pool);
  return wire(reads, new IntakeOrchestrationService(reads, new SqlIntakeTransaction(pool, scopeOver)));
}

// In memory: one scope, snapshot/restore stands in for the transaction.
export function createIntakeInMemory() {
  const requestRepo = new InMemoryRequestRepository();
  const assessmentRepo = new InMemorySiteAssessmentRepository();
  const relationshipRepo = new InMemoryRelationshipRepository();
  const scope: IntakeScope = {
    requests: new RequestService(requestRepo),
    siteAssessments: new SiteAssessmentService(assessmentRepo),
    relationships: new RelationshipService(relationshipRepo, {
      request: async id => (await requestRepo.findById(id)) !== null,
      'site-assessment': async id => (await assessmentRepo.findById(id)) !== null,
    }),
  };
  const transaction = new InMemoryIntakeTransaction(scope, [requestRepo, assessmentRepo, relationshipRepo]);
  return wire(scope, new IntakeOrchestrationService(scope, transaction));
}

function wire(scope: IntakeScope, intake: IntakeOrchestrationService) {
  return { scope, intake, controller: new IntakeController(scope.requests, intake) };
}
