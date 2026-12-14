import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Megaphone,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { formatDate } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardHeader, StatCard } from '@/components/common/Card';
import { StaggerGrid, StaggerItem } from '@/components/common/MotionPrimitives';
import { FacultyLayout } from './FacultyLayout';

export const FacultyDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset } = useDemoData();

  const assignedStudents = dataset.students.filter((s) =>
    s.assignedFacultyId
      ? s.assignedFacultyId === currentUser?.id
      : currentUser?.assignedBranch
      ? s.branch === currentUser.assignedBranch
      : true
  );
  const verifiedCount = assignedStudents.filter((s) => s.academicVerified).length;
  const pendingVerifications = assignedStudents.filter((s) => !s.academicVerified);
  const placementReadyCount = dataset.assessments.filter(
    (a) => a.readinessRating === 'Placement Ready'
  ).length;
  const facultyRecs = dataset.recommendations.filter(
    (r) => r.facultyUserId === currentUser?.id
  );
  const announcements = dataset.announcements.filter(
    (a) => a.audience === 'ALL' || a.audience === 'FACULTY' || a.audience === 'STUDENT'
  );
  const publishedDrives = dataset.drives.filter((d) => d.status === 'Published');

  return (
    <FacultyLayout>
      <div className="space-y-6">
        {/* Institutional Header Banner */}
        <section className="warm-hero-banner rounded-2xl p-6 text-white">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#D8C3A5]">
                Faculty Placement Coordination • MITAOE Alandi
              </p>
              <h1 className="mt-1 text-[26px] font-extrabold text-white sm:text-[28px]">
                Welcome, {currentUser?.name}
              </h1>
              <p className="mt-1 text-sm text-[#E4DED3]">
                {currentUser?.departmentOrTitle}
                {currentUser?.assignedBranch ? ` • Assigned Branch: ${currentUser.assignedBranch}` : ''}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to="/faculty/verification">
                <Button
                  variant="outline"
                  size="sm"
                  className="border-white/40 bg-white text-[#172B4D] hover:bg-[#F7F5F0]"
                >
                  <ShieldCheck className="h-4 w-4" /> Verify Academics ({pendingVerifications.length})
                </Button>
              </Link>
              <Link to="/faculty/assessments">
                <Button
                  variant="outline"
                  size="sm"
                  className="border-[#D8D2C7]/45 bg-white/12 text-white backdrop-blur-sm hover:bg-white/22"
                >
                  <ClipboardCheck className="h-4 w-4" /> Skill Assessment
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* KPI Cards */}
        <StaggerGrid className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StaggerItem>
            <StatCard
              label="Assigned Students"
              value={assignedStudents.length}
              sublabel={`${verifiedCount} academically verified`}
              icon={<Users className="h-5 w-5" />}
              tone="brand"
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              label="Pending Verification"
              value={pendingVerifications.length}
              sublabel="Academic records awaiting check"
              icon={<ShieldAlert className="h-5 w-5" />}
              tone="warning"
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              label="Placement Ready"
              value={placementReadyCount}
              sublabel={`${dataset.assessments.length} total assessments recorded`}
              icon={<CheckCircle2 className="h-5 w-5" />}
              tone="success"
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              label="Recommendations Sent"
              value={facultyRecs.length}
              sublabel={`${publishedDrives.length} active campus drives`}
              icon={<Award className="h-5 w-5" />}
              tone="navy"
            />
          </StaggerItem>
        </StaggerGrid>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Assigned Cohort Snapshot */}
          <Card className="lg:col-span-7">
            <CardHeader
              title="Assigned Students Readiness Overview"
              subtitle="Academic standing, CGPA, backlog status, and placement readiness"
              action={
                <Link
                  to="/faculty/students"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#075A96] hover:underline"
                >
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
            <div className="mt-4 space-y-2.5">
              {assignedStudents.slice(0, 5).map((stu) => {
                const latestAsmt = dataset.assessments.find((a) => a.studentId === stu.id);
                return (
                  <div
                    key={stu.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E2E7EE] bg-[#F4F6F9] px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#14264B]">{stu.name}</p>
                      <p className="text-xs text-[#667085]">
                        PRN {stu.prn} • CGPA {stu.cgpa.toFixed(2)} • Backlogs: {stu.activeBacklogs}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone={stu.academicVerified ? 'success' : 'warning'}>
                        {stu.academicVerified ? 'Verified' : 'Pending Verification'}
                      </Badge>
                      {latestAsmt && (
                        <Badge
                          tone={
                            latestAsmt.readinessRating === 'Placement Ready' ? 'brand' : 'neutral'
                          }
                        >
                          {latestAsmt.readinessRating}
                        </Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Announcements & Active Drives */}
          <div className="space-y-6 lg:col-span-5">
            <Card>
              <CardHeader
                title="Placement Announcements"
                subtitle="Notices shared by TPO and Faculty Coordinators"
                action={
                  <Link
                    to="/faculty/announcements"
                    className="text-xs font-semibold text-[#075A96] hover:underline"
                  >
                    Manage
                  </Link>
                }
              />
              <div className="mt-4 space-y-3">
                {announcements.slice(0, 3).map((ann) => (
                  <div
                    key={ann.id}
                    className="rounded-lg border border-[#E2E7EE] bg-white p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Megaphone className="h-3.5 w-3.5 text-[#075A96]" />
                        <p className="text-xs font-bold text-[#14264B]">{ann.title}</p>
                      </div>
                      <Badge tone="brand">{ann.audience}</Badge>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-[#667085]">{ann.content}</p>
                    <p className="mt-1.5 text-[11px] text-[#667085]">
                      {ann.authorName} • {formatDate(ann.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Active Campus Drives"
                subtitle="Recommend high-fit students to TPO"
                action={
                  <Link
                    to="/faculty/recommendations"
                    className="text-xs font-semibold text-[#075A96] hover:underline"
                  >
                    Recommend
                  </Link>
                }
              />
              <div className="mt-3 space-y-2">
                {publishedDrives.slice(0, 3).map((drv) => {
                  const comp = dataset.companies.find((c) => c.id === drv.companyId);
                  return (
                    <div
                      key={drv.id}
                      className="flex items-center justify-between rounded-lg border border-[#E2E7EE] px-3 py-2 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#14264B]">{drv.jobTitle}</p>
                        <p className="text-[#667085]">
                          {comp?.name} • Min CGPA {drv.minimumCgpa.toFixed(1)}
                        </p>
                      </div>
                      <Badge tone="info">{drv.packageLabel}</Badge>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </FacultyLayout>
  );
};
