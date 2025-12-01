
import { User, Document, Employee, AuditLog, Role, Clearance, Department, SystemContext, AccessResult } from '../types';
import { hashPassword, generateOTP, validatePasswordPolicy } from './securityUtils';

/**
 * SECURE EMPLOYEE MANAGEMENT SYSTEM (SEMS) - MOCK BACKEND
 * 
 * This class simulates a Node.js + Express backend environment.
 * It strictly enforces MAC, DAC, RBAC, RuBAC, and ABAC.
 */
class MockBackend {
  private users: User[] = [];
  private employees: Employee[] = [];
  private documents: Document[] = [];
  private logs: AuditLog[] = [];
  
  // Store active OTPs for verification: username -> otp
  private pendingOtps: Record<string, string> = {};
  
  // Simulated System Context (Environment Variables)
  public systemContext: SystemContext = {
    currentTime: 9.00, // 9 AM start
    currentIp: '192.168.1.100',
    isVpnActive: true,
  };

  constructor() {
    this.seedData();
  }

  // --- 1. DATA SEEDING (Simulating DB Initialization) ---
  private seedData() {
    console.log("[SYSTEM] Initializing Mock Database...");

    // 1. Users (Auth credentials)
    this.users = [
      {
        id: 'u1', username: 'admin', passwordHash: hashPassword('Admin123!'),
        role: Role.ADMIN, clearance: Clearance.TOP_SECRET, department: Department.IT,
        email: 'admin@sems.local', phone: '555-0001', isLocked: false, failedLoginAttempts: 0, mfaEnabled: true
      },
      {
        id: 'u2', username: 'manager_fin', passwordHash: hashPassword('Pass123!'),
        role: Role.MANAGER, clearance: Clearance.CONFIDENTIAL, department: Department.FINANCE,
        email: 'bob@sems.local', phone: '555-0002', isLocked: false, failedLoginAttempts: 0, mfaEnabled: false
      },
      {
        id: 'u3', username: 'hr_manager', passwordHash: hashPassword('Pass123!'),
        role: Role.HR, clearance: Clearance.CONFIDENTIAL, department: Department.HR,
        email: 'alice@sems.local', phone: '555-0003', isLocked: false, failedLoginAttempts: 0, mfaEnabled: false
      },
      {
        id: 'u4', username: 'emp_dev', passwordHash: hashPassword('Pass123!'),
        role: Role.EMPLOYEE, clearance: Clearance.INTERNAL, department: Department.IT,
        email: 'dave@sems.local', phone: '555-0004', isLocked: false, failedLoginAttempts: 0, mfaEnabled: false
      },
      {
        id: 'u5', username: 'auditor', passwordHash: hashPassword('Pass123!'),
        role: Role.AUDITOR, clearance: Clearance.INTERNAL, department: Department.EXECUTIVE,
        email: 'audit@sems.local', phone: '555-0005', isLocked: false, failedLoginAttempts: 0, mfaEnabled: true
      }
    ];

    // 2. Employees (Business Data - linked to Users)
    this.employees = [
      { id: 'e1', userId: 'u1', fullName: 'System Administrator', position: 'CTO', salary: 150000, performanceRating: 5, joinedDate: '2020-01-01', department: Department.IT },
      { id: 'e2', userId: 'u2', fullName: 'Bob Finance', position: 'Finance Manager', salary: 95000, performanceRating: 4, joinedDate: '2021-03-15', department: Department.FINANCE },
      { id: 'e3', userId: 'u3', fullName: 'Alice HR', position: 'HR Director', salary: 92000, performanceRating: 4, joinedDate: '2019-06-20', department: Department.HR },
      { id: 'e4', userId: 'u4', fullName: 'Dave Developer', position: 'Senior Dev', salary: 85000, performanceRating: 3, joinedDate: '2022-01-10', department: Department.IT },
    ];

    // 3. Documents
    this.documents = [
      {
        id: 'd1', title: 'Q3 Financial Audit', content: 'CONFIDENTIAL: Revenue down by 5% due to market volatility.',
        ownerId: 'u2', classification: Clearance.CONFIDENTIAL, department: Department.FINANCE,
        sharedWithIds: [], createdAt: Date.now(), version: 1
      },
      {
        id: 'd2', title: 'Employee Handbook v2', content: 'Standard operating procedures for all staff.',
        ownerId: 'u3', classification: Clearance.PUBLIC, department: Department.HR,
        sharedWithIds: [], createdAt: Date.now(), version: 2
      },
      {
        id: 'd3', title: 'Server Passwords', content: 'TOP SECRET: Root password is "solarwinds123"',
        ownerId: 'u1', classification: Clearance.TOP_SECRET, department: Department.IT,
        sharedWithIds: [], createdAt: Date.now(), version: 1
      },
      {
        id: 'd4', title: 'Project Alpha Specs', content: 'Internal specifications for the new product.',
        ownerId: 'u4', classification: Clearance.INTERNAL, department: Department.IT,
        sharedWithIds: ['u2'], createdAt: Date.now(), version: 1
      }
    ];

    this.logSystemEvent('SYSTEM', 'Startup', 'System initialized successfully.');
  }

  // --- 2. LOGGING & AUDIT ---
  
  private log(userId: string, username: string, action: string, resource: string, details: string, status: 'SUCCESS' | 'DENIED' | 'ERROR') {
    const logEntry: AuditLog = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      userId, username, action, resource, details, status,
      ip: this.systemContext.currentIp
    };
    this.logs.unshift(logEntry);
    
    // Mock Alerting for Suspicious Activity
    if (status === 'DENIED' || status === 'ERROR') {
      console.warn(`[SECURITY ALERT] ${action} denied for user ${username}. Reason: ${details}`);
    } else {
      console.log(`[AUDIT] ${action}: ${status}`);
    }
  }

  private logSystemEvent(userId: string, action: string, details: string) {
    this.log(userId, 'SYSTEM', action, 'SYSTEM', details, 'SUCCESS');
  }

  // --- 3. AUTHENTICATION MODULE ---

  async login(username: string, password: string): Promise<{ success: boolean; user?: User; token?: string; message?: string; otp?: string }> {
    const user = this.users.find(u => u.username === username);
    
    // Simulate DB Lookup Delay
    await new Promise(resolve => setTimeout(resolve, 500));

    if (!user) return { success: false, message: "Invalid credentials" };

    if (user.isLocked) {
      this.log(user.id, user.username, 'LOGIN_ATTEMPT', 'AUTH', 'Account locked', 'DENIED');
      return { success: false, message: "Account is locked. Contact Admin." };
    }

    const hashedInput = hashPassword(password);
    if (user.passwordHash !== hashedInput) {
      user.failedLoginAttempts++;
      if (user.failedLoginAttempts >= 3) {
        user.isLocked = true;
        this.log(user.id, user.username, 'ACCOUNT_LOCKOUT', 'AUTH', 'Max failed attempts reached', 'ERROR');
        return { success: false, message: "Account locked due to too many failed attempts." };
      }
      this.log(user.id, user.username, 'LOGIN_FAILURE', 'AUTH', `Invalid password. Attempt ${user.failedLoginAttempts}/3`, 'DENIED');
      return { success: false, message: "Invalid credentials" };
    }

    // Success - Generate MFA
    const otp = generateOTP();
    this.pendingOtps[username] = otp;
    
    console.log(`%c[MFA SERVICE] OTP for ${username}: ${otp}`, "color: #00ff00; background: #000; font-size: 14px; padding: 4px;");
    
    user.failedLoginAttempts = 0;
    user.lastLogin = Date.now();
    
    // Return the OTP in the mock response so the UI can display it in a toast
    return { success: true, user, token: `mock_jwt_${user.id}_${Date.now()}`, otp };
  }

  async verifyMfa(username: string, otp: string): Promise<boolean> {
    const user = this.users.find(u => u.username === username);
    if (!user) return false;

    const expectedOtp = this.pendingOtps[username];

    // Strict check against stored OTP
    if (expectedOtp && otp === expectedOtp) {
      delete this.pendingOtps[username]; // OTP is one-time use
      this.log(user.id, user.username, 'LOGIN_SUCCESS', 'AUTH', 'MFA Verified', 'SUCCESS');
      return true;
    }
    
    this.log(user.id, user.username, 'MFA_FAILURE', 'AUTH', 'Invalid OTP provided', 'DENIED');
    return false;
  }

  // --- 4. ACCESS CONTROL ENGINE (The Core Security Logic) ---

  /**
   * The Central Policy Enforcement Point (PEP)
   */
  checkAccess(user: User, resourceType: 'DOCUMENT' | 'EMPLOYEE' | 'SALARY' | 'SYSTEM', resource: any, action: 'READ' | 'WRITE' | 'DELETE'): AccessResult {
    
    // A. SYSTEM WIDE RULES (RuBAC)
    // Rule: System maintenance window (e.g. 2AM - 4AM) blocks all writes
    if (action === 'WRITE' || action === 'DELETE') {
      if (this.systemContext.currentTime >= 2 && this.systemContext.currentTime < 4) {
        return { allowed: false, reason: "RuBAC: System in maintenance mode (2AM-4AM). Read-only." };
      }
    }

    // B. RESOURCE SPECIFIC CHECKS
    if (resourceType === 'DOCUMENT') {
      return this.checkDocumentAccess(user, resource as Document, action);
    }
    
    if (resourceType === 'SALARY') {
      return this.checkSalaryAccess(user, resource as Employee);
    }

    if (resourceType === 'SYSTEM') {
      if (user.role === Role.ADMIN) return { allowed: true, reason: "RBAC: Admin has full system access" };
      if (user.role === Role.AUDITOR && action === 'READ') return { allowed: true, reason: "RBAC: Auditor can view logs" };
      return { allowed: false, reason: "RBAC: Insufficient privileges" };
    }

    return { allowed: false, reason: "Unknown resource type" };
  }

  private checkDocumentAccess(user: User, doc: Document, action: string): AccessResult {
    // 1. MAC (Mandatory Access Control)
    if (user.clearance < doc.classification) {
      return { allowed: false, reason: `MAC: Clearance Level ${user.clearance} < Classification Level ${doc.classification}` };
    }

    // 2. RuBAC (Rule-Based) - Time/VPN Restrictions for High Security
    if (doc.classification >= Clearance.CONFIDENTIAL) {
      const isWorkHours = this.systemContext.currentTime >= 8 && this.systemContext.currentTime <= 18;
      if (!isWorkHours && !this.systemContext.isVpnActive) {
        return { allowed: false, reason: "RuBAC: Access to Confidential/Secret data outside work hours requires VPN." };
      }
    }

    // 3. ABAC (Attribute-Based) - Department Silos
    // Confidential docs are only visible to same department OR Admin/Auditor
    if (doc.classification >= Clearance.CONFIDENTIAL) {
      if (user.department !== doc.department && user.role !== Role.ADMIN && user.role !== Role.AUDITOR) {
        return { allowed: false, reason: `ABAC: Confidential data restricted to ${doc.department} department.` };
      }
    }

    // 4. DAC (Discretionary Access Control)
    // Owner OR Shared User OR Admin always has access
    const isOwner = doc.ownerId === user.id;
    const isShared = doc.sharedWithIds.includes(user.id);
    
    if (isOwner) return { allowed: true, reason: "DAC: Resource Owner" };
    if (isShared) return { allowed: true, reason: "DAC: Explicitly Shared" };
    if (user.role === Role.ADMIN) return { allowed: true, reason: "RBAC: Admin Override" };
    
    // If public/internal, allow if department matches or public
    if (doc.classification === Clearance.PUBLIC) return { allowed: true, reason: "Public Document" };
    if (doc.classification === Clearance.INTERNAL && user.department === doc.department) return { allowed: true, reason: "Internal Dept Document" };

    return { allowed: false, reason: "DAC: Explicit permission required." };
  }

  private checkSalaryAccess(user: User, employee: Employee): AccessResult {
    // 1. Self Access
    if (user.id === employee.userId) return { allowed: true, reason: "Accessing own data" };

    // 2. RBAC - HR and Admin
    if (user.role === Role.HR || user.role === Role.ADMIN) return { allowed: true, reason: `RBAC: ${user.role} role privilege` };

    // 3. ABAC + RBAC - Manager of the same department
    if (user.role === Role.MANAGER && user.department === employee.department) {
      // 4. RuBAC - Managers can only view salaries during work hours
      const isWorkHours = this.systemContext.currentTime >= 9 && this.systemContext.currentTime <= 17;
      if (isWorkHours) {
        return { allowed: true, reason: "ABAC+RuBAC: Department Manager during work hours" };
      } else {
        return { allowed: false, reason: "RuBAC: Managers cannot view salaries outside 9-5." };
      }
    }

    return { allowed: false, reason: "Access Denied: Salary data is restricted." };
  }

  // --- 5. DATA OPERATIONS (Simulating Express Controllers) ---

  // DOCUMENTS
  getDocuments(user: User): Document[] {
    // In a real secure system, we filter at the DB query level.
    const docs = this.documents.filter(doc => this.checkAccess(user, 'DOCUMENT', doc, 'READ').allowed);
    this.log(user.id, user.username, 'READ_LIST', 'DOCUMENTS', `Retrieved ${docs.length} documents`, 'SUCCESS');
    return docs;
  }

  createDocument(user: User, data: Partial<Document>) {
    if (this.systemContext.currentTime < 6 || this.systemContext.currentTime > 22) {
       throw new Error("RuBAC: Document creation restricted to 6AM - 10PM");
    }

    const newDoc: Document = {
      id: 'd' + Date.now(),
      title: data.title || 'Untitled',
      content: data.content || '',
      classification: data.classification || Clearance.INTERNAL,
      department: user.department,
      ownerId: user.id,
      sharedWithIds: [],
      createdAt: Date.now(),
      version: 1
    };
    
    this.documents.push(newDoc);
    this.log(user.id, user.username, 'CREATE', 'DOCUMENT', `Created ${newDoc.title}`, 'SUCCESS');
    return newDoc;
  }

  shareDocument(user: User, docId: string, targetUserId: string) {
    const doc = this.documents.find(d => d.id === docId);
    if (!doc) throw new Error("Not found");
    
    // Only owner or admin can share (DAC)
    if (doc.ownerId !== user.id && user.role !== Role.ADMIN) {
      this.log(user.id, user.username, 'SHARE', 'DOCUMENT', `Failed to share ${docId}`, 'DENIED');
      throw new Error("DAC: Only owner can share documents");
    }

    if (!doc.sharedWithIds.includes(targetUserId)) {
      doc.sharedWithIds.push(targetUserId);
      this.log(user.id, user.username, 'SHARE', 'DOCUMENT', `Shared ${doc.title} with ${targetUserId}`, 'SUCCESS');
    }
  }

  // EMPLOYEES
  getEmployees(user: User): Employee[] {
    // List is generally visible to internal staff, but details are filtered
    if (user.clearance < Clearance.INTERNAL) {
       this.log(user.id, user.username, 'READ_LIST', 'EMPLOYEES', 'Insufficient clearance', 'DENIED');
       throw new Error("Insufficient Clearance");
    }
    return this.employees;
  }

  getEmployeeSalary(user: User, employeeId: string): number | null {
    const emp = this.employees.find(e => e.id === employeeId);
    if (!emp) return null;

    const access = this.checkAccess(user, 'SALARY', emp, 'READ');
    if (access.allowed) {
      this.log(user.id, user.username, 'READ_SENSITIVE', 'SALARY', `Viewed salary of ${emp.fullName}`, 'SUCCESS');
      return emp.salary;
    } else {
      this.log(user.id, user.username, 'READ_SENSITIVE', 'SALARY', `Failed to view salary of ${emp.fullName}`, 'DENIED');
      return null;
    }
  }

  // ADMIN
  getLogs(user: User) {
    if (this.checkAccess(user, 'SYSTEM', null, 'READ').allowed) {
      return this.logs;
    }
    throw new Error("Access Denied");
  }

  getUsers(user: User): User[] {
    if (user.role !== Role.ADMIN && user.role !== Role.HR) {
      this.log(user.id, user.username, 'READ_LIST', 'USERS', 'Insufficient privileges', 'DENIED');
      throw new Error("Access Denied");
    }
    this.log(user.id, user.username, 'READ_LIST', 'USERS', `Retrieved ${this.users.length} users`, 'SUCCESS');
    return this.users;
  }

  updateUserRole(admin: User, targetUserId: string, newRole: Role) {
    if (admin.role !== Role.ADMIN) throw new Error("Only Admin can change roles");
    const target = this.users.find(u => u.id === targetUserId);
    if (target) {
      const oldRole = target.role;
      target.role = newRole;
      this.log(admin.id, admin.username, 'UPDATE_ROLE', 'USER', `Changed ${target.username} from ${oldRole} to ${newRole}`, 'SUCCESS');
    }
  }

  backupData(user: User): string {
    if (user.role !== Role.ADMIN) throw new Error("Unauthorized");
    const backup = {
      timestamp: new Date().toISOString(),
      systemContext: this.systemContext,
      data: {
        users: this.users,
        employees: this.employees,
        documents: this.documents,
        logs: this.logs
      }
    };
    this.log(user.id, user.username, 'BACKUP', 'SYSTEM', 'Full system backup generated', 'SUCCESS');
    return JSON.stringify(backup, null, 2);
  }
}

export const backend = new MockBackend();
