import type { Request, NewRequest } from '../request/request.entity.ts';
import type { SiteAssessment } from '../site-assessment/site-assessment.entity.ts';
import type { RequestService } from '../request/request.service.ts';
import type { SiteAssessmentService } from '../site-assessment/site-assessment.service.ts';

// Sits ABOVE the two services and talks only to them. Neither service knows
// it or each other. A controller calls this for compound work only; simple
// work goes straight to the one service.
export class IntakeOrchestrationService {
  constructor(
    private readonly requests: RequestService,
    private readonly siteAssessments: SiteAssessmentService,
  ) {}

  // One intake that wants both. customerName is COPIED into the assessment.
  createRequestWithSiteAssessment(
    input: NewRequest & { siteName: string },
  ): Promise<{ request: Request; siteAssessment: SiteAssessment }> {
    return atomically(async undo => {
      const request = await this.requests.createRequest(input);
      undo.push(() => this.requests.deleteRequest(request.id));

      const siteAssessment = await this.siteAssessments.createSiteAssessment({
        customerName: input.customerName,
        siteName: input.siteName,
        assessedBy: input.createdBy,
      });
      undo.push(() => this.siteAssessments.deleteSiteAssessment(siteAssessment.id));

      return { request, siteAssessment };
    });
  }
}

// THE TRANSACTION BOUNDARY. In memory there is no transaction, so every write
// registers its undo and a failure runs them all, newest first. Over one SQL
// database this whole function is replaced by BEGIN / COMMIT / ROLLBACK, and
// this is where that runner (IRequestTransaction, or whatever we call it)
// would live: in orchestration, not inside either stack.
export async function atomically<T>(
  work: (undo: Array<() => Promise<void>>) => Promise<T>,
): Promise<T> {
  const undo: Array<() => Promise<void>> = [];
  try {
    return await work(undo);
  } catch (cause) {
    const failedUndos: unknown[] = [];
    for (const step of undo.reverse()) {
      try {
        await step();
      } catch (e) {
        failedUndos.push(e); // keep going: one failed undo must not stop the rest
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
