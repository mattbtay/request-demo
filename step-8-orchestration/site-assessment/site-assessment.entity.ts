// Its own customerName: nothing is shared with a request.
export interface SiteAssessment {
  id: number;
  customerName: string;
  siteName: string;
}

export type NewSiteAssessment = Omit<SiteAssessment, 'id'>;
