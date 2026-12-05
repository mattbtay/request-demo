import sql from 'mssql';
import type { RequestService } from '../request/request.service.ts';
import type { SiteAssessmentService } from '../site-assessment/site-assessment.service.ts';
import type { RelationshipService } from './relationship.service.ts';
import type { Queryable } from '../db/queryable.ts';

// Everything a compound write may touch, built over ONE connection or transaction.
export interface IntakeScope {
  requests: RequestService;
  siteAssessments: SiteAssessmentService;
  relationships: RelationshipService;
}

// The transaction boundary, now a seam with two implementations. The
// orchestrator calls run(); it never sees BEGIN/COMMIT or a Map snapshot.
export interface IIntakeTransaction {
  run<T>(work: (scope: IntakeScope) => Promise<T>): Promise<T>;
}

// SQL Server: begin, build the scope over the transaction, commit or roll back.
export class SqlIntakeTransaction implements IIntakeTransaction {
  constructor(
    private readonly pool: sql.ConnectionPool,
    private readonly scopeOver: (db: Queryable) => IntakeScope,
  ) {}

  async run<T>(work: (scope: IntakeScope) => Promise<T>): Promise<T> {
    const tx = new sql.Transaction(this.pool);
    await tx.begin();
    try {
      const result = await work(this.scopeOver(tx));
      await tx.commit();
      return result;
    } catch (e) {
      await tx.rollback();
      throw e;
    }
  }
}

// In memory: snapshot every store before, restore every store on failure.
// This is what the undo stack in steps 5-6 was approximating.
export interface Snapshottable {
  snapshot(): unknown;
  restore(state: unknown): void;
}

export class InMemoryIntakeTransaction implements IIntakeTransaction {
  constructor(
    private readonly scope: IntakeScope,
    private readonly stores: Snapshottable[],
  ) {}

  async run<T>(work: (scope: IntakeScope) => Promise<T>): Promise<T> {
    const before = this.stores.map(s => s.snapshot());
    try {
      return await work(this.scope);
    } catch (e) {
      this.stores.forEach((s, i) => s.restore(before[i]));
      throw e;
    }
  }
}
