import {
  AccountStatus,
  AccountStatusHistoryEntry,
  AuthSession,
  Company,
  DemoUser,
  EngineeringBranch,
  StudentProfile,
  UserRole,
} from '@/types';
import { registerRuntimeCredential, verifyFrontendCredential } from '@/data/testAccounts';
import { generateId } from '@/utils/formatters';
import { validateCorporateEmail, validateMitaoeLoginEmail } from '@/utils/validation';
import { loadDataset, loadSession, saveDataset, saveSession } from './storage';

/**
 * Future Microservice Target: Auth Service (:8081)
 * Endpoints: POST /api/v1/auth/login, POST /api/v1/auth/register, GET /api/v1/auth/me
 */
export interface LoginResult {
  success: boolean;
  session?: AuthSession;
  user?: DemoUser;
  error?: string;
}

export const ROLE_DASHBOARD_PATH: Record<UserRole, string> = {
  STUDENT: '/student/dashboard',
  FACULTY: '/faculty/dashboard',
  RECRUITER: '/recruiter/dashboard',
  TPO: '/tpo/dashboard',
  SUPER_ADMIN: '/admin/dashboard',
};

export interface StudentSignupInput {
  name: string;
  prn: string;
  email: string;
  branch: EngineeringBranch;
  department: string;
  graduationYear: number;
  admissionYear?: number;
  courseName?: string;
  batchLabel?: string;
  programDurationYears?: number;
  expectedCompletionDate?: string;
  password: string;
}

export interface FacultySignupInput {
  name: string;
  employeeId?: string;
  email: string;
  branch: EngineeringBranch;
  designation: string;
  phone?: string;
  password: string;
}

export interface CompanyRegistrationInput {
  companyName: string;
  industry: string;
  website: string;
  headquarters: string;
  companySize: string;
  hrLeadName: string;
  contactEmail: string;
  contactPhone: string;
  description: string;
  emailDomainVerified?: boolean;
  otpVerifiedAt?: string;
}

export interface StudentTenureInfo {
  admissionYear: number;
  courseName: string;
  batchLabel: string;
  programDurationYears: number;
  extensionYears: number;
  expectedCompletionDate: string;
  isExpired: boolean;
}

/**
 * Evaluates a student's academic tenure and configurable programme duration eligibility.
 * Standard duration defaults to 4 years unless overridden on the student record.
 */
export function evaluateStudentTenureEligibility(
  student: StudentProfile,
  referenceDate: Date = new Date()
): StudentTenureInfo {
  const programDurationYears = student.programDurationYears ?? 4;
  const extensionYears = student.extensionYears ?? 0;
  const admissionYear = student.admissionYear ?? student.graduationYear - programDurationYears;
  const courseName = student.courseName || `B.Tech ${student.branch}`;
  const batchLabel = student.batchLabel || `${admissionYear}–${admissionYear + programDurationYears}`;
  const effectiveGradYear = admissionYear + programDurationYears + extensionYears;
  const expectedCompletionDate =
    student.expectedCompletionDate || `${effectiveGradYear}-05-31`;
  const todayIso = referenceDate.toISOString().slice(0, 10);

  return {
    admissionYear,
    courseName,
    batchLabel,
    programDurationYears,
    extensionYears,
    expectedCompletionDate,
    isExpired: todayIso > expectedCompletionDate,
  };
}

function buildDefaultStudentProfile(params: {
  studentId: string;
  userId: string;
  prn: string;
  name: string;
  email: string;
  branch: EngineeringBranch;
  department: string;
  graduationYear: number;
  admissionYear?: number;
  courseName?: string;
  batchLabel?: string;
  programDurationYears?: number;
  expectedCompletionDate?: string;
  phone?: string;
  now: string;
}): StudentProfile {
  const durationYears = params.programDurationYears ?? 4;
  const admissionYear = params.admissionYear ?? params.graduationYear - durationYears;
  const courseName = params.courseName || `B.Tech ${params.branch}`;
  const batchLabel = params.batchLabel || `${admissionYear}–${params.graduationYear}`;
  const expectedCompletionDate =
    params.expectedCompletionDate || `${params.graduationYear}-05-31`;

  return {
    id: params.studentId,
    userId: params.userId,
    prn: params.prn,
    name: params.name,
    email: params.email,
    phone: params.phone || '',
    dob: '',
    address: '',
    avatarUrl: '/img/ui/default-avatar.png',
    department: params.department,
    branch: params.branch,
    graduationYear: params.graduationYear,
    admissionYear,
    courseName,
    batchLabel,
    programDurationYears: durationYears,
    expectedCompletionDate,
    extensionYears: 0,
    currentSemester: 6,
    cgpa: 0,
    activeBacklogs: 0,
    previousBacklogs: 0,
    academicVerified: false,
    assignedFacultyId:
      params.branch === 'Computer Engineering' || params.branch === 'Information Technology'
        ? 'usr-fac-1'
        : undefined,
    headline: `B.Tech ${params.branch} • Class of ${params.graduationYear}`,
    bio: '',
    placementPreferences: {
      preferredRoles: ['Software Engineer'],
      preferredLocations: ['Pune'],
      workMode: 'Any',
    },
    programmingLanguages: [],
    frameworks: [],
    toolsList: [],
    linkedinUrl: '',
    githubUrl: '',
    portfolioUrl: '',
    skills: [],
    projects: [],
    certifications: [],
    resumes: [],
    semesterResults: [],
    subjectMarks: [],
    backlogHistory: [],
    updatedAt: params.now,
  };
}

export const mockAuthService = {
  login(email: string, password: string, rememberMe = true): LoginResult {
    const dataset = loadDataset();
    const normalizedEmail = email.trim().toLowerCase();
    const user = dataset.users.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!user) {
      return { success: false, error: 'No institutional account found for that email address.' };
    }
    if (!verifyFrontendCredential(normalizedEmail, password)) {
      return { success: false, error: 'Incorrect email or password. Please try again.' };
    }
    if (user.status === 'Blocked') {
      return {
        success: false,
        error: user.statusReason
          ? `This account has been blocked by the TPO / administrator: ${user.statusReason}`
          : 'This account has been blocked by the TPO or portal administrator.',
      };
    }
    if (user.status !== 'Active') {
      return {
        success: false,
        error: user.statusReason
          ? `This account is currently inactive (${user.statusReason}). Please contact the TPO or portal administrator.`
          : 'This account is currently inactive. Please contact the portal administrator.',
      };
    }

    const now = new Date().toISOString();
    if (user.role === 'STUDENT' && user.studentId) {
      const student = dataset.students.find((s) => s.id === user.studentId);
      if (student) {
        const tenure = evaluateStudentTenureEligibility(student);
        if (tenure.isExpired) {
          const reason = `Programme eligibility period ended on ${tenure.expectedCompletionDate}.`;
          const historyEntry: AccountStatusHistoryEntry = {
            id: generateId('ash'),
            status: 'Inactive',
            reason,
            changedBy: 'Eligibility Tenure Policy',
            changedByRole: 'TPO',
            changedAt: now,
          };
          saveDataset({
            ...dataset,
            users: dataset.users.map((u) =>
              u.id === user.id
                ? {
                    ...u,
                    status: 'Inactive',
                    statusReason: reason,
                    statusUpdatedAt: now,
                    statusHistory: [historyEntry, ...(u.statusHistory || [])],
                  }
                : u
            ),
            auditLogs: [
              {
                id: generateId('aud'),
                actorUserId: user.id,
                actorName: user.name,
                actorRole: 'STUDENT',
                action: 'STUDENT_AUTO_DEACTIVATED',
                module: 'Auth',
                description: `Auto-marked ${user.name} Inactive on login attempt (${reason}).`,
                timestamp: now,
              },
              ...dataset.auditLogs,
            ],
          });
          return {
            success: false,
            error: `This student account is inactive because the programme completion date (${tenure.expectedCompletionDate}) has passed. Contact the TPO for review or extension.`,
          };
        }
      }
    }
    const updatedUsers = dataset.users.map((u) =>
      u.id === user.id ? { ...u, lastActiveAt: now } : u
    );
    const updatedActivity = [
      {
        id: generateId('sys'),
        eventType: 'LOGIN' as const,
        actorName: user.name,
        actorRole: user.role,
        summary: `Signed in (${user.role})`,
        timestamp: now,
      },
      ...dataset.systemActivities,
    ];

    saveDataset({
      ...dataset,
      users: updatedUsers,
      systemActivities: updatedActivity,
    });

    const session: AuthSession = {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      loginAt: now,
      rememberMe,
    };
    saveSession(session);

    return { success: true, session, user };
  },

  registerStudent(input: StudentSignupInput): LoginResult {
    const dataset = loadDataset();
    const normalizedEmail = input.email.trim().toLowerCase();
    const cleanPrn = input.prn.trim();

    if (dataset.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { success: false, error: 'An account with this institutional email already exists.' };
    }
    if (dataset.students.some((s) => s.prn.toLowerCase() === cleanPrn.toLowerCase())) {
      return { success: false, error: 'A student profile with this PRN is already registered.' };
    }

    const now = new Date().toISOString();
    const userId = generateId('usr-stu');
    const studentId = generateId('stu');

    // Keep password strictly in memory for runtime session login (never persisted to localStorage)
    registerRuntimeCredential(normalizedEmail, input.password);

    const newUser: DemoUser = {
      id: userId,
      name: input.name.trim(),
      email: normalizedEmail,
      role: 'STUDENT',
      status: 'Active',
      statusReason: 'Self-registered student account',
      statusUpdatedAt: now,
      statusHistory: [
        {
          id: generateId('ash'),
          status: 'Active',
          reason: 'Self-registered student account',
          changedBy: input.name.trim(),
          changedByRole: 'STUDENT',
          changedAt: now,
        },
      ],
      avatarUrl: '/img/ui/default-avatar.png',
      departmentOrTitle: `${input.courseName || `B.Tech ${input.branch}`} (${input.graduationYear})`,
      studentId,
      createdAt: now,
      lastActiveAt: now,
    };

    const newStudent = buildDefaultStudentProfile({
      studentId,
      userId,
      prn: cleanPrn,
      name: input.name.trim(),
      email: normalizedEmail,
      branch: input.branch,
      department: input.department,
      graduationYear: input.graduationYear,
      admissionYear: input.admissionYear,
      courseName: input.courseName,
      batchLabel: input.batchLabel,
      programDurationYears: input.programDurationYears,
      expectedCompletionDate: input.expectedCompletionDate,
      now,
    });

    const welcomeNotif = {
      id: generateId('notif'),
      recipientUserId: userId,
      title: 'Welcome to MITAOE Placement Portal',
      message:
        'Complete your profile, academic records, skills, and upload your PDF resume. Your faculty coordinator will verify academic eligibility.',
      category: 'ANNOUNCEMENT' as const,
      isRead: false,
      relatedPath: '/student/profile',
      createdAt: now,
    };

    saveDataset({
      ...dataset,
      users: [newUser, ...dataset.users],
      students: [newStudent, ...dataset.students],
      notifications: [welcomeNotif, ...dataset.notifications],
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: userId,
          actorName: newUser.name,
          actorRole: 'STUDENT',
          action: 'STUDENT_REGISTERED',
          module: 'Auth',
          description: `New student registered via self-signup (${cleanPrn}, ${input.branch}).`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
    });

    const session: AuthSession = {
      userId,
      email: newUser.email,
      name: newUser.name,
      role: 'STUDENT',
      loginAt: now,
      rememberMe: true,
    };
    saveSession(session);

    return { success: true, session, user: newUser };
  },

  registerFaculty(input: FacultySignupInput): LoginResult {
    const dataset = loadDataset();
    const normalizedEmail = input.email.trim().toLowerCase();
    const domainErr = validateMitaoeLoginEmail(normalizedEmail, 'Institutional email');
    if (domainErr) {
      return { success: false, error: domainErr };
    }
    if (dataset.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { success: false, error: 'An account with this institutional email already exists.' };
    }

    const now = new Date().toISOString();
    const userId = generateId('usr-fac');
    const empId = input.employeeId?.trim().toUpperCase();

    registerRuntimeCredential(normalizedEmail, input.password);

    const newUser: DemoUser = {
      id: userId,
      name: input.name.trim(),
      email: normalizedEmail,
      role: 'FACULTY',
      status: 'Active',
      statusReason: 'Self-registered faculty coordinator account',
      statusUpdatedAt: now,
      statusHistory: [
        {
          id: generateId('ash'),
          status: 'Active',
          reason: empId
            ? `Self-registered faculty coordinator (${empId})`
            : 'Self-registered faculty coordinator',
          changedBy: input.name.trim(),
          changedByRole: 'FACULTY',
          changedAt: now,
        },
      ],
      avatarUrl: '/img/ui/default-avatar.png',
      phone: input.phone?.trim(),
      departmentOrTitle: empId
        ? `${input.designation.trim()} • ${input.branch} (${empId})`
        : `${input.designation.trim()} • ${input.branch}`,
      assignedBranch: input.branch,
      createdAt: now,
      lastActiveAt: now,
    };

    const welcomeNotif = {
      id: generateId('notif'),
      recipientUserId: userId,
      title: 'Welcome Faculty Coordinator',
      message: `Your MITAOE Faculty Coordination workspace for ${input.branch} is active.`,
      category: 'ANNOUNCEMENT' as const,
      isRead: false,
      relatedPath: '/faculty/verification',
      createdAt: now,
    };

    saveDataset({
      ...dataset,
      users: [newUser, ...dataset.users],
      notifications: [welcomeNotif, ...dataset.notifications],
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: userId,
          actorName: newUser.name,
          actorRole: 'FACULTY',
          action: 'FACULTY_REGISTERED',
          module: 'Auth',
          description: `New faculty coordinator registered via self-signup (${empId}, ${input.branch}).`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
    });

    const session: AuthSession = {
      userId,
      email: newUser.email,
      name: newUser.name,
      role: 'FACULTY',
      loginAt: now,
      rememberMe: true,
    };
    saveSession(session);

    return { success: true, session, user: newUser };
  },

  submitCompanyRegistrationRequest(input: CompanyRegistrationInput): Company {
    const dataset = loadDataset();
    const normalizedEmail = input.contactEmail.trim().toLowerCase();

    const domainErr = validateCorporateEmail(normalizedEmail, 'Corporate email');
    if (domainErr) {
      throw new Error(domainErr);
    }

    if (dataset.companies.some((c) => c.name.toLowerCase() === input.companyName.trim().toLowerCase())) {
      throw new Error('A company registration with this name already exists.');
    }

    const now = new Date().toISOString();
    const companyId = generateId('comp');
    const recruiterUserId = generateId('usr-rec');

    const newRecruiterUser: DemoUser = {
      id: recruiterUserId,
      name: input.hrLeadName.trim(),
      email: normalizedEmail,
      role: 'RECRUITER',
      status: 'Inactive', // Inactive until TPO / Super Admin verifies request
      statusReason: 'Pending TPO / Admin authorization for company onboarding',
      statusUpdatedAt: now,
      avatarUrl: '/img/ui/default-avatar.png',
      phone: input.contactPhone.trim(),
      departmentOrTitle: `Recruiter Request • ${input.companyName.trim()}`,
      companyId,
      createdAt: now,
      lastActiveAt: now,
    };

    const newCompany: Company = {
      id: companyId,
      name: input.companyName.trim(),
      logoUrl: '/img/companies/company-placeholder.png',
      industry: input.industry.trim(),
      description: input.description.trim(),
      website: input.website.trim(),
      headquarters: input.headquarters.trim(),
      companySize: input.companySize.trim(),
      contactEmail: normalizedEmail,
      contactPhone: input.contactPhone.trim(),
      hrLeadName: input.hrLeadName.trim(),
      recruiterUserId,
      verificationStatus: 'Pending',
      verificationNotes: 'Company registration request submitted online; awaiting TPO & Admin review.',
      submittedAt: now,
      emailDomainVerified: input.emailDomainVerified ?? true,
      otpVerifiedAt: input.otpVerifiedAt,
      verificationHistory: [
        {
          id: generateId('vh'),
          status: 'Pending',
          reviewedBy: input.hrLeadName.trim(),
          notes: input.otpVerifiedAt
            ? 'Submitted corporate onboarding request after domain regex check and Email OTP authentication.'
            : 'Submitted corporate onboarding request via public company request form.',
          timestamp: now,
        },
      ],
      accountStatus: 'Inactive',
    };

    const adminAndTpoNotifs = dataset.users
      .filter((u) => u.role === 'TPO' || u.role === 'SUPER_ADMIN')
      .map((u) => ({
        id: generateId('notif'),
        recipientUserId: u.id,
        title: `New Company Registration Request: ${newCompany.name}`,
        message: `${newCompany.hrLeadName} (${newCompany.contactEmail}) requested recruiter onboarding.`,
        category: 'VERIFICATION' as const,
        isRead: false,
        relatedPath: u.role === 'TPO' ? '/tpo/companies' : '/admin/companies',
        createdAt: now,
      }));

    saveDataset({
      ...dataset,
      users: [newRecruiterUser, ...dataset.users],
      companies: [newCompany, ...dataset.companies],
      notifications: [...adminAndTpoNotifs, ...dataset.notifications],
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: recruiterUserId,
          actorName: newCompany.hrLeadName,
          actorRole: 'RECRUITER',
          action: 'COMPANY_REGISTRATION_REQUESTED',
          module: 'Company Verification',
          description: `Company registration request submitted by ${newCompany.name} (Pending review).`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
    });

    return newCompany;
  },

  logout(): void {
    saveSession(null);
  },

  getCurrentSession(): AuthSession | null {
    const session = loadSession();
    if (!session) return null;
    const dataset = loadDataset();
    const user = dataset.users.find((u) => u.id === session.userId);
    if (!user || user.status !== 'Active') {
      saveSession(null);
      return null;
    }
    return {
      ...session,
      name: user.name,
      role: user.role,
      email: user.email,
    };
  },

  getCurrentUser(): DemoUser | null {
    const session = this.getCurrentSession();
    if (!session) return null;
    const dataset = loadDataset();
    return dataset.users.find((u) => u.id === session.userId) ?? null;
  },

  listUsers(): DemoUser[] {
    return loadDataset().users;
  },

  createUserByAdmin(
    actor: DemoUser,
    input: {
      name: string;
      email: string;
      role: UserRole;
      departmentOrTitle: string;
      phone?: string;
      assignedBranch?: EngineeringBranch;
      password: string;
    }
  ): DemoUser {
    if (actor.role !== 'SUPER_ADMIN') {
      throw new Error('Forbidden: Only Super Admin can provision new accounts.');
    }
    const dataset = loadDataset();
    const normalizedEmail = input.email.trim().toLowerCase();
    if (dataset.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('A user with this email already exists.');
    }

    registerRuntimeCredential(normalizedEmail, input.password);
    const now = new Date().toISOString();
    const userId = generateId('usr');
    const studentId = input.role === 'STUDENT' ? generateId('stu') : undefined;
    const newUser: DemoUser = {
      id: userId,
      name: input.name.trim(),
      email: normalizedEmail,
      role: input.role,
      status: 'Active',
      avatarUrl: '/img/ui/default-avatar.png',
      phone: input.phone?.trim(),
      departmentOrTitle: input.departmentOrTitle.trim(),
      assignedBranch: input.assignedBranch,
      studentId,
      createdAt: now,
      lastActiveAt: now,
    };

    const nextStudents =
      input.role === 'STUDENT' && studentId
        ? [
            buildDefaultStudentProfile({
              studentId,
              userId,
              prn: `MITAOE${Math.floor(100000 + Math.random() * 900000)}`,
              name: newUser.name,
              email: normalizedEmail,
              branch: input.assignedBranch || 'Computer Engineering',
              department: input.departmentOrTitle.trim() || 'School of Computer Engineering & Technology',
              graduationYear: 2027,
              phone: input.phone?.trim(),
              now,
            }),
            ...dataset.students,
          ]
        : dataset.students;

    saveDataset({
      ...dataset,
      users: [newUser, ...dataset.users],
      students: nextStudents,
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action: 'USER_PROVISIONED',
          module: 'System Administration',
          description: `Provisioned ${input.role} account for ${newUser.name} (${newUser.email}).`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
      systemActivities: [
        {
          id: generateId('sys'),
          eventType: 'ACCOUNT_STATUS',
          actorName: actor.name,
          actorRole: actor.role,
          summary: `Created ${input.role} user ${newUser.name}.`,
          timestamp: now,
        },
        ...dataset.systemActivities,
      ],
    });

    return newUser;
  },

  updateUserStatus(
    actor: DemoUser,
    targetUserId: string,
    status: AccountStatus,
    reason?: string
  ): DemoUser {
    const dataset = loadDataset();
    const target = dataset.users.find((u) => u.id === targetUserId);
    if (!target) throw new Error('User not found.');
    const canManage =
      actor.role === 'SUPER_ADMIN' || (actor.role === 'TPO' && target.role === 'STUDENT');
    if (!canManage) {
      throw new Error(
        'Forbidden: Only Super Admin (or TPO for student accounts) can change activation status.'
      );
    }
    if (target.id === actor.id && status !== 'Active') {
      throw new Error('Cannot deactivate or block your own active session.');
    }

    const now = new Date().toISOString();
    const resolvedReason =
      reason?.trim() || `Status changed to ${status} by ${actor.name}`;
    const historyEntry: AccountStatusHistoryEntry = {
      id: generateId('ash'),
      status,
      reason: resolvedReason,
      changedBy: actor.name,
      changedByRole: actor.role,
      changedAt: now,
    };
    const updatedUser: DemoUser = {
      ...target,
      status,
      statusReason: resolvedReason,
      statusUpdatedAt: now,
      statusHistory: [historyEntry, ...(target.statusHistory || [])],
    };
    saveDataset({
      ...dataset,
      users: dataset.users.map((u) => (u.id === targetUserId ? updatedUser : u)),
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action:
            status === 'Active'
              ? 'USER_ACTIVATED'
              : status === 'Blocked'
                ? 'USER_BLOCKED'
                : 'USER_DEACTIVATED',
          module: actor.role === 'TPO' ? 'Student Profile' : 'System Administration',
          description: `Set account status of ${target.name} (${target.role}) to ${status}. Reason: ${resolvedReason}`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
      systemActivities: [
        {
          id: generateId('sys'),
          eventType: 'ACCOUNT_STATUS',
          actorName: actor.name,
          actorRole: actor.role,
          summary: `Set ${target.name} (${target.role}) status to ${status}: ${resolvedReason}`,
          timestamp: now,
        },
        ...dataset.systemActivities,
      ],
    });
    return updatedUser;
  },

  updateStudentAccountStatus(
    actor: DemoUser,
    studentId: string,
    input: {
      status: AccountStatus;
      reason: string;
      programDurationYears?: number;
      expectedCompletionDate?: string;
      extensionYears?: number;
    }
  ): { user: DemoUser; student: StudentProfile } {
    if (actor.role !== 'TPO' && actor.role !== 'SUPER_ADMIN') {
      throw new Error('Forbidden: Only TPO or Super Admin can manage student account status.');
    }
    const trimmedReason = input.reason.trim();
    if (trimmedReason.length < 3) {
      throw new Error('Please provide a clear reason (minimum 3 characters) for this status change.');
    }

    const dataset = loadDataset();
    const student = dataset.students.find((s) => s.id === studentId);
    if (!student) throw new Error('Student record not found.');
    const targetUser = dataset.users.find((u) => u.id === student.userId);
    if (!targetUser) throw new Error('Linked student user account not found.');

    const now = new Date().toISOString();
    const historyEntry: AccountStatusHistoryEntry = {
      id: generateId('ash'),
      status: input.status,
      reason: trimmedReason,
      changedBy: actor.name,
      changedByRole: actor.role,
      changedAt: now,
    };

    const updatedUser: DemoUser = {
      ...targetUser,
      status: input.status,
      statusReason: trimmedReason,
      statusUpdatedAt: now,
      statusHistory: [historyEntry, ...(targetUser.statusHistory || [])],
    };

    const updatedStudent: StudentProfile = {
      ...student,
      programDurationYears: input.programDurationYears ?? student.programDurationYears,
      expectedCompletionDate: input.expectedCompletionDate ?? student.expectedCompletionDate,
      extensionYears: input.extensionYears ?? student.extensionYears,
      updatedAt: now,
    };

    const notif = {
      id: generateId('notif'),
      recipientUserId: targetUser.id,
      title: `Account Status Updated: ${input.status}`,
      message: `Your placement portal status was updated to ${input.status} by ${actor.name}. Reason: ${trimmedReason}`,
      category: 'ANNOUNCEMENT' as const,
      isRead: false,
      relatedPath: '/student/profile',
      createdAt: now,
    };

    saveDataset({
      ...dataset,
      users: dataset.users.map((u) => (u.id === targetUser.id ? updatedUser : u)),
      students: dataset.students.map((s) => (s.id === student.id ? updatedStudent : s)),
      notifications: [notif, ...dataset.notifications],
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action: `STUDENT_STATUS_${input.status.toUpperCase()}`,
          module: 'Student Profile',
          description: `Updated ${student.name} (${student.prn}) account to ${input.status}. Reason: ${trimmedReason}`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
      systemActivities: [
        {
          id: generateId('sys'),
          eventType: 'ACCOUNT_STATUS',
          actorName: actor.name,
          actorRole: actor.role,
          summary: `${input.status} student ${student.name}: ${trimmedReason}`,
          timestamp: now,
        },
        ...dataset.systemActivities,
      ],
    });

    return { user: updatedUser, student: updatedStudent };
  },

  flagOrDeactivateExpiredStudents(actor: DemoUser): {
    updatedCount: number;
    updatedNames: string[];
  } {
    if (actor.role !== 'TPO' && actor.role !== 'SUPER_ADMIN') {
      throw new Error('Forbidden: Only TPO or Super Admin can run student eligibility expiry review.');
    }

    const dataset = loadDataset();
    const now = new Date().toISOString();
    const expiredStudentUserIds = new Set<string>();
    const reasonByUserId = new Map<string, string>();
    const updatedNames: string[] = [];

    dataset.students.forEach((stu) => {
      const tenure = evaluateStudentTenureEligibility(stu);
      const user = dataset.users.find((u) => u.id === stu.userId);
      if (tenure.isExpired && user && user.status === 'Active') {
        expiredStudentUserIds.add(user.id);
        reasonByUserId.set(
          user.id,
          `Eligibility period (${tenure.programDurationYears + tenure.extensionYears} yrs) completed on ${tenure.expectedCompletionDate}.`
        );
        updatedNames.push(stu.name);
      }
    });

    if (expiredStudentUserIds.size === 0) {
      return { updatedCount: 0, updatedNames: [] };
    }

    const updatedUsers = dataset.users.map((u) => {
      if (!expiredStudentUserIds.has(u.id)) return u;
      const reason = reasonByUserId.get(u.id) || 'Programme eligibility period completed.';
      const entry: AccountStatusHistoryEntry = {
        id: generateId('ash'),
        status: 'Inactive',
        reason,
        changedBy: actor.name,
        changedByRole: actor.role,
        changedAt: now,
      };
      return {
        ...u,
        status: 'Inactive' as AccountStatus,
        statusReason: reason,
        statusUpdatedAt: now,
        statusHistory: [entry, ...(u.statusHistory || [])],
      };
    });

    saveDataset({
      ...dataset,
      users: updatedUsers,
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action: 'EXPIRED_STUDENTS_DEACTIVATED',
          module: 'Student Profile',
          description: `Marked ${updatedNames.length} graduated/expired student account(s) Inactive: ${updatedNames.join(', ')}.`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
      systemActivities: [
        {
          id: generateId('sys'),
          eventType: 'ACCOUNT_STATUS',
          actorName: actor.name,
          actorRole: actor.role,
          summary: `Deactivated ${updatedNames.length} expired student account(s) via programme duration review.`,
          timestamp: now,
        },
        ...dataset.systemActivities,
      ],
    });

    return { updatedCount: updatedNames.length, updatedNames };
  },

  updateUserProfileByAdmin(
    actor: DemoUser,
    targetUserId: string,
    patch: Partial<Pick<DemoUser, 'name' | 'phone' | 'departmentOrTitle' | 'role' | 'assignedBranch'>>
  ): DemoUser {
    if (actor.role !== 'SUPER_ADMIN') {
      throw new Error('Forbidden: Only Super Admin can modify user accounts or roles.');
    }
    const dataset = loadDataset();
    const target = dataset.users.find((u) => u.id === targetUserId);
    if (!target) throw new Error('User not found.');

    const now = new Date().toISOString();
    const updatedUser: DemoUser = { ...target, ...patch };
    const roleChanged = patch.role && patch.role !== target.role;

    saveDataset({
      ...dataset,
      users: dataset.users.map((u) => (u.id === targetUserId ? updatedUser : u)),
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action: roleChanged ? 'USER_ROLE_CHANGED' : 'USER_UPDATED',
          module: 'System Administration',
          description: roleChanged
            ? `Updated role of ${target.name} from ${target.role} to ${patch.role}.`
            : `Updated profile details for ${target.name}.`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
      systemActivities: [
        {
          id: generateId('sys'),
          eventType: roleChanged ? 'ROLE_CHANGE' : 'ACCOUNT_STATUS',
          actorName: actor.name,
          actorRole: actor.role,
          summary: roleChanged
            ? `Updated role assignment: ${target.name} → ${patch.role}`
            : `Edited user profile metadata for ${target.name}`,
          timestamp: now,
        },
        ...dataset.systemActivities,
      ],
    });
    return updatedUser;
  },
};
