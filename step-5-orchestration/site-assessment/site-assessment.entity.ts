// A site assessment on its own. It carries its own customerName: it is NOT
// shared with a request. If one is ever created from a request, the value is
// copied in at that moment, nothing more.
export interface SiteAssessment {
  id: number;
  customerName: string;
  siteName: string;
  assessedBy: string;
  createdAt: Date;
}

export type NewSiteAssessment = Pick<SiteAssessment, 'customerName' | 'siteName' | 'assessedBy'>;
export type SiteAssessmentChanges = Partial<Pick<SiteAssessment, 'customerName' | 'siteName'>>;
