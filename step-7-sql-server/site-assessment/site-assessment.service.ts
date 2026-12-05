import type { SiteAssessment, NewSiteAssessment, SiteAssessmentChanges } from './site-assessment.entity.ts';
import type { ISiteAssessmentRepository } from './site-assessment.repository.interface.ts';

export class SiteAssessmentService {
  constructor(private readonly assessments: ISiteAssessmentRepository) {}

  async getSiteAssessment(id: number): Promise<SiteAssessment> {
    const row = await this.assessments.findById(id);
    if (!row) throw new SiteAssessmentNotFound(id);
    return row;
  }

  listSiteAssessments(): Promise<SiteAssessment[]> {
    return this.assessments.list();
  }

  createSiteAssessment(input: NewSiteAssessment): Promise<SiteAssessment> {
    requireText(input.customerName, 'customerName');
    requireText(input.siteName, 'siteName');
    return this.assessments.create(input);
  }

  async updateSiteAssessment(id: number, changes: SiteAssessmentChanges): Promise<SiteAssessment> {
    await this.getSiteAssessment(id);
    if ('customerName' in changes) requireText(changes.customerName, 'customerName');
    if ('siteName' in changes) requireText(changes.siteName, 'siteName');
    return this.assessments.update(id, changes);
  }
  async deleteSiteAssessment(id: number): Promise<void> {
    await this.getSiteAssessment(id); // 404 if it is already gone
    return this.assessments.delete(id);
  }
}

function requireText(value: unknown, field: string): asserts value is string {
  if (typeof value !== 'string' || !value.trim()) throw new InvalidSiteAssessment(`${field} is required`);
}

export class SiteAssessmentNotFound extends Error {
  constructor(public readonly id: number) {
    super(`site assessment ${id} not found`);
  }
}
export class InvalidSiteAssessment extends Error {}
