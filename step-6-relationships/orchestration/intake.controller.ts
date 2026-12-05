import type { NewRequest } from '../request/request.entity.ts';
import type { NewSiteAssessment } from '../site-assessment/site-assessment.entity.ts';
import { RequestService, RequestNotFound, InvalidRequest } from '../request/request.service.ts';
import { InvalidSiteAssessment, SiteAssessmentNotFound } from '../site-assessment/site-assessment.service.ts';
import { InvalidRelationship, ItemNotFound } from './relationship.service.ts';
import { IntakeOrchestrationService, UndoFailed } from './intake.orchestration.service.ts';
import type { ItemRef } from './relationship.entity.ts';

export interface Result<T = unknown> {
  status: number;
  body: T | { error: string };
}

// Decides compound-vs-simple, and maps every typed error of every stack.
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

  addSiteAssessment(requestId: number, input: NewSiteAssessment): Promise<Result> {
    return this.respond(201, () => this.intake.addSiteAssessmentTo(requestId, input));
  }

  link(parent: ItemRef, child: ItemRef): Promise<Result> {
    return this.respond(201, () => this.intake.link(parent, child));
  }

  list(): Promise<Result> {
    return this.respond(200, () => this.intake.listTopLevel());
  }

  private async respond(okStatus: number, work: () => Promise<unknown>): Promise<Result> {
    try {
      return { status: okStatus, body: await work() };
    } catch (e) {
      if (e instanceof RequestNotFound || e instanceof SiteAssessmentNotFound || e instanceof ItemNotFound) {
        return { status: 404, body: { error: e.message } };
      }
      if (e instanceof InvalidRequest || e instanceof InvalidSiteAssessment || e instanceof InvalidRelationship) {
        return { status: 400, body: { error: e.message } };
      }
      if (e instanceof UndoFailed) return { status: 500, body: { error: e.message } };
      throw e;
    }
  }
}
