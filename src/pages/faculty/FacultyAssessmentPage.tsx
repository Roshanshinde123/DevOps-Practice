import React, { useState } from 'react';
import { ClipboardCheck, Save } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { FacultyAssessment } from '@/types';
import { formatDateTime } from '@/utils/formatters';
import { validateFreeText } from '@/utils/validation';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardHeader } from '@/components/common/Card';
import { FieldError, inputBorderClass } from '@/components/common/FieldError';
import { FacultyLayout } from './FacultyLayout';

export const FacultyAssessmentPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, saveSkillAssessment } = useDemoData();
  const { showToast } = useToast();

  const assignedStudents = dataset.students.filter((s) =>
    s.assignedFacultyId
      ? s.assignedFacultyId === currentUser?.id
      : currentUser?.assignedBranch
      ? s.branch === currentUser.assignedBranch
      : true
  );

  const [selectedStudentId, setSelectedStudentId] = useState(
    assignedStudents[0]?.id || dataset.students[0]?.id || ''
  );
  const [readinessRating, setReadinessRating] =
    useState<FacultyAssessment['readinessRating']>('Placement Ready');
  const [technicalScore, setTechnicalScore] = useState<number>(8);
  const [comments, setComments] = useState('');
  const [commentsError, setCommentsError] = useState<string | undefined>();

  const selectedStudent = dataset.students.find((s) => s.id === selectedStudentId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;
    const err = validateFreeText(comments, 'Evaluation comments', {
      minLength: 5,
      maxLength: 1500,
    });
    setCommentsError(err);
    if (err) {
      showToast('Invalid comments', 'warning', err);
      return;
    }
    saveSkillAssessment({
      studentId: selectedStudentId,
      readinessRating,
      technicalScore,
      comments: comments.trim(),
    });
    setComments('');
    setCommentsError(undefined);
    showToast('Skill assessment saved', 'success', selectedStudent?.name);
  };

  return (
    <FacultyLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
            Student Skill &amp; Readiness Assessment
          </h1>
          <p className="text-xs text-[#667085]">
            Evaluate technical proficiency and interview readiness of department students.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader
              title="Record New Assessment"
              subtitle="Update placement readiness rating and faculty evaluation notes"
            />
            <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#202B3C]">Select Student</label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-sm"
                >
                  {dataset.students.map((stu) => (
                    <option key={stu.id} value={stu.id}>
                      {stu.name} ({stu.prn} – {stu.branch})
                    </option>
                  ))}
                </select>
              </div>

              {selectedStudent && (
                <div className="rounded-lg border border-[#E2E7EE] bg-[#F4F6F9] p-3 text-xs">
                  <p className="font-bold text-[#14264B]">
                    CGPA {selectedStudent.cgpa.toFixed(2)} • Active Backlogs:{' '}
                    {selectedStudent.activeBacklogs}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selectedStudent.skills.slice(0, 6).map((sk) => (
                      <Badge key={sk.id} tone="brand">
                        {sk.name} ({sk.proficiency})
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#202B3C]">Readiness Status</label>
                <select
                  value={readinessRating}
                  onChange={(e) =>
                    setReadinessRating(e.target.value as FacultyAssessment['readinessRating'])
                  }
                  className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-sm"
                >
                  <option value="Placement Ready">Placement Ready</option>
                  <option value="Needs Technical Prep">Needs Technical Prep</option>
                  <option value="Needs Communication Coaching">
                    Needs Communication Coaching
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#202B3C]">
                  Technical Score (1–10): <span className="text-[#075A96]">{technicalScore}/10</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={technicalScore}
                  onChange={(e) => setTechnicalScore(Number(e.target.value))}
                  className="mt-1 w-full accent-[#075A96]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#202B3C]">
                  Faculty Evaluation Comments
                </label>
                <textarea
                  rows={3}
                  required
                  value={comments}
                  onChange={(e) => {
                    const val = e.target.value;
                    setComments(val);
                    setCommentsError(
                      val
                        ? validateFreeText(val, 'Evaluation comments', {
                            minLength: 5,
                            maxLength: 1500,
                          })
                        : undefined
                    );
                  }}
                  placeholder="Highlight core CS strengths, mock interview feedback, or preparation action items..."
                  className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                    commentsError
                  )}`}
                />
                <FieldError message={commentsError} />
              </div>

              <Button type="submit" variant="primary" size="md" className="w-full">
                <Save className="h-4 w-4" /> Save Assessment
              </Button>
            </form>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader
              title={`Assessment History (${dataset.assessments.length})`}
              subtitle="Recorded department evaluations and mentoring feedback"
            />
            <div className="mt-4 space-y-3">
              {dataset.assessments.map((asmt) => {
                const stu = dataset.students.find((s) => s.id === asmt.studentId);
                return (
                  <div
                    key={asmt.id}
                    className="rounded-lg border border-[#E2E7EE] bg-white p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <ClipboardCheck className="h-4 w-4 text-[#075A96]" />
                        <p className="text-sm font-bold text-[#14264B]">{stu?.name}</p>
                        <span className="text-xs font-mono text-[#667085]">{stu?.prn}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          tone={
                            asmt.readinessRating === 'Placement Ready'
                              ? 'success'
                              : asmt.readinessRating === 'Needs Technical Prep'
                              ? 'warning'
                              : 'info'
                          }
                        >
                          {asmt.readinessRating}
                        </Badge>
                        <Badge tone="brand">{asmt.technicalScore}/10</Badge>
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-[#202B3C]">{asmt.comments}</p>
                    <p className="mt-1.5 text-[11px] text-[#667085]">
                      Assessed by {asmt.facultyName} • {formatDateTime(asmt.assessedAt)}
                    </p>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </FacultyLayout>
  );
};
