
export enum Role {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  HR = 'HR',
  EMPLOYEE = 'EMPLOYEE',
  AUDITOR = 'AUDITOR'
}

export enum Clearance {
  PUBLIC = 1,
  INTERNAL = 2,
  CONFIDENTIAL = 3,
  TOP_SECRET = 4
}

export enum Department {
  IT = 'IT',
  HR = 'HR',
  FINANCE = 'FINANCE',
  SALES = 'SALES',
  EXECUTIVE = 'EXECUTIVE'
}

export interface User {
  id: string;
  username: string;
  passwordHash: string;
  role: Role;
  clearance: Clearance;
  department: Department;
  email: string;
  phone: string;
  isLocked: boolean;
  failedLoginAttempts: number;
  mfaEnabled: boolean;
  lastLogin?: number;
}

export interface Employee {
  id: string;
  userId: string; // Link to User account
  fullName: string;
  position: string;
  salary: number; // Sensitive field
  performanceRating: number;
  joinedDate: string;
  department: Department;
}

export interface Document {
  id: string;
  title: string;
  content: string;
  ownerId: string;
  classification: Clearance; // MAC
  department: Department; // ABAC
  sharedWithIds: string[]; // DAC
  createdAt: number;
  version: number;
}

export interface AuditLog {
  id: string;
  timestamp: number;
  userId: string;
  username: string;
  action: string;
  resource: string;
  details: string;
  ip: string;
  status: 'SUCCESS' | 'DENIED' | 'ERROR';
}

export interface SystemContext {
  currentTime: number; // 0.0 to 24.0
  currentIp: string;
  isVpnActive: boolean;
}

export interface AccessResult {
  allowed: boolean;
  reason: string;
}
