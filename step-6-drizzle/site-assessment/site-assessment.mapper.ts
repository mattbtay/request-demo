import type { SiteAssessment } from './site-assessment.entity.ts';

export interface SiteAssessmentRow { id: number; customer_name: string; site_name: string }

export const toSiteAssessment = (r: SiteAssessmentRow): SiteAssessment =>
  ({ id: r.id, customerName: r.customer_name, siteName: r.site_name });
