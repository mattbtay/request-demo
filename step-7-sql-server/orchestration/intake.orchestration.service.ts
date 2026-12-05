import type { Request, NewRequest } from '../request/request.entity.ts';
import type { NewSiteAssessment, SiteAssessment } from '../site-assessment/site-assessment.entity.ts';
import type { ItemRef } from './relationship.entity.ts';
import type { IIntakeTransaction, IntakeScope } from './intake.transaction.ts';

export interface ListRow {
  ref: ItemRef;
  title: string;
  createdAt: Date;
}

// Sits above the stacks. Reads go through the plain scope (one connection
// per call); every compound write goes through transaction.run(), and the
// services it uses inside are built over that transaction.
export class IntakeOrchestrationService {
  constructor(
    private readonly reads: IntakeScope,
    private readonly transaction: IIntakeTransaction,
  ) {}

  createRequestWithSiteAssessment(
    input: NewRequest & { siteName: string },
  ): Promise<{ request: Request; siteAssessment: SiteAssessment }> {
    return this.transaction.run(async scope => {
      const request = await scope.requests.createRequest(input);
      const siteAssessment = await addChild(scope, request.id, {
        customerName: input.customerName,
        siteName: input.siteName,
        assessedBy: input.createdBy,
      });
      return { request, siteAssessment };
    });
  }

  addSiteAssessmentTo(requestId: number, input: NewSiteAssessment): Promise<SiteAssessment> {
    return this.transaction.run(scope => addChild(scope, requestId, input));
  }

  link(parent: ItemRef, child: ItemRef): Promise<unknown> {
    return this.reads.relationships.link(parent, child);
  }

  childrenOf(parent: ItemRef): Promise<ItemRef[]> {
    return this.reads.relationships.childrenOf(parent);
  }

  // Every item of every kind with no parent row, read from its own table.
  async listTopLevel(): Promise<ListRow[]> {
    const { requests, siteAssessments, relationships } = this.reads;
    const rows: ListRow[] = [
      ...(await requests.listRequests()).map(r => ({
        ref: ref('request', r.id), title: `${r.customerName}: ${r.projectName}`, createdAt: r.createdAt,
      })),
      ...(await siteAssessments.listSiteAssessments()).map(a => ({
        ref: ref('site-assessment', a.id), title: `${a.customerName}: ${a.siteName}`, createdAt: a.createdAt,
      })),
    ];
    const top: ListRow[] = [];
    for (const row of rows) if (!(await relationships.parentOf(row.ref))) top.push(row);
    return top.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }
}

// Create the child and link it, inside whatever scope the caller is in.
async function addChild(scope: IntakeScope, requestId: number, input: NewSiteAssessment): Promise<SiteAssessment> {
  await scope.requests.getRequest(requestId); // 404 if the parent is gone
  const sa = await scope.siteAssessments.createSiteAssessment(input);
  await scope.relationships.link(ref('request', requestId), ref('site-assessment', sa.id));
  return sa;
}

const ref = (kind: ItemRef['kind'], id: number): ItemRef => ({ kind, id });
