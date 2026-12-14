import { Company, DemoUser } from '@/types';
import { generateId } from '@/utils/formatters';
import { loadDataset, saveDataset } from './storage';

/**
 * Future Microservice Target: Company Service (:8083)
 * Endpoints: GET/PUT /api/v1/companies, PATCH /api/v1/companies/{id}/verification
 */
export const mockCompanyService = {
  listCompanies(): Company[] {
    return loadDataset().companies;
  },

  getCompanyById(companyId: string): Company | null {
    return loadDataset().companies.find((c) => c.id === companyId) ?? null;
  },

  getCompanyForRecruiter(userId: string): Company | null {
    return loadDataset().companies.find((c) => c.recruiterUserId === userId) ?? null;
  },

  updateCompanyProfile(actor: DemoUser, companyId: string, patch: Partial<Company>): Company {
    const dataset = loadDataset();
    const existing = dataset.companies.find((c) => c.id === companyId);
    if (!existing) throw new Error('Company not found.');
    if (actor.role === 'RECRUITER' && existing.recruiterUserId !== actor.id) {
      throw new Error('Forbidden: Recruiters can only update their own company profile.');
    }

    const updated: Company = { ...existing, ...patch };
    saveDataset({
      ...dataset,
      companies: dataset.companies.map((c) => (c.id === companyId ? updated : c)),
    });
    return updated;
  },

  submitVerification(actor: DemoUser, companyId: string, notes?: string): Company {
    const dataset = loadDataset();
    const existing = dataset.companies.find((c) => c.id === companyId);
    if (!existing) throw new Error('Company not found.');
    if (actor.role === 'RECRUITER' && existing.recruiterUserId !== actor.id) {
      throw new Error('Forbidden: Cannot submit verification for another company.');
    }

    const now = new Date().toISOString();
    const updated: Company = {
      ...existing,
      verificationStatus: 'Pending',
      submittedAt: now,
      verificationNotes: notes || 'Submitted AY 2026–27 corporate verification for TPO review.',
      verificationHistory: [
        {
          id: generateId('vh'),
          status: 'Pending',
          reviewedBy: actor.name,
          notes: notes || 'Submitted company profile & registration credentials for TPO review.',
          timestamp: now,
        },
        ...existing.verificationHistory,
      ],
    };

    const tpoUsers = dataset.users.filter((u) => u.role === 'TPO');
    const newNotifications = tpoUsers.map((tpo) => ({
      id: generateId('notif'),
      recipientUserId: tpo.id,
      title: `Company Verification Submitted: ${existing.name}`,
      message: `${actor.name} submitted ${existing.name} for AY 2026–27 placement verification.`,
      category: 'VERIFICATION' as const,
      isRead: false,
      relatedPath: '/tpo/companies',
      createdAt: now,
    }));

    saveDataset({
      ...dataset,
      companies: dataset.companies.map((c) => (c.id === companyId ? updated : c)),
      notifications: [...newNotifications, ...dataset.notifications],
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action: 'VERIFICATION_SUBMITTED',
          module: 'Company Verification',
          description: `Submitted verification request for ${existing.name}.`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
      systemActivities: [
        {
          id: generateId('sys'),
          eventType: 'COMPANY_EVENT',
          actorName: actor.name,
          actorRole: actor.role,
          summary: `Submitted verification for ${existing.name}.`,
          timestamp: now,
        },
        ...dataset.systemActivities,
      ],
    });

    return updated;
  },

  reviewVerification(
    actor: DemoUser,
    companyId: string,
    decision: 'Verified' | 'Rejected',
    notes: string
  ): Company {
    if (actor.role !== 'TPO' && actor.role !== 'SUPER_ADMIN') {
      throw new Error('Forbidden: Only TPO or Super Admin can verify or reject companies.');
    }

    const dataset = loadDataset();
    const existing = dataset.companies.find((c) => c.id === companyId);
    if (!existing) throw new Error('Company not found.');

    const now = new Date().toISOString();
    const updated: Company = {
      ...existing,
      verificationStatus: decision,
      verificationNotes: notes,
      verifiedAt: decision === 'Verified' ? now : existing.verifiedAt,
      verificationHistory: [
        {
          id: generateId('vh'),
          status: decision,
          reviewedBy: `${actor.name} (${actor.role})`,
          notes: notes || `Company ${decision.toLowerCase()} by MITAOE Placement Office.`,
          timestamp: now,
        },
        ...existing.verificationHistory,
      ],
    };

    saveDataset({
      ...dataset,
      companies: dataset.companies.map((c) => (c.id === companyId ? updated : c)),
      notifications: [
        {
          id: generateId('notif'),
          recipientUserId: existing.recruiterUserId,
          title: `Company Verification ${decision}: ${existing.name}`,
          message:
            decision === 'Verified'
              ? `MITAOE Placement Office verified ${existing.name}. Your submitted placement drives can now be approved and published.`
              : `Verification for ${existing.name} was rejected. Notes: ${notes}`,
          category: 'VERIFICATION',
          isRead: false,
          relatedPath: '/recruiter/company',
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
          action: decision === 'Verified' ? 'COMPANY_VERIFIED' : 'COMPANY_REJECTED',
          module: 'Company Verification',
          description: `${decision} ${existing.name}. Notes: ${notes || 'No remarks.'}`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
      systemActivities: [
        {
          id: generateId('sys'),
          eventType: 'COMPANY_EVENT',
          actorName: actor.name,
          actorRole: actor.role,
          summary: `${decision} company ${existing.name}.`,
          timestamp: now,
        },
        ...dataset.systemActivities,
      ],
    });

    return updated;
  },
};
