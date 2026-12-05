import type { NewSiteAssessment, SiteAssessmentChanges } from './site-assessment.entity.ts';
import { SiteAssessmentService, SiteAssessmentNotFound, InvalidSiteAssessment } from './site-assessment.service.ts';

export interface Result<T = unknown> {
  status: number;
  body: T | { error: string };
}

export class SiteAssessmentController {
  constructor(private readonly service: SiteAssessmentService) {}

  get(id: number): Promise<Result> {
    return this.respond(200, () => this.service.getSiteAssessment(id));
  }

  list(): Promise<Result> {
    return this.respond(200, () => this.service.listSiteAssessments());
  }

  create(input: NewSiteAssessment): Promise<Result> {
    return this.respond(201, () => this.service.createSiteAssessment(input));
  }

  update(id: number, changes: SiteAssessmentChanges): Promise<Result> {
    return this.respond(200, () => this.service.updateSiteAssessment(id, changes));
  }

  private async respond(okStatus: number, work: () => Promise<unknown>): Promise<Result> {
    try {
      return { status: okStatus, body: await work() };
    } catch (e) {
      if (e instanceof SiteAssessmentNotFound) return { status: 404, body: { error: e.message } };
      if (e instanceof InvalidSiteAssessment) return { status: 400, body: { error: e.message } };
      throw e;
    }
  }
}
