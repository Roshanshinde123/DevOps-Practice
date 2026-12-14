import React, { useMemo, useState } from 'react';
import { CheckCircle2, Save, ShieldCheck, XCircle } from 'lucide-react';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { mockDriveService } from '@/services/mockDriveService';
import { EngineeringBranch } from '@/types';
import { FieldErrors, hasErrors, validateNumberRange } from '@/utils/validation';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardHeader } from '@/components/common/Card';
import { FieldError, inputBorderClass } from '@/components/common/FieldError';
import { TpoLayout } from './TpoLayout';

const ALL_BRANCHES: EngineeringBranch[] = [
  'Computer Engineering',
  'Information Technology',
  'Electronics & Telecommunication',
  'Mechanical Engineering',
  'Chemical Engineering',
  'Civil Engineering',
];

export const TpoEligibilityPage: React.FC = () => {
  const { dataset, updateDraftDrive } = useDemoData();
  const { showToast } = useToast();

  const [selectedDriveId, setSelectedDriveId] = useState(dataset.drives[0]?.id || '');
  const selectedDrive = dataset.drives.find((d) => d.id === selectedDriveId) ?? dataset.drives[0];

  const [minCgpa, setMinCgpa] = useState<number>(selectedDrive?.minimumCgpa ?? 7.0);
  const [maxBacklogs, setMaxBacklogs] = useState<number>(selectedDrive?.maximumBacklogs ?? 0);
  const [gradYear, setGradYear] = useState<number>(selectedDrive?.graduationYear ?? 2027);
  const [branches, setBranches] = useState<EngineeringBranch[]>(
    selectedDrive?.eligibleBranches ?? []
  );
  const [errors, setErrors] = useState<
    FieldErrors<'minCgpa' | 'maxBacklogs' | 'gradYear' | 'branches'>
  >({});

  const handleDriveChange = (id: string) => {
    setSelectedDriveId(id);
    setErrors({});
    const drv = dataset.drives.find((d) => d.id === id);
    if (drv) {
      setMinCgpa(drv.minimumCgpa);
      setMaxBacklogs(drv.maximumBacklogs);
      setGradYear(drv.graduationYear);
      setBranches(drv.eligibleBranches);
    }
  };

  const handleSaveRules = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDrive) return;
    const nextErrors: FieldErrors<'minCgpa' | 'maxBacklogs' | 'gradYear' | 'branches'> = {
      minCgpa: validateNumberRange(Number(minCgpa), 'Min CGPA', 0, 10),
      maxBacklogs: validateNumberRange(Number(maxBacklogs), 'Max backlogs', 0, 10, {
        integer: true,
      }),
      gradYear: validateNumberRange(Number(gradYear), 'Batch year', 2020, 2035, {
        integer: true,
      }),
      branches: branches.length === 0 ? 'Select at least one eligible branch.' : undefined,
    };
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      const firstErr = Object.values(nextErrors).find(Boolean);
      showToast('Please fix eligibility rules', 'warning', firstErr);
      return;
    }
    updateDraftDrive(selectedDrive.id, {
      minimumCgpa: Number(minCgpa),
      maximumBacklogs: Number(maxBacklogs),
      graduationYear: Number(gradYear),
      eligibleBranches: branches,
    });
    showToast('Eligibility rules updated', 'success', selectedDrive.jobTitle);
  };

  const evaluatedStudents = useMemo(() => {
    if (!selectedDrive) return [];
    const previewDrive = {
      ...selectedDrive,
      minimumCgpa: Number(minCgpa),
      maximumBacklogs: Number(maxBacklogs),
      graduationYear: Number(gradYear),
      eligibleBranches: branches.length > 0 ? branches : selectedDrive.eligibleBranches,
    };
    return dataset.students.map((student) => ({
      student,
      result: mockDriveService.evaluateEligibility(student, previewDrive),
    }));
  }, [dataset.students, selectedDrive, minCgpa, maxBacklogs, gradYear, branches]);

  const eligibleCount = evaluatedStudents.filter((e) => e.result.isEligible).length;

  return (
    <TpoLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
            Eligibility Policy Management
          </h1>
          <p className="text-xs text-[#667085]">
            Configure per-drive CGPA cutoffs, backlog limits, and branch eligibility, and preview eligible students live.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader
              title="Drive Eligibility Rules"
              subtitle="Select any drive to inspect or update admission rules"
            />
            <form onSubmit={handleSaveRules} noValidate className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#202B3C]">Select Placement Drive</label>
                <select
                  value={selectedDrive?.id || ''}
                  onChange={(e) => handleDriveChange(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-sm"
                >
                  {dataset.drives.map((d) => {
                    const comp = dataset.companies.find((c) => c.id === d.companyId);
                    return (
                      <option key={d.id} value={d.id}>
                        {comp?.name} – {d.jobTitle} ({d.status})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-bold text-[#202B3C]">Min CGPA</label>
                  <input
                    type="number"
                    step="0.1"
                    min={0}
                    max={10}
                    value={minCgpa}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setMinCgpa(val);
                      setErrors((prev) => ({
                        ...prev,
                        minCgpa: validateNumberRange(val, 'Min CGPA', 0, 10),
                      }));
                    }}
                    className={`mt-1 w-full rounded-lg border px-2.5 py-2 text-sm focus:outline-none ${inputBorderClass(
                      errors.minCgpa
                    )}`}
                  />
                  <FieldError message={errors.minCgpa} />
                </div>
                <div>
                  <label className="block font-bold text-[#202B3C]">Max Backlogs</label>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={maxBacklogs}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setMaxBacklogs(val);
                      setErrors((prev) => ({
                        ...prev,
                        maxBacklogs: validateNumberRange(val, 'Max backlogs', 0, 10, {
                          integer: true,
                        }),
                      }));
                    }}
                    className={`mt-1 w-full rounded-lg border px-2.5 py-2 text-sm focus:outline-none ${inputBorderClass(
                      errors.maxBacklogs
                    )}`}
                  />
                  <FieldError message={errors.maxBacklogs} />
                </div>
                <div>
                  <label className="block font-bold text-[#202B3C]">Batch Year</label>
                  <input
                    type="number"
                    value={gradYear}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setGradYear(val);
                      setErrors((prev) => ({
                        ...prev,
                        gradYear: validateNumberRange(val, 'Batch year', 2020, 2035, {
                          integer: true,
                        }),
                      }));
                    }}
                    className={`mt-1 w-full rounded-lg border px-2.5 py-2 text-sm focus:outline-none ${inputBorderClass(
                      errors.gradYear
                    )}`}
                  />
                  <FieldError message={errors.gradYear} />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#202B3C]">Eligible Engineering Branches</label>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {ALL_BRANCHES.map((branch) => {
                    const active = branches.includes(branch);
                    return (
                      <button
                        key={branch}
                        type="button"
                        onClick={() => {
                          const next = branches.includes(branch)
                            ? branches.filter((b) => b !== branch)
                            : [...branches, branch];
                          setBranches(next);
                          setErrors((prev) => ({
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
                <FieldError message={errors.branches} />
              </div>

              <div className="rounded-lg border border-[#E2E7EE] bg-[#F4F6F9] p-3">
                <p className="font-bold text-[#14264B] flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#075A96]" />
                  Live Impact Preview: {eligibleCount} of {evaluatedStudents.length} students eligible
                </p>
              </div>

              <Button type="submit" variant="primary" size="md" className="w-full">
                <Save className="h-4 w-4" /> Save Eligibility Criteria
              </Button>
            </form>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader
              title={`Student Eligibility Matrix (${eligibleCount} Eligible)`}
              subtitle="Evaluated dynamically against verified academic status, CGPA, branch, and backlog rules"
            />
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E2E7EE] bg-[#F4F6F9] text-[#667085]">
                  <tr>
                    <th className="px-3 py-2.5">Student</th>
                    <th className="px-3 py-2.5">Branch</th>
                    <th className="px-3 py-2.5">CGPA</th>
                    <th className="px-3 py-2.5">Backlogs</th>
                    <th className="px-3 py-2.5">Evaluation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E7EE]">
                  {evaluatedStudents.map(({ student, result }) => (
                    <tr key={student.id}>
                      <td className="px-3 py-2.5">
                        <p className="font-bold text-[#14264B]">{student.name}</p>
                        <p className="font-mono text-[#667085]">{student.prn}</p>
                      </td>
                      <td className="px-3 py-2.5 text-[#202B3C]">{student.branch}</td>
                      <td className="px-3 py-2.5 font-bold tabular-nums">{student.cgpa.toFixed(2)}</td>
                      <td className="px-3 py-2.5 tabular-nums">{student.activeBacklogs}</td>
                      <td className="px-3 py-2.5">
                        {result.isEligible ? (
                          <Badge tone="success">
                            <CheckCircle2 className="h-3 w-3" /> Eligible
                          </Badge>
                        ) : (
                          <div>
                            <Badge tone="danger">
                              <XCircle className="h-3 w-3" /> {result.status === 'VERIFICATION_REQUIRED' ? 'Unverified' : 'Not Eligible'}
                            </Badge>
                            {result.reasons[0] && (
                              <p className="mt-1 text-[11px] text-[#667085]">{result.reasons[0]}</p>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </TpoLayout>
  );
};
