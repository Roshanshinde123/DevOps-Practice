import React, { useMemo, useState } from 'react';
import { CheckCircle2, Eye, FileText } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { EngineeringBranch, StudentProfile } from '@/types';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Modal } from '@/components/common/Modal';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { FacultyLayout } from './FacultyLayout';

const BRANCHES: EngineeringBranch[] = [
  'Computer Engineering',
  'Information Technology',
  'Electronics & Telecommunication',
  'Mechanical Engineering',
  'Chemical Engineering',
  'Civil Engineering',
];

export const FacultyStudentsPage: React.FC<{ mode?: 'assigned' | 'profiles' }> = ({
  mode = 'assigned',
}) => {
  const { currentUser } = useAuth();
  const { dataset } = useDemoData();

  const [query, setQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [scope, setScope] = useState<'ASSIGNED' | 'ALL'>(
    mode === 'assigned' ? 'ASSIGNED' : 'ALL'
  );
  const [selected, setSelected] = useState<StudentProfile | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dataset.students.filter((stu) => {
      if (scope === 'ASSIGNED') {
        const matchesAssigned = stu.assignedFacultyId
          ? stu.assignedFacultyId === currentUser?.id
          : currentUser?.assignedBranch
          ? stu.branch === currentUser.assignedBranch
          : true;
        if (!matchesAssigned) return false;
      }
      if (branchFilter !== 'ALL' && stu.branch !== branchFilter) return false;
      if (q) {
        const hay = `${stu.name} ${stu.prn} ${stu.branch} ${stu.skills
          .map((s) => s.name)
          .join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [dataset.students, scope, currentUser, branchFilter, query]);

  return (
    <FacultyLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
              {mode === 'assigned' ? 'Assigned Students' : 'Student Profiles Directory'}
            </h1>
            <p className="text-xs text-[#667085]">
              Inspect student academic standing, skills, projects, certifications, and resume summaries.
            </p>
          </div>
          <div className="flex rounded-lg border border-[#E2E7EE] bg-white p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setScope('ASSIGNED')}
              className={`rounded-md px-3 py-1.5 transition ${
                scope === 'ASSIGNED' ? 'bg-[#075A96] text-white' : 'text-[#667085]'
              }`}
            >
              My Assigned Batch
            </button>
            <button
              type="button"
              onClick={() => setScope('ALL')}
              className={`rounded-md px-3 py-1.5 transition ${
                scope === 'ALL' ? 'bg-[#075A96] text-white' : 'text-[#667085]'
              }`}
            >
              All Departments ({dataset.students.length})
            </button>
          </div>
        </div>

        <SearchFilterBar
          search={query}
          onSearchChange={setQuery}
          searchPlaceholder="Search student by name, PRN, branch, or skill..."
          filters={[
            {
              id: 'branchFilter',
              label: 'Branch',
              value: branchFilter,
              onChange: setBranchFilter,
              options: [
                { label: 'All Branches', value: 'ALL' },
                ...BRANCHES.map((b) => ({ label: b, value: b })),
              ],
            },
          ]}
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((stu) => {
            const assessment = dataset.assessments.find((a) => a.studentId === stu.id);
            const apps = dataset.applications.filter((a) => a.studentId === stu.id).length;
            return (
              <Card key={stu.id} className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={stu.avatarUrl || '/img/ui/default-avatar.png'}
                        alt={stu.name}
                        className="h-11 w-11 rounded-full border border-[#E2E7EE] object-cover"
                      />
                      <div>
                        <h3 className="text-base font-bold text-[#14264B]">{stu.name}</h3>
                        <p className="text-xs font-mono text-[#667085]">
                          {stu.prn} • {stu.branch}
                        </p>
                      </div>
                    </div>
                    <Badge tone={stu.academicVerified ? 'success' : 'warning'}>
                      {stu.academicVerified ? 'Verified' : 'Pending'}
                    </Badge>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-[#F4F6F9] p-2.5 text-center text-xs">
                    <div>
                      <p className="text-[#667085]">CGPA</p>
                      <p className="font-bold text-[#14264B] tabular-nums">{stu.cgpa.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-[#667085]">Backlogs</p>
                      <p className="font-bold text-[#14264B] tabular-nums">{stu.activeBacklogs}</p>
                    </div>
                    <div>
                      <p className="text-[#667085]">Applications</p>
                      <p className="font-bold text-[#14264B] tabular-nums">{apps}</p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {stu.skills.slice(0, 5).map((sk) => (
                      <Badge key={sk.id} tone="brand">
                        {sk.name}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#E2E7EE] pt-3">
                  <span className="text-xs text-[#667085]">
                    {assessment
                      ? `Readiness: ${assessment.readinessRating} (${assessment.technicalScore}/10)`
                      : 'Not yet assessed'}
                  </span>
                  <Button variant="outline" size="xs" onClick={() => setSelected(stu)}>
                    <Eye className="h-3.5 w-3.5" /> Inspect Profile
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Full Student Profile Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || 'Student Profile'}
        subtitle={selected ? `${selected.branch} • PRN ${selected.prn}` : undefined}
        size="xl"
        footer={
          <Button variant="primary" size="sm" onClick={() => setSelected(null)}>
            Close
          </Button>
        }
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E2E7EE] bg-[#F4F6F9] p-3">
              <div>
                <p className="font-bold text-[#14264B]">
                  {selected.email} • {selected.phone}
                </p>
                <p className="text-[#667085]">{selected.headline}</p>
              </div>
              <Badge tone={selected.academicVerified ? 'success' : 'warning'}>
                <CheckCircle2 className="h-3 w-3" />{' '}
                {selected.academicVerified ? 'Academics Verified' : 'Pending Verification'}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-[#E2E7EE] p-3">
                <p className="text-[#667085]">CGPA</p>
                <p className="text-base font-bold text-[#14264B]">{selected.cgpa.toFixed(2)}</p>
              </div>
              <div className="rounded-lg border border-[#E2E7EE] p-3">
                <p className="text-[#667085]">Current Semester</p>
                <p className="text-base font-bold text-[#14264B]">
                  Semester {selected.currentSemester}
                </p>
              </div>
              <div className="rounded-lg border border-[#E2E7EE] p-3">
                <p className="text-[#667085]">Active Backlogs</p>
                <p className="text-base font-bold text-[#14264B]">{selected.activeBacklogs}</p>
              </div>
              <div className="rounded-lg border border-[#E2E7EE] p-3">
                <p className="text-[#667085]">Graduating Batch</p>
                <p className="text-base font-bold text-[#14264B]">{selected.graduationYear}</p>
              </div>
            </div>

            <div>
              <p className="font-bold text-[#14264B]">Projects ({selected.projects.length})</p>
              <div className="mt-1.5 space-y-2">
                {selected.projects.map((p) => (
                  <div key={p.id} className="rounded-lg border border-[#E2E7EE] p-2.5">
                    <p className="font-bold text-[#14264B]">
                      {p.title} ({p.duration})
                    </p>
                    <p className="text-[#667085]">{p.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="font-bold text-[#14264B]">Certifications ({selected.certifications.length})</p>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {selected.certifications.map((c) => (
                  <Badge key={c.id} tone="info">
                    {c.name} ({c.issuingOrganization})
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <p className="font-bold text-[#14264B]">Resumes ({selected.resumes.length})</p>
              <div className="mt-1.5 space-y-1.5">
                {selected.resumes.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between rounded-lg border border-[#E2E7EE] px-3 py-2"
                  >
                    <span className="flex items-center gap-2 font-medium text-[#14264B]">
                      <FileText className="h-3.5 w-3.5 text-[#075A96]" />
                      {r.title} ({r.fileName})
                    </span>
                    {r.isPrimary && <Badge tone="success">Primary</Badge>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </FacultyLayout>
  );
};
