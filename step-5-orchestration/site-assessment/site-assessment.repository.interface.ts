import type { SiteAssessment, NewSiteAssessment, SiteAssessmentChanges } from './site-assessment.entity.ts';

export interface ISiteAssessmentRepository {
  findById(id: number): Promise<SiteAssessment | null>;
  list(): Promise<SiteAssessment[]>;
  create(input: NewSiteAssessment): Promise<SiteAssessment>;
  update(id: number, changes: SiteAssessmentChanges): Promise<SiteAssessment>;
  delete(id: number): Promise<void>;
}
