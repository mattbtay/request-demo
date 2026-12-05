import type { SiteAssessment } from './site-assessment.entity.ts';
import type { DatabaseSiteAssessment } from './site-assessment.model.ts';

export const toSiteAssessment = (row: DatabaseSiteAssessment): SiteAssessment => ({
  id: row.id,
  customerName: row.customer_name,
  siteName: row.site_name,
  assessedBy: row.assessed_by,
  createdAt: row.created_at,
});
