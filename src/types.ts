export interface Employee {
  id: number;
  employee_id: string;
  full_name: string;
  role: string;
  department: string;
  photo_url: string;
  issue_date: string;
  status: 'active' | 'inactive';
}

export type NewEmployee = Omit<Employee, 'id' | 'issue_date' | 'status'>;
