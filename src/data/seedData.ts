import { DemoDataset } from '@/types';
import { DEMO_USERS } from './demoUsers';
import { INITIAL_STUDENTS } from './students';
import { INITIAL_COMPANIES } from './companies';
import { INITIAL_DRIVES } from './drives';
import { INITIAL_APPLICATIONS } from './applications';
import { INITIAL_INTERVIEWS } from './interviews';
import { INITIAL_OFFERS } from './offers';
import { INITIAL_NOTIFICATIONS } from './notifications';
import { INITIAL_AUDIT_LOGS, INITIAL_SYSTEM_ACTIVITIES } from './auditLogs';
import {
  INITIAL_ANNOUNCEMENTS,
  INITIAL_ASSESSMENTS,
  INITIAL_DEPARTMENTS,
  INITIAL_MESSAGES,
  INITIAL_RECOMMENDATIONS,
} from './facultyAndOps';

export const SEED_VERSION = '2.0.0';

export function createInitialDemoDataset(): DemoDataset {
  return structuredClone({
    version: SEED_VERSION,
    users: DEMO_USERS,
    students: INITIAL_STUDENTS,
    companies: INITIAL_COMPANIES,
    drives: INITIAL_DRIVES,
    applications: INITIAL_APPLICATIONS,
    interviews: INITIAL_INTERVIEWS,
    offers: INITIAL_OFFERS,
    notifications: INITIAL_NOTIFICATIONS,
    assessments: INITIAL_ASSESSMENTS,
    recommendations: INITIAL_RECOMMENDATIONS,
    announcements: INITIAL_ANNOUNCEMENTS,
    messages: INITIAL_MESSAGES,
    departments: INITIAL_DEPARTMENTS,
    auditLogs: INITIAL_AUDIT_LOGS,
    systemActivities: INITIAL_SYSTEM_ACTIVITIES,
    settings: {
      allowMultipleOfferAcceptance: false,
      requireCompanyVerificationBeforePublish: true,
      academicCycle: 'AY 2026–27',
    },
  });
}
