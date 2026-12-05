import type { Request, NewRequest } from '../request/request.entity.ts';
import type { NewSiteAssessment, SiteAssessment } from '../site-assessment/site-assessment.entity.ts';
import type { RequestService } from '../request/request.service.ts';
import type { SiteAssessmentService } from '../site-assessment/site-assessment.service.ts';
import type { RelationshipService } from './relationship.service.ts';
import type { ItemRef } from './relationship.entity.ts';

// What the list screen shows: a ref plus the display columns read from the
// item's OWN table at list time. Nothing is copied or cached.
export interface ListRow {
  ref: ItemRef;
  title: string;
  createdAt: Date;
}

// Step 6: the same orchestrator, now also the only writer of relationships.
// Plain creates do NOT come through here: the list is derived, so a request
// created through RequestService alone appears on it with no registration.
export class IntakeOrchestrationService {
  constructor(
    private readonly requests: RequestService,
    private readonly siteAssessments: SiteAssessmentService,
    private readonly relationships: RelationshipService,
  ) {}

  // Compound intake: request as parent, assessment as child, all or nothing.
  createRequestWithSiteAssessment(
    input: NewRequest & { siteName: string },
  ): Promise<{ request: Request; siteAssessment: SiteAssessment }> {
    return atomically(async undo => {
      const request = await this.requests.createRequest(input);
      undo.push(() => this.requests.deleteRequest(request.id));

      const siteAssessment = await this.addSiteAssessmentTo(
        request.id,
        { customerName: input.customerName, siteName: input.siteName, assessedBy: input.createdBy },
        undo,
      );
      return { request, siteAssessment };
    });
  }

  // Add a child assessment to an existing request. The child has no list row
  // of its own: it is reached through its parent (the GitLab model).
  addSiteAssessmentTo(
    requestId: number,
    input: NewSiteAssessment,
    undo: Array<() => Promise<void>> = [],
  ): Promise<SiteAssessment> {
    return atomically(async inner => {
      const sa = await this.siteAssessments.createSiteAssessment(input);
      inner.push(() => this.siteAssessments.deleteSiteAssessment(sa.id));
      const parent = ref('request', requestId);
      const child = ref('site-assessment', sa.id);
      await this.relationships.link(parent, child); // 404 if the parent is gone
      inner.push(() => this.relationships.unlink(parent, child));
      return sa;
    }, undo);
  }

  // Link two things that already exist on their own.
  link(parent: ItemRef, child: ItemRef): Promise<unknown> {
    return this.relationships.link(parent, child);
  }

  childrenOf(parent: ItemRef): Promise<ItemRef[]> {
    return this.relationships.childrenOf(parent);
  }

  // The list screen: every item of every kind that has no parent, read from
  // its own table. The equivalent SQL is a UNION per kind with
  // WHERE NOT EXISTS (relationship row where child = this item).
  async listTopLevel(): Promise<ListRow[]> {
    const rows: ListRow[] = [
      ...(await this.requests.listRequests()).map(r => ({
        ref: ref('request', r.id), title: `${r.customerName}: ${r.projectName}`, createdAt: r.createdAt,
      })),
      ...(await this.siteAssessments.listSiteAssessments()).map(a => ({
        ref: ref('site-assessment', a.id), title: `${a.customerName}: ${a.siteName}`, createdAt: a.createdAt,
      })),
    ];
    const topLevel: ListRow[] = [];
    for (const row of rows) if (!(await this.relationships.parentOf(row.ref))) topLevel.push(row);
    return topLevel.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }
}

const ref = (kind: ItemRef['kind'], id: number): ItemRef => ({ kind, id });

// THE TRANSACTION BOUNDARY (unchanged from step 5, plus an outer undo list so
// a nested compound step joins its caller's undo instead of starting its own).
export async function atomically<T>(
  work: (undo: Array<() => Promise<void>>) => Promise<T>,
  outer?: Array<() => Promise<void>>,
): Promise<T> {
  const undo: Array<() => Promise<void>> = [];
  try {
    const result = await work(undo);
    outer?.push(...undo); // success: the caller now owns these undos
    return result;
  } catch (cause) {
    const failedUndos: unknown[] = [];
    for (const step of undo.reverse()) {
      try {
        await step();
      } catch (e) {
        failedUndos.push(e);
      }
    }
    if (failedUndos.length) throw new UndoFailed(cause, failedUndos);
    throw cause;
  }
}

export class UndoFailed extends Error {
  constructor(public readonly cause: unknown, public readonly failedUndos: unknown[]) {
    super(`compound write failed and ${failedUndos.length} undo step(s) also failed`);
  }
}
