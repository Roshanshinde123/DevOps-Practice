import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Clock,
  Gift,
  PlusCircle,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { formatDate } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardHeader, StatCard } from '@/components/common/Card';
import { StaggerGrid, StaggerItem } from '@/components/common/MotionPrimitives';
import { RecruiterLayout } from './RecruiterLayout';

export const RecruiterDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset } = useDemoData();
  const navigate = useNavigate();

  const company = dataset.companies.find((c) => c.id === currentUser?.companyId);
  if (!company) {
    return (
      <RecruiterLayout>
        <Card>No company profile is associated with this recruiter account yet.</Card>
      </RecruiterLayout>
    );
  }

  const drives = dataset.drives.filter((d) => d.companyId === company.id);
  const activeDrives = drives.filter((d) => d.status === 'Published');
  const pendingDrives = drives.filter((d) => d.status === 'Pending Approval');
  const apps = dataset.applications.filter((a) => a.companyId === company.id);
  const shortlisted = apps.filter((a) =>
    ['Shortlisted', 'Technical Interview', 'HR Interview', 'Selected', 'Offer Released'].includes(
      a.status
    )
  );
  const selected = apps.filter((a) => ['Selected', 'Offer Released'].includes(a.status));
  const interviews = dataset.interviews.filter(
    (i) => i.companyId === company.id && i.status === 'Scheduled'
  );
  const offers = dataset.offers.filter((o) => o.companyId === company.id);

  return (
    <RecruiterLayout>
      <div className="space-y-6">
        {/* Institutional Recruiter Header */}
        <div className="warm-hero-banner rounded-2xl p-6 text-white">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge status={company.verificationStatus} className="bg-white/95">
                  Company: {company.verificationStatus}
                </Badge>
                <Badge tone="brand" className="border-[#A68B65]/45 bg-white/15 text-[#D8C3A5]">
                  {company.headquarters}
                </Badge>
              </div>
              <h1 className="mt-2.5 text-[26px] font-extrabold text-white sm:text-[28px]">
                {company.name}
              </h1>
              <p className="mt-1 text-xs text-[#E4DED3] sm:text-sm">
                Welcome, {currentUser?.name} • Manage job postings, applicants, interview panels, and campus offers.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {company.verificationStatus !== 'Verified' && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="border-transparent bg-amber-300 text-[#172B4D] hover:bg-amber-200"
                  onClick={() => navigate('/recruiter/company')}
                >
                  <ShieldCheck className="h-4 w-4" /> Submit Verification
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                className="border-[#D8D2C7]/45 bg-white/12 text-white backdrop-blur-sm hover:bg-white/22"
                onClick={() => navigate('/recruiter/create-drive')}
              >
                <PlusCircle className="h-4 w-4" /> Post a Job
              </Button>
            </div>
          </div>
        </div>

        {/* Verification Alert */}
        {company.verificationStatus !== 'Verified' && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <p className="text-sm font-bold">
                  Company Verification Status: {company.verificationStatus}
                </p>
                <p className="mt-0.5 text-amber-900">
                  Submit your company profile for TPO verification. You can save drafts and submit
                  drives for review, but new drives cannot be published until verified.
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate('/recruiter/company')}>
              Open Company Verification
            </Button>
          </div>
        )}

        {/* KPI Grid (all 9 required overview metrics) */}
        <StaggerGrid className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StaggerItem>
            <StatCard
              label="Verification Status"
              value={company.verificationStatus}
              sublabel="MITAOE TPO Partner Check"
              icon={<ShieldCheck className="h-5 w-5" />}
              tone={company.verificationStatus === 'Verified' ? 'success' : 'warning'}
              onClick={() => navigate('/recruiter/verification')}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              label="Total Drives"
              value={drives.length}
              sublabel={`${activeDrives.length} Published • ${pendingDrives.length} Pending Approval`}
              icon={<Briefcase className="h-5 w-5" />}
              tone="navy"
              onClick={() => navigate('/recruiter/drives')}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              label="Total Applicants"
              value={apps.length}
              sublabel={`${shortlisted.length} Shortlisted / In Process`}
              icon={<Users className="h-5 w-5" />}
              tone="brand"
              onClick={() => navigate('/recruiter/applicants')}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              label="Interviews Scheduled"
              value={interviews.length}
              sublabel="Upcoming technical & HR panels"
              icon={<CalendarClock className="h-5 w-5" />}
              tone="brand"
              onClick={() => navigate('/recruiter/interviews')}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              label="Selected Candidates"
              value={selected.length}
              sublabel="Cleared final assessment rounds"
              icon={<UserCheck className="h-5 w-5" />}
              tone="success"
              onClick={() => navigate('/recruiter/pipeline')}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              label="Offers Released"
              value={offers.length}
              sublabel={`${offers.filter((o) => o.status === 'Accepted').length} Accepted by students`}
              icon={<Gift className="h-5 w-5" />}
              tone="success"
              onClick={() => navigate('/recruiter/offers')}
            />
          </StaggerItem>
        </StaggerGrid>

        {/* Active Drives + Recent Applicants */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader
              title="Your Placement Drives"
              subtitle="Track drafts, TPO approval queue, and published drives"
              action={
                <Button variant="outline" size="xs" onClick={() => navigate('/recruiter/drives')}>
                  Manage Drives
                </Button>
              }
            />
            <div className="mt-4 space-y-3">
              {drives.map((d) => {
                const count = apps.filter((a) => a.driveId === d.id).length;
                return (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-bold text-[#141D49]">{d.jobTitle}</p>
                        <Badge status={d.status}>{d.status}</Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {d.packageLabel} • {count} applicants • Deadline{' '}
                        {formatDate(d.applicationDeadline)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => navigate('/recruiter/drives')}
                    >
                      Open
                    </Button>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Upcoming Scheduled Interviews"
              subtitle="Candidates awaiting evaluation and offer release"
              action={
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => navigate('/recruiter/interviews')}
                >
                  Open Schedule
                </Button>
              }
            />
            <div className="mt-4 space-y-3">
              {interviews.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                  No upcoming interviews scheduled. Shortlist an applicant to schedule a round.
                </div>
              ) : (
                interviews.map((iv) => {
                  const stu = dataset.students.find((s) => s.id === iv.studentId);
                  const drv = dataset.drives.find((d) => d.id === iv.driveId);
                  return (
                    <div
                      key={iv.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#141D49]">{stu?.name}</p>
                        <p className="text-xs text-slate-600">
                          {drv?.jobTitle} • {iv.roundName}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
                          <Clock className="h-3.5 w-3.5 text-[#095395]" />
                          {formatDate(iv.date)} at {iv.time} ({iv.mode})
                        </p>
                      </div>
                      <Badge status={iv.status}>{iv.status}</Badge>
                    </div>
                  );
                })
              )}

              <div className="rounded-xl bg-[#EFF6FF] p-3 text-xs text-[#141D49] flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#095395] shrink-0" />
                <span>
                  Data access is scoped exclusively to <strong>{company.name}</strong> applicants.
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </RecruiterLayout>
  );
};
