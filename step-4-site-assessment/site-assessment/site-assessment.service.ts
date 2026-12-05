import type { NewSiteAssessment, SiteAssessment } from './site-assessment.entity.ts';
import type { ISiteAssessmentRepository } from './site-assessment.repository.interface.ts';

export class SiteAssessmentService {
  constructor(private readonly assessments: ISiteAssessmentRepository) {}

  listSiteAssessments(): Promise<SiteAssessment[]> {
    return this.assessments.list();
  }

  createSiteAssessment(input: NewSiteAssessment): Promise<SiteAssessment> {
    if (!input.siteName) throw new InvalidSiteAssessment('siteName is required');
    return this.assessments.create(input);
  }
}

export class InvalidSiteAssessment extends Error {}
