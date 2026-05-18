export type UserRole = 'super_admin' | 'branch_admin' | 'employee';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  branchId: string | null; // null for super_admin
  isActive: boolean;
  createdAt: string;
}
