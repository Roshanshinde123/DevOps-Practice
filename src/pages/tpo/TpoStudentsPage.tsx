import React, { useMemo, useState } from 'react';
import {
  Ban,
  CalendarClock,
  CheckCircle2,
  Clock,
  Eye,
  ShieldAlert,
  UserCheck,
  UserX,
} from 'lucide-react';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { evaluateStudentTenureEligibility } from '@/services/mockAuthService';
import { AccountStatus, StudentProfile } from '@/types';
import { calculateProfileCompletion, formatDate, formatDateTime } from '@/utils/formatters';
import { validateDate, validateFreeText } from '@/utils/validation';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { DataTable, TableColumn } from '@/components/common/DataTable';
import { FieldError, inputBorderClass } from '@/components/common/FieldError';
import { Modal } from '@/components/common/Modal';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { Tabs } from '@/components/common/Tabs';
import { TpoLayout } from './TpoLayout';

export const TpoStudentsPage: React.FC = () => {
  const {
    dataset,
    updateStudentProfile,
    updateStudentAccountStatus,
    flagOrDeactivateExpiredStudents,
  } = useDemoData();
  const { showToast } = useToast();

  const [pageTab, setPageTab] = useState<'directory' | 'lifecycle'>('directory');
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [gradFilter, setGradFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortKey, setSortKey] = useState<'cgpa' | 'name'>('cgpa');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const [selectedStudent, setSelectedStudent] = useState<StudentProfile | null>(null);
  const [detailTab, setDetailTab] = useState('profile');

  // Account Status & Tenure Management Modal state
  const [statusModalStudent, setStatusModalStudent] = useState<StudentProfile | null>(null);
  const [targetStatus, setTargetStatus] = useState<AccountStatus>('Active');
  const [statusReason, setStatusReason] = useState('');
  const [durationYears, setDurationYears] = useState<number>(4);
  const [extensionYears, setExtensionYears] = useState<number>(0);
  const [completionDate, setCompletionDate] = useState('');
  const [statusFormError, setStatusFormError] = useState('');

  const getUserForStudent = (userId: string) => dataset.users.find((u) => u.id === userId);

  const expiredActiveStudents = useMemo(
    () =>
      dataset.students.filter((stu) => {
        const user = dataset.users.find((u) => u.id === stu.userId);
        return user?.status === 'Active' && evaluateStudentTenureEligibility(stu).isExpired;
      }),
    [dataset.students, dataset.users]
  );

  const openStatusModal = (stu: StudentProfile) => {
    const user = getUserForStudent(stu.userId);
    const tenure = evaluateStudentTenureEligibility(stu);
    setStatusModalStudent(stu);
    setTargetStatus(user?.status ?? 'Active');
    setStatusReason('');
    setDurationYears(tenure.programDurationYears);
    setExtensionYears(tenure.extensionYears);
    setCompletionDate(tenure.expectedCompletionDate);
    setStatusFormError('');
  };

  const handleSaveStudentStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusModalStudent) return;
    const reasonErr = validateFreeText(statusReason, 'Reason for change', {
      minLength: 3,
      maxLength: 300,
    });
    const dateErr = validateDate(completionDate, 'Expected completion date', true);
    if (reasonErr || dateErr) {
      setStatusFormError(reasonErr || dateErr || 'Please fix the highlighted fields.');
      return;
    }
    try {
      updateStudentAccountStatus(statusModalStudent.id, {
        status: targetStatus,
        reason: statusReason.trim(),
        programDurationYears: durationYears,
        extensionYears,
        expectedCompletionDate: completionDate,
      });
      showToast(
        `Account updated to ${targetStatus}`,
        targetStatus === 'Active' ? 'success' : targetStatus === 'Blocked' ? 'error' : 'warning',
        statusModalStudent.name
      );
      setStatusModalStudent(null);
    } catch (err) {
      setStatusFormError(err instanceof Error ? err.message : 'Unable to update student status.');
    }
  };

  const handleDeactivateExpired = () => {
    try {
      const res = flagOrDeactivateExpiredStudents();
      if (res.updatedCount === 0) {
        showToast('No expired active accounts found', 'info');
      } else {
        showToast(
          `Deactivated ${res.updatedCount} expired student account(s)`,
          'warning',
          res.updatedNames.join(', ')
        );
      }
    } catch (err) {
      showToast('Error', 'error', err instanceof Error ? err.message : 'Unable to process review.');
    }
  };

  const getPlacementStatus = (studentId: string): string => {
    const stuOffers = dataset.offers.filter((o) => o.studentId === studentId);
    if (stuOffers.some((o) => o.status === 'Accepted')) return 'Placed';
    if (stuOffers.some((o) => o.status === 'Released')) return 'Offer Released';
    const stuApps = dataset.applications.filter((a) => a.studentId === studentId);
    if (
      stuApps.some((a) =>
        ['Shortlisted', 'Technical Interview', 'HR Interview', 'Selected'].includes(a.status)
      )
    )
      return 'In Process';
    return 'Not Placed';
  };

  const filtered = useMemo(() => {
    return dataset.students
      .filter((s) => {
        const stuUser = dataset.users.find((u) => u.id === s.userId);
        const tenure = evaluateStudentTenureEligibility(s);
        if (branchFilter !== 'ALL' && s.branch !== branchFilter) return false;
        if (gradFilter !== 'ALL' && String(s.graduationYear) !== gradFilter) return false;
        if (pageTab === 'lifecycle' && statusFilter !== 'ALL') {
          if (statusFilter === 'EXPIRED') {
            if (!tenure.isExpired) return false;
          } else if ((stuUser?.status ?? 'Active') !== statusFilter) {
            return false;
          }
        }
        if (search.trim()) {
          const q = search.toLowerCase();
          const hay = `${s.name} ${s.prn} ${s.branch} ${s.email} ${tenure.courseName}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortKey === 'name') {
          return sortDirection === 'asc'
            ? a.name.localeCompare(b.name)
            : b.name.localeCompare(a.name);
        }
        return sortDirection === 'asc' ? a.cgpa - b.cgpa : b.cgpa - a.cgpa;
      });
  }, [
    dataset.students,
    dataset.users,
    branchFilter,
    gradFilter,
    pageTab,
    statusFilter,
    search,
    sortKey,
    sortDirection,
  ]);

  const handleSort = (key: string) => {
    const k = key as 'cgpa' | 'name';
    if (sortKey === k) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(k);
      setSortDirection(k === 'cgpa' ? 'desc' : 'asc');
    }
  };

  const toggleVerifyAcademic = (stu: StudentProfile) => {
    updateStudentProfile(stu.id, { academicVerified: !stu.academicVerified });
    setSelectedStudent((prev) =>
      prev && prev.id === stu.id ? { ...prev, academicVerified: !stu.academicVerified } : prev
    );
    showToast(
      !stu.academicVerified ? 'Student record verified' : 'Verification revoked',
      !stu.academicVerified ? 'success' : 'warning',
      stu.name
    );
  };

  const columns: TableColumn<StudentProfile>[] = [
    {
      key: 'name',
      header: 'Student & PRN',
      sortable: true,
      render: (s) => (
        <div>
          <p className="font-bold text-[#141D49]">{s.name}</p>
          <p className="text-[11px] font-mono text-slate-500">{s.prn}</p>
        </div>
      ),
    },
    {
      key: 'branch',
      header: 'Branch & Year',
      render: (s) => (
        <div className="text-xs">
          <p className="font-medium text-slate-800">{s.branch}</p>
          <p className="text-slate-500">Batch {s.graduationYear}</p>
        </div>
      ),
    },
    {
      key: 'cgpa',
      header: 'CGPA / Backlogs',
      sortable: true,
      render: (s) => (
        <div className="text-xs tabular-nums">
          <p className="font-bold text-[#095395]">{s.cgpa.toFixed(2)} CGPA</p>
          <p className="text-slate-500">
            {s.activeBacklogs} active • {s.academicVerified ? 'Verified' : 'Unverified'}
          </p>
        </div>
      ),
    },
    {
      key: 'completion',
      header: 'Completion',
      render: (s) => {
        const pct = calculateProfileCompletion(s).percentage;
        return <span className="text-xs font-bold text-slate-700 tabular-nums">{pct}%</span>;
      },
    },
    {
      key: 'placement',
      header: 'Placement Status',
      render: (s) => {
        const st = getPlacementStatus(s.id);
        return (
          <Badge
            tone={
              st === 'Placed'
                ? 'success'
                : st === 'Offer Released'
                  ? 'brand'
                  : st === 'In Process'
                    ? 'warning'
                    : 'neutral'
            }
          >
            {st}
          </Badge>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (s) => (
        <Button
          variant="outline"
          size="xs"
          onClick={() => {
            setSelectedStudent(s);
            setDetailTab('profile');
          }}
        >
          <Eye className="h-3.5 w-3.5" /> Inspect
        </Button>
      ),
    },
  ];

  const lifecycleColumns: TableColumn<StudentProfile>[] = [
    {
      key: 'name',
      header: 'Student & PRN',
      sortable: true,
      render: (s) => (
        <div>
          <p className="font-bold text-[#172B4D]">{s.name}</p>
          <p className="text-[11px] font-mono text-[#858585]">{s.prn}</p>
        </div>
      ),
    },
    {
      key: 'course',
      header: 'Course / Batch',
      render: (s) => {
        const tenure = evaluateStudentTenureEligibility(s);
        return (
          <div className="text-xs">
            <p className="font-semibold text-[#343A40]">{tenure.courseName}</p>
            <p className="text-[#52677F]">
              Admission {tenure.admissionYear} • Batch {tenure.batchLabel}
            </p>
          </div>
        );
      },
    },
    {
      key: 'completion',
      header: 'Eligibility Tenure',
      render: (s) => {
        const tenure = evaluateStudentTenureEligibility(s);
        return (
          <div className="text-xs">
            <p className="font-semibold text-[#172B4D] tabular-nums">
              Ends {tenure.expectedCompletionDate}
            </p>
            <div className="mt-0.5 flex flex-wrap items-center gap-1">
              <span className="text-[#52677F]">
                {tenure.programDurationYears}y
                {tenure.extensionYears > 0 ? ` + ${tenure.extensionYears}y ext` : ''}
              </span>
              {tenure.isExpired && <Badge tone="warning">Tenure Ended</Badge>}
            </div>
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Account Status',
      render: (s) => {
        const u = getUserForStudent(s.userId);
        const st = u?.status ?? 'Active';
        return (
          <div className="space-y-1 text-xs">
            <Badge status={st}>{st}</Badge>
            {u?.statusReason && (
              <p className="max-w-[220px] truncate text-[11px] text-[#52677F]" title={u.statusReason}>
                {u.statusReason}
              </p>
            )}
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (s) => (
        <Button variant="outline" size="xs" onClick={() => openStatusModal(s)}>
          <Clock className="h-3.5 w-3.5" /> Manage Status
        </Button>
      ),
    },
  ];

  return (
    <TpoLayout>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-extrabold text-[#172B4D] sm:text-2xl">
              Student Directory &amp; Account Lifecycle
            </h1>
            <p className="text-xs text-[#52677F]">
              Inspect student profiles, verify academic records, enforce 4-year eligibility tenure, and manage Active / Inactive / Blocked statuses.
            </p>
          </div>
          {pageTab === 'lifecycle' && (
            <Button
              variant={expiredActiveStudents.length > 0 ? 'primary' : 'outline'}
              size="sm"
              onClick={handleDeactivateExpired}
            >
              <CalendarClock className="h-4 w-4" /> Deactivate Expired ({expiredActiveStudents.length})
            </Button>
          )}
        </div>

        <Tabs
          activeTab={pageTab}
          onChange={(t) => {
            setPageTab(t as 'directory' | 'lifecycle');
            setPage(1);
          }}
          tabs={[
            { id: 'directory', label: 'Student Directory & Verification' },
            {
              id: 'lifecycle',
              label: 'Account Status & Eligibility',
              count: expiredActiveStudents.length > 0 ? expiredActiveStudents.length : undefined,
            },
          ]}
        />

        {pageTab === 'lifecycle' && expiredActiveStudents.length > 0 && (
          <Card className="border-[#A68B65]/50 bg-[#F7F5F0]">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center text-xs">
              <div>
                <p className="font-bold text-[#172B4D]">
                  {expiredActiveStudents.length} Active Student Account(s) Past Programme Completion Date
                </p>
                <p className="mt-0.5 text-[#52677F]">
                  Students who have reached the end of their 4-year eligibility period (
                  {expiredActiveStudents.map((s) => s.name).join(', ')}) should be reviewed, marked
                  Inactive, or granted a course extension.
                </p>
              </div>
              <Button variant="primary" size="xs" onClick={handleDeactivateExpired}>
                Mark Expired Inactive
              </Button>
            </div>
          </Card>
        )}

        <SearchFilterBar
          search={search}
          onSearchChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          searchPlaceholder="Search student name, PRN, branch, course..."
          filters={[
            ...(pageTab === 'lifecycle'
              ? [
                  {
                    id: 'statusFilter',
                    label: 'Status filter',
                    value: statusFilter,
                    onChange: (v: string) => {
                      setStatusFilter(v);
                      setPage(1);
                    },
                    options: [
                      { label: 'All Account Statuses', value: 'ALL' },
                      { label: 'Active (Eligible)', value: 'Active' },
                      { label: 'Inactive (Not Eligible)', value: 'Inactive' },
                      { label: 'Blocked (Restricted)', value: 'Blocked' },
                      { label: 'Tenure Ended / Review Due', value: 'EXPIRED' },
                    ],
                  },
                ]
              : []),
            {
              id: 'branchFilter',
              label: 'Branch filter',
              value: branchFilter,
              onChange: (v) => {
                setBranchFilter(v);
                setPage(1);
              },
              options: [
                { label: 'All Branches', value: 'ALL' },
                { label: 'Computer Engineering', value: 'Computer Engineering' },
                { label: 'Information Technology', value: 'Information Technology' },
                { label: 'Electronics & Telecommunication', value: 'Electronics & Telecommunication' },
                { label: 'Mechanical Engineering', value: 'Mechanical Engineering' },
                { label: 'Chemical Engineering', value: 'Chemical Engineering' },
                { label: 'Civil Engineering', value: 'Civil Engineering' },
              ],
            },
            {
              id: 'gradFilter',
              label: 'Batch filter',
              value: gradFilter,
              onChange: (v) => {
                setGradFilter(v);
                setPage(1);
              },
              options: [
                { label: 'All Batches', value: 'ALL' },
                { label: '2026', value: '2026' },
                { label: '2027', value: '2027' },
                { label: '2028', value: '2028' },
              ],
            },
          ]}
        />

        {pageTab === 'directory' ? (
          <DataTable
            data={filtered}
            columns={columns}
            keyExtractor={(s) => s.id}
            sortKey={sortKey}
            sortDirection={sortDirection}
            onSort={handleSort}
            page={page}
            pageSize={8}
            onPageChange={setPage}
            mobileCardRender={(s) => {
              const st = getPlacementStatus(s.id);
              return (
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#141D49]">{s.name}</p>
                      <p className="text-xs text-slate-500">
                        {s.prn} • {s.branch} ({s.graduationYear})
                      </p>
                    </div>
                    <Badge tone={st === 'Placed' ? 'success' : 'brand'}>{st}</Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span>
                      CGPA <strong>{s.cgpa.toFixed(2)}</strong> • Backlogs {s.activeBacklogs}
                    </span>
                    <Button
                      variant="outline"
                      size="xs"
                      onClick={() => {
                        setSelectedStudent(s);
                        setDetailTab('profile');
                      }}
                    >
                      Inspect
                    </Button>
                  </div>
                </div>
              );
            }}
          />
        ) : (
          <DataTable
            data={filtered}
            columns={lifecycleColumns}
            keyExtractor={(s) => s.id}
            sortKey={sortKey}
            sortDirection={sortDirection}
            onSort={handleSort}
            page={page}
            pageSize={8}
            onPageChange={setPage}
            mobileCardRender={(s) => {
              const u = getUserForStudent(s.userId);
              const tenure = evaluateStudentTenureEligibility(s);
              return (
                <div className="space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#172B4D]">{s.name}</p>
                      <p className="text-[#52677F]">
                        {s.prn} • {tenure.courseName} ({tenure.batchLabel})
                      </p>
                    </div>
                    <Badge status={u?.status ?? 'Active'}>{u?.status ?? 'Active'}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#52677F]">
                      Completion: <strong>{tenure.expectedCompletionDate}</strong>
                    </span>
                    <Button variant="outline" size="xs" onClick={() => openStatusModal(s)}>
                      Manage Status
                    </Button>
                  </div>
                </div>
              );
            }}
          />
        )}
      </div>

      {/* Detailed Student Inspection Modal */}
      <Modal
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={selectedStudent?.name || ''}
        subtitle={
          selectedStudent
            ? `PRN ${selectedStudent.prn} • ${selectedStudent.branch} • Class of ${selectedStudent.graduationYear}`
            : ''
        }
        size="lg"
        footer={
          selectedStudent && (
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <Button
                variant={selectedStudent.academicVerified ? 'outline' : 'success'}
                size="sm"
                onClick={() => toggleVerifyAcademic(selectedStudent)}
              >
                {selectedStudent.academicVerified ? (
                  <>
                    <ShieldAlert className="h-4 w-4 text-amber-600" /> Mark Record Unverified
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Verify Academic Record
                  </>
                )}
              </Button>
              <Button variant="primary" size="sm" onClick={() => setSelectedStudent(null)}>
                Close
              </Button>
            </div>
          )
        }
      >
        {selectedStudent && (
          <div className="space-y-4">
            <Tabs
              activeTab={detailTab}
              onChange={setDetailTab}
              tabs={[
                { id: 'profile', label: 'Profile' },
                { id: 'academics', label: 'Academics' },
                { id: 'skills', label: 'Skills & Resume' },
                { id: 'applications', label: 'Applications' },
              ]}
            />

            {detailTab === 'profile' && (
              <div className="grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-4 text-xs border border-slate-200 sm:grid-cols-2">
                <div>
                  <span className="text-slate-500">Email</span>
                  <p className="font-bold text-slate-900">{selectedStudent.email}</p>
                </div>
                <div>
                  <span className="text-slate-500">Phone</span>
                  <p className="font-bold text-slate-900">{selectedStudent.phone}</p>
                </div>
                <div>
                  <span className="text-slate-500">Department</span>
                  <p className="font-bold text-slate-900">{selectedStudent.department}</p>
                </div>
                <div>
                  <span className="text-slate-500">Academic Verification</span>
                  <div className="mt-0.5">
                    <Badge status={selectedStudent.academicVerified ? 'Verified' : 'Pending'}>
                      {selectedStudent.academicVerified ? 'Verified' : 'Pending Verification'}
                    </Badge>
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500">Bio</span>
                  <p className="mt-0.5 text-slate-700">{selectedStudent.bio}</p>
                </div>
              </div>
            )}

            {detailTab === 'academics' && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-3.5 border border-slate-200">
                  <div>
                    <span className="text-slate-500">CGPA</span>
                    <p className="text-lg font-extrabold text-[#095395]">
                      {selectedStudent.cgpa.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Active Backlogs</span>
                    <p className="text-lg font-extrabold text-slate-900">
                      {selectedStudent.activeBacklogs}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Previous Backlogs</span>
                    <p className="text-lg font-extrabold text-slate-900">
                      {selectedStudent.previousBacklogs}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {selectedStudent.semesterResults.map((sem) => (
                    <div
                      key={sem.semester}
                      className="rounded-lg border border-slate-200 p-2.5 flex items-center justify-between"
                    >
                      <span className="font-semibold">Sem {sem.semester}</span>
                      <span className="font-bold text-[#141D49]">{sem.sgpa.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {detailTab === 'skills' && (
              <div className="space-y-4 text-xs">
                <div>
                  <p className="font-bold text-slate-800">Skills</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {selectedStudent.skills.map((sk) => (
                      <Badge key={sk.id} tone="brand">
                        {sk.name} ({sk.proficiency})
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="font-bold text-slate-800">Resumes ({selectedStudent.resumes.length})</p>
                  {selectedStudent.resumes.map((r) => (
                    <div
                      key={r.id}
                      className="mt-2 rounded-lg border border-slate-200 p-3 bg-slate-50"
                    >
                      <p className="font-bold text-[#141D49]">
                        {r.title} {r.isPrimary && '(Primary)'}
                      </p>
                      <p className="font-mono text-slate-500">{r.fileName}</p>
                      <p className="mt-1 text-slate-600">{r.summaryText}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {detailTab === 'applications' && (
              <div className="space-y-2 text-xs">
                {dataset.applications
                  .filter((a) => a.studentId === selectedStudent.id)
                  .map((app) => {
                    const comp = dataset.companies.find((c) => c.id === app.companyId);
                    const drv = dataset.drives.find((d) => d.id === app.driveId);
                    return (
                      <div
                        key={app.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 p-3"
                      >
                        <div>
                          <p className="font-bold text-[#141D49]">{drv?.jobTitle}</p>
                          <p className="text-slate-500">
                            {comp?.name} • Applied {formatDate(app.appliedAt)}
                          </p>
                        </div>
                        <Badge status={app.status}>{app.status}</Badge>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* TPO Student Account Status, Duration & History Modal */}
      <Modal
        open={Boolean(statusModalStudent)}
        onClose={() => setStatusModalStudent(null)}
        title={`Account Status & Eligibility — ${statusModalStudent?.name || ''}`}
        subtitle={
          statusModalStudent
            ? `PRN ${statusModalStudent.prn} • ${evaluateStudentTenureEligibility(statusModalStudent).courseName}`
            : ''
        }
        size="lg"
        footer={
          statusModalStudent && (
            <>
              <Button variant="outline" size="sm" onClick={() => setStatusModalStudent(null)}>
                Cancel
              </Button>
              <Button type="submit" form="student-status-form" variant="primary" size="sm">
                Save Status Change
              </Button>
            </>
          )
        }
      >
        {statusModalStudent && (
          <form
            id="student-status-form"
            onSubmit={handleSaveStudentStatus}
            noValidate
            className="space-y-4 text-xs"
          >
            {statusFormError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700">
                {statusFormError}
              </div>
            )}

            <div>
              <label className="block font-semibold text-[#172B4D]">Account Status</label>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(
                  [
                    {
                      value: 'Active' as AccountStatus,
                      label: 'Active (Eligible)',
                      icon: <UserCheck className="h-4 w-4 text-[#2F6F5E]" />,
                    },
                    {
                      value: 'Inactive' as AccountStatus,
                      label: 'Inactive (Expired / Off)',
                      icon: <UserX className="h-4 w-4 text-[#7A613E]" />,
                    },
                    {
                      value: 'Blocked' as AccountStatus,
                      label: 'Blocked (Restricted)',
                      icon: <Ban className="h-4 w-4 text-rose-600" />,
                    },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTargetStatus(opt.value)}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-left font-semibold transition ${
                      targetStatus === opt.value
                        ? 'border-[#172B4D] bg-[#F7F5F0] text-[#172B4D]'
                        : 'border-[#D8D2C7] bg-white text-[#52677F] hover:bg-[#F7F5F0]/60'
                    }`}
                  >
                    {opt.icon}
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block font-semibold text-[#172B4D]">
                  Programme Duration (Years)
                </label>
                <select
                  value={durationYears}
                  onChange={(e) => {
                    const nextDur = Number(e.target.value);
                    setDurationYears(nextDur);
                    const baseAdm =
                      evaluateStudentTenureEligibility(statusModalStudent).admissionYear;
                    setCompletionDate(`${baseAdm + nextDur + extensionYears}-05-31`);
                  }}
                  className="mt-1 w-full rounded-lg border border-[#D8D2C7] bg-white px-3 py-2 text-xs"
                >
                  {[2, 3, 4, 5].map((y) => (
                    <option key={y} value={y}>
                      {y} Years
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#172B4D]">
                  Approved Extension (Years)
                </label>
                <select
                  value={extensionYears}
                  onChange={(e) => {
                    const nextExt = Number(e.target.value);
                    setExtensionYears(nextExt);
                    const baseAdm =
                      evaluateStudentTenureEligibility(statusModalStudent).admissionYear;
                    setCompletionDate(`${baseAdm + durationYears + nextExt}-05-31`);
                  }}
                  className="mt-1 w-full rounded-lg border border-[#D8D2C7] bg-white px-3 py-2 text-xs"
                >
                  {[0, 1, 2].map((y) => (
                    <option key={y} value={y}>
                      {y === 0 ? 'None (0 yrs)' : `+${y} Year${y > 1 ? 's' : ''}`}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#172B4D]">
                  Expected Completion Date
                </label>
                <input
                  type="date"
                  value={completionDate}
                  onChange={(e) => {
                    setCompletionDate(e.target.value);
                    setStatusFormError('');
                  }}
                  className={`mt-1 w-full rounded-lg border bg-white px-3 py-1.5 text-xs ${inputBorderClass(
                    undefined
                  )}`}
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#172B4D]">
                Reason for Status Change (Recorded in Audit History)
              </label>
              <textarea
                rows={2}
                required
                value={statusReason}
                onChange={(e) => {
                  setStatusReason(e.target.value);
                  setStatusFormError('');
                }}
                placeholder="e.g., Completed 4-year B.Tech tenure / Approved 1-year extension / Policy restriction..."
                className="mt-1 w-full rounded-lg border border-[#D8D2C7] bg-white px-3 py-2 text-xs focus:border-[#172B4D] focus:outline-none"
              />
              <FieldError message={undefined} />
            </div>

            <div className="rounded-xl border border-[#D8D2C7] bg-[#F7F5F0]/80 p-3">
              <p className="font-bold text-[#172B4D]">Account Status Change History</p>
              <div className="mt-2 max-h-36 space-y-2 overflow-y-auto">
                {(getUserForStudent(statusModalStudent.userId)?.statusHistory || []).length === 0 ? (
                  <p className="text-[#858585]">No status changes recorded yet.</p>
                ) : (
                  (getUserForStudent(statusModalStudent.userId)?.statusHistory || []).map((entry) => (
                    <div
                      key={entry.id}
                      className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-[#D8D2C7]/70 bg-white px-2.5 py-2"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge status={entry.status}>{entry.status}</Badge>
                          <span className="font-semibold text-[#172B4D]">{entry.changedBy}</span>
                        </div>
                        <p className="mt-1 text-[#52677F]">{entry.reason}</p>
                      </div>
                      <span className="text-[10px] text-[#858585]">
                        {formatDateTime(entry.changedAt)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </form>
        )}
      </Modal>
    </TpoLayout>
  );
};
