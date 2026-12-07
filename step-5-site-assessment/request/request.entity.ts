export interface Request {
  id: number;
  customerName: string;
  projectName: string;
}

export type NewRequest = Omit<Request, 'id'>;
