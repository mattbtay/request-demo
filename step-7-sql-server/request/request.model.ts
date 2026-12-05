// The requests row as SQL Server returns it. snake_case, nothing else reads this.
export interface DatabaseRequest {
  id: number;
  customer_name: string;
  project_name: string;
  created_by: string;
  created_at: Date;
}
