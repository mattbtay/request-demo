import type { Request } from './request.entity.ts';
import type { DatabaseRequest } from './request.model.ts';

export const toRequest = (row: DatabaseRequest): Request => ({
  id: row.id,
  customerName: row.customer_name,
  projectName: row.project_name,
  createdBy: row.created_by,
  createdAt: row.created_at,
});
