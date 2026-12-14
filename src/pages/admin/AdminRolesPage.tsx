import React from 'react';
import { Shield, ShieldAlert } from 'lucide-react';
import { useDemoData } from '@/context/DemoDataContext';
import { UserRole } from '@/types';
import { Badge } from '@/components/common/Badge';
import { Card } from '@/components/common/Card';
import { AdminLayout } from './AdminLayout';

const ROLE_DEFINITIONS: Array<{
  role: UserRole;
  title: string;
  description: string;
  modules: string[];
  guardNote: string;
}> = [
  {
    role: 'STUDENT',
    title: 'Student Candidate',
    description:
      'Maintains personal academic records, projects, skills, certifications, PDF resumes, applies to eligible drives, tracks interviews, and responds to offers.',
    modules: [
      'Student Dashboard',
      'Profile & Academics',
      'Skills / Projects / Certifications',
      'Resume Studio',
      'Jobs & Eligibility Checker',
      'Applications, Interviews & Offers',
    ],
    guardNote: 'Cannot edit verification flags, view other students, or approve drives.',
  },
  {
    role: 'FACULTY',
    title: 'Faculty Placement Coordinator',
    description:
      'Coordinates department placement readiness, verifies student semester & CGPA academic records, evaluates technical readiness, and endorses eligible candidates.',
    modules: [
      'Faculty Dashboard',
      'Assigned Students & Directory',
      'Academic Record Verification',
      'Skill Assessment',
      'Placement Recommendations',
      'Announcements & Notifications',
    ],
    guardNote: 'Scoped to student mentoring and academic verification; cannot publish drives or release offers.',
  },
  {
    role: 'RECRUITER',
    title: 'Corporate Recruiter',
    description:
      'Manages corporate profile, submits verification to TPO, creates multi-step drive drafts, screens own company applicants, schedules interviews, and releases offers.',
    modules: [
      'Recruiter Overview',
      'Company Profile & Verification',
      'Drive Creation & Drafts',
      'Scoped Applicants Table',
      'Recruitment Pipeline',
      'Interview Scheduling & Offer Release',
    ],
    guardNote: 'Scoped to own companyId only. Cannot self-approve drives or verify own company.',
  },
  {
    role: 'TPO',
    title: 'Training & Placement Officer',
    description:
      'Central institutional placement authority verifying companies, approving/publishing placement drives, monitoring placement rates, exporting reports, and auditing activity.',
    modules: [
      'TPO Overview',
      'Student Directory & Academic Audit',
      'Company Verification Queue',
      'Drive Approval Workflow',
      'Recruitment Monitoring & Reports',
      'Audit Logs',
    ],
    guardNote: 'Full placement governance authority; cannot self-assign SUPER_ADMIN.',
  },
  {
    role: 'SUPER_ADMIN',
    title: 'Portal Super Administrator',
    description:
      'System control plane overseeing demo users, role governance, company account statuses, system activity monitoring, demo settings, and data reset.',
    modules: [
      'System Overview',
      'User & Role Management',
      'Company Account Governance',
      'System Activity & Audit Logs',
      'Demo Data Reset & Settings',
    ],
    guardNote: 'Privileged role provisioning restricted strictly to controlled admin processes.',
  },
];

export const AdminRolesPage: React.FC = () => {
  const { dataset } = useDemoData();

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
            Role &amp; Permission Matrix
          </h1>
          <p className="text-xs text-[#667085]">
            Institutional RBAC boundaries aligned with Auth Service (:8081) and downstream microservice guards.
          </p>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-[#EFF6FC] p-4 text-xs text-[#14264B]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#075A96]" />
          <span>
            <strong>Security Boundary Note:</strong> Frontend route guards organize demonstration UX
            only. In production microservices, each service validates signed JWT claims and
            enforces ownership server-side—public registration never allows self-assigned{' '}
            <code>TPO</code> or <code>SUPER_ADMIN</code> roles.
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {ROLE_DEFINITIONS.map((def) => {
            const count = dataset.users.filter((u) => u.role === def.role).length;
            return (
              <Card key={def.role} className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#14264B] text-white">
                      <Shield className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-[#14264B]">{def.title}</h2>
                      <Badge status={def.role}>{def.role}</Badge>
                    </div>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 tabular-nums">
                    {count} users
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-slate-600">{def.description}</p>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Permitted Frontend Modules
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {def.modules.map((m) => (
                      <span
                        key={m}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="border-t border-slate-100 pt-2 text-[11px] font-medium text-slate-500">
                  <strong>Guardrail:</strong> {def.guardNote}
                </p>
              </Card>
            );
          })}
        </div>
      </div>
    </AdminLayout>
  );
};
