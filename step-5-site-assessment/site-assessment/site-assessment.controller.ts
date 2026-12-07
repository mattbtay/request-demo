import type { Request as HttpRequest, Response as HttpResponse } from 'express';
import { InvalidSiteAssessment, SiteAssessmentService } from './site-assessment.service.ts';
import { fromBody, toJson } from './site-assessment.http.mapper.ts';

export class SiteAssessmentController {
  constructor(private readonly service: SiteAssessmentService) {}

  list = async (_req: HttpRequest, res: HttpResponse) => {
    const assessments = await this.service.listSiteAssessments();
    res.status(200).json(assessments.map(toJson));
  };

  create = async (req: HttpRequest, res: HttpResponse) => {
    try {
      const created = await this.service.createSiteAssessment(fromBody(req.body));
      res.status(201).json(toJson(created));
    } catch (e) {
      if (e instanceof InvalidSiteAssessment) return res.status(400).json({ error: e.message });
      throw e;
    }
  };
}
