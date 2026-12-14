import React, { useMemo, useState } from 'react';
import {
  ArrowRightCircle,
  CheckCircle2,
  Eye,
  FileText,
  XCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { Application, ApplicationStatus, StudentProfile } from '@/types';
import { formatDate } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { DataTable, TableColumn } from '@/components/common/DataTable';
import { Modal } from '@/components/common/Modal';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { RecruiterLayout } from './RecruiterLayout';

const NEXT_STAGE_MAP: Partial<Record<ApplicationStatus, ApplicationStatus>> = {
  Applied: 'Resume Screening',
  'Under Review': 'Resume Screening',
  'Resume Screening': 'Assessment',
  Assessment: 'Technical Interview',
  'Technical Interview': 'HR Interview',
  'HR Interview': 'Selected',
  Shortlisted: 'Technical Interview',
};

export const RecruiterApplicantsPage: React.FC<{ shortlistedOnly?: boolean }> = ({
  shortlistedOnly = false,
}) => {
  const { currentUser } = useAuth();
  const { dataset, updateApplicationStatus } = useDemoData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [driveFilter, setDriveFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortKey, setSortKey] = useState<'appliedAt' | 'cgpa'>('appliedAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const [viewStudentModal, setViewStudentModal] = useState<{
    student: StudentProfile;
    app: Application;
  } | null>(null);
  const [viewResumeModal, setViewResumeModal] = useState<{
    student: StudentProfile;
    app: Application;
  } | null>(null);

  const companyDrives = dataset.drives.filter((d) => d.companyId === currentUser?.companyId);

  // Scoped strictly to logged-in recruiter's own company
  const companyApplications = useMemo(
    () => dataset.applications.filter((a) => a.companyId === currentUser?.companyId),
    [dataset.applications, currentUser?.companyId]
  );

  const enriched = useMemo(() => {
    return companyApplications
      .map((app) => {
        const student = dataset.students.find((s) => s.id === app.studentId);
        const drive = dataset.drives.find((d) => d.id === app.driveId);
        return { app, student, drive };
      })
      .filter(
        (item): item is { app: Application; student: StudentProfile; drive: NonNullable<typeof item.drive> } =>
          Boolean(item.student && item.drive)
      );
  }, [companyApplications, dataset.students, dataset.drives]);

  const filtered = useMemo(() => {
    return enriched
      .filter(({ app, student, drive }) => {
        if (
          shortlistedOnly &&
          !['Shortlisted', 'Technical Interview', 'HR Interview', 'Selected', 'Offer Released'].includes(
            app.status
          )
        ) {
          return false;
        }
        if (driveFilter !== 'ALL' && app.driveId !== driveFilter) return false;
        if (statusFilter !== 'ALL' && app.status !== statusFilter) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          const hay = `${student.name} ${student.prn} ${student.branch} ${drive.jobTitle} ${student.skills
            .map((s) => s.name)
            .join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortKey === 'cgpa') {
          return sortDirection === 'asc'
            ? a.student.cgpa - b.student.cgpa
            : b.student.cgpa - a.student.cgpa;
        }
        return sortDirection === 'asc'
          ? a.app.appliedAt.localeCompare(b.app.appliedAt)
          : b.app.appliedAt.localeCompare(a.app.appliedAt);
      });
  }, [enriched, shortlistedOnly, driveFilter, statusFilter, search, sortKey, sortDirection]);

  const handleSort = (key: string) => {
    const k = key as 'appliedAt' | 'cgpa';
    if (sortKey === k) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(k);
      setSortDirection('desc');
    }
  };

  const handleStatusChange = (app: Application, status: ApplicationStatus, note?: string) => {
    try {
      updateApplicationStatus(app.id, status, note);
      showToast('Candidate status updated', 'success', `Marked as ${status}`);
    } catch (err) {
      showToast('Error', 'error', err instanceof Error ? err.message : 'Unable to update');
    }
  };

  const columns: TableColumn<(typeof filtered)[number]>[] = [
    {
      key: 'student',
      header: 'Student & PRN',
      render: ({ student, drive }) => (
        <div>
          <p className="font-bold text-[#141D49]">{student.name}</p>
          <p className="text-[11px] font-mono text-slate-500">
            {student.prn} • {drive.jobTitle}
          </p>
        </div>
      ),
    },
    {
      key: 'branch',
      header: 'Branch',
      render: ({ student }) => <span className="text-xs font-medium">{student.branch}</span>,
    },
    {
      key: 'cgpa',
      header: 'CGPA',
      sortable: true,
      render: ({ student }) => (
        <span className="font-bold text-[#095395] tabular-nums">{student.cgpa.toFixed(2)}</span>
      ),
    },
    {
      key: 'skills',
      header: 'Top Skills',
      render: ({ student }) => (
        <div className="flex max-w-[180px] flex-wrap gap-1">
          {student.skills.slice(0, 3).map((sk) => (
            <span
              key={sk.id}
              className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-700"
            >
              {sk.name}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'appliedAt',
      header: 'Applied',
      sortable: true,
      render: ({ app }) => (
        <div className="text-xs">
          <p className="tabular-nums">{formatDate(app.appliedAt)}</p>
          <span className="text-[10px] font-semibold text-emerald-700">Verified Snapshot</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: ({ app }) => <Badge status={app.status}>{app.status}</Badge>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: ({ app, student }) => {
        const nextStage = NEXT_STAGE_MAP[app.status];
        const terminal = ['Rejected', 'Withdrawn', 'Offer Released'].includes(app.status);
        return (
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            <Button
              variant="outline"
              size="xs"
              onClick={() => setViewStudentModal({ student, app })}
              title="View Student Profile"
            >
              <Eye className="h-3.5 w-3.5" /> Profile
            </Button>
            <Button
              variant="outline"
              size="xs"
              onClick={() => setViewResumeModal({ student, app })}
              title="View Resume"
            >
              <FileText className="h-3.5 w-3.5" /> Resume
            </Button>
            {!terminal && app.status !== 'Shortlisted' && (
              <Button
                variant="success"
                size="xs"
                onClick={() =>
                  handleStatusChange(app, 'Shortlisted', 'Shortlisted by recruiter screening.')
                }
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Shortlist
              </Button>
            )}
            {!terminal && nextStage && (
              <Button
                variant="secondary"
                size="xs"
                onClick={() =>
                  handleStatusChange(app, nextStage, `Moved to ${nextStage} round.`)
                }
              >
                <ArrowRightCircle className="h-3.5 w-3.5" /> {nextStage}
              </Button>
            )}
            {!terminal && (
              <Button
                variant="ghost"
                size="xs"
                className="text-rose-600 hover:bg-rose-50"
                onClick={() =>
                  handleStatusChange(app, 'Rejected', 'Did not qualify in recruiter review.')
                }
              >
                <XCircle className="h-3.5 w-3.5" /> Reject
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <RecruiterLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
            {shortlistedOnly ? 'Shortlisted Students' : 'Application Management'}
          </h1>
          <p className="text-xs text-[#667085]">
            {shortlistedOnly
              ? 'Candidates shortlisted or currently in Technical/HR interview stages.'
              : 'Review verified candidate profiles, inspect resumes, shortlist applicants, or advance them across rounds.'}
          </p>
        </div>

        <SearchFilterBar
          search={search}
          onSearchChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          searchPlaceholder="Search student name, PRN, branch, or skill..."
          filters={[
            {
              id: 'driveFilter',
              label: 'Drive filter',
              value: driveFilter,
              onChange: (v) => {
                setDriveFilter(v);
                setPage(1);
              },
              options: [
                { label: 'All Company Drives', value: 'ALL' },
                ...companyDrives.map((d) => ({ label: d.jobTitle, value: d.id })),
              ],
            },
            {
              id: 'statusFilter',
              label: 'Status filter',
              value: statusFilter,
              onChange: (v) => {
                setStatusFilter(v);
                setPage(1);
              },
              options: [
                { label: 'All Statuses', value: 'ALL' },
                { label: 'Applied', value: 'Applied' },
                { label: 'Under Review', value: 'Under Review' },
                { label: 'Resume Screening', value: 'Resume Screening' },
                { label: 'Assessment', value: 'Assessment' },
                { label: 'Shortlisted', value: 'Shortlisted' },
                { label: 'Technical Interview', value: 'Technical Interview' },
                { label: 'HR Interview', value: 'HR Interview' },
                { label: 'Selected', value: 'Selected' },
                { label: 'Offer Released', value: 'Offer Released' },
                { label: 'Rejected', value: 'Rejected' },
              ],
            },
          ]}
        />

        <DataTable
          data={filtered}
          columns={columns}
          keyExtractor={(item) => item.app.id}
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSort={handleSort}
          page={page}
          pageSize={6}
          onPageChange={setPage}
          emptyTitle="No applicants found"
          emptyMessage="Applicants will appear here as eligible MITAOE students apply to your published drives."
          mobileCardRender={({ app, student, drive }) => (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-[#141D49]">{student.name}</p>
                  <p className="text-xs text-slate-500">
                    {student.prn} • {student.branch} • CGPA {student.cgpa.toFixed(2)}
                  </p>
                  <p className="text-[11px] text-[#095395]">{drive.jobTitle}</p>
                </div>
                <Badge status={app.status}>{app.status}</Badge>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => setViewStudentModal({ student, app })}
                >
                  Profile
                </Button>
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => setViewResumeModal({ student, app })}
                >
                  Resume
                </Button>
                {!['Rejected', 'Withdrawn', 'Offer Released'].includes(app.status) && (
                  <>
                    <Button
                      variant="success"
                      size="xs"
                      onClick={() => handleStatusChange(app, 'Shortlisted')}
                    >
                      Shortlist
                    </Button>
                    <Button
                      variant="ghost"
                      size="xs"
                      className="text-rose-600"
                      onClick={() => handleStatusChange(app, 'Rejected')}
                    >
                      Reject
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        />
      </div>

      {/* View Student Modal */}
      <Modal
        open={Boolean(viewStudentModal)}
        onClose={() => setViewStudentModal(null)}
        title={viewStudentModal?.student.name || ''}
        subtitle={
          viewStudentModal
            ? `PRN ${viewStudentModal.student.prn} • ${viewStudentModal.student.branch}`
            : ''
        }
        size="lg"
        footer={
          <Button variant="primary" size="sm" onClick={() => setViewStudentModal(null)}>
            Close
          </Button>
        }
      >
        {viewStudentModal && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5 border border-slate-200 sm:grid-cols-4">
              <div>
                <span className="text-slate-500">CGPA</span>
                <p className="font-bold text-[#141D49]">{viewStudentModal.student.cgpa.toFixed(2)}</p>
              </div>
              <div>
                <span className="text-slate-500">Backlogs</span>
                <p className="font-bold text-slate-800">{viewStudentModal.student.activeBacklogs}</p>
              </div>
              <div>
                <span className="text-slate-500">Grad Year</span>
                <p className="font-bold text-slate-800">{viewStudentModal.student.graduationYear}</p>
              </div>
              <div>
                <span className="text-slate-500">Application</span>
                <div className="mt-0.5">
                  <Badge status={viewStudentModal.app.status}>{viewStudentModal.app.status}</Badge>
                </div>
              </div>
            </div>
            <div>
              <p className="font-bold text-slate-800">Bio &amp; Headline</p>
              <p className="mt-1 text-slate-600">{viewStudentModal.student.bio}</p>
            </div>
            <div>
              <p className="font-bold text-slate-800">Skills</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {viewStudentModal.student.skills.map((sk) => (
                  <Badge key={sk.id} tone="brand">
                    {sk.name} ({sk.proficiency})
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="font-bold text-slate-800">Projects ({viewStudentModal.student.projects.length})</p>
              <div className="mt-1.5 space-y-2">
                {viewStudentModal.student.projects.map((p) => (
                  <div key={p.id} className="rounded-lg border border-slate-200 p-2.5">
                    <p className="font-bold text-[#141D49]">{p.title}</p>
                    <p className="mt-0.5 text-slate-600">{p.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* View Resume Modal */}
      <Modal
        open={Boolean(viewResumeModal)}
        onClose={() => setViewResumeModal(null)}
        title={`Resume Preview – ${viewResumeModal?.student.name || ''}`}
        subtitle={viewResumeModal?.app.resumeTitleSnapshot}
        size="lg"
        footer={
          <Button variant="primary" size="sm" onClick={() => setViewResumeModal(null)}>
            Close
          </Button>
        }
      >
        {viewResumeModal && (() => {
          const matchedRes =
            viewResumeModal.student.resumes.find((r) => r.id === viewResumeModal.app.resumeId) ??
            viewResumeModal.student.resumes[0];

          if (matchedRes?.previewDataUrl) {
            return (
              <iframe
                title="Applicant PDF Resume"
                src={matchedRes.previewDataUrl}
                className="h-[460px] w-full rounded-lg border border-slate-200"
              />
            );
          }

          return (
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 text-xs">
              <div className="border-b-2 border-[#141D49] pb-3">
                <h3 className="text-lg font-extrabold text-[#141D49]">
                  {viewResumeModal.student.name}
                </h3>
                <p className="text-slate-600">
                  {viewResumeModal.student.branch} • MITAOE Pune • PRN{' '}
                  {viewResumeModal.student.prn} • CGPA {viewResumeModal.student.cgpa.toFixed(2)}
                </p>
              </div>
              <p className="text-slate-700">
                {matchedRes?.summaryText || viewResumeModal.student.bio}
              </p>
              <div>
                <p className="font-bold uppercase tracking-wide text-[#095395]">Skills</p>
                <p className="mt-1 text-slate-700">
                  {viewResumeModal.student.skills.map((s) => s.name).join(' • ')}
                </p>
              </div>
              <div>
                <p className="font-bold uppercase tracking-wide text-[#095395]">Projects</p>
                {viewResumeModal.student.projects.map((p) => (
                  <p key={p.id} className="mt-1 text-slate-700">
                    <strong>{p.title}:</strong> {p.description}
                  </p>
                ))}
              </div>
            </div>
          );
        })()}
      </Modal>
    </RecruiterLayout>
  );
};
