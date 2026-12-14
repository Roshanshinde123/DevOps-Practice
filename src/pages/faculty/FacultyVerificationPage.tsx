import React, { useState } from 'react';
import { CheckCircle2, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { StudentProfile } from '@/types';
import { validateFreeText } from '@/utils/validation';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardHeader } from '@/components/common/Card';
import { FieldError, inputBorderClass } from '@/components/common/FieldError';
import { Modal } from '@/components/common/Modal';
import { FacultyLayout } from './FacultyLayout';

export const FacultyVerificationPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, verifyStudentAcademics } = useDemoData();
  const { showToast } = useToast();

  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'VERIFIED'>('ALL');
  const [inspectStudent, setInspectStudent] = useState<StudentProfile | null>(null);
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState<string | undefined>();

  const assignedStudents = dataset.students.filter((s) =>
    s.assignedFacultyId
      ? s.assignedFacultyId === currentUser?.id
      : currentUser?.assignedBranch
      ? s.branch === currentUser.assignedBranch
      : true
  );

  const visibleStudents = assignedStudents.filter((s) => {
    if (filter === 'PENDING') return !s.academicVerified;
    if (filter === 'VERIFIED') return s.academicVerified;
    return true;
  });

  const handleVerify = (student: StudentProfile, verified: boolean) => {
    const err = note.trim()
      ? validateFreeText(note, 'Verification note', { required: false, minLength: 3, maxLength: 500 })
      : undefined;
    setNoteError(err);
    if (err) {
      showToast('Invalid note', 'warning', err);
      return;
    }
    verifyStudentAcademics(student.id, verified, note.trim() || undefined);
    setNote('');
    setNoteError(undefined);
    setInspectStudent(null);
    showToast(
      verified ? 'Academic record verified' : 'Verification flagged as pending',
      verified ? 'success' : 'warning',
      `${student.name} (${student.prn})`
    );
  };

  return (
    <FacultyLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
              Academic Record Verification
            </h1>
            <p className="text-xs text-[#667085]">
              Verify semester SGPA, cumulative CGPA, and backlog clearances for placement eligibility.
            </p>
          </div>
          <div className="flex gap-1 rounded-lg border border-[#E2E7EE] bg-white p-1 text-xs font-semibold">
            {(['ALL', 'PENDING', 'VERIFIED'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-md px-3 py-1.5 ${
                  filter === tab ? 'bg-[#075A96] text-white' : 'text-[#667085]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <Card>
          <CardHeader
            title={`Department Academic Ledger (${visibleStudents.length})`}
            subtitle="Students cannot maintain verified status for selective drives unless academics are verified"
          />
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E2E7EE] bg-[#F4F6F9] text-[#667085]">
                <tr>
                  <th className="px-3 py-2.5">Student &amp; PRN</th>
                  <th className="px-3 py-2.5">Branch &amp; Batch</th>
                  <th className="px-3 py-2.5">Semester</th>
                  <th className="px-3 py-2.5">CGPA</th>
                  <th className="px-3 py-2.5">Active Backlogs</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E7EE]">
                {visibleStudents.map((stu) => (
                  <tr key={stu.id} className="hover:bg-[#F4F6F9]/60">
                    <td className="px-3 py-3">
                      <p className="font-bold text-[#14264B]">{stu.name}</p>
                      <p className="font-mono text-[#667085]">{stu.prn}</p>
                    </td>
                    <td className="px-3 py-3 text-[#202B3C]">
                      {stu.branch} ({stu.graduationYear})
                    </td>
                    <td className="px-3 py-3 tabular-nums">
                      Sem {stu.currentSemester}
                    </td>
                    <td className="px-3 py-3 font-bold text-[#14264B] tabular-nums">
                      {stu.cgpa.toFixed(2)}
                    </td>
                    <td className="px-3 py-3 tabular-nums">{stu.activeBacklogs}</td>
                    <td className="px-3 py-3">
                      <Badge tone={stu.academicVerified ? 'success' : 'warning'}>
                        {stu.academicVerified ? 'Verified' : 'Pending'}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => {
                            setNote('');
                            setNoteError(undefined);
                            setInspectStudent(stu);
                          }}
                        >
                          Review Marks
                        </Button>
                        {!stu.academicVerified ? (
                          <Button
                            variant="success"
                            size="xs"
                            onClick={() => handleVerify(stu, true)}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Verify
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="xs"
                            onClick={() => handleVerify(stu, false)}
                            className="text-[#D99A22]"
                          >
                            Mark Pending
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Semester Marks Review Modal */}
      <Modal
        open={Boolean(inspectStudent)}
        onClose={() => setInspectStudent(null)}
        title={`Academic Verification: ${inspectStudent?.name}`}
        subtitle={
          inspectStudent
            ? `PRN ${inspectStudent.prn} • CGPA ${inspectStudent.cgpa.toFixed(2)} • Backlogs ${inspectStudent.activeBacklogs}`
            : undefined
        }
        size="lg"
      >
        {inspectStudent && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {inspectStudent.semesterResults.map((sem) => (
                <div
                  key={sem.semester}
                  className="rounded-lg border border-[#E2E7EE] bg-[#F4F6F9] p-2.5"
                >
                  <p className="font-bold text-[#14264B]">Semester {sem.semester}</p>
                  <p className="mt-0.5 text-[#075A96] font-bold">SGPA: {sem.sgpa.toFixed(2)}</p>
                  <p className="text-[#667085]">{sem.status}</p>
                </div>
              ))}
            </div>

            <div>
              <label className="block font-semibold text-[#202B3C]">
                Faculty Verification Note (optional)
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => {
                  const val = e.target.value;
                  setNote(val);
                  setNoteError(
                    val.trim()
                      ? validateFreeText(val, 'Verification note', {
                          required: false,
                          minLength: 3,
                          maxLength: 500,
                        })
                      : undefined
                  );
                }}
                placeholder="e.g., Verified against MITAOE ERP Sem 1-6 mark sheets."
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-xs focus:outline-none ${inputBorderClass(
                  noteError
                )}`}
              />
              <FieldError message={noteError} />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleVerify(inspectStudent, false)}
              >
                <ShieldAlert className="h-4 w-4 text-[#D99A22]" /> Flag Pending
              </Button>
              <Button
                variant="success"
                size="sm"
                onClick={() => handleVerify(inspectStudent, true)}
              >
                <ShieldCheck className="h-4 w-4" /> Approve &amp; Verify Record
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </FacultyLayout>
  );
};
