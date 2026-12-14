import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AccountStatus,
  AnnouncementItem,
  ApplicationStatus,
  CertificationItem,
  Company,
  DemoDataset,
  DemoSettings,
  DemoUser,
  Drive,
  EngineeringBranch,
  FacultyAssessment,
  InterviewOutcome,
  ProjectItem,
  ResumeVersion,
  SkillItem,
  StudentProfile,
  UserRole,
} from '@/types';
import { clearAllDemoStorage, loadDataset, resetDataset } from '@/services/storage';
import {
  CompanyRegistrationInput,
  mockAuthService,
} from '@/services/mockAuthService';
import { mockStudentService } from '@/services/mockStudentService';
import { mockCompanyService } from '@/services/mockCompanyService';
import { CreateDrivePayload, mockDriveService } from '@/services/mockDriveService';
import { mockApplicationService } from '@/services/mockApplicationService';
import {
  mockRecruitmentService,
  PublishOfferInput,
  ScheduleInterviewInput,
} from '@/services/mockRecruitmentService';
import { mockNotificationService } from '@/services/mockNotificationService';
import { mockReportService, PlacementReportSummary } from '@/services/mockReportService';
import { mockCoordinationService } from '@/services/mockCoordinationService';
import { useAuth } from './AuthContext';

interface DemoDataContextValue {
  dataset: DemoDataset;
  reportSummary: PlacementReportSummary;
  refreshData: () => void;

  // Student Service operations
  updateStudentProfile: (studentId: string, patch: Partial<StudentProfile>) => StudentProfile;
  saveStudentSkill: (studentId: string, skill: Omit<SkillItem, 'id'> & { id?: string }) => void;
  deleteStudentSkill: (studentId: string, skillId: string) => void;
  saveStudentProject: (studentId: string, project: Omit<ProjectItem, 'id'> & { id?: string }) => void;
  deleteStudentProject: (studentId: string, projectId: string) => void;
  saveStudentCertification: (
    studentId: string,
    cert: Omit<CertificationItem, 'id'> & { id?: string }
  ) => void;
  deleteStudentCertification: (studentId: string, certId: string) => void;
  uploadStudentResume: (studentId: string, payload: Omit<ResumeVersion, 'id' | 'uploadedAt'>) => void;
  setPrimaryStudentResume: (studentId: string, resumeId: string) => void;
  deleteStudentResume: (studentId: string, resumeId: string) => void;

  // Faculty & Coordination Service operations
  verifyStudentAcademics: (studentId: string, verified: boolean, note?: string) => void;
  saveSkillAssessment: (input: {
    studentId: string;
    readinessRating: FacultyAssessment['readinessRating'];
    technicalScore: number;
    comments: string;
  }) => void;
  createRecommendation: (input: { studentId: string; driveId?: string; note: string }) => void;
  markRecommendationReviewed: (recommendationId: string) => void;
  postAnnouncement: (input: {
    title: string;
    content: string;
    audience: AnnouncementItem['audience'];
  }) => void;
  sendMessage: (input: { recipientUserId: string; subject: string; body: string }) => void;
  markMessageRead: (messageId: string) => void;

  // Company Service operations
  updateCompanyProfile: (companyId: string, patch: Partial<Company>) => Company;
  submitCompanyVerification: (companyId: string, notes?: string) => Company;
  reviewCompanyVerification: (
    companyId: string,
    decision: 'Verified' | 'Rejected',
    notes: string
  ) => Company;
  submitCompanyRegistrationRequest: (input: CompanyRegistrationInput) => Company;

  // Drive Service operations
  createDrive: (companyId: string, payload: CreateDrivePayload, submitImmediately?: boolean) => Drive;
  updateDraftDrive: (driveId: string, patch: Partial<CreateDrivePayload>) => Drive;
  submitDriveForApproval: (driveId: string) => Drive;
  reviewDriveByTpo: (
    driveId: string,
    decision: 'Published' | 'Rejected' | 'Changes Requested',
    notes: string
  ) => Drive;
  closeDrive: (driveId: string) => Drive;

  // Application Service operations
  applyForDrive: (studentId: string, driveId: string, resumeId?: string) => void;
  withdrawApplication: (applicationId: string) => void;
  updateApplicationStatus: (applicationId: string, newStatus: ApplicationStatus, note?: string) => void;

  // Recruitment Service operations
  scheduleInterview: (input: ScheduleInterviewInput) => void;
  recordInterviewResult: (
    interviewId: string,
    outcome: Exclude<InterviewOutcome, 'Pending'>,
    feedback: string
  ) => void;
  publishOffer: (input: PublishOfferInput) => void;
  respondToOffer: (offerId: string, decision: 'Accepted' | 'Rejected') => void;

  // Notifications
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: (userId: string) => void;

  // Admin & Department Controls
  createUserByAdmin: (input: {
    name: string;
    email: string;
    role: UserRole;
    departmentOrTitle: string;
    phone?: string;
    assignedBranch?: EngineeringBranch;
    password: string;
  }) => DemoUser;
  updateUserStatus: (targetUserId: string, status: AccountStatus, reason?: string) => void;
  updateStudentAccountStatus: (
    studentId: string,
    input: {
      status: AccountStatus;
      reason: string;
      programDurationYears?: number;
      expectedCompletionDate?: string;
      extensionYears?: number;
    }
  ) => void;
  flagOrDeactivateExpiredStudents: () => { updatedCount: number; updatedNames: string[] };
  updateUserByAdmin: (
    targetUserId: string,
    patch: Partial<Pick<DemoUser, 'name' | 'phone' | 'departmentOrTitle' | 'role' | 'assignedBranch'>>
  ) => void;
  saveDepartment: (input: {
    id?: string;
    name: EngineeringBranch;
    school: string;
    hodOrCoordinator: string;
    intakeCapacity: number;
    activeBatch: number;
  }) => void;
  updateDemoSettings: (patch: Partial<DemoSettings>) => void;
  resetDemoData: () => void;
  clearDemoSessionAndData: () => void;
}

const DemoDataContext = createContext<DemoDataContextValue | undefined>(undefined);

export const DemoDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, refreshAuth, logout } = useAuth();
  const [dataset, setDataset] = useState<DemoDataset>(() => loadDataset());
  const [reportSummary, setReportSummary] = useState<PlacementReportSummary>(() =>
    mockReportService.getPlacementSummary()
  );

  const refreshData = useCallback(() => {
    setDataset(loadDataset());
    setReportSummary(mockReportService.getPlacementSummary());
    refreshAuth();
  }, [refreshAuth]);

  useEffect(() => {
    setDataset(loadDataset());
    setReportSummary(mockReportService.getPlacementSummary());
  }, [currentUser?.id]);

  useEffect(() => {
    const onStorage = () => {
      setDataset(loadDataset());
      setReportSummary(mockReportService.getPlacementSummary());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const requireActor = useCallback((): DemoUser => {
    if (!currentUser) {
      throw new Error('Authentication required. Please sign in to perform this action.');
    }
    return currentUser;
  }, [currentUser]);

  const updateStudentProfile = (studentId: string, patch: Partial<StudentProfile>) => {
    const res = mockStudentService.updateProfile(studentId, patch);
    refreshData();
    return res;
  };

  const saveStudentSkill = (studentId: string, skill: Omit<SkillItem, 'id'> & { id?: string }) => {
    mockStudentService.saveSkill(studentId, skill);
    refreshData();
  };

  const deleteStudentSkill = (studentId: string, skillId: string) => {
    mockStudentService.deleteSkill(studentId, skillId);
    refreshData();
  };

  const saveStudentProject = (
    studentId: string,
    project: Omit<ProjectItem, 'id'> & { id?: string }
  ) => {
    mockStudentService.saveProject(studentId, project);
    refreshData();
  };

  const deleteStudentProject = (studentId: string, projectId: string) => {
    mockStudentService.deleteProject(studentId, projectId);
    refreshData();
  };

  const saveStudentCertification = (
    studentId: string,
    cert: Omit<CertificationItem, 'id'> & { id?: string }
  ) => {
    mockStudentService.saveCertification(studentId, cert);
    refreshData();
  };

  const deleteStudentCertification = (studentId: string, certId: string) => {
    mockStudentService.deleteCertification(studentId, certId);
    refreshData();
  };

  const uploadStudentResume = (
    studentId: string,
    payload: Omit<ResumeVersion, 'id' | 'uploadedAt'>
  ) => {
    mockStudentService.uploadResume(studentId, payload);
    refreshData();
  };

  const setPrimaryStudentResume = (studentId: string, resumeId: string) => {
    mockStudentService.setPrimaryResume(studentId, resumeId);
    refreshData();
  };

  const deleteStudentResume = (studentId: string, resumeId: string) => {
    mockStudentService.deleteResume(studentId, resumeId);
    refreshData();
  };

  const verifyStudentAcademics = (studentId: string, verified: boolean, note?: string) => {
    mockCoordinationService.verifyStudentAcademics(requireActor(), studentId, verified, note);
    refreshData();
  };

  const saveSkillAssessment = (input: {
    studentId: string;
    readinessRating: FacultyAssessment['readinessRating'];
    technicalScore: number;
    comments: string;
  }) => {
    mockCoordinationService.saveSkillAssessment(requireActor(), input);
    refreshData();
  };

  const createRecommendation = (input: { studentId: string; driveId?: string; note: string }) => {
    mockCoordinationService.createRecommendation(requireActor(), input);
    refreshData();
  };

  const markRecommendationReviewed = (recommendationId: string) => {
    mockCoordinationService.markRecommendationReviewed(requireActor(), recommendationId);
    refreshData();
  };

  const postAnnouncement = (input: {
    title: string;
    content: string;
    audience: AnnouncementItem['audience'];
  }) => {
    mockCoordinationService.postAnnouncement(requireActor(), input);
    refreshData();
  };

  const sendMessage = (input: { recipientUserId: string; subject: string; body: string }) => {
    mockCoordinationService.sendMessage(requireActor(), input);
    refreshData();
  };

  const markMessageRead = (messageId: string) => {
    mockCoordinationService.markMessageRead(messageId);
    refreshData();
  };

  const updateCompanyProfile = (companyId: string, patch: Partial<Company>) => {
    const res = mockCompanyService.updateCompanyProfile(requireActor(), companyId, patch);
    refreshData();
    return res;
  };

  const submitCompanyVerification = (companyId: string, notes?: string) => {
    const res = mockCompanyService.submitVerification(requireActor(), companyId, notes);
    refreshData();
    return res;
  };

  const reviewCompanyVerification = (
    companyId: string,
    decision: 'Verified' | 'Rejected',
    notes: string
  ) => {
    const res = mockCompanyService.reviewVerification(requireActor(), companyId, decision, notes);
    refreshData();
    return res;
  };

  const submitCompanyRegistrationRequest = (input: CompanyRegistrationInput) => {
    const res = mockAuthService.submitCompanyRegistrationRequest(input);
    refreshData();
    return res;
  };

  const createDrive = (
    companyId: string,
    payload: CreateDrivePayload,
    submitImmediately = false
  ) => {
    const res = mockDriveService.createDrive(requireActor(), companyId, payload, submitImmediately);
    refreshData();
    return res;
  };

  const updateDraftDrive = (driveId: string, patch: Partial<CreateDrivePayload>) => {
    const res = mockDriveService.updateDraftDrive(requireActor(), driveId, patch);
    refreshData();
    return res;
  };

  const submitDriveForApproval = (driveId: string) => {
    const res = mockDriveService.submitDriveForApproval(requireActor(), driveId);
    refreshData();
    return res;
  };

  const reviewDriveByTpo = (
    driveId: string,
    decision: 'Published' | 'Rejected' | 'Changes Requested',
    notes: string
  ) => {
    const res = mockDriveService.reviewDriveByTpo(requireActor(), driveId, decision, notes);
    refreshData();
    return res;
  };

  const closeDrive = (driveId: string) => {
    const res = mockDriveService.closeDrive(requireActor(), driveId);
    refreshData();
    return res;
  };

  const applyForDrive = (studentId: string, driveId: string, resumeId?: string) => {
    mockApplicationService.applyForDrive(requireActor(), studentId, driveId, resumeId);
    refreshData();
  };

  const withdrawApplication = (applicationId: string) => {
    mockApplicationService.withdrawApplication(requireActor(), applicationId);
    refreshData();
  };

  const updateApplicationStatus = (
    applicationId: string,
    newStatus: ApplicationStatus,
    note?: string
  ) => {
    mockApplicationService.updateApplicationStatus(requireActor(), applicationId, newStatus, note);
    refreshData();
  };

  const scheduleInterview = (input: ScheduleInterviewInput) => {
    mockRecruitmentService.scheduleInterview(requireActor(), input);
    refreshData();
  };

  const recordInterviewResult = (
    interviewId: string,
    outcome: Exclude<InterviewOutcome, 'Pending'>,
    feedback: string
  ) => {
    mockRecruitmentService.recordInterviewResult(requireActor(), interviewId, outcome, feedback);
    refreshData();
  };

  const publishOffer = (input: PublishOfferInput) => {
    mockRecruitmentService.publishOffer(requireActor(), input);
    refreshData();
  };

  const respondToOffer = (offerId: string, decision: 'Accepted' | 'Rejected') => {
    mockRecruitmentService.respondToOffer(requireActor(), offerId, decision);
    refreshData();
  };

  const markNotificationRead = (notificationId: string) => {
    mockNotificationService.markAsRead(notificationId);
    refreshData();
  };

  const markAllNotificationsRead = (userId: string) => {
    mockNotificationService.markAllAsRead(userId);
    refreshData();
  };

  const createUserByAdmin = (input: {
    name: string;
    email: string;
    role: UserRole;
    departmentOrTitle: string;
    phone?: string;
    assignedBranch?: EngineeringBranch;
    password: string;
  }) => {
    const res = mockAuthService.createUserByAdmin(requireActor(), input);
    refreshData();
    return res;
  };

  const updateUserStatus = (targetUserId: string, status: AccountStatus, reason?: string) => {
    mockAuthService.updateUserStatus(requireActor(), targetUserId, status, reason);
    refreshData();
  };

  const updateStudentAccountStatus = (
    studentId: string,
    input: {
      status: AccountStatus;
      reason: string;
      programDurationYears?: number;
      expectedCompletionDate?: string;
      extensionYears?: number;
    }
  ) => {
    mockAuthService.updateStudentAccountStatus(requireActor(), studentId, input);
    refreshData();
  };

  const flagOrDeactivateExpiredStudents = () => {
    const res = mockAuthService.flagOrDeactivateExpiredStudents(requireActor());
    refreshData();
    return res;
  };

  const updateUserByAdmin = (
    targetUserId: string,
    patch: Partial<Pick<DemoUser, 'name' | 'phone' | 'departmentOrTitle' | 'role' | 'assignedBranch'>>
  ) => {
    mockAuthService.updateUserProfileByAdmin(requireActor(), targetUserId, patch);
    refreshData();
  };

  const saveDepartment = (input: {
    id?: string;
    name: EngineeringBranch;
    school: string;
    hodOrCoordinator: string;
    intakeCapacity: number;
    activeBatch: number;
  }) => {
    mockCoordinationService.saveDepartment(requireActor(), input);
    refreshData();
  };

  const updateDemoSettings = (patch: Partial<DemoSettings>) => {
    mockReportService.updateDemoSettings(requireActor(), patch);
    refreshData();
  };

  const resetDemoData = () => {
    resetDataset();
    refreshData();
  };

  const clearDemoSessionAndData = () => {
    clearAllDemoStorage();
    logout();
    setDataset(loadDataset());
    setReportSummary(mockReportService.getPlacementSummary());
  };

  return (
    <DemoDataContext.Provider
      value={{
        dataset,
        reportSummary,
        refreshData,
        updateStudentProfile,
        saveStudentSkill,
        deleteStudentSkill,
        saveStudentProject,
        deleteStudentProject,
        saveStudentCertification,
        deleteStudentCertification,
        uploadStudentResume,
        setPrimaryStudentResume,
        deleteStudentResume,
        verifyStudentAcademics,
        saveSkillAssessment,
        createRecommendation,
        markRecommendationReviewed,
        postAnnouncement,
        sendMessage,
        markMessageRead,
        updateCompanyProfile,
        submitCompanyVerification,
        reviewCompanyVerification,
        submitCompanyRegistrationRequest,
        createDrive,
        updateDraftDrive,
        submitDriveForApproval,
        reviewDriveByTpo,
        closeDrive,
        applyForDrive,
        withdrawApplication,
        updateApplicationStatus,
        scheduleInterview,
        recordInterviewResult,
        publishOffer,
        respondToOffer,
        markNotificationRead,
        markAllNotificationsRead,
        createUserByAdmin,
        updateUserStatus,
        updateStudentAccountStatus,
        flagOrDeactivateExpiredStudents,
        updateUserByAdmin,
        saveDepartment,
        updateDemoSettings,
        resetDemoData,
        clearDemoSessionAndData,
      }}
    >
      {children}
    </DemoDataContext.Provider>
  );
};

export function useDemoData(): DemoDataContextValue {
  const ctx = useContext(DemoDataContext);
  if (!ctx) throw new Error('useDemoData must be used within DemoDataProvider');
  return ctx;
}
