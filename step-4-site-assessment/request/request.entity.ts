// The request as the rest of the code sees it. camelCase, no database words.
export interface Request {
  id: number;
  customerName: string;
  projectName: string;
  createdBy: string;
  createdAt: Date;
}

// What a caller supplies to create one. The repository assigns id and createdAt.
export type NewRequest = Pick<Request, 'customerName' | 'projectName' | 'createdBy'>;

// What a caller may change later.
export type RequestChanges = Partial<Pick<Request, 'customerName' | 'projectName'>>;
