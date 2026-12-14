import {
  DemoUser,
  Drive,
  EligibilityCriterionCheck,
  EligibilityResult,
  StudentProfile,
} from '@/types';
import { generateId } from '@/utils/formatters';
import { loadDataset, saveDataset } from './storage';

/**
 * Future Microservice Target: Drive Service (:8084)
 * Endpoints: GET /api/v1/drives?status=PUBLISHED, POST /api/v1/drives,
 *            POST /api/v1/drives/{id}/submit, POST /api/v1/drives/{id}/approve
 */
export type CreateDrivePayload = Omit<
  Drive,
  | 'id'
  | 'companyId'
  | 'createdByUserId'
  | 'status'
  | 'createdAt'
  | 'updatedAt'
  | 'approvalHistory'
>;

export const mockDriveService = {
  listDrives(): Drive[] {
    return loadDataset().drives;
  },

  getDriveById(driveId: string): Drive | null {
    return loadDataset().drives.find((d) => d.id === driveId) ?? null;
  },

  getPublishedDrives(): Drive[] {
    return loadDataset().drives.filter((d) => d.status === 'Published');
  },

  listDrivesForCompany(companyId: string): Drive[] {
    return loadDataset().drives.filter((d) => d.companyId === companyId);
  },

  evaluateEligibility(student: StudentProfile, drive: Drive): EligibilityResult {
    const checks: EligibilityCriterionCheck[] = [];
    const reasons: string[] = [];

    // 1. Academic Verification Check (do not auto-declare eligible if unverified)
    const hasMissingFields =
      !student.branch ||
      student.cgpa === undefined ||
      student.cgpa === null ||
      student.activeBacklogs === undefined ||
      !student.graduationYear;

    if (!student.academicVerified || hasMissingFields) {
      checks.push({
        key: 'verification',
        label: 'Academic Verification',
        studentValue: student.academicVerified ? 'Verified' : 'Pending Verification',
        requiredValue: 'Verified MITAOE Record',
        status: 'VERIFICATION_REQUIRED',
      });
      reasons.push(
        'Academic transcript verification is required by MITAOE Placement Office before eligibility can be confirmed.'
      );
    } else {
      checks.push({
        key: 'verification',
        label: 'Academic Verification',
        studentValue: 'Verified',
        requiredValue: 'Verified MITAOE Record',
        status: 'PASS',
      });
    }

    // 2. CGPA check: student.cgpa >= drive.minimumCgpa
    const cgpaPass = student.cgpa >= drive.minimumCgpa;
    checks.push({
      key: 'cgpa',
      label: 'Minimum CGPA',
      studentValue: student.cgpa.toFixed(2),
      requiredValue: `≥ ${drive.minimumCgpa.toFixed(2)}`,
      status: cgpaPass ? 'PASS' : 'FAIL',
    });
    if (!cgpaPass) {
      reasons.push(
        `CGPA (${student.cgpa.toFixed(2)}) is below required minimum ${drive.minimumCgpa.toFixed(2)} (CGPA_TOO_LOW).`
      );
    }

    // 3. Branch check: student.branch IN drive.eligibleBranches
    const branchPass = drive.eligibleBranches.includes(student.branch);
    checks.push({
      key: 'branch',
      label: 'Eligible Branch',
      studentValue: student.branch,
      requiredValue: drive.eligibleBranches.join(', '),
      status: branchPass ? 'PASS' : 'FAIL',
    });
    if (!branchPass) {
      reasons.push(
        `Branch "${student.branch}" is not in eligible branches (${drive.eligibleBranches.join(', ')}).`
      );
    }

    // 4. Backlogs check: student.activeBacklogs <= drive.maximumBacklogs
    const backlogPass = student.activeBacklogs <= drive.maximumBacklogs;
    checks.push({
      key: 'backlogs',
      label: 'Active Backlogs',
      studentValue: String(student.activeBacklogs),
      requiredValue: `≤ ${drive.maximumBacklogs}`,
      status: backlogPass ? 'PASS' : 'FAIL',
    });
    if (!backlogPass) {
      reasons.push(
        `Active backlogs (${student.activeBacklogs}) exceed allowed maximum (${drive.maximumBacklogs}).`
      );
    }

    // 5. Graduation Year check: student.graduationYear == drive.graduationYear
    const gradPass = student.graduationYear === drive.graduationYear;
    checks.push({
      key: 'graduationYear',
      label: 'Graduation Year',
      studentValue: String(student.graduationYear),
      requiredValue: String(drive.graduationYear),
      status: gradPass ? 'PASS' : 'FAIL',
    });
    if (!gradPass) {
      reasons.push(
        `Graduation year (${student.graduationYear}) does not match drive cohort (${drive.graduationYear}).`
      );
    }

    if (!student.academicVerified || hasMissingFields) {
      return {
        status: 'VERIFICATION_REQUIRED',
        isEligible: false,
        reasons,
        checks,
      };
    }

    const allPass = cgpaPass && branchPass && backlogPass && gradPass;
    return {
      status: allPass ? 'ELIGIBLE' : 'NOT_ELIGIBLE',
      isEligible: allPass,
      reasons,
      checks,
    };
  },

  createDrive(
    actor: DemoUser,
    companyId: string,
    payload: CreateDrivePayload,
    submitImmediately = false
  ): Drive {
    if (actor.role !== 'RECRUITER' && actor.role !== 'TPO' && actor.role !== 'SUPER_ADMIN') {
      throw new Error('Forbidden: Only authorized recruiters or placement officers can create drives.');
    }
    const dataset = loadDataset();
    const company = dataset.companies.find((c) => c.id === companyId);
    if (!company) throw new Error('Company not found.');
    if (actor.role === 'RECRUITER' && company.recruiterUserId !== actor.id) {
      throw new Error('Forbidden: You can only create drives for your own company.');
    }

    const now = new Date().toISOString();
    const tpoCanAutoPublish =
      (actor.role === 'TPO' || actor.role === 'SUPER_ADMIN') &&
      submitImmediately &&
      (!dataset.settings.requireCompanyVerificationBeforePublish ||
        company.verificationStatus === 'Verified');

    const status = tpoCanAutoPublish
      ? 'Published'
      : submitImmediately
        ? 'Pending Approval'
        : 'Draft';

    const newDrive: Drive = {
      ...payload,
      id: generateId('drive'),
      companyId,
      createdByUserId: actor.id,
      status,
      createdAt: now,
      updatedAt: now,
      approvalHistory: [
        {
          id: generateId('dah'),
          action: submitImmediately ? 'Created & Submitted for Approval' : 'Draft Created',
          actorName: actor.name,
          timestamp: now,
        },
      ],
    };

    const tpoNotifications = submitImmediately
      ? dataset.users
          .filter((u) => u.role === 'TPO')
          .map((tpo) => ({
            id: generateId('notif'),
            recipientUserId: tpo.id,
            title: `Drive Approval Request: ${newDrive.jobTitle}`,
            message: `${company.name} submitted "${newDrive.jobTitle}" (${newDrive.packageLabel}) for TPO review.`,
            category: 'NEW_OPPORTUNITY' as const,
            isRead: false,
            relatedPath: '/tpo/drives',
            createdAt: now,
          }))
      : [];

    saveDataset({
      ...dataset,
      drives: [newDrive, ...dataset.drives],
      notifications: [...tpoNotifications, ...dataset.notifications],
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action: submitImmediately ? 'DRIVE_SUBMITTED' : 'DRIVE_DRAFT_CREATED',
          module: 'Placement Drive',
          description: `${submitImmediately ? 'Submitted' : 'Saved draft'} drive "${newDrive.jobTitle}" for ${company.name}.`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
      systemActivities: [
        {
          id: generateId('sys'),
          eventType: 'DRIVE_EVENT',
          actorName: actor.name,
          actorRole: actor.role,
          summary: `${submitImmediately ? 'Submitted' : 'Created draft'} drive "${newDrive.jobTitle}" (${company.name}).`,
          timestamp: now,
        },
        ...dataset.systemActivities,
      ],
    });

    return newDrive;
  },

  updateDraftDrive(actor: DemoUser, driveId: string, patch: Partial<CreateDrivePayload>): Drive {
    const dataset = loadDataset();
    const existing = dataset.drives.find((d) => d.id === driveId);
    if (!existing) throw new Error('Drive not found.');
    if (actor.role === 'RECRUITER' && existing.companyId !== actor.companyId) {
      throw new Error('Forbidden: Cannot edit another company’s drive.');
    }
    if (existing.status === 'Closed' && actor.role === 'RECRUITER') {
      throw new Error('Closed drives cannot be edited.');
    }

    const now = new Date().toISOString();
    const updated: Drive = {
      ...existing,
      ...patch,
      updatedAt: now,
    };

    saveDataset({
      ...dataset,
      drives: dataset.drives.map((d) => (d.id === driveId ? updated : d)),
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action: 'DRIVE_UPDATED',
          module: 'Placement Drive',
          description: `Updated drive details/eligibility for "${updated.jobTitle}".`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
    });
    return updated;
  },

  submitDriveForApproval(actor: DemoUser, driveId: string): Drive {
    const dataset = loadDataset();
    const existing = dataset.drives.find((d) => d.id === driveId);
    if (!existing) throw new Error('Drive not found.');
    const company = dataset.companies.find((c) => c.id === existing.companyId);
    if (!company) throw new Error('Associated company not found.');
    if (actor.role === 'RECRUITER' && existing.companyId !== actor.companyId) {
      throw new Error('Forbidden: Cannot submit another company’s drive.');
    }
    if (existing.status === 'Published') {
      throw new Error('This drive is already published.');
    }

    const now = new Date().toISOString();
    const updated: Drive = {
      ...existing,
      status: 'Pending Approval',
      updatedAt: now,
      approvalHistory: [
        {
          id: generateId('dah'),
          action: 'Submitted for TPO Approval',
          actorName: actor.name,
          timestamp: now,
        },
        ...existing.approvalHistory,
      ],
    };

    const tpoNotifications = dataset.users
      .filter((u) => u.role === 'TPO')
      .map((tpo) => ({
        id: generateId('notif'),
        recipientUserId: tpo.id,
        title: `Drive Submitted for Approval: ${existing.jobTitle}`,
        message: `${company.name} submitted "${existing.jobTitle}" (${existing.packageLabel}) for placement approval.`,
        category: 'NEW_OPPORTUNITY' as const,
        isRead: false,
        relatedPath: '/tpo/drives',
        createdAt: now,
      }));

    saveDataset({
      ...dataset,
      drives: dataset.drives.map((d) => (d.id === driveId ? updated : d)),
      notifications: [...tpoNotifications, ...dataset.notifications],
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action: 'DRIVE_SUBMITTED',
          module: 'Placement Drive',
          description: `Submitted "${existing.jobTitle}" (${company.name}) for TPO approval.`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
    });

    return updated;
  },

  reviewDriveByTpo(
    actor: DemoUser,
    driveId: string,
    decision: 'Published' | 'Rejected' | 'Changes Requested',
    notes: string
  ): Drive {
    // Enforce separation of duties: recruiter cannot approve their own drive
    if (actor.role !== 'TPO' && actor.role !== 'SUPER_ADMIN') {
      throw new Error('Forbidden: Only MITAOE TPO or Super Admin can approve, publish, or reject drives.');
    }

    const dataset = loadDataset();
    const existing = dataset.drives.find((d) => d.id === driveId);
    if (!existing) throw new Error('Drive not found.');

    const company = dataset.companies.find((c) => c.id === existing.companyId);
    if (!company) throw new Error('Company not found.');

    // Enforce company verification rule before publishing
    if (
      decision === 'Published' &&
      dataset.settings.requireCompanyVerificationBeforePublish &&
      company.verificationStatus !== 'Verified'
    ) {
      throw new Error(
        `Cannot publish drive: "${company.name}" is currently "${company.verificationStatus}". Verify the company first under Company Verification.`
      );
    }

    const now = new Date().toISOString();
    const actionLabel =
      decision === 'Published'
        ? 'Approved & Published'
        : decision === 'Rejected'
          ? 'Rejected by TPO'
          : 'Changes Requested by TPO';

    const updated: Drive = {
      ...existing,
      status: decision,
      tpoReviewNotes: notes,
      updatedAt: now,
      publishedAt: decision === 'Published' ? now : existing.publishedAt,
      approvalHistory: [
        {
          id: generateId('dah'),
          action: actionLabel,
          actorName: `${actor.name} (${actor.role})`,
          notes,
          timestamp: now,
        },
        ...existing.approvalHistory,
      ],
    };

    const notifications = [
      {
        id: generateId('notif'),
        recipientUserId: company.recruiterUserId,
        title: `Drive ${decision}: ${existing.jobTitle}`,
        message:
          decision === 'Published'
            ? `Your placement drive "${existing.jobTitle}" has been approved and published to eligible MITAOE students.`
            : `TPO update for "${existing.jobTitle}": ${decision}. ${notes}`,
        category: 'NEW_OPPORTUNITY' as const,
        isRead: false,
        relatedPath: '/recruiter/drives',
        createdAt: now,
      },
    ];

    if (decision === 'Published') {
      // Notify eligible students about the newly published drive
      dataset.students.forEach((stu) => {
        const elig = this.evaluateEligibility(stu, updated);
        if (elig.isEligible) {
          notifications.push({
            id: generateId('notif'),
            recipientUserId: stu.userId,
            title: `New Eligible Opportunity: ${company.name}`,
            message: `${existing.jobTitle} (${existing.packageLabel}) is now open for applications. Deadline: ${existing.applicationDeadline}.`,
            category: 'NEW_OPPORTUNITY' as const,
            isRead: false,
            relatedPath: '/student/jobs',
            createdAt: now,
          });
        }
      });
    }

    saveDataset({
      ...dataset,
      drives: dataset.drives.map((d) => (d.id === driveId ? updated : d)),
      notifications: [...notifications, ...dataset.notifications],
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action:
            decision === 'Published'
              ? 'DRIVE_APPROVED'
              : decision === 'Rejected'
                ? 'DRIVE_REJECTED'
                : 'DRIVE_CHANGES_REQUESTED',
          module: 'Placement Drive',
          description: `${actionLabel} "${existing.jobTitle}" (${company.name}). ${notes ? `Notes: ${notes}` : ''}`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
      systemActivities: [
        {
          id: generateId('sys'),
          eventType: 'DRIVE_EVENT',
          actorName: actor.name,
          actorRole: actor.role,
          summary: `${actionLabel}: ${existing.jobTitle} (${company.name})`,
          timestamp: now,
        },
        ...dataset.systemActivities,
      ],
    });

    return updated;
  },

  closeDrive(actor: DemoUser, driveId: string): Drive {
    const dataset = loadDataset();
    const existing = dataset.drives.find((d) => d.id === driveId);
    if (!existing) throw new Error('Drive not found.');
    if (actor.role === 'RECRUITER' && existing.companyId !== actor.companyId) {
      throw new Error('Forbidden: Cannot close another company’s drive.');
    }
    if (existing.status !== 'Published') {
      throw new Error('Only published drives can be closed.');
    }

    const now = new Date().toISOString();
    const updated: Drive = {
      ...existing,
      status: 'Closed',
      updatedAt: now,
      approvalHistory: [
        {
          id: generateId('dah'),
          action: 'Drive Closed',
          actorName: actor.name,
          notes: 'Applications closed by authorized user.',
          timestamp: now,
        },
        ...existing.approvalHistory,
      ],
    };

    saveDataset({
      ...dataset,
      drives: dataset.drives.map((d) => (d.id === driveId ? updated : d)),
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action: 'DRIVE_CLOSED',
          module: 'Placement Drive',
          description: `Closed placement drive "${existing.jobTitle}".`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
    });

    return updated;
  },
};
