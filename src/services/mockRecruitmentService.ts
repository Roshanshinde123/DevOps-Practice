import {
  DemoUser,
  InterviewMode,
  InterviewOutcome,
  InterviewRecord,
  OfferRecord,
} from '@/types';
import { generateId } from '@/utils/formatters';
import { loadDataset, saveDataset } from './storage';

/**
 * Future Microservice Target: Recruitment Service (:8086)
 * Endpoints: POST /api/v1/applications/{id}/interviews, POST /api/v1/applications/{id}/offer
 */
export interface ScheduleInterviewInput {
  applicationId: string;
  roundName: string;
  roundNumber: number;
  date: string;
  time: string;
  mode: InterviewMode;
  locationOrLink: string;
  instructions: string;
}

export interface PublishOfferInput {
  applicationId: string;
  jobRole: string;
  packageLpa: number;
  packageLabel: string;
  joiningDate: string;
  location: string;
  offerDate: string;
  offerDetails: string;
}

export const mockRecruitmentService = {
  listInterviews(): InterviewRecord[] {
    return loadDataset().interviews;
  },

  listInterviewsForStudent(studentId: string): InterviewRecord[] {
    return loadDataset().interviews.filter((i) => i.studentId === studentId);
  },

  listInterviewsForCompany(companyId: string): InterviewRecord[] {
    return loadDataset().interviews.filter((i) => i.companyId === companyId);
  },

  listOffers(): OfferRecord[] {
    return loadDataset().offers;
  },

  listOffersForStudent(studentId: string): OfferRecord[] {
    return loadDataset().offers.filter((o) => o.studentId === studentId);
  },

  listOffersForCompany(companyId: string): OfferRecord[] {
    return loadDataset().offers.filter((o) => o.companyId === companyId);
  },

  scheduleInterview(actor: DemoUser, input: ScheduleInterviewInput): InterviewRecord {
    if (actor.role !== 'RECRUITER' && actor.role !== 'TPO' && actor.role !== 'SUPER_ADMIN') {
      throw new Error('Forbidden: Only authorized recruiters or TPO can schedule interviews.');
    }

    const dataset = loadDataset();
    const app = dataset.applications.find((a) => a.id === input.applicationId);
    if (!app) throw new Error('Application not found.');
    if (actor.role === 'RECRUITER' && app.companyId !== actor.companyId) {
      throw new Error('Forbidden: Cannot schedule interviews for another company.');
    }

    const student = dataset.students.find((s) => s.id === app.studentId);
    const drive = dataset.drives.find((d) => d.id === app.driveId);
    const company = dataset.companies.find((c) => c.id === app.companyId);
    if (!student || !drive || !company) throw new Error('Related entities not found.');

    const now = new Date().toISOString();
    const record: InterviewRecord = {
      id: generateId('int'),
      applicationId: app.id,
      studentId: student.id,
      driveId: drive.id,
      companyId: company.id,
      roundName: input.roundName,
      roundNumber: input.roundNumber,
      date: input.date,
      time: input.time,
      mode: input.mode,
      locationOrLink: input.locationOrLink,
      instructions: input.instructions,
      status: 'Scheduled',
      outcome: 'Pending',
      createdAt: now,
    };

    const nextAppStatus = input.roundName.toLowerCase().includes('hr')
      ? ('HR Interview' as const)
      : ('Technical Interview' as const);

    const updatedApplications = dataset.applications.map((a) =>
      a.id === app.id
        ? {
            ...a,
            status: nextAppStatus,
            updatedAt: now,
            statusHistory: [
              ...a.statusHistory,
              {
                id: generateId('ah'),
                status: nextAppStatus,
                note: `Scheduled ${input.roundName} on ${input.date} at ${input.time} (${input.mode}).`,
                updatedBy: actor.name,
                timestamp: now,
              },
            ],
          }
        : a
    );

    saveDataset({
      ...dataset,
      interviews: [record, ...dataset.interviews],
      applications: updatedApplications,
      notifications: [
        {
          id: generateId('notif'),
          recipientUserId: student.userId,
          title: `Interview Scheduled: ${company.name}`,
          message: `${input.roundName} for "${drive.jobTitle}" on ${input.date} at ${input.time} (${input.mode}).`,
          category: 'INTERVIEW',
          isRead: false,
          relatedPath: '/student/interviews',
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
          action: 'INTERVIEW_SCHEDULED',
          module: 'Recruitment & Interview',
          description: `Scheduled ${input.roundName} for ${student.name} (${drive.jobTitle}) on ${input.date}.`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
    });

    return record;
  },

  recordInterviewResult(
    actor: DemoUser,
    interviewId: string,
    outcome: Exclude<InterviewOutcome, 'Pending'>,
    feedback: string
  ): InterviewRecord {
    if (actor.role !== 'RECRUITER' && actor.role !== 'TPO' && actor.role !== 'SUPER_ADMIN') {
      throw new Error('Forbidden: Only authorized recruiters or TPO can record interview results.');
    }

    const dataset = loadDataset();
    const existing = dataset.interviews.find((i) => i.id === interviewId);
    if (!existing) throw new Error('Interview record not found.');
    if (actor.role === 'RECRUITER' && existing.companyId !== actor.companyId) {
      throw new Error('Forbidden: Cannot update interviews for another company.');
    }

    const student = dataset.students.find((s) => s.id === existing.studentId);
    const drive = dataset.drives.find((d) => d.id === existing.driveId);
    const company = dataset.companies.find((c) => c.id === existing.companyId);
    if (!student || !drive || !company) throw new Error('Related entities missing.');

    const now = new Date().toISOString();
    const updatedInterview: InterviewRecord = {
      ...existing,
      status: 'Completed',
      outcome,
      feedback,
    };

    const derivedAppStatus =
      outcome === 'Cleared'
        ? ('Selected' as const)
        : outcome === 'Rejected'
          ? ('Rejected' as const)
          : undefined;

    const updatedApplications = dataset.applications.map((a) => {
      if (a.id !== existing.applicationId || !derivedAppStatus) return a;
      return {
        ...a,
        status: derivedAppStatus,
        updatedAt: now,
        statusHistory: [
          ...a.statusHistory,
          {
            id: generateId('ah'),
            status: derivedAppStatus,
            note: `${existing.roundName} result: ${outcome}. ${feedback}`,
            updatedBy: actor.name,
            timestamp: now,
          },
        ],
      };
    });

    saveDataset({
      ...dataset,
      interviews: dataset.interviews.map((i) => (i.id === interviewId ? updatedInterview : i)),
      applications: updatedApplications,
      notifications: [
        {
          id: generateId('notif'),
          recipientUserId: student.userId,
          title: `Interview Result: ${company.name}`,
          message: `Your ${existing.roundName} for "${drive.jobTitle}" was marked "${outcome}".`,
          category: 'INTERVIEW',
          isRead: false,
          relatedPath: '/student/interviews',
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
          action: 'INTERVIEW_RESULT_RECORDED',
          module: 'Recruitment & Interview',
          description: `Marked ${student.name}'s ${existing.roundName} as ${outcome}.`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
    });

    return updatedInterview;
  },

  publishOffer(actor: DemoUser, input: PublishOfferInput): OfferRecord {
    if (actor.role !== 'RECRUITER' && actor.role !== 'TPO' && actor.role !== 'SUPER_ADMIN') {
      throw new Error('Forbidden: Only authorized recruiters or TPO can publish offers.');
    }

    const dataset = loadDataset();
    const app = dataset.applications.find((a) => a.id === input.applicationId);
    if (!app) throw new Error('Application not found.');
    if (actor.role === 'RECRUITER' && app.companyId !== actor.companyId) {
      throw new Error('Forbidden: Cannot publish offer for another company.');
    }

    const existingOffer = dataset.offers.find((o) => o.applicationId === app.id);
    if (existingOffer) {
      throw new Error('An offer has already been published for this application.');
    }

    const student = dataset.students.find((s) => s.id === app.studentId);
    const drive = dataset.drives.find((d) => d.id === app.driveId);
    const company = dataset.companies.find((c) => c.id === app.companyId);
    if (!student || !drive || !company) throw new Error('Related entities missing.');

    const now = new Date().toISOString();
    const offer: OfferRecord = {
      id: generateId('offer'),
      applicationId: app.id,
      studentId: student.id,
      driveId: drive.id,
      companyId: company.id,
      jobRole: input.jobRole,
      packageLpa: input.packageLpa,
      packageLabel: input.packageLabel,
      joiningDate: input.joiningDate,
      location: input.location,
      offerDate: input.offerDate,
      offerDetails: input.offerDetails,
      status: 'Released',
      createdAt: now,
    };

    const updatedApplications = dataset.applications.map((a) =>
      a.id === app.id
        ? {
            ...a,
            status: 'Offer Released' as const,
            updatedAt: now,
            statusHistory: [
              ...a.statusHistory,
              {
                id: generateId('ah'),
                status: 'Offer Released' as const,
                note: `Published ${input.jobRole} offer (${input.packageLabel}).`,
                updatedBy: actor.name,
                timestamp: now,
              },
            ],
          }
        : a
    );

    saveDataset({
      ...dataset,
      offers: [offer, ...dataset.offers],
      applications: updatedApplications,
      notifications: [
        {
          id: generateId('notif'),
          recipientUserId: student.userId,
          title: `Offer Released: ${company.name} (${input.packageLabel})`,
          message: `Congratulations! ${company.name} released an offer for "${input.jobRole}". Open Offers to accept or decline.`,
          category: 'OFFER',
          isRead: false,
          relatedPath: '/student/offers',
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
          action: 'OFFER_PUBLISHED',
          module: 'Offer',
          description: `Published offer (${input.packageLabel}) to ${student.name} for "${input.jobRole}".`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
    });

    return offer;
  },

  respondToOffer(
    actor: DemoUser,
    offerId: string,
    decision: 'Accepted' | 'Rejected'
  ): OfferRecord {
    const dataset = loadDataset();
    const existing = dataset.offers.find((o) => o.id === offerId);
    if (!existing) throw new Error('Offer record not found.');

    const student = dataset.students.find((s) => s.id === existing.studentId);
    const company = dataset.companies.find((c) => c.id === existing.companyId);
    if (!student || !company) throw new Error('Related student or company missing.');

    if (actor.role === 'STUDENT' && student.userId !== actor.id) {
      throw new Error('Forbidden: You can only respond to your own offers.');
    }

    if (decision === 'Accepted' && !dataset.settings.allowMultipleOfferAcceptance) {
      const alreadyAccepted = dataset.offers.find(
        (o) => o.studentId === student.id && o.status === 'Accepted' && o.id !== offerId
      );
      if (alreadyAccepted) {
        throw new Error(
          'Single-offer policy active: You already accepted an offer. Enable multiple offers in Super Admin → Demo Settings to accept more than one offer.'
        );
      }
    }

    const now = new Date().toISOString();
    const updatedOffer: OfferRecord = {
      ...existing,
      status: decision,
      studentRespondedAt: now,
    };

    const updatedApplications = dataset.applications.map((a) =>
      a.id === existing.applicationId
        ? {
            ...a,
            status: decision === 'Accepted' ? ('Selected' as const) : a.status,
            updatedAt: now,
            statusHistory: [
              ...a.statusHistory,
              {
                id: generateId('ah'),
                status: decision === 'Accepted' ? ('Selected' as const) : a.status,
                note: `Student ${decision.toLowerCase()} the offer (${existing.packageLabel}).`,
                updatedBy: actor.name,
                timestamp: now,
              },
            ],
          }
        : a
    );

    const tpoUsers = dataset.users.filter((u) => u.role === 'TPO');
    const notifications = [
      {
        id: generateId('notif'),
        recipientUserId: company.recruiterUserId,
        title: `Offer ${decision}: ${student.name}`,
        message: `${student.name} ${decision.toLowerCase()} your offer for "${existing.jobRole}" (${existing.packageLabel}).`,
        category: 'OFFER' as const,
        isRead: false,
        relatedPath: '/recruiter/offers',
        createdAt: now,
      },
      ...tpoUsers.map((tpo) => ({
        id: generateId('notif'),
        recipientUserId: tpo.id,
        title: `Offer ${decision}: ${student.name} • ${company.name}`,
        message: `${student.name} (${student.branch}) ${decision.toLowerCase()} the ${existing.packageLabel} offer from ${company.name}.`,
        category: 'OFFER' as const,
        isRead: false,
        relatedPath: '/tpo/reports',
        createdAt: now,
      })),
    ];

    saveDataset({
      ...dataset,
      offers: dataset.offers.map((o) => (o.id === offerId ? updatedOffer : o)),
      applications: updatedApplications,
      notifications: [...notifications, ...dataset.notifications],
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action: decision === 'Accepted' ? 'OFFER_ACCEPTED' : 'OFFER_REJECTED',
          module: 'Offer',
          description: `${student.name} ${decision.toLowerCase()} ${company.name} offer (${existing.packageLabel}).`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
    });

    return updatedOffer;
  },
};
