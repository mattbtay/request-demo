import type { NewRequest } from '../request/request.entity.ts';
import { RequestService, RequestNotFound, InvalidRequest } from '../request/request.service.ts';
import { InvalidSiteAssessment, SiteAssessmentNotFound } from '../site-assessment/site-assessment.service.ts';
import { IntakeOrchestrationService, UndoFailed } from './intake.orchestration.service.ts';

export interface Result<T = unknown> {
  status: number;
  body: T | { error: string };
}

// The controller is where "is this compound?" is decided. A plain request
// goes to RequestService; a request that also wants an assessment goes to
// the orchestrator. The services never see the question.
export class IntakeController {
  constructor(
    private readonly requests: RequestService,
    private readonly intake: IntakeOrchestrationService,
  ) {}

  create(input: NewRequest & { siteName?: string }): Promise<Result> {
    return this.respond(201, () =>
      input.siteName === undefined
        ? this.requests.createRequest(input)
        : this.intake.createRequestWithSiteAssessment({ ...input, siteName: input.siteName }),
    );
  }

  private async respond(okStatus: number, work: () => Promise<unknown>): Promise<Result> {
    try {
      return { status: okStatus, body: await work() };
    } catch (e) {
      if (e instanceof RequestNotFound || e instanceof SiteAssessmentNotFound) {
        return { status: 404, body: { error: e.message } };
      }
      if (e instanceof InvalidRequest || e instanceof InvalidSiteAssessment) {
        return { status: 400, body: { error: e.message } };
      }
      if (e instanceof UndoFailed) return { status: 500, body: { error: e.message } };
      throw e;
    }
  }
}
