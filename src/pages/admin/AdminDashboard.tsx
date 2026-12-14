import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Briefcase,
  Building2,
  DatabaseBackup,
  FileCheck2,
  GraduationCap,
  Shield,
  UserCheck,
  Users,
} from 'lucide-react';
import { useDemoData } from '@/context/DemoDataContext';
import { formatDateTime } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardHeader, StatCard } from '@/components/common/Card';
import { StaggerGrid, StaggerItem } from '@/components/common/MotionPrimitives';
import { AdminLayout } from './AdminLayout';

export const AdminDashboard: React.FC = () => {
  const { dataset } = useDemoData();
  const navigate = useNavigate();

  const activeUsers = dataset.users.filter((u) => u.status === 'Active').length;
  const studentAccounts = dataset.users.filter((u) => u.role === 'STUDENT').length;
  const recruiterAccounts = dataset.users.filter((u) => u.role === 'RECRUITER').length;
  const tpoAccounts = dataset.users.filter((u) => u.role === 'TPO').length;

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Institutional Admin Header Card */}
        <div className="warm-hero-banner rounded-2xl p-6 text-white">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="brand" className="border-[#A68B65]/45 bg-white/15 text-[#D8C3A5]">
                  Institutional Governance • {dataset.settings.academicCycle}
                </Badge>
                <Badge tone="brand" className="border-white/25 bg-white/15 text-white">
                  v{dataset.version}
                </Badge>
              </div>
              <h1 className="mt-2.5 text-[26px] font-extrabold text-white sm:text-[28px]">
                Super Admin System Overview
              </h1>
              <p className="mt-1 text-xs text-[#E4DED3] sm:text-sm">
                Manage institutional user accounts, RBAC policies, faculty &amp; company registrations, departments, and audit logs.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                className="border-white/40 bg-white text-[#172B4D] hover:bg-[#F7F5F0]"
                onClick={() => navigate('/admin/users')}
              >
                <Users className="h-4 w-4" /> Manage Users
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-[#D8D2C7]/45 bg-white/12 text-white backdrop-blur-sm hover:bg-white/22"
                onClick={() => navigate('/admin/settings')}
              >
                <DatabaseBackup className="h-4 w-4" /> System Configuration
              </Button>
            </div>
          </div>
        </div>

        {/* System Governance Metrics */}
        <StaggerGrid className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StaggerItem>
            <StatCard
              label="Total Users"
              value={dataset.users.length}
              sublabel={`${activeUsers} Active • ${dataset.users.length - activeUsers} Inactive`}
              icon={<Users className="h-5 w-5" />}
              tone="navy"
              onClick={() => navigate('/admin/users')}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              label="Faculty & TPO"
              value={dataset.users.filter((u) => u.role === 'FACULTY' || u.role === 'TPO').length}
              sublabel={`${dataset.departments.length} Engineering Departments`}
              icon={<UserCheck className="h-5 w-5" />}
              tone="success"
              onClick={() => navigate('/admin/faculty')}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              label="Student Accounts"
              value={studentAccounts}
              sublabel={`${dataset.students.length} Student Profiles`}
              icon={<GraduationCap className="h-5 w-5" />}
              tone="brand"
              onClick={() => navigate('/admin/students')}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              label="Recruiter / TPO"
              value={`${recruiterAccounts} / ${tpoAccounts}`}
              sublabel={`${dataset.companies.length} Companies • Placement Staff`}
              icon={<Shield className="h-5 w-5" />}
              tone="warning"
              onClick={() => navigate('/admin/roles')}
            />
          </StaggerItem>
        </StaggerGrid>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Registered Companies"
            value={dataset.companies.length}
            sublabel={`${dataset.companies.filter((c) => c.verificationStatus === 'Verified').length} Verified`}
            icon={<Building2 className="h-5 w-5" />}
            tone="navy"
            onClick={() => navigate('/admin/companies')}
          />
          <StatCard
            label="Total Placement Drives"
            value={dataset.drives.length}
            sublabel={`${dataset.drives.filter((d) => d.status === 'Published').length} Published`}
            icon={<Briefcase className="h-5 w-5" />}
            tone="brand"
          />
          <StatCard
            label="Total Applications"
            value={dataset.applications.length}
            sublabel={`${dataset.offers.length} Offers • ${dataset.auditLogs.length} Audit Events`}
            icon={<FileCheck2 className="h-5 w-5" />}
            tone="success"
          />
        </div>

        {/* Recent System Activity + Service Architecture Status */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader
              title="Recent System Activity"
              subtitle="Logins, account updates, and drive lifecycle events"
              action={
                <Button variant="outline" size="xs" onClick={() => navigate('/admin/activity')}>
                  Full Log
                </Button>
              }
            />
            <div className="mt-4 divide-y divide-slate-100">
              {dataset.systemActivities.slice(0, 6).map((act) => (
                <div key={act.id} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
                  <Activity className="mt-0.5 h-4 w-4 shrink-0 text-[#075A96]" />
                  <div className="min-w-0 flex-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#14264B]">{act.actorName}</span>
                      <Badge status={act.actorRole}>{act.actorRole}</Badge>
                    </div>
                    <p className="mt-0.5 text-slate-600">{act.summary}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {formatDateTime(act.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Future Microservices Target Topology"
              subtitle="Service ownership boundaries modeled by frontend mock services"
              action={
                <Button variant="outline" size="xs" onClick={() => navigate('/admin/settings')}>
                  Configure Rules
                </Button>
              }
            />
            <div className="mt-4 space-y-2 text-xs">
              {[
                { name: 'API Gateway', port: ':8080', mode: 'Bypassed (Mock Local Store)' },
                { name: 'Eureka Discovery', port: ':8761', mode: 'Standby (Future Registry)' },
                { name: 'Auth Service', port: ':8081', mode: 'mockAuthService active' },
                { name: 'Student Service', port: ':8082', mode: 'mockStudentService active' },
                { name: 'Company Service', port: ':8083', mode: 'mockCompanyService active' },
                { name: 'Drive Service', port: ':8084', mode: 'mockDriveService active' },
                { name: 'Application Service', port: ':8085', mode: 'mockApplicationService active' },
                { name: 'Recruitment Service', port: ':8086', mode: 'mockRecruitmentService active' },
              ].map((svc) => (
                <div
                  key={svc.name}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                >
                  <div>
                    <span className="font-bold text-[#14264B]">{svc.name}</span>{' '}
                    <span className="font-mono text-[11px] text-[#075A96]">{svc.port}</span>
                  </div>
                  <span className="text-[11px] font-medium text-emerald-700">{svc.mode}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};
