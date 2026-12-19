import { UserRole } from '@/types';

/**
 * Fictional frontend testing accounts for MITAOE Placement Portal.
 * Kept strictly in code memory (never persisted to localStorage).
 * Production authentication will be handled by Spring Boot Auth Service (:8081).
 */
export interface TestAccountRecord {
  userId: string;
  email: string;
  password: string;
  name: string;
  role: UserRole;
  companyName?: string;
}

export const FRONTEND_TEST_ACCOUNTS: TestAccountRecord[] = [
  {
    userId: 'usr-stu-1',
    email: 'student@mitaoe.test',
    password: 'Student@123',
    name: 'Vedansh Mahajan',
    role: 'STUDENT',
  },
  {
    userId: 'usr-fac-1',
    email: 'faculty@mitaoe.test',
    password: 'Faculty@123',
    name: 'Dr. Amit Patil',
    role: 'FACULTY',
  },
  {
    userId: 'usr-rec-1',
    email: 'recruiter@mitaoe.test',
    password: 'Recruiter@123',
    name: 'Priya Nair',
    companyName: 'Nexora Cloud Systems',
    role: 'RECRUITER',
  },
  {
    userId: 'usr-tpo-1',
    email: 'tpo@mitaoe.test',
    password: 'TPO@123',
    name: 'Dr. Rajendra Patil',
    role: 'TPO',
  },
  {
    userId: 'usr-admin-1',
    email: 'admin@mitaoe.test',
    password: 'Admin@123',
    name: 'Sneha Deshpande',
    role: 'SUPER_ADMIN',
  },
];

// Additional fictional users in sample directory (non-primary test accounts)
const SECONDARY_TEST_PASSWORDS: Record<string, string> = {
  'ananya.kulkarni@student.mitaoe.test': 'Student@123',
  'rohan.joshi@student.mitaoe.test': 'Student@123',
  'snehal.more@student.mitaoe.test': 'Student@123',
  'kabir.sharma@student.mitaoe.test': 'Student@123',
  'isha.bhosale@student.mitaoe.test': 'Student@123',
  'omkar.jadhav@student.mitaoe.test': 'Student@123',
  'neha.gokhale@student.mitaoe.test': 'Student@123',
  'siddharth.pawar@student.mitaoe.test': 'Student@123',
  'tanvi.sawant@student.mitaoe.test': 'Student@123',
  'yash.kale@student.mitaoe.test': 'Student@123',
  'pranjal.shinde@student.mitaoe.test': 'Student@123',
  'vikram.menon@kinetix-demo.test': 'Recruiter@123',
  'meera.kulkarni@vervepay-demo.test': 'Recruiter@123',
  'arjun.s@stratos-demo.test': 'Recruiter@123',
  'madhuri.chavan@tpo.mitaoe.test': 'TPO@123',
};

// Runtime memory-only credentials for accounts registered via /signup or Admin Add User
const runtimeRegisteredCredentials = new Map<string, string>();

export function registerRuntimeCredential(email: string, password: string): void {
  runtimeRegisteredCredentials.set(email.trim().toLowerCase(), password);
}

export function verifyFrontendCredential(email: string, password: string): boolean {
  const normalized = email.trim().toLowerCase();
  const primary = FRONTEND_TEST_ACCOUNTS.find((a) => a.email.toLowerCase() === normalized);
  if (primary) return primary.password === password;

  if (SECONDARY_TEST_PASSWORDS[normalized]) {
    return SECONDARY_TEST_PASSWORDS[normalized] === password;
  }

  const runtimePass = runtimeRegisteredCredentials.get(normalized);
  if (runtimePass !== undefined) {
    return runtimePass === password;
  }

  return false;
}
