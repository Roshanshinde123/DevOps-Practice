import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { DemoDataProvider } from '@/context/DemoDataContext';
import { ToastProvider } from '@/context/ToastContext';
import { ToastContainer } from '@/components/common/ToastContainer';
import { ROLE_DASHBOARD_PATH } from '@/services/mockAuthService';
import { UserRole } from '@/types';

// Auth Pages
import { LoginPage } from '@/pages/auth/LoginPage';
import { SignupPage } from '@/pages/auth/SignupPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';

// Student Pages
import { StudentDashboard } from '@/pages/student/StudentDashboard';
import { StudentProfilePage } from '@/pages/student/StudentProfilePage';
import { StudentAcademicsPage } from '@/pages/student/StudentAcademicsPage';
import { StudentSkillsPage } from '@/pages/student/StudentSkillsPage';
import { StudentProjectsPage } from '@/pages/student/StudentProjectsPage';
import { StudentCertificationsPage } from '@/pages/student/StudentCertificationsPage';
import { StudentResumePage } from '@/pages/student/StudentResumePage';
import { StudentJobsPage } from '@/pages/student/StudentJobsPage';
import { StudentApplicationsPage } from '@/pages/student/StudentApplicationsPage';
import { StudentInterviewsPage } from '@/pages/student/StudentInterviewsPage';
import { StudentOffersPage } from '@/pages/student/StudentOffersPage';
import { StudentNotificationsPage } from '@/pages/student/StudentNotificationsPage';

// Faculty Pages
import { FacultyDashboard } from '@/pages/faculty/FacultyDashboard';
import { FacultyStudentsPage } from '@/pages/faculty/FacultyStudentsPage';
import { FacultyVerificationPage } from '@/pages/faculty/FacultyVerificationPage';
import { FacultyAssessmentPage } from '@/pages/faculty/FacultyAssessmentPage';
import { FacultyRecommendationsPage } from '@/pages/faculty/FacultyRecommendationsPage';
import { FacultyAnnouncementsPage } from '@/pages/faculty/FacultyAnnouncementsPage';
import { FacultyNotificationsPage } from '@/pages/faculty/FacultyNotificationsPage';

// Recruiter Pages
import { RecruiterDashboard } from '@/pages/recruiter/RecruiterDashboard';
import { RecruiterCompanyPage } from '@/pages/recruiter/RecruiterCompanyPage';
import { RecruiterCreateDrivePage } from '@/pages/recruiter/RecruiterCreateDrivePage';
import { RecruiterDrivesPage } from '@/pages/recruiter/RecruiterDrivesPage';
import { RecruiterApplicantsPage } from '@/pages/recruiter/RecruiterApplicantsPage';
import { RecruiterPipelinePage } from '@/pages/recruiter/RecruiterPipelinePage';
import { RecruiterInterviewsPage } from '@/pages/recruiter/RecruiterInterviewsPage';
import { RecruiterOffersPage } from '@/pages/recruiter/RecruiterOffersPage';
import { RecruiterMessagesPage } from '@/pages/recruiter/RecruiterMessagesPage';
import {
  RecruiterNotificationsPage,
  RecruiterReportsPage,
} from '@/pages/recruiter/RecruiterReportsPage';

// TPO Pages
import { TpoDashboard } from '@/pages/tpo/TpoDashboard';
import { TpoStudentsPage } from '@/pages/tpo/TpoStudentsPage';
import { TpoCompaniesPage } from '@/pages/tpo/TpoCompaniesPage';
import { TpoDrivesPage } from '@/pages/tpo/TpoDrivesPage';
import { TpoEligibilityPage } from '@/pages/tpo/TpoEligibilityPage';
import { TpoMonitoringPage } from '@/pages/tpo/TpoMonitoringPage';
import {
  TpoInterviewsPage,
  TpoNotificationsPage,
  TpoOffersPage,
} from '@/pages/tpo/TpoInterviewsOffersPage';
import { TpoFacultyCoordinationPage } from '@/pages/tpo/TpoFacultyCoordinationPage';
import { TpoAnnouncementsPage } from '@/pages/tpo/TpoAnnouncementsPage';
import { TpoReportsPage } from '@/pages/tpo/TpoReportsPage';
import { TpoAuditLogsPage } from '@/pages/tpo/TpoAuditLogsPage';

// Super Admin Pages
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage';
import { AdminRolesPage } from '@/pages/admin/AdminRolesPage';
import { AdminDepartmentsPage } from '@/pages/admin/AdminDepartmentsPage';
import {
  AdminActivityPage,
  AdminAuditLogsPage,
  AdminCompaniesPage,
  AdminDemoDataPage,
  AdminNotificationsPage,
} from '@/pages/admin/AdminDemoDataPage';

const GuestOnlyRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, currentUser } = useAuth();
  if (isAuthenticated && currentUser) {
    return <Navigate to={ROLE_DASHBOARD_PATH[currentUser.role]} replace />;
  }
  return <>{children}</>;
};

const ProtectedRoute: React.FC<{
  allowedRole: UserRole;
  children: React.ReactNode;
}> = ({ allowedRole, children }) => {
  const { isAuthenticated, currentUser } = useAuth();

  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (currentUser.role !== allowedRole) {
    return <Navigate to={ROLE_DASHBOARD_PATH[currentUser.role]} replace />;
  }

  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Root redirects directly to Login (no public marketing homepage) */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route
        path="/login"
        element={
          <GuestOnlyRoute>
            <LoginPage />
          </GuestOnlyRoute>
        }
      />
      <Route
        path="/signup"
        element={
          <GuestOnlyRoute>
            <SignupPage />
          </GuestOnlyRoute>
        }
      />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Student Portal */}
      <Route
        path="/student"
        element={<Navigate to="/student/dashboard" replace />}
      />
      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute allowedRole="STUDENT">
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/profile"
        element={
          <ProtectedRoute allowedRole="STUDENT">
            <StudentProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/academics"
        element={
          <ProtectedRoute allowedRole="STUDENT">
            <StudentAcademicsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/skills"
        element={
          <ProtectedRoute allowedRole="STUDENT">
            <StudentSkillsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/projects"
        element={
          <ProtectedRoute allowedRole="STUDENT">
            <StudentProjectsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/certifications"
        element={
          <ProtectedRoute allowedRole="STUDENT">
            <StudentCertificationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/resume"
        element={
          <ProtectedRoute allowedRole="STUDENT">
            <StudentResumePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/jobs"
        element={
          <ProtectedRoute allowedRole="STUDENT">
            <StudentJobsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/applications"
        element={
          <ProtectedRoute allowedRole="STUDENT">
            <StudentApplicationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/interviews"
        element={
          <ProtectedRoute allowedRole="STUDENT">
            <StudentInterviewsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/offers"
        element={
          <ProtectedRoute allowedRole="STUDENT">
            <StudentOffersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/notifications"
        element={
          <ProtectedRoute allowedRole="STUDENT">
            <StudentNotificationsPage />
          </ProtectedRoute>
        }
      />

      {/* Faculty Portal */}
      <Route path="/faculty" element={<Navigate to="/faculty/dashboard" replace />} />
      <Route
        path="/faculty/dashboard"
        element={
          <ProtectedRoute allowedRole="FACULTY">
            <FacultyDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/faculty/students"
        element={
          <ProtectedRoute allowedRole="FACULTY">
            <FacultyStudentsPage mode="assigned" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/faculty/profiles"
        element={
          <ProtectedRoute allowedRole="FACULTY">
            <FacultyStudentsPage mode="profiles" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/faculty/verification"
        element={
          <ProtectedRoute allowedRole="FACULTY">
            <FacultyVerificationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/faculty/assessments"
        element={
          <ProtectedRoute allowedRole="FACULTY">
            <FacultyAssessmentPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/faculty/recommendations"
        element={
          <ProtectedRoute allowedRole="FACULTY">
            <FacultyRecommendationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/faculty/announcements"
        element={
          <ProtectedRoute allowedRole="FACULTY">
            <FacultyAnnouncementsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/faculty/notifications"
        element={
          <ProtectedRoute allowedRole="FACULTY">
            <FacultyNotificationsPage />
          </ProtectedRoute>
        }
      />

      {/* Recruiter Portal */}
      <Route
        path="/recruiter"
        element={<Navigate to="/recruiter/dashboard" replace />}
      />
      <Route
        path="/recruiter/dashboard"
        element={
          <ProtectedRoute allowedRole="RECRUITER">
            <RecruiterDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/company"
        element={
          <ProtectedRoute allowedRole="RECRUITER">
            <RecruiterCompanyPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/verification"
        element={
          <ProtectedRoute allowedRole="RECRUITER">
            <RecruiterCompanyPage initialFocusVerification />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/drives"
        element={
          <ProtectedRoute allowedRole="RECRUITER">
            <RecruiterDrivesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/create-drive"
        element={
          <ProtectedRoute allowedRole="RECRUITER">
            <RecruiterCreateDrivePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/applicants"
        element={
          <ProtectedRoute allowedRole="RECRUITER">
            <RecruiterApplicantsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/shortlisted"
        element={
          <ProtectedRoute allowedRole="RECRUITER">
            <RecruiterApplicantsPage shortlistedOnly />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/pipeline"
        element={
          <ProtectedRoute allowedRole="RECRUITER">
            <RecruiterPipelinePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/messages"
        element={
          <ProtectedRoute allowedRole="RECRUITER">
            <RecruiterMessagesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/interviews"
        element={
          <ProtectedRoute allowedRole="RECRUITER">
            <RecruiterInterviewsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/offers"
        element={
          <ProtectedRoute allowedRole="RECRUITER">
            <RecruiterOffersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/reports"
        element={
          <ProtectedRoute allowedRole="RECRUITER">
            <RecruiterReportsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recruiter/notifications"
        element={
          <ProtectedRoute allowedRole="RECRUITER">
            <RecruiterNotificationsPage />
          </ProtectedRoute>
        }
      />

      {/* TPO Portal */}
      <Route path="/tpo" element={<Navigate to="/tpo/dashboard" replace />} />
      <Route
        path="/tpo/dashboard"
        element={
          <ProtectedRoute allowedRole="TPO">
            <TpoDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/students"
        element={
          <ProtectedRoute allowedRole="TPO">
            <TpoStudentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/companies"
        element={
          <ProtectedRoute allowedRole="TPO">
            <TpoCompaniesPage initialTab="all" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/verification"
        element={
          <ProtectedRoute allowedRole="TPO">
            <TpoCompaniesPage initialTab="queue" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/drives"
        element={
          <ProtectedRoute allowedRole="TPO">
            <TpoDrivesPage initialTab="all" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/drive-approvals"
        element={
          <ProtectedRoute allowedRole="TPO">
            <TpoDrivesPage initialTab="approvals" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/eligibility"
        element={
          <ProtectedRoute allowedRole="TPO">
            <TpoEligibilityPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/applications"
        element={
          <ProtectedRoute allowedRole="TPO">
            <TpoMonitoringPage initialTab="applications" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/monitoring"
        element={
          <ProtectedRoute allowedRole="TPO">
            <TpoMonitoringPage initialTab="monitoring" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/interviews"
        element={
          <ProtectedRoute allowedRole="TPO">
            <TpoInterviewsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/offers"
        element={
          <ProtectedRoute allowedRole="TPO">
            <TpoOffersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/faculty"
        element={
          <ProtectedRoute allowedRole="TPO">
            <TpoFacultyCoordinationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/announcements"
        element={
          <ProtectedRoute allowedRole="TPO">
            <TpoAnnouncementsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/reports"
        element={
          <ProtectedRoute allowedRole="TPO">
            <TpoReportsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/audit-logs"
        element={
          <ProtectedRoute allowedRole="TPO">
            <TpoAuditLogsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tpo/notifications"
        element={
          <ProtectedRoute allowedRole="TPO">
            <TpoNotificationsPage />
          </ProtectedRoute>
        }
      />

      {/* Super Admin Portal */}
      <Route
        path="/admin"
        element={<Navigate to="/admin/dashboard" replace />}
      />
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRole="SUPER_ADMIN">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRole="SUPER_ADMIN">
            <AdminUsersPage pageTitle="User Management" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/roles"
        element={
          <ProtectedRoute allowedRole="SUPER_ADMIN">
            <AdminRolesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/students"
        element={
          <ProtectedRoute allowedRole="SUPER_ADMIN">
            <AdminUsersPage lockedRole="STUDENT" pageTitle="Student Management" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/faculty"
        element={
          <ProtectedRoute allowedRole="SUPER_ADMIN">
            <AdminUsersPage lockedRole="FACULTY" pageTitle="Faculty Management" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/recruiters"
        element={
          <ProtectedRoute allowedRole="SUPER_ADMIN">
            <AdminUsersPage lockedRole="RECRUITER" pageTitle="Recruiter Accounts" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/tpo-accounts"
        element={
          <ProtectedRoute allowedRole="SUPER_ADMIN">
            <AdminUsersPage lockedRole="TPO" pageTitle="TPO Management" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/companies"
        element={
          <ProtectedRoute allowedRole="SUPER_ADMIN">
            <AdminCompaniesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/departments"
        element={
          <ProtectedRoute allowedRole="SUPER_ADMIN">
            <AdminDepartmentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/activity"
        element={
          <ProtectedRoute allowedRole="SUPER_ADMIN">
            <AdminActivityPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/audit-logs"
        element={
          <ProtectedRoute allowedRole="SUPER_ADMIN">
            <AdminAuditLogsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/demo-data"
        element={
          <ProtectedRoute allowedRole="SUPER_ADMIN">
            <AdminDemoDataPage initialFocus="data" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/settings"
        element={
          <ProtectedRoute allowedRole="SUPER_ADMIN">
            <AdminDemoDataPage initialFocus="settings" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/notifications"
        element={
          <ProtectedRoute allowedRole="SUPER_ADMIN">
            <AdminNotificationsPage />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ToastProvider>
          <AuthProvider>
            <DemoDataProvider>
              <AppRoutes />
              <ToastContainer />
            </DemoDataProvider>
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    </MotionConfig>
  );
};

export default App;
