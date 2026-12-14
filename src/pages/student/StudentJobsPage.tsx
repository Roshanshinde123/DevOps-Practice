import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { mockDriveService } from '@/services/mockDriveService';
import { Drive } from '@/types';
import { formatDate } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { Tabs } from '@/components/common/Tabs';
import { StudentLayout } from './StudentLayout';

export const StudentJobsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, applyForDrive } = useDemoData();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const student = dataset.students.find((s) => s.userId === currentUser?.id);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'deadline' | 'package' | 'cgpa'>('package');
  const [selectedDrive, setSelectedDrive] = useState<Drive | null>(null);
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');

  const publishedDrives = useMemo(
    () => dataset.drives.filter((d) => d.status === 'Published'),
    [dataset.drives]
  );

  // Support deep-linking ?driveId=...
  useEffect(() => {
    const qDriveId = searchParams.get('driveId');
    if (qDriveId) {
      const match = publishedDrives.find((d) => d.id === qDriveId);
      if (match) setSelectedDrive(match);
    }
  }, [searchParams, publishedDrives]);

  useEffect(() => {
    if (student && !selectedResumeId) {
      const primary = student.resumes.find((r) => r.isPrimary) ?? student.resumes[0];
      if (primary) setSelectedResumeId(primary.id);
    }
  }, [student, selectedResumeId]);

  if (!student) return null;

  const studentApps = dataset.applications.filter((a) => a.studentId === student.id);

  const enrichedDrives = publishedDrives.map((drive) => {
    const company = dataset.companies.find((c) => c.id === drive.companyId);
    const eligibility = mockDriveService.evaluateEligibility(student, drive);
    const existingApp = studentApps.find(
      (a) => a.driveId === drive.id && a.status !== 'Withdrawn'
    );
    return { drive, company, eligibility, existingApp };
  });

  const filteredDrives = enrichedDrives
    .filter(({ drive, company, eligibility }) => {
      if (activeTab === 'jobs' && drive.jobType !== 'Full-Time') return false;
      if (activeTab === 'internships' && drive.jobType === 'Full-Time') return false;
      if (activeTab === 'eligible' && !eligibility.isEligible) return false;
      if (activeTab === 'ineligible' && eligibility.isEligible) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${drive.jobTitle} ${company?.name ?? ''} ${drive.location} ${drive.requiredSkills.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'package') return b.drive.packageLpa - a.drive.packageLpa;
      if (sortBy === 'cgpa') return a.drive.minimumCgpa - b.drive.minimumCgpa;
      return a.drive.applicationDeadline.localeCompare(b.drive.applicationDeadline);
    });

  const handleApply = (drive: Drive) => {
    try {
      applyForDrive(student.id, drive.id, selectedResumeId || undefined);
      showToast('Application submitted', 'success', `Applied to ${drive.jobTitle}`);
      setSelectedDrive(null);
      setSearchParams({});
    } catch (err) {
      showToast(
        'Cannot submit application',
        'error',
        err instanceof Error ? err.message : 'Application failed'
      );
    }
  };

  const selectedCompany = selectedDrive
    ? dataset.companies.find((c) => c.id === selectedDrive.companyId)
    : null;
  const selectedElig = selectedDrive
    ? mockDriveService.evaluateEligibility(student, selectedDrive)
    : null;
  const selectedExistingApp = selectedDrive
    ? studentApps.find((a) => a.driveId === selectedDrive.id && a.status !== 'Withdrawn')
    : null;

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-extrabold text-[#141D49] sm:text-2xl">
            Jobs, Internships &amp; Eligibility Checker
          </h1>
          <p className="text-xs text-slate-500">
            Open published campus drives with live CGPA, branch, backlog, and graduation-year verification.
          </p>
        </div>

        <Tabs
          activeTab={activeTab}
          onChange={setActiveTab}
          tabs={[
            { id: 'all', label: 'All Opportunities', count: enrichedDrives.length },
            {
              id: 'jobs',
              label: 'Jobs',
              count: enrichedDrives.filter((e) => e.drive.jobType === 'Full-Time').length,
            },
            {
              id: 'internships',
              label: 'Internships',
              count: enrichedDrives.filter((e) => e.drive.jobType !== 'Full-Time').length,
            },
            {
              id: 'eligible',
              label: 'Eligible',
              count: enrichedDrives.filter((e) => e.eligibility.isEligible).length,
            },
            {
              id: 'ineligible',
              label: 'Not Eligible',
              count: enrichedDrives.filter((e) => !e.eligibility.isEligible).length,
            },
          ]}
        />

        <SearchFilterBar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search by role, company, location, or skill..."
          filters={[
            {
              id: 'sort',
              label: 'Sort drives',
              value: sortBy,
              onChange: (v) => setSortBy(v as 'deadline' | 'package' | 'cgpa'),
              options: [
                { label: 'Sort: Highest Package', value: 'package' },
                { label: 'Sort: Earliest Deadline', value: 'deadline' },
                { label: 'Sort: Lowest Min CGPA', value: 'cgpa' },
              ],
            },
          ]}
        />

        {filteredDrives.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Briefcase className="h-6 w-6" />}
              title="No matching opportunities"
              message="No open published drives match your current tab or search filters."
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredDrives.map(({ drive, company, eligibility, existingApp }) => (
              <Card key={drive.id} className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <img
                        src={company?.logoUrl || '/img/companies/company-placeholder.png'}
                        alt={company?.name || 'Company'}
                        className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 bg-white object-contain p-1"
                      />
                      <div>
                        <h3 className="text-base font-bold text-[#141D49]">{drive.jobTitle}</h3>
                        <p className="text-xs font-semibold text-slate-600">{company?.name}</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          <Badge tone="navy">{drive.jobType}</Badge>
                          <Badge status={eligibility.status}>
                            {eligibility.status === 'ELIGIBLE'
                              ? 'Eligible'
                              : eligibility.status === 'VERIFICATION_REQUIRED'
                                ? 'Verification Required'
                                : 'Not Eligible'}
                          </Badge>
                          {existingApp && <Badge tone="brand">Applied ({existingApp.status})</Badge>}
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {drive.jobDescription}
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-3 text-xs">
                    <div>
                      <span className="text-slate-500">Package:</span>{' '}
                      <strong className="text-[#141D49]">{drive.packageLabel}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Location:</span>{' '}
                      <strong className="text-slate-800">{drive.location}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Min CGPA:</span>{' '}
                      <strong className="text-slate-800">{drive.minimumCgpa}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Max Backlogs:</span>{' '}
                      <strong className="text-slate-800">{drive.maximumBacklogs}</strong>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-500">Branches:</span>{' '}
                      <strong className="text-slate-800">
                        {drive.eligibleBranches.join(', ')}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Batch:</span>{' '}
                      <strong className="text-slate-800">{drive.graduationYear}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Deadline:</span>{' '}
                      <strong className="text-slate-800">
                        {formatDate(drive.applicationDeadline)}
                      </strong>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {drive.requiredSkills.map((sk) => (
                      <span
                        key={sk}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedDrive(drive)}
                  >
                    Details &amp; Eligibility Check
                  </Button>
                  {existingApp ? (
                    <Badge tone="brand">Status: {existingApp.status}</Badge>
                  ) : (
                    <Button
                      variant={eligibility.isEligible ? 'primary' : 'outline'}
                      size="sm"
                      disabled={!eligibility.isEligible}
                      onClick={() => setSelectedDrive(drive)}
                    >
                      {eligibility.isEligible ? 'Apply Now' : 'Ineligible'}
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Drive Details + Criterion-by-Criterion Eligibility Checker Modal */}
      <Modal
        open={Boolean(selectedDrive)}
        onClose={() => {
          setSelectedDrive(null);
          setSearchParams({});
        }}
        title={selectedDrive?.jobTitle || ''}
        subtitle={
          selectedCompany
            ? `${selectedCompany.name} • ${selectedCompany.industry}`
            : undefined
        }
        size="lg"
        footer={
          selectedDrive && (
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                Deadline: {formatDate(selectedDrive.applicationDeadline)} • Openings:{' '}
                {selectedDrive.openings}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedDrive(null);
                    setSearchParams({});
                  }}
                >
                  Close
                </Button>
                {selectedExistingApp ? (
                  <Badge tone="brand">Already Applied ({selectedExistingApp.status})</Badge>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={!selectedElig?.isEligible}
                    onClick={() => handleApply(selectedDrive)}
                  >
                    Submit Application
                  </Button>
                )}
              </div>
            </div>
          )
        }
      >
        {selectedDrive && selectedElig && (
          <div className="space-y-5">
            {/* Company Info */}
            {selectedCompany && (
              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <img
                  src={selectedCompany.logoUrl || '/img/companies/company-placeholder.png'}
                  alt={selectedCompany.name}
                  className="h-12 w-12 rounded-lg border border-slate-200 bg-white p-1 object-contain"
                />
                <div className="text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-[#141D49]">{selectedCompany.name}</p>
                    <Badge status={selectedCompany.verificationStatus}>
                      <ShieldCheck className="h-3 w-3" /> {selectedCompany.verificationStatus}
                    </Badge>
                  </div>
                  <p className="mt-1 text-slate-600">{selectedCompany.description}</p>
                  <p className="mt-1.5 flex flex-wrap gap-3 text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {selectedCompany.headquarters}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {selectedCompany.companySize}
                    </span>
                  </p>
                </div>
              </div>
            )}

            {/* Job Details */}
            <div className="space-y-2 text-xs">
              <h4 className="text-sm font-bold text-[#141D49]">Role &amp; Selection Details</h4>
              <p className="leading-relaxed text-slate-700">{selectedDrive.jobDescription}</p>
              <div className="grid grid-cols-1 gap-2 pt-2 sm:grid-cols-3">
                <div className="rounded-lg border border-slate-200 p-2.5">
                  <span className="text-slate-500">Compensation</span>
                  <p className="font-bold text-[#141D49]">{selectedDrive.packageLabel}</p>
                </div>
                <div className="rounded-lg border border-slate-200 p-2.5">
                  <span className="text-slate-500">Job Type &amp; Mode</span>
                  <p className="font-bold text-slate-800">{selectedDrive.jobType}</p>
                </div>
                <div className="rounded-lg border border-slate-200 p-2.5">
                  <span className="text-slate-500">Selection Rounds</span>
                  <p className="font-bold text-slate-800">
                    {selectedDrive.recruitmentRounds.join(' → ')}
                  </p>
                </div>
              </div>
              {selectedDrive.instructions && (
                <p className="rounded-lg bg-amber-50 px-3 py-2 text-amber-900 border border-amber-200">
                  <strong>Instructions:</strong> {selectedDrive.instructions}
                </p>
              )}
            </div>

            {/* Eligibility Checker Breakdown */}
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[#141D49]">
                  Automated Eligibility Checker
                </h4>
                <Badge status={selectedElig.status}>
                  {selectedElig.status === 'ELIGIBLE'
                    ? 'Eligible to Apply'
                    : selectedElig.status === 'VERIFICATION_REQUIRED'
                      ? 'Verification Required'
                      : 'Not Eligible'}
                </Badge>
              </div>

              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase">
                    <tr>
                      <th className="px-3 py-2">Criterion</th>
                      <th className="px-3 py-2">Your Value</th>
                      <th className="px-3 py-2">Required Value</th>
                      <th className="px-3 py-2">Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedElig.checks.map((chk) => (
                      <tr key={chk.key}>
                        <td className="px-3 py-2 font-semibold text-slate-800">{chk.label}</td>
                        <td className="px-3 py-2 font-medium text-slate-700">{chk.studentValue}</td>
                        <td className="px-3 py-2 text-slate-600">{chk.requiredValue}</td>
                        <td className="px-3 py-2">
                          <span className="inline-flex items-center gap-1 font-bold">
                            {chk.status === 'PASS' ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700">
                                <CheckCircle2 className="h-3.5 w-3.5" /> Pass
                              </span>
                            ) : chk.status === 'VERIFICATION_REQUIRED' ? (
                              <span className="inline-flex items-center gap-1 text-amber-700">
                                <AlertTriangle className="h-3.5 w-3.5" /> Verification Required
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-rose-700">
                                <XCircle className="h-3.5 w-3.5" /> Fail
                              </span>
                            )}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {selectedElig.reasons.length > 0 && (
                <div className="mt-3 rounded-lg bg-rose-50 p-3 text-xs text-rose-800 border border-rose-200">
                  <p className="font-bold">Ineligibility Reason(s):</p>
                  <ul className="mt-1 list-disc pl-4 space-y-0.5">
                    {selectedElig.reasons.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Resume Selection if eligible and not applied */}
            {selectedElig.isEligible && !selectedExistingApp && (
              <div className="rounded-xl border border-blue-200 bg-[#EFF6FF]/60 p-4">
                <label className="block text-xs font-bold text-[#141D49]">
                  Select Resume Version for Application
                </label>
                <select
                  value={selectedResumeId}
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  {student.resumes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title} ({r.fileName}){r.isPrimary ? ' — Primary' : ''}
                    </option>
                  ))}
                </select>
                {student.resumes.length === 0 && (
                  <p className="mt-1 text-xs text-rose-600">
                    Upload at least one resume in Resume Management before applying.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </StudentLayout>
  );
};
