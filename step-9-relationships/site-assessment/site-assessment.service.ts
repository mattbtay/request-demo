import type { NewSiteAssessment, SiteAssessment } from './site-assessment.entity.ts';
import type { Logger } from '../logging/logger.ts';
import type { ISiteAssessmentRepository } from './site-assessment.repository.interface.ts';

export class SiteAssessmentService {
  constructor(private readonly assessments: ISiteAssessmentRepository, private readonly log: Logger) {}

  listSiteAssessments(): Promise<SiteAssessment[]> {
    this.log.debug('list');
    return this.assessments.list();
  }

  createSiteAssessment(input: NewSiteAssessment): Promise<SiteAssessment> {
    this.log.debug({ input }, 'create');
    if (!input.siteName) throw new InvalidSiteAssessment('siteName is required');
    return this.assessments.create(input);
  }
}

export class InvalidSiteAssessment extends Error {}
