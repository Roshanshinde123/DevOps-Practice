export type UserRole = 'STUDENT' | 'FACULTY' | 'RECRUITER' | 'TPO' | 'SUPER_ADMIN';

export type AccountStatus = 'Active' | 'Inactive' | 'Blocked';

export interface AccountStatusHistoryEntry {
  id: string;
  status: AccountStatus;
  reason: string;
  changedBy: string;
  changedByRole: UserRole;
  changedAt: string;
}

export type EngineeringBranch =
  | 'Computer Engineering'
  | 'Information Technology'
  | 'Electronics & Telecommunication'
  | 'Mechanical Engineering'
  | 'Chemical Engineering'
  | 'Civil Engineering';

// ==========================================
// AUTH SERVICE (:8081)
// ==========================================
// Safe user record persisted in frontend state — NEVER includes password
export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: AccountStatus;
  avatarUrl?: string;
  phone?: string;
  departmentOrTitle?: string;
  assignedBranch?: EngineeringBranch; // For FACULTY role
  companyId?: string; // Reference only for RECRUITER role
  studentId?: string; // Reference only for STUDENT role
  statusReason?: string;
  statusUpdatedAt?: string;
  statusHistory?: AccountStatusHistoryEntry[];
  createdAt: string;
  lastActiveAt: string;
}

export interface AuthSession {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  loginAt: string;
  rememberMe: boolean;
}

// ==========================================
// STUDENT SERVICE (:8082)
// ==========================================
export type SkillCategory =
  | 'Programming'
  | 'Frontend'
  | 'Backend'
  | 'Database'
  | 'AI/ML'
  | 'Tools'
  | 'Soft Skills';

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  proficiency: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
  duration: string;
  imageUrl?: string; // Uploaded project thumbnail only
}

export interface CertificationItem {
  id: string;
  name: string;
  issuingOrganization: string;
  issueDate: string;
  expiryDate?: string;
  credentialId?: string;
  credentialUrl?: string;
  certificateFileName?: string;
  certificatePreviewUrl?: string; // Local ObjectURL/DataURL preview only
}

export interface SubjectMark {
  code: string;
  name: string;
  semester: number;
  credits: number;
  internalMarks: number;
  externalMarks: number;
  totalMarks: number;
  maxMarks: number;
  grade: string;
  status: 'Pass' | 'Fail' | 'Cleared';
}

export interface SemesterResult {
  semester: number;
  sgpa: number;
  creditsEarned: number;
  status: 'Passed' | 'Active Backlog' | 'Cleared';
}

export interface ResumeVersion {
  id: string;
  title: string;
  fileName: string;
  fileSizeLabel: string;
  uploadedAt: string;
  isPrimary: boolean;
  previewDataUrl?: string;
  summaryText?: string;
  targetRole?: string;
}

export interface PlacementPreferences {
  preferredRoles: string[];
  preferredLocations: string[];
  workMode: 'Any' | 'On-site' | 'Hybrid' | 'Remote';
  expectedPackageLpa?: number;
}

export interface StudentProfile {
  id: string;
  userId: string;
  prn: string;
  name: string;
  email: string;
  phone: string;
  dob: string;
  address: string;
  avatarUrl: string;
  department: string;
  branch: EngineeringBranch;
  graduationYear: number;
  admissionYear?: number;
  courseName?: string;
  batchLabel?: string;
  programDurationYears?: number; // Standard 4 years for B.Tech, configurable
  expectedCompletionDate?: string; // ISO YYYY-MM-DD
  extensionYears?: number; // Approved TPO extension years beyond standard duration
  currentSemester: number;
  cgpa: number;
  activeBacklogs: number;
  previousBacklogs: number;
  academicVerified: boolean;
  assignedFacultyId?: string;
  headline: string;
  bio: string;
  placementPreferences: PlacementPreferences;
  programmingLanguages: string[];
  frameworks: string[];
  toolsList: string[];
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
  skills: SkillItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  resumes: ResumeVersion[];
  semesterResults: SemesterResult[];
  subjectMarks: SubjectMark[];
  backlogHistory: Array<{
    id: string;
    subjectCode: string;
    subjectName: string;
    semester: number;
    status: 'Active' | 'Cleared';
    clearedInAttempt?: string;
  }>;
  updatedAt: string;
}

// ==========================================
// FACULTY SERVICE (Academic Coordination)
// ==========================================
export interface FacultyAssessment {
  id: string;
  studentId: string;
  facultyUserId: string;
  facultyName: string;
  readinessRating: 'Placement Ready' | 'Needs Technical Prep' | 'Needs Communication Coaching';
  technicalScore: number; // 1–10
  comments: string;
  assessedAt: string;
}

export interface PlacementRecommendation {
  id: string;
  studentId: string;
  driveId?: string; // Optional specific drive or general readiness
  facultyUserId: string;
  facultyName: string;
  note: string;
  status: 'Recommended' | 'Reviewed by TPO';
  createdAt: string;
}

// ==========================================
// COMPANY SERVICE (:8083)
// ==========================================
export type CompanyVerificationStatus = 'Not Submitted' | 'Pending' | 'Verified' | 'Rejected';

export interface VerificationHistoryEntry {
  id: string;
  status: CompanyVerificationStatus;
  reviewedBy: string;
  notes: string;
  timestamp: string;
}

export interface Company {
  id: string;
  name: string;
  logoUrl: string;
  industry: string;
  description: string;
  website: string;
  headquarters: string;
  companySize: string;
  contactEmail: string;
  contactPhone: string;
  hrLeadName: string;
  recruiterUserId: string;
  verificationStatus: CompanyVerificationStatus;
  verificationNotes?: string;
  submittedAt?: string;
  verifiedAt?: string;
  verificationHistory: VerificationHistoryEntry[];
  emailDomainVerified?: boolean;
  otpVerifiedAt?: string;
  accountStatus: AccountStatus;
}

// ==========================================
// DRIVE SERVICE (:8084)
// ==========================================
export type DriveType = 'Full-Time' | 'Internship' | 'Internship + PPO';

export type DriveStatus =
  | 'Draft'
  | 'Pending Approval'
  | 'Changes Requested'
  | 'Approved'
  | 'Published'
  | 'Rejected'
  | 'Closed';

export interface DriveApprovalHistoryEntry {
  id: string;
  action: string;
  actorName: string;
  notes?: string;
  timestamp: string;
}

export interface Drive {
  id: string;
  companyId: string;
  createdByUserId: string;
  jobTitle: string;
  jobDescription: string;
  jobType: DriveType;
  location: string;
  openings: number;
  packageLpa: number;
  packageLabel: string;
  eligibleBranches: EngineeringBranch[];
  minimumCgpa: number;
  maximumBacklogs: number;
  graduationYear: number;
  requiredSkills: string[];
  applicationDeadline: string;
  selectionProcess: string;
  recruitmentRounds: string[];
  instructions: string;
  status: DriveStatus;
  tpoReviewNotes?: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  approvalHistory: DriveApprovalHistoryEntry[];
}

export interface EligibilityCriterionCheck {
  key: 'verification' | 'cgpa' | 'branch' | 'backlogs' | 'graduationYear';
  label: string;
  studentValue: string;
  requiredValue: string;
  status: 'PASS' | 'FAIL' | 'VERIFICATION_REQUIRED';
}

export interface EligibilityResult {
  status: 'ELIGIBLE' | 'NOT_ELIGIBLE' | 'VERIFICATION_REQUIRED';
  isEligible: boolean;
  reasons: string[];
  checks: EligibilityCriterionCheck[];
}

// ==========================================
// APPLICATION SERVICE (:8085)
// ==========================================
export type ApplicationStatus =
  | 'Applied'
  | 'Under Review'
  | 'Resume Screening'
  | 'Assessment'
  | 'Technical Interview'
  | 'HR Interview'
  | 'Shortlisted'
  | 'Selected'
  | 'Offer Released'
  | 'Rejected'
  | 'Withdrawn';

export interface ApplicationStatusHistory {
  id: string;
  status: ApplicationStatus;
  note: string;
  updatedBy: string;
  timestamp: string;
}

export interface Application {
  id: string;
  studentId: string;
  driveId: string;
  companyId: string;
  resumeId: string;
  resumeTitleSnapshot: string;
  cgpaSnapshot: number;
  branchSnapshot: EngineeringBranch;
  backlogsSnapshot: number;
  status: ApplicationStatus;
  appliedAt: string;
  updatedAt: string;
  statusHistory: ApplicationStatusHistory[];
}

// ==========================================
// RECRUITMENT SERVICE (:8086)
// ==========================================
export type InterviewMode = 'Online' | 'On-Campus';
export type InterviewStatus = 'Scheduled' | 'Completed' | 'Cancelled';
export type InterviewOutcome = 'Pending' | 'Cleared' | 'Needs Review' | 'Rejected';

export interface InterviewRecord {
  id: string;
  applicationId: string;
  studentId: string;
  driveId: string;
  companyId: string;
  roundName: string;
  roundNumber: number;
  date: string;
  time: string;
  mode: InterviewMode;
  locationOrLink: string;
  instructions: string;
  status: InterviewStatus;
  outcome: InterviewOutcome;
  feedback?: string;
  createdAt: string;
}

export type OfferStatus = 'Pending' | 'Released' | 'Accepted' | 'Rejected';

export interface OfferRecord {
  id: string;
  applicationId: string;
  studentId: string;
  driveId: string;
  companyId: string;
  jobRole: string;
  packageLpa: number;
  packageLabel: string;
  joiningDate: string;
  location: string;
  offerDate: string;
  offerDetails: string;
  status: OfferStatus;
  studentRespondedAt?: string;
  createdAt: string;
}

// ==========================================
// NOTIFICATIONS, ANNOUNCEMENTS, MESSAGES & ADMIN
// ==========================================
export type NotificationCategory =
  | 'NEW_OPPORTUNITY'
  | 'APPLICATION_UPDATE'
  | 'INTERVIEW'
  | 'OFFER'
  | 'VERIFICATION'
  | 'ANNOUNCEMENT';

export interface NotificationItem {
  id: string;
  recipientUserId: string;
  title: string;
  message: string;
  category: NotificationCategory;
  isRead: boolean;
  relatedPath?: string;
  createdAt: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  audience: 'ALL' | 'STUDENT' | 'FACULTY' | 'RECRUITER';
  authorName: string;
  authorRole: UserRole;
  createdAt: string;
}

export interface PortalMessage {
  id: string;
  senderUserId: string;
  senderName: string;
  senderRole: UserRole;
  recipientUserId: string;
  recipientName: string;
  subject: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

export interface DepartmentInfo {
  id: string;
  name: EngineeringBranch;
  school: string;
  hodOrCoordinator: string;
  intakeCapacity: number;
  activeBatch: number;
}

export interface AuditLogEntry {
  id: string;
  actorUserId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  module:
    | 'Auth'
    | 'Student Profile'
    | 'Faculty Coordination'
    | 'Company Verification'
    | 'Placement Drive'
    | 'Application'
    | 'Recruitment & Interview'
    | 'Offer'
    | 'System Administration';
  description: string;
  timestamp: string;
}

export interface SystemActivityEntry {
  id: string;
  eventType: 'LOGIN' | 'ROLE_CHANGE' | 'ACCOUNT_STATUS' | 'COMPANY_EVENT' | 'DRIVE_EVENT' | 'DATA_RESET';
  actorName: string;
  actorRole: UserRole;
  summary: string;
  timestamp: string;
}

export interface DemoSettings {
  allowMultipleOfferAcceptance: boolean;
  requireCompanyVerificationBeforePublish: boolean;
  academicCycle: string;
}

export interface DemoDataset {
  version: string;
  users: DemoUser[];
  students: StudentProfile[];
  companies: Company[];
  drives: Drive[];
  applications: Application[];
  interviews: InterviewRecord[];
  offers: OfferRecord[];
  notifications: NotificationItem[];
  assessments: FacultyAssessment[];
  recommendations: PlacementRecommendation[];
  announcements: AnnouncementItem[];
  messages: PortalMessage[];
  departments: DepartmentInfo[];
  auditLogs: AuditLogEntry[];
  systemActivities: SystemActivityEntry[];
  settings: DemoSettings;
}
