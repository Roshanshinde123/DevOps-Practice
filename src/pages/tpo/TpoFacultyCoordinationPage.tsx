import React from 'react';
import { Award, CheckCircle2, ShieldCheck, Users } from 'lucide-react';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { formatDateTime } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardHeader } from '@/components/common/Card';
import { TpoLayout } from './TpoLayout';

export const TpoFacultyCoordinationPage: React.FC = () => {
  const { dataset, markRecommendationReviewed } = useDemoData();
  const { showToast } = useToast();

  const facultyUsers = dataset.users.filter((u) => u.role === 'FACULTY');

  return (
    <TpoLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
            Faculty Placement Coordination
          </h1>
          <p className="text-xs text-[#667085]">
            Monitor department academic verifications, readiness assessments, and review faculty candidate recommendations.
          </p>
        </div>

        {/* Faculty Coordinators */}
        <Card>
          <CardHeader
            title={`Department Faculty Coordinators (${facultyUsers.length})`}
            subtitle="Active academic coordinators verifying batch records and mentoring students"
          />
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {facultyUsers.map((fac) => {
              const cohort = dataset.students.filter((s) =>
                s.assignedFacultyId
                  ? s.assignedFacultyId === fac.id
                  : fac.assignedBranch
                  ? s.branch === fac.assignedBranch
                  : false
              );
              const verified = cohort.filter((s) => s.academicVerified).length;
              const assessments = dataset.assessments.filter(
                (a) => a.facultyUserId === fac.id
              ).length;
              return (
                <div
                  key={fac.id}
                  className="rounded-xl border border-[#E2E7EE] bg-[#F4F6F9] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#14264B]">{fac.name}</p>
                      <p className="text-xs text-[#667085]">{fac.email}</p>
                      <p className="mt-0.5 text-xs font-medium text-[#075A96]">
                        {fac.assignedBranch || fac.departmentOrTitle}
                      </p>
                    </div>
                    <Badge status={fac.status}>{fac.status}</Badge>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-white p-2.5 text-center text-xs border border-[#E2E7EE]">
                    <div>
                      <p className="text-[#667085]">Cohort</p>
                      <p className="font-bold text-[#14264B] flex items-center justify-center gap-1">
                        <Users className="h-3.5 w-3.5 text-[#075A96]" /> {cohort.length}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#667085]">Verified</p>
                      <p className="font-bold text-[#16865B] flex items-center justify-center gap-1">
                        <ShieldCheck className="h-3.5 w-3.5" /> {verified}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#667085]">Assessed</p>
                      <p className="font-bold text-[#14264B]">{assessments}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Recommendations from Faculty */}
        <Card>
          <CardHeader
            title={`Faculty Placement Recommendations (${dataset.recommendations.length})`}
            subtitle="Endorsements submitted by department coordinators for campus placement drives"
          />
          <div className="mt-4 space-y-3">
            {dataset.recommendations.map((rec) => {
              const stu = dataset.students.find((s) => s.id === rec.studentId);
              const drv = rec.driveId
                ? dataset.drives.find((d) => d.id === rec.driveId)
                : null;
              const comp = drv ? dataset.companies.find((c) => c.id === drv.companyId) : null;

              return (
                <div
                  key={rec.id}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-[#E2E7EE] bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Award className="h-4 w-4 text-[#075A96]" />
                      <p className="text-sm font-bold text-[#14264B]">{stu?.name}</p>
                      <span className="text-xs font-mono text-[#667085]">{stu?.prn}</span>
                      <Badge tone={rec.status === 'Reviewed by TPO' ? 'success' : 'brand'}>
                        {rec.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs font-medium text-[#075A96]">
                      {drv ? `${comp?.name} – ${drv.jobTitle}` : 'General Placement Recommendation'}
                    </p>
                    <p className="mt-1 text-xs text-[#202B3C]">{rec.note}</p>
                    <p className="mt-1 text-[11px] text-[#667085]">
                      Endorsed by {rec.facultyName} • {formatDateTime(rec.createdAt)}
                    </p>
                  </div>

                  {rec.status === 'Recommended' && (
                    <Button
                      variant="primary"
                      size="xs"
                      onClick={() => {
                        markRecommendationReviewed(rec.id);
                        showToast('Recommendation marked reviewed', 'success', stu?.name);
                      }}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Mark Reviewed
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </TpoLayout>
  );
};
