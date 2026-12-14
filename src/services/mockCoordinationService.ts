import {
  AnnouncementItem,
  DemoUser,
  DepartmentInfo,
  EngineeringBranch,
  FacultyAssessment,
  PlacementRecommendation,
  PortalMessage,
} from '@/types';
import { generateId } from '@/utils/formatters';
import { loadDataset, saveDataset } from './storage';

/**
 * Coordination Service: Faculty Academic Verification, Skill Assessments,
 * Placement Recommendations, Announcements, Messages, and Department Management.
 */
export const mockCoordinationService = {
  verifyStudentAcademics(
    actor: DemoUser,
    studentId: string,
    verified: boolean,
    note?: string
  ): void {
    if (actor.role !== 'FACULTY' && actor.role !== 'TPO' && actor.role !== 'SUPER_ADMIN') {
      throw new Error('Forbidden: Only Faculty, TPO, or Admin can verify academic records.');
    }
    const dataset = loadDataset();
    const student = dataset.students.find((s) => s.id === studentId);
    if (!student) throw new Error('Student not found.');

    const now = new Date().toISOString();
    saveDataset({
      ...dataset,
      students: dataset.students.map((s) =>
        s.id === studentId ? { ...s, academicVerified: verified, updatedAt: now } : s
      ),
      notifications: [
        {
          id: generateId('notif'),
          recipientUserId: student.userId,
          title: verified
            ? 'Academic Record Verified'
            : 'Academic Verification Status Updated',
          message:
            note ||
            (verified
              ? `${actor.name} (${actor.role}) verified your CGPA and academic records for campus placement drives.`
              : `${actor.name} marked your academic record as pending re-verification.`),
          category: 'VERIFICATION',
          isRead: false,
          relatedPath: '/student/academics',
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
          action: verified ? 'ACADEMICS_VERIFIED' : 'ACADEMICS_UNVERIFIED',
          module: 'Faculty Coordination',
          description: `${verified ? 'Verified' : 'Flagged'} academic record of ${student.name} (${student.prn}).`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
    });
  },

  saveSkillAssessment(
    actor: DemoUser,
    input: {
      studentId: string;
      readinessRating: FacultyAssessment['readinessRating'];
      technicalScore: number;
      comments: string;
    }
  ): FacultyAssessment {
    if (actor.role !== 'FACULTY' && actor.role !== 'TPO') {
      throw new Error('Forbidden: Only Faculty or TPO can record skill assessments.');
    }
    const dataset = loadDataset();
    const student = dataset.students.find((s) => s.id === input.studentId);
    if (!student) throw new Error('Student not found.');

    const now = new Date().toISOString();
    const assessment: FacultyAssessment = {
      id: generateId('asmt'),
      studentId: student.id,
      facultyUserId: actor.id,
      facultyName: actor.name,
      readinessRating: input.readinessRating,
      technicalScore: Number(input.technicalScore),
      comments: input.comments.trim(),
      assessedAt: now,
    };

    saveDataset({
      ...dataset,
      assessments: [assessment, ...dataset.assessments],
      notifications: [
        {
          id: generateId('notif'),
          recipientUserId: student.userId,
          title: 'Faculty Skill Assessment Recorded',
          message: `${actor.name} rated readiness as "${input.readinessRating}" (${input.technicalScore}/10).`,
          category: 'ANNOUNCEMENT',
          isRead: false,
          relatedPath: '/student/skills',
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
          action: 'SKILL_ASSESSED',
          module: 'Faculty Coordination',
          description: `Assessed ${student.name}: ${input.readinessRating} (${input.technicalScore}/10).`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
    });

    return assessment;
  },

  createRecommendation(
    actor: DemoUser,
    input: { studentId: string; driveId?: string; note: string }
  ): PlacementRecommendation {
    if (actor.role !== 'FACULTY') {
      throw new Error('Forbidden: Only Faculty coordinators can submit placement recommendations.');
    }
    const dataset = loadDataset();
    const student = dataset.students.find((s) => s.id === input.studentId);
    if (!student) throw new Error('Student not found.');

    const now = new Date().toISOString();
    const rec: PlacementRecommendation = {
      id: generateId('rec'),
      studentId: student.id,
      driveId: input.driveId || undefined,
      facultyUserId: actor.id,
      facultyName: actor.name,
      note: input.note.trim(),
      status: 'Recommended',
      createdAt: now,
    };

    const tpoUsers = dataset.users.filter((u) => u.role === 'TPO');
    const tpoNotifs = tpoUsers.map((tpo) => ({
      id: generateId('notif'),
      recipientUserId: tpo.id,
      title: `Faculty Recommendation: ${student.name}`,
      message: `${actor.name} recommended ${student.name} (${student.branch}, CGPA ${student.cgpa.toFixed(2)}).`,
      category: 'ANNOUNCEMENT' as const,
      isRead: false,
      relatedPath: '/tpo/faculty',
      createdAt: now,
    }));

    saveDataset({
      ...dataset,
      recommendations: [rec, ...dataset.recommendations],
      notifications: [...tpoNotifs, ...dataset.notifications],
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action: 'STUDENT_RECOMMENDED',
          module: 'Faculty Coordination',
          description: `Recommended ${student.name} for placement consideration.`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
    });

    return rec;
  },

  markRecommendationReviewed(actor: DemoUser, recommendationId: string): void {
    if (actor.role !== 'TPO' && actor.role !== 'SUPER_ADMIN') {
      throw new Error('Forbidden: Only TPO can review faculty recommendations.');
    }
    const dataset = loadDataset();
    saveDataset({
      ...dataset,
      recommendations: dataset.recommendations.map((r) =>
        r.id === recommendationId ? { ...r, status: 'Reviewed by TPO' } : r
      ),
    });
  },

  postAnnouncement(
    actor: DemoUser,
    input: { title: string; content: string; audience: AnnouncementItem['audience'] }
  ): AnnouncementItem {
    if (actor.role !== 'FACULTY' && actor.role !== 'TPO' && actor.role !== 'SUPER_ADMIN') {
      throw new Error('Forbidden: Unauthorized to post placement announcements.');
    }
    const dataset = loadDataset();
    const now = new Date().toISOString();
    const ann: AnnouncementItem = {
      id: generateId('ann'),
      title: input.title.trim(),
      content: input.content.trim(),
      audience: input.audience,
      authorName: actor.name,
      authorRole: actor.role,
      createdAt: now,
    };

    const recipientUsers = dataset.users.filter((u) =>
      input.audience === 'ALL' ? u.id !== actor.id : u.role === input.audience
    );
    const notifs = recipientUsers.map((u) => ({
      id: generateId('notif'),
      recipientUserId: u.id,
      title: `Announcement: ${ann.title}`,
      message: ann.content,
      category: 'ANNOUNCEMENT' as const,
      isRead: false,
      createdAt: now,
    }));

    saveDataset({
      ...dataset,
      announcements: [ann, ...dataset.announcements],
      notifications: [...notifs, ...dataset.notifications],
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action: 'ANNOUNCEMENT_PUBLISHED',
          module: 'Faculty Coordination',
          description: `Published announcement "${ann.title}" to ${ann.audience}.`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
    });

    return ann;
  },

  sendMessage(
    actor: DemoUser,
    input: { recipientUserId: string; subject: string; body: string }
  ): PortalMessage {
    const dataset = loadDataset();
    const recipient = dataset.users.find((u) => u.id === input.recipientUserId);
    if (!recipient) throw new Error('Recipient user not found.');

    const now = new Date().toISOString();
    const msg: PortalMessage = {
      id: generateId('msg'),
      senderUserId: actor.id,
      senderName: actor.name,
      senderRole: actor.role,
      recipientUserId: recipient.id,
      recipientName: recipient.name,
      subject: input.subject.trim(),
      body: input.body.trim(),
      isRead: false,
      createdAt: now,
    };

    saveDataset({
      ...dataset,
      messages: [msg, ...dataset.messages],
      notifications: [
        {
          id: generateId('notif'),
          recipientUserId: recipient.id,
          title: `New Message from ${actor.name}`,
          message: `${msg.subject}: ${msg.body}`,
          category: 'ANNOUNCEMENT',
          isRead: false,
          createdAt: now,
        },
        ...dataset.notifications,
      ],
    });

    return msg;
  },

  markMessageRead(messageId: string): void {
    const dataset = loadDataset();
    saveDataset({
      ...dataset,
      messages: dataset.messages.map((m) => (m.id === messageId ? { ...m, isRead: true } : m)),
    });
  },

  saveDepartment(
    actor: DemoUser,
    input: {
      id?: string;
      name: EngineeringBranch;
      school: string;
      hodOrCoordinator: string;
      intakeCapacity: number;
      activeBatch: number;
    }
  ): DepartmentInfo {
    if (actor.role !== 'SUPER_ADMIN') {
      throw new Error('Forbidden: Only Super Admin can manage departments.');
    }
    const dataset = loadDataset();
    const dept: DepartmentInfo = {
      id: input.id || generateId('dept'),
      name: input.name,
      school: input.school.trim(),
      hodOrCoordinator: input.hodOrCoordinator.trim(),
      intakeCapacity: Number(input.intakeCapacity),
      activeBatch: Number(input.activeBatch),
    };

    const exists = dataset.departments.some((d) => d.id === dept.id);
    const nextDepts = exists
      ? dataset.departments.map((d) => (d.id === dept.id ? dept : d))
      : [...dataset.departments, dept];

    saveDataset({
      ...dataset,
      departments: nextDepts,
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action: exists ? 'DEPARTMENT_UPDATED' : 'DEPARTMENT_CREATED',
          module: 'System Administration',
          description: `${exists ? 'Updated' : 'Added'} department ${dept.name}.`,
          timestamp: new Date().toISOString(),
        },
        ...dataset.auditLogs,
      ],
    });

    return dept;
  },
};
