import type { NewSiteAssessment, SiteAssessment } from './site-assessment.entity.ts';

export interface ISiteAssessmentRepository {
  list(): Promise<SiteAssessment[]>;
  create(input: NewSiteAssessment): Promise<SiteAssessment>;
}
