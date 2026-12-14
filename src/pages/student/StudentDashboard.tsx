import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  FileCheck2,
  FileText,
  Gift,
  GraduationCap,
  MapPin,
  Megaphone,
  Video,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { mockDriveService } from '@/services/mockDriveService';
import { calculateProfileCompletion, formatDate } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardHeader, StatCard } from '@/components/common/Card';
import { StaggerGrid, StaggerItem } from '@/components/common/MotionPrimitives';
import { StudentLayout } from './StudentLayout';

export const StudentDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset } = useDemoData();
  const navigate = useNavigate();

  const student = dataset.students.find((s) => s.userId === currentUser?.id);
  if (!student) {
    return (
      <StudentLayout>
        <Card>Student profile record not found for current user.</Card>
      </StudentLayout>
    );
  }

  const publishedDrives = dataset.drives.filter((d) => d.status === 'Published');
  const eligibleDrives = publishedDrives.filter(
    (d) => mockDriveService.evaluateEligibility(student, d).isEligible
  );
  const studentApplications = dataset.applications.filter((a) => a.studentId === student.id);
  const shortlistedApps = studentApplications.filter((a) =>
    ['Shortlisted', 'Technical Interview', 'HR Interview', 'Selected', 'Offer Released'].includes(
      a.status
    )
  );
  const studentInterviews = dataset.interviews.filter((i) => i.studentId === student.id);
  const upcomingInterviews = studentInterviews
    .filter((i) => i.status === 'Scheduled')
    .sort((a, b) => a.date.localeCompare(b.date));
  const studentOffers = dataset.offers.filter((o) => o.studentId === student.id);
  const announcements = dataset.announcements
    .filter((a) => a.audience === 'ALL' || a.audience === 'STUDENT')
    .slice(0, 3);

  const completion = calculateProfileCompletion(student);
  const nextInterview = upcomingInterviews[0];
  const nextInterviewCompany = nextInterview
    ? dataset.companies.find((c) => c.id === nextInterview.companyId)
    : null;
  const nextInterviewDrive = nextInterview
    ? dataset.drives.find((d) => d.id === nextInterview.driveId)
    : null;

  const acceptedOffer = studentOffers.find((o) => o.status === 'Accepted');
  const releasedOffer = studentOffers.find((o) => o.status === 'Released');

  const placementStageStep = acceptedOffer
    ? 5
    : releasedOffer
      ? 4
      : upcomingInterviews.length > 0
        ? 3
        : studentApplications.length > 0
          ? 2
          : 1;

  const stageLabels = ['Profile Ready', 'Applied', 'Shortlisted', 'Interview', 'Offer Decision'];

  const rightPanel = (
    <>
      <Card>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#172B4D]">Profile Completion</h3>
          <span className="text-sm font-bold text-[#A68B65] tabular-nums">
            {completion.percentage}%
          </span>
        </div>
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#D8D2C7]/60">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#172B4D] to-[#A68B65] transition-all duration-300"
            style={{ width: `${completion.percentage}%` }}
          />
        </div>
        {completion.missingItems.length > 0 ? (
          <ul className="mt-3 space-y-1.5 text-xs text-[#667085]">
            {completion.missingItems.slice(0, 3).map((item) => (
              <li key={item} className="flex items-center gap-2">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#D99A22]" />
                <span>Add {item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 flex items-center gap-2 text-xs font-medium text-[#16865B]">
            <CheckCircle2 className="h-4 w-4" /> All core profile sections completed.
          </p>
        )}
        <Link
          to="/student/profile"
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#075A96] hover:underline"
        >
          Update My Profile <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#14264B]">Resume Workspace</h3>
          <FileText className="h-4 w-4 text-[#075A96]" />
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-[#667085]">
          {student.resumes.length > 0
            ? `Primary resume: ${student.resumes.find((r) => r.isPrimary)?.title || student.resumes[0].title}`
            : 'Upload a PDF resume to apply for campus placement drives.'}
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-3 w-full"
          onClick={() => navigate('/student/resume')}
        >
          Manage &amp; Preview Resume
        </Button>
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#14264B]">Upcoming Interview</h3>
          <Badge tone={nextInterview ? 'brand' : 'neutral'}>
            {upcomingInterviews.length} Scheduled
          </Badge>
        </div>

        {nextInterview ? (
          <div className="mt-3 rounded-lg border border-[#DCEBF8] bg-[#EFF6FC]/60 p-3 text-xs">
            <p className="font-bold text-[#14264B]">{nextInterviewCompany?.name}</p>
            <p className="text-[#667085]">{nextInterviewDrive?.jobTitle}</p>
            <p className="mt-1 font-semibold text-[#075A96]">{nextInterview.roundName}</p>
            <div className="mt-2 space-y-1 text-[#202B3C]">
              <p className="flex items-center gap-1.5">
                <CalendarClock className="h-3.5 w-3.5 text-[#075A96]" />
                {formatDate(nextInterview.date)} • {nextInterview.time}
              </p>
              <p className="flex items-center gap-1.5">
                {nextInterview.mode === 'Online' ? (
                  <Video className="h-3.5 w-3.5 text-[#075A96]" />
                ) : (
                  <MapPin className="h-3.5 w-3.5 text-[#075A96]" />
                )}
                <span className="truncate">{nextInterview.locationOrLink}</span>
              </p>
            </div>
            <Link
              to="/student/interviews"
              className="mt-2.5 inline-flex items-center gap-1 font-semibold text-[#075A96] hover:underline"
            >
              View Schedule <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <p className="mt-3 text-xs text-[#667085]">No upcoming interviews scheduled.</p>
        )}
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#14264B]">Important Announcements</h3>
          <Megaphone className="h-4 w-4 text-[#075A96]" />
        </div>
        <div className="mt-3 space-y-2.5">
          {announcements.map((ann) => (
            <div key={ann.id} className="rounded-lg border border-[#E2E7EE] bg-[#F4F6F9] p-2.5 text-xs">
              <p className="font-semibold text-[#14264B]">{ann.title}</p>
              <p className="mt-0.5 text-[#667085] line-clamp-2">{ann.content}</p>
              <p className="mt-1 text-[11px] text-[#667085]">
                {ann.authorName} • {formatDate(ann.createdAt)}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </>
  );

  return (
    <StudentLayout rightPanel={rightPanel}>
      <div className="space-y-6">
        {/* Warm Minimal Institutional Welcome Header */}
        <section className="warm-hero-banner rounded-2xl p-6 text-white">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="brand" className="border-[#A68B65]/45 bg-white/15 text-[#D8C3A5]">
                  {dataset.settings.academicCycle}
                </Badge>
                <Badge
                  tone={student.academicVerified ? 'success' : 'warning'}
                  className="border-white/30 bg-white/95"
                >
                  {student.academicVerified
                    ? 'Placement Eligibility Verified'
                    : 'Academic Verification Pending'}
                </Badge>
              </div>
              <h1 className="mt-2.5 text-[26px] font-extrabold leading-tight text-white sm:text-[28px]">
                Welcome, {student.name}
              </h1>
              <p className="mt-1 text-sm text-[#E4DED3]">
                {student.branch} • Class of {student.graduationYear} • PRN {student.prn}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                className="border-white/40 bg-white text-[#172B4D] hover:bg-[#F7F5F0]"
                onClick={() => navigate('/student/jobs')}
              >
                Browse Active Drives ({eligibleDrives.length} Eligible)
              </Button>
            </div>
          </div>
        </section>

        {releasedOffer && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#BBE5D3] bg-[#E8F5EF] p-4">
            <div className="flex items-start gap-3">
              <Award className="mt-0.5 h-5 w-5 shrink-0 text-[#16865B]" />
              <div>
                <p className="text-sm font-bold text-[#14264B]">
                  Offer Received: {releasedOffer.jobRole} ({releasedOffer.packageLabel})
                </p>
                <p className="text-xs text-[#16865B]">
                  Review compensation terms and record your offer decision.
                </p>
              </div>
            </div>
            <Button variant="success" size="sm" onClick={() => navigate('/student/offers')}>
              Open Offers
            </Button>
          </div>
        )}

        {/* Key KPI Metrics */}
        <StaggerGrid className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StaggerItem>
            <StatCard
              label="CGPA & Standing"
              value={student.cgpa > 0 ? student.cgpa.toFixed(2) : 'Pending'}
              sublabel={`${student.activeBacklogs} active backlogs`}
              icon={<GraduationCap className="h-5 w-5" />}
              tone="navy"
              onClick={() => navigate('/student/academics')}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              label="Active Drives"
              value={publishedDrives.length}
              sublabel={`${eligibleDrives.length} eligible for your profile`}
              icon={<Briefcase className="h-5 w-5" />}
              tone="brand"
              onClick={() => navigate('/student/jobs')}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              label="Applications"
              value={studentApplications.length}
              sublabel={`${shortlistedApps.length} shortlisted / in rounds`}
              icon={<FileCheck2 className="h-5 w-5" />}
              tone="brand"
              onClick={() => navigate('/student/applications')}
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              label="Offers Received"
              value={studentOffers.length}
              sublabel={`${upcomingInterviews.length} upcoming interviews`}
              icon={<Gift className="h-5 w-5" />}
              tone={studentOffers.length > 0 ? 'success' : 'navy'}
              onClick={() => navigate('/student/offers')}
            />
          </StaggerItem>
        </StaggerGrid>

        {/* Placement Progress Tracker */}
        <Card>
          <CardHeader
            title="Placement Milestone Progress"
            subtitle="Current stage across your campus placement workflow"
            action={
              <Link
                to="/student/applications"
                className="text-xs font-semibold text-[#075A96] hover:underline"
              >
                Track Applications →
              </Link>
            }
          />
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {stageLabels.map((label, idx) => {
              const stepNum = idx + 1;
              const done = stepNum <= placementStageStep;
              return (
                <div
                  key={label}
                  className={`rounded-xl border px-3 py-2.5 text-center transition ${
                    done
                      ? 'border-[#A68B65]/55 bg-[#F7F5F0] text-[#172B4D]'
                      : 'border-[#D8D2C7]/70 bg-white text-[#858585]'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider">
                    Step {stepNum}
                  </div>
                  <div className="mt-0.5 text-xs font-bold">{label}</div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Active Placement Drives */}
        <Card>
          <CardHeader
            title="Active Placement Drives"
            subtitle="Published campus opportunities with real-time eligibility evaluation"
            action={
              <Link
                to="/student/jobs"
                className="text-xs font-semibold text-[#075A96] hover:underline"
              >
                View All →
              </Link>
            }
          />

          <div className="mt-4 space-y-3">
            {publishedDrives.map((drive) => {
              const company = dataset.companies.find((c) => c.id === drive.companyId);
              const elig = mockDriveService.evaluateEligibility(student, drive);
              const alreadyApplied = studentApplications.some(
                (a) => a.driveId === drive.id && a.status !== 'Withdrawn'
              );
              return (
                <div
                  key={drive.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[#D8D2C7]/85 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A68B65] hover:shadow-card sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <img
                      src={company?.logoUrl || '/img/companies/company-placeholder.png'}
                      alt={company?.name || 'Company'}
                      className="h-11 w-11 shrink-0 rounded-lg border border-[#E2E7EE] bg-white object-contain p-1"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-[#14264B]">{drive.jobTitle}</h3>
                        <Badge status={elig.status}>
                          {elig.status === 'ELIGIBLE'
                            ? 'Eligible'
                            : elig.status === 'VERIFICATION_REQUIRED'
                              ? 'Verification Required'
                              : 'Not Eligible'}
                        </Badge>
                        {alreadyApplied && <Badge tone="brand">Applied</Badge>}
                      </div>
                      <p className="mt-0.5 text-xs font-medium text-[#667085]">
                        {company?.name} • {drive.location}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#667085]">
                        <span>
                          Package: <strong className="text-[#202B3C]">{drive.packageLabel}</strong>
                        </span>
                        <span>Min CGPA: {drive.minimumCgpa}</span>
                        <span>Deadline: {formatDate(drive.applicationDeadline)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      variant={elig.isEligible && !alreadyApplied ? 'primary' : 'outline'}
                      size="sm"
                      onClick={() => navigate(`/student/jobs?driveId=${drive.id}`)}
                    >
                      {alreadyApplied ? 'View Status' : 'Inspect & Apply'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </StudentLayout>
  );
};
