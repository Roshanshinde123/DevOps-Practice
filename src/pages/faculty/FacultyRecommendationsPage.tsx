import React, { useState } from 'react';
import { Award, Send } from 'lucide-react';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { formatDateTime } from '@/utils/formatters';
import { validateFreeText } from '@/utils/validation';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardHeader } from '@/components/common/Card';
import { FieldError, inputBorderClass } from '@/components/common/FieldError';
import { FacultyLayout } from './FacultyLayout';

export const FacultyRecommendationsPage: React.FC = () => {
  const { dataset, createRecommendation } = useDemoData();
  const { showToast } = useToast();

  const publishedDrives = dataset.drives.filter((d) => d.status === 'Published');
  const [studentId, setStudentId] = useState(dataset.students[0]?.id || '');
  const [driveId, setDriveId] = useState(publishedDrives[0]?.id || '');
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState<string | undefined>();

  const handleRecommend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) return;
    const err = validateFreeText(note, 'Endorsement justification', {
      minLength: 5,
      maxLength: 1500,
    });
    setNoteError(err);
    if (err) {
      showToast('Invalid recommendation note', 'warning', err);
      return;
    }
    createRecommendation({
      studentId,
      driveId: driveId || undefined,
      note: note.trim(),
    });
    const stu = dataset.students.find((s) => s.id === studentId);
    setNote('');
    setNoteError(undefined);
    showToast('Recommendation sent to TPO', 'success', stu?.name);
  };

  return (
    <FacultyLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
            Placement Recommendations
          </h1>
          <p className="text-xs text-[#667085]">
            Nominate eligible students for upcoming drives and share endorsements with the Training &amp; Placement Cell.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader
              title="Recommend Student"
              subtitle="Notifies the TPO Office for priority shortlist review"
            />
            <form onSubmit={handleRecommend} noValidate className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#202B3C]">Candidate Student</label>
                <select
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-sm"
                >
                  {dataset.students.map((stu) => (
                    <option key={stu.id} value={stu.id}>
                      {stu.name} (CGPA {stu.cgpa.toFixed(2)} • {stu.branch})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#202B3C]">
                  Target Drive (optional)
                </label>
                <select
                  value={driveId}
                  onChange={(e) => setDriveId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-sm"
                >
                  <option value="">General Placement Endorsement</option>
                  {publishedDrives.map((drv) => {
                    const comp = dataset.companies.find((c) => c.id === drv.companyId);
                    return (
                      <option key={drv.id} value={drv.id}>
                        {comp?.name} – {drv.jobTitle} ({drv.packageLabel})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#202B3C]">
                  Endorsement Justification
                </label>
                <textarea
                  rows={3}
                  required
                  value={note}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNote(val);
                    setNoteError(
                      val
                        ? validateFreeText(val, 'Endorsement justification', {
                            minLength: 5,
                            maxLength: 1500,
                          })
                        : undefined
                    );
                  }}
                  placeholder="Describe academic consistency, capstone achievements, or domain suitability..."
                  className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                    noteError
                  )}`}
                />
                <FieldError message={noteError} />
              </div>

              <Button type="submit" variant="primary" size="md" className="w-full">
                <Send className="h-4 w-4" /> Submit Recommendation
              </Button>
            </form>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader
              title={`Submitted Recommendations (${dataset.recommendations.length})`}
              subtitle="Track whether the TPO office has reviewed each endorsement"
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
                    className="rounded-lg border border-[#E2E7EE] bg-white p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Award className="h-4 w-4 text-[#075A96]" />
                        <div>
                          <p className="text-sm font-bold text-[#14264B]">{stu?.name}</p>
                          <p className="text-xs text-[#667085]">
                            {drv ? `${comp?.name} – ${drv.jobTitle}` : 'General Placement Pool'}
                          </p>
                        </div>
                      </div>
                      <Badge
                        tone={rec.status === 'Reviewed by TPO' ? 'success' : 'brand'}
                      >
                        {rec.status}
                      </Badge>
                    </div>
                    <p className="mt-2 text-xs text-[#202B3C]">{rec.note}</p>
                    <p className="mt-1.5 text-[11px] text-[#667085]">
                      Recommended by {rec.facultyName} • {formatDateTime(rec.createdAt)}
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
