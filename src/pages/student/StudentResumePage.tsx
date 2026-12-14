import React, { useState } from 'react';
import {
  Download,
  Eye,
  FileText,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { ResumeVersion } from '@/types';
import { formatDateTime } from '@/utils/formatters';
import { FieldErrors, hasErrors, validateTitleText } from '@/utils/validation';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardHeader } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { FieldError, inputBorderClass } from '@/components/common/FieldError';
import { Modal } from '@/components/common/Modal';
import { StudentLayout } from './StudentLayout';

export const StudentResumePage: React.FC = () => {
  const { currentUser } = useAuth();
  const {
    dataset,
    uploadStudentResume,
    setPrimaryStudentResume,
    deleteStudentResume,
  } = useDemoData();
  const { showToast } = useToast();

  const student = dataset.students.find((s) => s.userId === currentUser?.id);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [previewResume, setPreviewResume] = useState<ResumeVersion | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ResumeVersion | null>(null);

  const [title, setTitle] = useState('');
  const [targetRole, setTargetRole] = useState('Software Development Engineer');
  const [setPrimary, setSetPrimary] = useState(true);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [selectedFileSize, setSelectedFileSize] = useState('');
  const [selectedDataUrl, setSelectedDataUrl] = useState('');
  const [errors, setErrors] = useState<FieldErrors<'title' | 'targetRole'>>({});

  if (!student) return null;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      showToast('PDF file recommended', 'warning', 'Selected file will still preview locally.');
    }
    setSelectedFileName(file.name);
    setSelectedFileSize(`${Math.max(12, Math.round(file.size / 1024))} KB`);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' '));
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSelectedDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FieldErrors<'title' | 'targetRole'> = {
      title: validateTitleText(title, 'Resume version title', {
        required: true,
        minLength: 2,
        maxLength: 120,
      }),
      targetRole: validateTitleText(targetRole, 'Target role', {
        required: false,
        minLength: 2,
        maxLength: 100,
      }),
    };
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      showToast('Please fix resume details', 'warning', nextErrors.title || nextErrors.targetRole);
      return;
    }

    const finalFileName = selectedFileName || `${student.name.replace(/\s+/g, '_')}_MITAOE.pdf`;
    uploadStudentResume(student.id, {
      title: title.trim(),
      fileName: finalFileName,
      fileSizeLabel: selectedFileSize || '210 KB',
      isPrimary: setPrimary,
      targetRole: targetRole.trim() || 'Software Engineer',
      previewDataUrl: selectedDataUrl || undefined,
      summaryText: `${student.name} • ${student.branch} (CGPA ${student.cgpa.toFixed(2)}) • ${student.skills
        .map((s) => s.name)
        .join(', ')}`,
    });
    setUploadOpen(false);
    setTitle('');
    setSelectedFileName('');
    setSelectedDataUrl('');
    setErrors({});
    showToast('Resume saved locally', 'success', 'Local browser preview attached to your profile.');
  };

  const handleDownload = (resume: ResumeVersion) => {
    const blobUrl =
      resume.previewDataUrl ||
      URL.createObjectURL(
        new Blob(
          [
            `MITAOE PLACEMENT PORTAL - RESUME EXPORT\n\nCandidate: ${student.name}\nPRN: ${student.prn}\nBranch: ${student.branch}\nCGPA: ${student.cgpa.toFixed(2)}\nResume Title: ${resume.title}\n\nSummary:\n${resume.summaryText || student.bio}\n\nSkills:\n${student.skills.map((s) => `${s.name} (${s.proficiency})`).join(', ')}`,
          ],
          { type: 'text/plain;charset=utf-8' }
        )
      );

    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = resume.previewDataUrl ? resume.fileName : `${resume.fileName.replace(/\.pdf$/i, '')}_summary.txt`;
    a.click();
    showToast('Download started', 'info', 'Exported from local browser storage.');
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
              Resume Management
            </h1>
            <p className="text-xs text-[#667085]">
              Upload PDF resumes with local preview and manage your resume versions.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => setUploadOpen(true)}>
            <Upload className="h-4 w-4" /> Upload PDF Resume
          </Button>
        </div>

        <Card>
          <CardHeader
            title={`Resume Versions (${student.resumes.length})`}
            subtitle="Your primary resume is attached automatically when applying to drives"
          />

          <div className="mt-4 space-y-3">
            {student.resumes.map((res) => (
              <div
                key={res.id}
                className={`rounded-xl border p-4 transition ${
                  res.isPrimary
                    ? 'border-[#075A96] bg-[#EFF6FF]/50'
                    : 'border-[#E2E7EE] bg-white'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#14264B] text-white">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-[#14264B]">{res.title}</h3>
                        {res.isPrimary && (
                          <Badge tone="success">
                            <Star className="h-3 w-3" /> Primary
                          </Badge>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs font-mono text-slate-500">
                        {res.fileName} • {res.fileSizeLabel}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        Uploaded {formatDateTime(res.uploadedAt)}
                        {res.targetRole ? ` • Target: ${res.targetRole}` : ''}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-3">
                  <Button variant="outline" size="xs" onClick={() => setPreviewResume(res)}>
                    <Eye className="h-3.5 w-3.5" /> Preview
                  </Button>
                  <Button variant="outline" size="xs" onClick={() => handleDownload(res)}>
                    <Download className="h-3.5 w-3.5" /> Download
                  </Button>
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => {
                      setTitle(`${res.title} (Updated)`);
                      setTargetRole(res.targetRole || 'Software Development Engineer');
                      setSetPrimary(res.isPrimary);
                      setUploadOpen(true);
                    }}
                  >
                    <Upload className="h-3.5 w-3.5" /> Replace
                  </Button>
                  {!res.isPrimary && (
                    <Button
                      variant="secondary"
                      size="xs"
                      onClick={() => {
                        setPrimaryStudentResume(student.id, res.id);
                        showToast('Primary resume updated', 'success', res.title);
                      }}
                    >
                      Set as Primary
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => setDeleteTarget(res)}
                    className="ml-auto text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Upload Modal */}
      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload PDF Resume (Local Preview)"
        subtitle="Files remain locally in your browser session (not uploaded to a backend server)"
        size="md"
      >
        <form onSubmit={handleUploadSubmit} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700">Select PDF File</label>
            <label className="mt-1 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center hover:border-[#095395]">
              <Upload className="h-6 w-6 text-[#095395]" />
              <span className="mt-2 text-xs font-semibold text-slate-700">
                {selectedFileName || 'Click to choose a local PDF resume'}
              </span>
              <span className="mt-0.5 text-[11px] text-slate-400">
                {selectedFileSize || 'Previewed directly in browser via FileReader'}
              </span>
              <input type="file" accept=".pdf,application/pdf" onChange={handleFileSelect} className="hidden" />
            </label>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Resume Version Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => {
                const val = e.target.value;
                setTitle(val);
                setErrors((prev) => ({
                  ...prev,
                  title: val
                    ? validateTitleText(val, 'Resume version title', {
                        required: true,
                        minLength: 2,
                        maxLength: 120,
                      })
                    : undefined,
                }));
              }}
              placeholder="e.g., Cloud & Microservices Resume v2"
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                errors.title
              )}`}
            />
            <FieldError message={errors.title} />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Target Role</label>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => {
                const val = e.target.value;
                setTargetRole(val);
                setErrors((prev) => ({
                  ...prev,
                  targetRole: val.trim()
                    ? validateTitleText(val, 'Target role', {
                        required: false,
                        minLength: 2,
                        maxLength: 100,
                      })
                    : undefined,
                }));
              }}
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                errors.targetRole
              )}`}
            />
            <FieldError message={errors.targetRole} />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={setPrimary}
              onChange={(e) => setSetPrimary(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#095395]"
            />
            Set as Primary Resume for drive applications
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Resume Version
            </Button>
          </div>
        </form>
      </Modal>

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewResume)}
        onClose={() => setPreviewResume(null)}
        title={previewResume?.title || 'Resume Preview'}
        subtitle={previewResume?.fileName}
        size="xl"
        footer={
          <div className="flex gap-2">
            {previewResume && (
              <Button variant="outline" size="sm" onClick={() => handleDownload(previewResume)}>
                <Download className="h-4 w-4" /> Download
              </Button>
            )}
            <Button variant="primary" size="sm" onClick={() => setPreviewResume(null)}>
              Close
            </Button>
          </div>
        }
      >
        {previewResume &&
          (previewResume.previewDataUrl ? (
            <iframe
              title="Local PDF Resume Preview"
              src={previewResume.previewDataUrl}
              className="h-[520px] w-full rounded-lg border border-slate-200"
            />
          ) : (
            <div className="mx-auto max-w-2xl rounded-xl border border-slate-300 bg-white p-8 shadow-sm">
              <div className="border-b-2 border-[#14264B] pb-4">
                <h2 className="text-2xl font-extrabold text-[#14264B]">{student.name}</h2>
                <p className="text-xs font-medium text-slate-600">
                  {student.branch} • MIT Academy of Engineering, Pune • PRN {student.prn}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {student.email} • {student.phone} • CGPA: {student.cgpa.toFixed(2)}
                </p>
              </div>
              <div className="mt-4 space-y-4 text-xs text-slate-700">
                <div>
                  <h3 className="font-extrabold uppercase tracking-wider text-[#075A96]">
                    Professional Summary
                  </h3>
                  <p className="mt-1 leading-relaxed">
                    {previewResume.summaryText || student.bio}
                  </p>
                </div>
                <div>
                  <h3 className="font-extrabold uppercase tracking-wider text-[#075A96]">
                    Technical Skills
                  </h3>
                  <p className="mt-1">
                    {student.skills.map((s) => `${s.name} (${s.proficiency})`).join(' • ')}
                  </p>
                </div>
                <div>
                  <h3 className="font-extrabold uppercase tracking-wider text-[#075A96]">
                    Projects ({student.projects.length})
                  </h3>
                  <ul className="mt-1.5 space-y-2">
                    {student.projects.map((p) => (
                      <li key={p.id}>
                        <p className="font-bold text-slate-900">
                          {p.title} ({p.duration})
                        </p>
                        <p className="text-slate-600">{p.description}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <p className="mt-6 border-t border-slate-200 pt-3 text-[11px] italic text-slate-400">
                Structured preview for this resume version. Upload a PDF file above to render native browser PDF preview.
              </p>
            </div>
          ))}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteStudentResume(student.id, deleteTarget.id);
            showToast('Resume removed', 'info', deleteTarget.title);
          }
        }}
        title="Delete Resume Version"
        description={`Delete "${deleteTarget?.title}" from your resume versions?`}
        confirmLabel="Delete"
      />
    </StudentLayout>
  );
};
