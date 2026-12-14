import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  MessageSquareWarning,
  PlusCircle,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { Drive, DriveType, EngineeringBranch } from '@/types';
import { formatDate, formatDateTime } from '@/utils/formatters';
import {
  FieldErrors,
  hasErrors,
  validateDate,
  validateFreeText,
  validateLocation,
  validateNumberRange,
  validateTitleText,
} from '@/utils/validation';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { FieldError, inputBorderClass } from '@/components/common/FieldError';
import { Modal } from '@/components/common/Modal';
import { Tabs } from '@/components/common/Tabs';
import { TpoLayout } from './TpoLayout';

export const TpoDrivesPage: React.FC<{ initialTab?: 'approvals' | 'all' }> = ({
  initialTab = 'all',
}) => {
  const { dataset, createDrive, reviewDriveByTpo, reviewCompanyVerification } = useDemoData();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'all' | 'pending' | 'published' | 'rejected' | 'draft'>(
    initialTab === 'approvals' ? 'pending' : 'all'
  );
  const [selected, setSelected] = useState<Drive | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const verifiedCompanies = dataset.companies.filter((c) => c.verificationStatus === 'Verified');
  const [newCompanyId, setNewCompanyId] = useState(verifiedCompanies[0]?.id || dataset.companies[0]?.id || '');
  const [newTitle, setNewTitle] = useState('');
  const [newJobType, setNewJobType] = useState<DriveType>('Full-Time');
  const [newLocation, setNewLocation] = useState('Pune');
  const [newOpenings, setNewOpenings] = useState(5);
  const [newPackageLpa, setNewPackageLpa] = useState(8.5);
  const [newMinCgpa, setNewMinCgpa] = useState(7.0);
  const [newMaxBacklogs, setNewMaxBacklogs] = useState(0);
  const [newBranches, setNewBranches] = useState<EngineeringBranch[]>([
    'Computer Engineering',
    'Information Technology',
  ]);
  const [newDeadline, setNewDeadline] = useState('2027-03-31');
  const [newDescription, setNewDescription] = useState('');
  const [reviewError, setReviewError] = useState<string | undefined>();
  const [createErrors, setCreateErrors] = useState<
    FieldErrors<
      | 'title'
      | 'packageLpa'
      | 'location'
      | 'openings'
      | 'deadline'
      | 'minCgpa'
      | 'maxBacklogs'
      | 'branches'
      | 'description'
    >
  >({});

  const handleTpoCreateDrive = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FieldErrors<
      | 'title'
      | 'packageLpa'
      | 'location'
      | 'openings'
      | 'deadline'
      | 'minCgpa'
      | 'maxBacklogs'
      | 'branches'
      | 'description'
    > = {
      title: validateTitleText(newTitle, 'Job role title', { minLength: 3, maxLength: 140 }),
      packageLpa: validateNumberRange(Number(newPackageLpa), 'Package (LPA)', 0.5, 200),
      location: validateLocation(newLocation, 'Work location', true),
      openings: validateNumberRange(Number(newOpenings), 'Openings', 1, 500, { integer: true }),
      deadline: validateDate(newDeadline, 'Application deadline', true),
      minCgpa: validateNumberRange(Number(newMinCgpa), 'Minimum CGPA', 0, 10),
      maxBacklogs: validateNumberRange(Number(newMaxBacklogs), 'Max backlogs', 0, 10, {
        integer: true,
      }),
      branches: newBranches.length === 0 ? 'Select at least one eligible branch.' : undefined,
      description: validateFreeText(newDescription, 'Job description', {
        minLength: 10,
        maxLength: 2500,
      }),
    };
    setCreateErrors(nextErrors);
    if (!newCompanyId || hasErrors(nextErrors)) {
      const firstErr = Object.values(nextErrors).find(Boolean);
      showToast('Please fix drive details', 'warning', firstErr);
      return;
    }

    try {
      createDrive(
        newCompanyId,
        {
          jobTitle: newTitle.trim(),
          jobDescription: newDescription.trim(),
          jobType: newJobType,
          location: newLocation.trim(),
          openings: Number(newOpenings),
          packageLpa: Number(newPackageLpa),
          packageLabel: `₹${newPackageLpa} LPA`,
          eligibleBranches: newBranches,
          minimumCgpa: Number(newMinCgpa),
          maximumBacklogs: Number(newMaxBacklogs),
          graduationYear: 2027,
          requiredSkills: ['Problem Solving', 'DSA', 'SQL'],
          applicationDeadline: newDeadline,
          selectionProcess: 'Online Test → Technical Interview → HR Interview',
          recruitmentRounds: ['Resume Screening', 'Online Assessment', 'Technical Interview', 'HR Interview'],
          instructions: 'Coordinated by MITAOE Training & Placement Office.',
        },
        true
      );
      setCreateOpen(false);
      setNewTitle('');
      setNewDescription('');
      setCreateErrors({});
      showToast('Campus placement drive created', 'success', 'Published for eligible students.');
    } catch (err) {
      showToast('Unable to create drive', 'error', err instanceof Error ? err.message : 'Error');
    }
  };

  const openReview = (drive: Drive) => {
    setSelected(drive);
    setReviewError(undefined);
    setReviewNotes('Eligibility criteria, compensation, and selection rounds verified for campus students.');
  };

  const handleDriveDecision = (decision: 'Published' | 'Rejected' | 'Changes Requested') => {
    if (!selected) return;
    const err = validateFreeText(reviewNotes, 'Review feedback', {
      required: decision !== 'Published',
      minLength: 5,
      maxLength: 500,
    });
    setReviewError(err);
    if (err) {
      showToast('Invalid review feedback', 'warning', err);
      return;
    }

    try {
      reviewDriveByTpo(selected.id, decision, reviewNotes.trim());
      showToast(
        decision === 'Published' ? 'Drive Approved & Published!' : `Drive Marked ${decision}`,
        decision === 'Published' ? 'success' : 'info',
        `${selected.jobTitle} updated successfully.`
      );
      setSelected(null);
    } catch (err) {
      showToast(
        'Cannot publish drive',
        'error',
        err instanceof Error ? err.message : 'Approval blocked'
      );
    }
  };

  const filtered = dataset.drives.filter((d) => {
    if (tab === 'pending') return d.status === 'Pending Approval';
    if (tab === 'published') return d.status === 'Published';
    if (tab === 'rejected') return d.status === 'Rejected' || d.status === 'Changes Requested';
    if (tab === 'draft') return d.status === 'Draft' || d.status === 'Closed';
    return true;
  });

  const selectedCompany = selected
    ? dataset.companies.find((c) => c.id === selected.companyId)
    : null;

  return (
    <TpoLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
              {initialTab === 'approvals'
                ? 'Placement Drive Approvals'
                : 'All Placement Drives & Approvals'}
            </h1>
            <p className="text-xs text-[#667085]">
              Create institutional drives, review recruiter postings, verify partner status, and approve publication.
            </p>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setCreateErrors({});
              setCreateOpen(true);
            }}
          >
            <PlusCircle className="h-4 w-4" /> Create Placement Drive
          </Button>
        </div>

        <Tabs
          activeTab={tab}
          onChange={(t) => setTab(t as typeof tab)}
          tabs={[
            {
              id: 'pending',
              label: 'Pending Approval',
              count: dataset.drives.filter((d) => d.status === 'Pending Approval').length,
            },
            { id: 'all', label: 'All Drives', count: dataset.drives.length },
            {
              id: 'published',
              label: 'Published',
              count: dataset.drives.filter((d) => d.status === 'Published').length,
            },
            {
              id: 'rejected',
              label: 'Rejected / Changes',
              count: dataset.drives.filter(
                (d) => d.status === 'Rejected' || d.status === 'Changes Requested'
              ).length,
            },
            {
              id: 'draft',
              label: 'Draft / Closed',
              count: dataset.drives.filter((d) => d.status === 'Draft' || d.status === 'Closed')
                .length,
            },
          ]}
        />

        {filtered.length === 0 ? (
          <Card>
            <EmptyState
              title="No drives in this view"
              message="Recruiter-submitted drives awaiting TPO review will appear here."
            />
          </Card>
        ) : (
          <div className="space-y-4">
            {filtered.map((drive) => {
              const comp = dataset.companies.find((c) => c.id === drive.companyId);
              const appsCount = dataset.applications.filter((a) => a.driveId === drive.id).length;
              return (
                <Card key={drive.id} className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-[#141D49]">{drive.jobTitle}</h3>
                        <Badge status={drive.status}>{drive.status}</Badge>
                        {comp && (
                          <Badge status={comp.verificationStatus}>
                            Company: {comp.verificationStatus}
                          </Badge>
                        )}
                      </div>
                      <p className="mt-1 text-xs font-semibold text-slate-600">
                        {comp?.name} • {drive.packageLabel} • {drive.location}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Branches: {drive.eligibleBranches.join(', ')} • Min CGPA:{' '}
                        {drive.minimumCgpa} • Max Backlogs: {drive.maximumBacklogs} • Deadline:{' '}
                        {formatDate(drive.applicationDeadline)} • Applications: {appsCount}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant={drive.status === 'Pending Approval' ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => openReview(drive)}
                      >
                        <Eye className="h-4 w-4" />{' '}
                        {drive.status === 'Pending Approval' ? 'Review & Approve' : 'Inspect'}
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Detailed Drive Approval Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.jobTitle || ''}
        subtitle={
          selectedCompany
            ? `${selectedCompany.name} • Package: ${selected?.packageLabel}`
            : undefined
        }
        size="lg"
        footer={
          selected && (
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <Button variant="outline" size="sm" onClick={() => setSelected(null)}>
                Close
              </Button>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDriveDecision('Rejected')}
                >
                  <XCircle className="h-4 w-4" /> Reject
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDriveDecision('Changes Requested')}
                >
                  <MessageSquareWarning className="h-4 w-4" /> Request Changes
                </Button>
                <Button
                  variant="success"
                  size="sm"
                  onClick={() => handleDriveDecision('Published')}
                >
                  <CheckCircle2 className="h-4 w-4" /> Approve &amp; Publish
                </Button>
              </div>
            </div>
          )
        }
      >
        {selected && selectedCompany && (
          <div className="space-y-4 text-xs">
            {selectedCompany.verificationStatus !== 'Verified' && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-amber-950">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div>
                    <p className="font-bold">
                      Company Verification Required ({selectedCompany.verificationStatus})
                    </p>
                    <p>
                      Unverified companies cannot publish drives. Verify{' '}
                      <strong>{selectedCompany.name}</strong> before approving publication.
                    </p>
                  </div>
                </div>
                <Button
                  variant="primary"
                  size="xs"
                  onClick={() => {
                    reviewCompanyVerification(
                      selectedCompany.id,
                      'Verified',
                      'Verified by TPO during drive approval review.'
                    );
                    showToast('Company Verified', 'success', selectedCompany.name);
                  }}
                >
                  <ShieldCheck className="h-3.5 w-3.5" /> Verify Company Now
                </Button>
              </div>
            )}

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <p className="font-bold text-[#141D49]">Drive Description</p>
              <p className="text-slate-700 leading-relaxed">{selected.jobDescription}</p>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 sm:grid-cols-3">
                <div>
                  <span className="text-slate-500">Min CGPA / Backlogs</span>
                  <p className="font-bold text-slate-900">
                    ≥ {selected.minimumCgpa} / ≤ {selected.maximumBacklogs}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Batch &amp; Deadline</span>
                  <p className="font-bold text-slate-900">
                    {selected.graduationYear} • {formatDate(selected.applicationDeadline)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Rounds</span>
                  <p className="font-bold text-slate-900">
                    {selected.recruitmentRounds.join(' → ')}
                  </p>
                </div>
                <div className="col-span-2 sm:col-span-3">
                  <span className="text-slate-500">Eligible Branches</span>
                  <p className="font-bold text-slate-900">
                    {selected.eligibleBranches.join(', ')}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-800">TPO Review Decision Notes</label>
              <textarea
                rows={2}
                value={reviewNotes}
                onChange={(e) => {
                  const val = e.target.value;
                  setReviewNotes(val);
                  setReviewError(
                    val.trim()
                      ? validateFreeText(val, 'Review feedback', {
                          required: false,
                          minLength: 5,
                          maxLength: 500,
                        })
                      : undefined
                  );
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  reviewError
                )}`}
              />
              <FieldError message={reviewError} />
            </div>

            <div>
              <p className="font-bold uppercase tracking-wider text-slate-500">
                Approval &amp; State History
              </p>
              <div className="mt-2 space-y-1.5">
                {selected.approvalHistory.map((h) => (
                  <div
                    key={h.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-2.5"
                  >
                    <div>
                      <span className="font-bold text-[#141D49]">{h.action}</span> by {h.actorName}
                      {h.notes && <p className="text-slate-600">{h.notes}</p>}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                      <Clock className="h-3 w-3" /> {formatDateTime(h.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* TPO Create Placement Drive Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Campus Placement Drive"
        subtitle="Publish a placement drive for a verified corporate partner"
        size="lg"
      >
        <form onSubmit={handleTpoCreateDrive} noValidate className="space-y-4 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-bold text-[#202B3C]">Partner Company</label>
              <select
                value={newCompanyId}
                onChange={(e) => setNewCompanyId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-sm"
              >
                {dataset.companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.verificationStatus})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-[#202B3C]">Job Role Title</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => {
                  const val = e.target.value;
                  setNewTitle(val);
                  setCreateErrors((prev) => ({
                    ...prev,
                    title: val
                      ? validateTitleText(val, 'Job role title', { minLength: 3, maxLength: 140 })
                      : undefined,
                  }));
                }}
                placeholder="e.g., Graduate Engineer Trainee"
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  createErrors.title
                )}`}
              />
              <FieldError message={createErrors.title} />
            </div>
            <div>
              <label className="block font-bold text-[#202B3C]">Drive Type</label>
              <select
                value={newJobType}
                onChange={(e) => setNewJobType(e.target.value as DriveType)}
                className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-sm"
              >
                <option value="Full-Time">Full-Time</option>
                <option value="Internship">Internship</option>
                <option value="Internship + PPO">Internship + PPO</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-[#202B3C]">Package (LPA)</label>
              <input
                type="number"
                step="0.5"
                min={1}
                value={newPackageLpa}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setNewPackageLpa(val);
                  setCreateErrors((prev) => ({
                    ...prev,
                    packageLpa: validateNumberRange(val, 'Package (LPA)', 0.5, 200),
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  createErrors.packageLpa
                )}`}
              />
              <FieldError message={createErrors.packageLpa} />
            </div>
            <div>
              <label className="block font-bold text-[#202B3C]">Work Location</label>
              <input
                type="text"
                value={newLocation}
                onChange={(e) => {
                  const val = e.target.value;
                  setNewLocation(val);
                  setCreateErrors((prev) => ({
                    ...prev,
                    location: val ? validateLocation(val, 'Work location', true) : undefined,
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  createErrors.location
                )}`}
              />
              <FieldError message={createErrors.location} />
            </div>
            <div>
              <label className="block font-bold text-[#202B3C]">Openings &amp; Deadline</label>
              <div className="mt-1 grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={1}
                  value={newOpenings}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setNewOpenings(val);
                    setCreateErrors((prev) => ({
                      ...prev,
                      openings: validateNumberRange(val, 'Openings', 1, 500, { integer: true }),
                    }));
                  }}
                  className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                    createErrors.openings
                  )}`}
                />
                <input
                  type="date"
                  value={newDeadline}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNewDeadline(val);
                    setCreateErrors((prev) => ({
                      ...prev,
                      deadline: validateDate(val, 'Application deadline', true),
                    }));
                  }}
                  className={`w-full rounded-lg border px-2 py-2 text-sm focus:outline-none ${inputBorderClass(
                    createErrors.deadline
                  )}`}
                />
              </div>
              <FieldError message={createErrors.openings || createErrors.deadline} />
            </div>
            <div>
              <label className="block font-bold text-[#202B3C]">Min CGPA</label>
              <input
                type="number"
                step="0.1"
                min={0}
                max={10}
                value={newMinCgpa}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setNewMinCgpa(val);
                  setCreateErrors((prev) => ({
                    ...prev,
                    minCgpa: validateNumberRange(val, 'Minimum CGPA', 0, 10),
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  createErrors.minCgpa
                )}`}
              />
              <FieldError message={createErrors.minCgpa} />
            </div>
            <div>
              <label className="block font-bold text-[#202B3C]">Max Backlogs Allowed</label>
              <input
                type="number"
                min={0}
                max={10}
                value={newMaxBacklogs}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setNewMaxBacklogs(val);
                  setCreateErrors((prev) => ({
                    ...prev,
                    maxBacklogs: validateNumberRange(val, 'Max backlogs', 0, 10, {
                      integer: true,
                    }),
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  createErrors.maxBacklogs
                )}`}
              />
              <FieldError message={createErrors.maxBacklogs} />
            </div>
          </div>
          <div>
            <label className="block font-bold text-[#202B3C]">Eligible Branches</label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {(
                [
                  'Computer Engineering',
                  'Information Technology',
                  'Electronics & Telecommunication',
                  'Mechanical Engineering',
                  'Chemical Engineering',
                  'Civil Engineering',
                ] as EngineeringBranch[]
              ).map((branch) => {
                const active = newBranches.includes(branch);
                return (
                  <button
                    key={branch}
                    type="button"
                    onClick={() => {
                      const next = newBranches.includes(branch)
                        ? newBranches.filter((b) => b !== branch)
                        : [...newBranches, branch];
                      setNewBranches(next);
                      setCreateErrors((prev) => ({
                        ...prev,
                        branches:
                          next.length === 0 ? 'Select at least one eligible branch.' : undefined,
                      }));
                    }}
                    className={`rounded-md border px-2.5 py-1 font-medium transition ${
                      active
                        ? 'border-[#075A96] bg-[#EFF6FC] text-[#075A96]'
                        : 'border-[#E2E7EE] bg-white text-[#667085]'
                    }`}
                  >
                    {branch}
                  </button>
                );
              })}
            </div>
            <FieldError message={createErrors.branches} />
          </div>
          <div>
            <label className="block font-bold text-[#202B3C]">Job Description</label>
            <textarea
              rows={3}
              required
              value={newDescription}
              onChange={(e) => {
                const val = e.target.value;
                setNewDescription(val);
                setCreateErrors((prev) => ({
                  ...prev,
                  description: val
                    ? validateFreeText(val, 'Job description', { minLength: 10, maxLength: 2500 })
                    : undefined,
                }));
              }}
              placeholder="Role responsibilities, tech stack, and bond/internship terms..."
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                createErrors.description
              )}`}
            />
            <FieldError message={createErrors.description} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Create &amp; Publish Drive
            </Button>
          </div>
        </form>
      </Modal>
    </TpoLayout>
  );
};
