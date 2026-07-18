export interface Employee {
  _id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  salary: number;
  joiningDate: string;
  status: 'active' | 'inactive' | 'on_leave';
  role: 'super_admin' | 'hr_manager' | 'employee';
  reportingManager: Employee | null;
  profileImage: string | null;
  address: string;
  emergencyContact: string;
  bloodGroup: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  employeeId: string;
  profileImage: string | null;
}

export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
  onLeaveEmployees: number;
  departmentCount: number;
  departmentStats: { _id: string; count: number }[];
  joiningTrend: { _id: string; count: number }[];
  roleStats: { _id: string; count: number }[];
}

export interface OrgTreeNode {
  _id: string;
  name: string;
  employeeId: string;
  designation: string;
  role: string;
  profileImage: string | null;
  department: string;
  children: OrgTreeNode[];
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}
