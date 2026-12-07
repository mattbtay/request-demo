import type { Db } from '../db/drizzle.ts';
import type { NewSiteAssessment, SiteAssessment } from './site-assessment.entity.ts';
import type { ISiteAssessmentRepository } from './site-assessment.repository.interface.ts';
import { siteAssessments } from './site-assessment.schema.ts';

export class DrizzleSiteAssessmentRepository implements ISiteAssessmentRepository {
  constructor(private readonly db: Db) {}

  list(): Promise<SiteAssessment[]> {
    return this.db.select().from(siteAssessments);
  }

  async create(input: NewSiteAssessment): Promise<SiteAssessment> {
    const [created] = await this.db.insert(siteAssessments).output().values(input);
    return created;
  }
}
