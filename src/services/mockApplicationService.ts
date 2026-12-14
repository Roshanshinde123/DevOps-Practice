import { Application, ApplicationStatus, DemoUser } from '@/types';
import { generateId } from '@/utils/formatters';
import { mockDriveService } from './mockDriveService';
import { loadDataset, saveDataset } from './storage';

/**
 * Future Microservice Target: Application Service (:8085)
 * Endpoints: POST /api/v1/drives/{id}/applications, GET /api/v1/drives/{id}/applications,
 *            PATCH /api/v1/applications/{id}/status
 */
export const mockApplicationService = {
  listAllApplications(): Application[] {
    return loadDataset().applications;
  },

  listStudentApplications(studentId: string): Application[] {
    return loadDataset().applications.filter((a) => a.studentId === studentId);
  },

  listRecruiterApplications(companyId: string): Application[] {
    // Permission model: recruiters only see applications for their own company's drives
    return loadDataset().applications.filter((a) => a.companyId === companyId);
  },

  applyForDrive(actor: DemoUser, studentId: string, driveId: string, resumeId?: string): Application {
    if (actor.role !== 'STUDENT') {
      throw new Error('Only authenticated students can apply for placement drives.');
    }
    const dataset = loadDataset();
    const student = dataset.students.find((s) => s.id === studentId);
    if (!student) throw new Error('Student profile not found.');

    const drive = dataset.drives.find((d) => d.id === driveId);
    if (!drive) throw new Error('Placement drive not found.');
    const company = dataset.companies.find((c) => c.id === drive.companyId);
    if (!company) throw new Error('Company record not found.');

    if (drive.status !== 'Published') {
      throw new Error('Applications are only accepted for open, published placement drives.');
    }

    const today = new Date().toISOString().slice(0, 10);
    if (drive.applicationDeadline && drive.applicationDeadline < today) {
      throw new Error(`Application deadline (${drive.applicationDeadline}) has passed.`);
    }

    // Duplicate prevention: unique(studentId, driveId)
    const duplicate = dataset.applications.find(
      (a) => a.studentId === studentId && a.driveId === driveId && a.status !== 'Withdrawn'
    );
    if (duplicate) {
      throw new Error('Duplicate application prevented: You have already applied to this drive.');
    }

    const eligibility = mockDriveService.evaluateEligibility(student, drive);
    if (!eligibility.isEligible) {
      throw new Error(
        eligibility.reasons[0] || 'You do not meet the eligibility criteria for this drive.'
      );
    }

    const selectedResume =
      (resumeId ? student.resumes.find((r) => r.id === resumeId) : null) ??
      student.resumes.find((r) => r.isPrimary) ??
      student.resumes[0];

    if (!selectedResume) {
      throw new Error('Please upload a primary resume under Resume Management before applying.');
    }

    const now = new Date().toISOString();
    const newApp: Application = {
      id: generateId('app'),
      studentId: student.id,
      driveId: drive.id,
      companyId: company.id,
      resumeId: selectedResume.id,
      resumeTitleSnapshot: selectedResume.title,
      cgpaSnapshot: student.cgpa,
      branchSnapshot: student.branch,
      backlogsSnapshot: student.activeBacklogs,
      status: 'Applied',
      appliedAt: now,
      updatedAt: now,
      statusHistory: [
        {
          id: generateId('ah'),
          status: 'Applied',
          note: `Submitted application with resume "${selectedResume.title}" (verified CGPA ${student.cgpa.toFixed(2)}).`,
          updatedBy: student.name,
          timestamp: now,
        },
      ],
    };

    saveDataset({
      ...dataset,
      applications: [newApp, ...dataset.applications],
      notifications: [
        {
          id: generateId('notif'),
          recipientUserId: student.userId,
          title: `Application Submitted: ${company.name}`,
          message: `Your application for "${drive.jobTitle}" was recorded successfully.`,
          category: 'APPLICATION_UPDATE',
          isRead: false,
          relatedPath: '/student/applications',
          createdAt: now,
        },
        {
          id: generateId('notif'),
          recipientUserId: company.recruiterUserId,
          title: `New Applicant: ${student.name}`,
          message: `${student.name} (${student.branch}, CGPA ${student.cgpa.toFixed(2)}) applied for "${drive.jobTitle}".`,
          category: 'APPLICATION_UPDATE',
          isRead: false,
          relatedPath: '/recruiter/applicants',
          createdAt: now,
        },
        ...dataset.notifications,
      ],
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action: 'APPLICATION_SUBMITTED',
          module: 'Application',
          description: `${student.name} applied to "${drive.jobTitle}" (${company.name}).`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
    });

    return newApp;
  },

  withdrawApplication(actor: DemoUser, applicationId: string): Application {
    const dataset = loadDataset();
    const existing = dataset.applications.find((a) => a.id === applicationId);
    if (!existing) throw new Error('Application not found.');
    const student = dataset.students.find((s) => s.id === existing.studentId);
    if (!student) throw new Error('Student not found.');
    if (actor.role === 'STUDENT' && student.userId !== actor.id) {
      throw new Error('Forbidden: You can only withdraw your own application.');
    }
    if (existing.status === 'Selected' || existing.status === 'Offer Released') {
      throw new Error('Cannot withdraw an application that already has an offer released.');
    }

    const now = new Date().toISOString();
    const updated: Application = {
      ...existing,
      status: 'Withdrawn',
      updatedAt: now,
      statusHistory: [
        ...existing.statusHistory,
        {
          id: generateId('ah'),
          status: 'Withdrawn',
          note: 'Application withdrawn by candidate.',
          updatedBy: actor.name,
          timestamp: now,
        },
      ],
    };

    saveDataset({
      ...dataset,
      applications: dataset.applications.map((a) => (a.id === applicationId ? updated : a)),
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action: 'APPLICATION_WITHDRAWN',
          module: 'Application',
          description: `${student.name} withdrew application ${applicationId}.`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
    });

    return updated;
  },

  updateApplicationStatus(
    actor: DemoUser,
    applicationId: string,
    newStatus: ApplicationStatus,
    note?: string
  ): Application {
    if (actor.role !== 'RECRUITER' && actor.role !== 'TPO' && actor.role !== 'SUPER_ADMIN') {
      throw new Error('Forbidden: Only authorized recruiters or TPO can update application stages.');
    }

    const dataset = loadDataset();
    const existing = dataset.applications.find((a) => a.id === applicationId);
    if (!existing) throw new Error('Application not found.');
    if (actor.role === 'RECRUITER' && existing.companyId !== actor.companyId) {
      throw new Error('Forbidden: Recruiters can only update applicants for their own company drives.');
    }

    const student = dataset.students.find((s) => s.id === existing.studentId);
    const drive = dataset.drives.find((d) => d.id === existing.driveId);
    const company = dataset.companies.find((c) => c.id === existing.companyId);
    if (!student || !drive || !company) throw new Error('Related entities missing.');

    const now = new Date().toISOString();
    const updated: Application = {
      ...existing,
      status: newStatus,
      updatedAt: now,
      statusHistory: [
        ...existing.statusHistory,
        {
          id: generateId('ah'),
          status: newStatus,
          note: note || `Stage updated to ${newStatus}.`,
          updatedBy: actor.name,
          timestamp: now,
        },
      ],
    };

    saveDataset({
      ...dataset,
      applications: dataset.applications.map((a) => (a.id === applicationId ? updated : a)),
      notifications: [
        {
          id: generateId('notif'),
          recipientUserId: student.userId,
          title: `Application Update: ${company.name}`,
          message: `Your application for "${drive.jobTitle}" is now marked "${newStatus}".`,
          category: 'APPLICATION_UPDATE',
          isRead: false,
          relatedPath: '/student/applications',
          createdAt: now,
        },
        ...dataset.notifications,
      ],
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action:
            newStatus === 'Shortlisted'
              ? 'STUDENT_SHORTLISTED'
              : newStatus === 'Rejected'
                ? 'STUDENT_REJECTED'
                : 'APPLICATION_STAGE_UPDATED',
          module: 'Application',
          description: `Updated ${student.name} (${drive.jobTitle}) status to "${newStatus}".`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
    });

    return updated;
  },
};
