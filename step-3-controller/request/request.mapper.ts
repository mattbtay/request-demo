import type { Request } from './request.entity.ts';

// A row as SQL Server returns it (snake_case).
export interface RequestRow { id: number; customer_name: string; project_name: string }

// Row in, entity out. The only place the two namings meet.
export const toRequest = (r: RequestRow): Request =>
  ({ id: r.id, customerName: r.customer_name, projectName: r.project_name });
