import type { NewSiteAssessment, SiteAssessment } from './site-assessment.entity.ts';

export const fromBody = (body: unknown): NewSiteAssessment => {
  const b = (body ?? {}) as Record<string, unknown>;
  return { customerName: String(b.customerName ?? ''), siteName: String(b.siteName ?? '') };
};

export const toJson = (a: SiteAssessment) => ({ id: a.id, customerName: a.customerName, siteName: a.siteName });
