import type { NewSiteAssessment } from './site-assessment.entity.ts';
import { InvalidSiteAssessment, SiteAssessmentService } from './site-assessment.service.ts';

export interface Result {
  status: number;
  body: unknown;
}

export class SiteAssessmentController {
  constructor(private readonly service: SiteAssessmentService) {}

  async list(): Promise<Result> {
    return { status: 200, body: await this.service.listSiteAssessments() };
  }

  async create(input: NewSiteAssessment): Promise<Result> {
    try {
      return { status: 201, body: await this.service.createSiteAssessment(input) };
    } catch (e) {
      if (e instanceof InvalidSiteAssessment) return { status: 400, body: { error: e.message } };
      throw e;
    }
  }
}
