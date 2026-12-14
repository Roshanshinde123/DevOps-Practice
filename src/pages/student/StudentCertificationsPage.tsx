import React, { useState } from 'react';
import { Award, Edit2, ExternalLink, Eye, FileUp, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { CertificationItem } from '@/types';
import { formatDate } from '@/utils/formatters';
import {
  FieldErrors,
  hasErrors,
  validateCredentialId,
  validateDate,
  validateOrganizationText,
  validateTitleText,
  validateUrl,
} from '@/utils/validation';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { FieldError, inputBorderClass } from '@/components/common/FieldError';
import { Modal } from '@/components/common/Modal';
import { StudentLayout } from './StudentLayout';

export const StudentCertificationsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, saveStudentCertification, deleteStudentCertification } = useDemoData();
  const { showToast } = useToast();

  const student = dataset.students.find((s) => s.userId === currentUser?.id);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CertificationItem | null>(null);
  const [previewCert, setPreviewCert] = useState<CertificationItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CertificationItem | null>(null);

  const [name, setName] = useState('');
  const [issuingOrganization, setIssuingOrganization] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [credentialId, setCredentialId] = useState('');
  const [credentialUrl, setCredentialUrl] = useState('');
  const [certificateFileName, setCertificateFileName] = useState('');
  const [certificatePreviewUrl, setCertificatePreviewUrl] = useState('');
  const [errors, setErrors] = useState<
    FieldErrors<
      'name' | 'issuingOrganization' | 'credentialId' | 'issueDate' | 'expiryDate' | 'credentialUrl'
    >
  >({});

  if (!student) return null;

  const openAdd = () => {
    setEditing(null);
    setName('');
    setIssuingOrganization('');
    setIssueDate('2026-06-15');
    setExpiryDate('');
    setCredentialId('');
    setCredentialUrl('');
    setCertificateFileName('');
    setCertificatePreviewUrl('');
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (c: CertificationItem) => {
    setEditing(c);
    setName(c.name);
    setIssuingOrganization(c.issuingOrganization);
    setIssueDate(c.issueDate);
    setExpiryDate(c.expiryDate || '');
    setCredentialId(c.credentialId || '');
    setCredentialUrl(c.credentialUrl || '');
    setCertificateFileName(c.certificateFileName || '');
    setCertificatePreviewUrl(c.certificatePreviewUrl || '');
    setErrors({});
    setFormOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCertificateFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCertificatePreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FieldErrors<
      'name' | 'issuingOrganization' | 'credentialId' | 'issueDate' | 'expiryDate' | 'credentialUrl'
    > = {
      name: validateTitleText(name, 'Certificate name', { minLength: 2, maxLength: 140 }),
      issuingOrganization: validateOrganizationText(
        issuingOrganization,
        'Issuing organization',
        true
      ),
      credentialId: validateCredentialId(credentialId),
      issueDate: validateDate(issueDate, 'Issue date', true),
      expiryDate: validateDate(expiryDate, 'Expiry date', false, {
        minDate: issueDate || undefined,
      }),
      credentialUrl: validateUrl(credentialUrl, 'Verification URL', false),
    };
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      const firstErr = Object.values(nextErrors).find(Boolean);
      showToast('Please fix certification details', 'warning', firstErr);
      return;
    }
    saveStudentCertification(student.id, {
      id: editing?.id,
      name: name.trim(),
      issuingOrganization: issuingOrganization.trim(),
      issueDate,
      expiryDate: expiryDate || undefined,
      credentialId: credentialId.trim() || undefined,
      credentialUrl: credentialUrl.trim() || undefined,
      certificateFileName: certificateFileName || undefined,
      certificatePreviewUrl: certificatePreviewUrl || undefined,
    });
    setFormOpen(false);
    showToast(editing ? 'Certification updated' : 'Certification added', 'success');
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
              Certifications &amp; Credentials
            </h1>
            <p className="mt-1 text-sm text-[#667085]">
              Record verified industry certifications, credential IDs, verification links, and certificate previews.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={openAdd}>
            <Plus className="h-4 w-4" /> Add Certification
          </Button>
        </div>

        {student.certifications.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Award className="h-6 w-6" />}
              title="No certifications added yet"
              message="Add cloud, programming, or technical certifications with verification details."
              action={
                <Button variant="primary" size="sm" onClick={openAdd}>
                  <Plus className="h-4 w-4" /> Add Certification
                </Button>
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {student.certifications.map((cert) => (
              <Card key={cert.id} className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FC] text-[#075A96]">
                      <Award className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#14264B]">{cert.name}</h3>
                      <p className="text-xs font-medium text-[#667085]">
                        {cert.issuingOrganization}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    <Badge tone="navy">Issued: {formatDate(cert.issueDate)}</Badge>
                    {cert.expiryDate && (
                      <Badge tone="neutral">Expires: {formatDate(cert.expiryDate)}</Badge>
                    )}
                    {cert.credentialId && (
                      <Badge tone="brand">ID: {cert.credentialId}</Badge>
                    )}
                    {cert.certificateFileName && (
                      <Badge tone="success">File: {cert.certificateFileName}</Badge>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E7EE] pt-3">
                  <div className="flex items-center gap-3 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setPreviewCert(cert)}
                      className="inline-flex items-center gap-1 text-[#075A96] hover:underline"
                    >
                      <Eye className="h-3.5 w-3.5" /> Preview Certificate
                    </button>
                    {cert.credentialUrl && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#667085] hover:text-[#14264B]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> Verify Link
                      </a>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="xs" onClick={() => openEdit(cert)}>
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="xs" onClick={() => setDeleteTarget(cert)}>
                      <Trash2 className="h-3.5 w-3.5 text-[#D64545]" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Certification' : 'Add Certification'}
        size="md"
      >
        <form onSubmit={handleSave} noValidate className="space-y-4">
          <div>
            <label className="block text-[13px] font-semibold text-[#202B3C]">
              Certificate Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => {
                const val = e.target.value;
                setName(val);
                setErrors((prev) => ({
                  ...prev,
                  name: val
                    ? validateTitleText(val, 'Certificate name', { minLength: 2, maxLength: 140 })
                    : undefined,
                }));
              }}
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                errors.name
              )}`}
            />
            <FieldError message={errors.name} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[13px] font-semibold text-[#202B3C]">
                Issuing Organization
              </label>
              <input
                type="text"
                required
                value={issuingOrganization}
                onChange={(e) => {
                  const val = e.target.value;
                  setIssuingOrganization(val);
                  setErrors((prev) => ({
                    ...prev,
                    issuingOrganization: val
                      ? validateOrganizationText(val, 'Issuing organization', true)
                      : undefined,
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  errors.issuingOrganization
                )}`}
              />
              <FieldError message={errors.issuingOrganization} />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-[#202B3C]">
                Credential ID
              </label>
              <input
                type="text"
                value={credentialId}
                onChange={(e) => {
                  const val = e.target.value;
                  setCredentialId(val);
                  setErrors((prev) => ({
                    ...prev,
                    credentialId: val.trim() ? validateCredentialId(val) : undefined,
                  }));
                }}
                placeholder="e.g., AWS-CCP-2026-8410"
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm font-mono focus:outline-none ${inputBorderClass(
                  errors.credentialId
                )}`}
              />
              <FieldError message={errors.credentialId} />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-[#202B3C]">Issue Date</label>
              <input
                type="date"
                required
                value={issueDate}
                onChange={(e) => {
                  const val = e.target.value;
                  setIssueDate(val);
                  setErrors((prev) => ({
                    ...prev,
                    issueDate: validateDate(val, 'Issue date', true),
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  errors.issueDate
                )}`}
              />
              <FieldError message={errors.issueDate} />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-[#202B3C]">
                Expiry Date (optional)
              </label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => {
                  const val = e.target.value;
                  setExpiryDate(val);
                  setErrors((prev) => ({
                    ...prev,
                    expiryDate: val
                      ? validateDate(val, 'Expiry date', false, {
                          minDate: issueDate || undefined,
                        })
                      : undefined,
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  errors.expiryDate
                )}`}
              />
              <FieldError message={errors.expiryDate} />
            </div>
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-[#202B3C]">
              Verification URL
            </label>
            <input
              type="url"
              value={credentialUrl}
              onChange={(e) => {
                const val = e.target.value;
                setCredentialUrl(val);
                setErrors((prev) => ({
                  ...prev,
                  credentialUrl: val.trim()
                    ? validateUrl(val, 'Verification URL', false)
                    : undefined,
                }));
              }}
              placeholder="https://..."
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                errors.credentialUrl
              )}`}
            />
            <FieldError message={errors.credentialUrl} />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-[#202B3C]">
              Upload Certificate File (PNG, JPG, PDF)
            </label>
            <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#E2E7EE] bg-[#F4F6F9] px-4 py-3 text-xs font-semibold text-[#667085] hover:bg-slate-100">
              <FileUp className="h-4 w-4 text-[#075A96]" />
              <span>{certificateFileName || 'Choose certificate file'}</span>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              {editing ? 'Update Certificate' : 'Save Certificate'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(previewCert)}
        onClose={() => setPreviewCert(null)}
        title={previewCert?.name || 'Certificate Preview'}
        subtitle={`Issued by ${previewCert?.issuingOrganization || ''}`}
        size="lg"
        footer={
          <Button variant="primary" size="sm" onClick={() => setPreviewCert(null)}>
            Close
          </Button>
        }
      >
        {previewCert && (
          <div className="space-y-4">
            {previewCert.certificatePreviewUrl ? (
              previewCert.certificatePreviewUrl.startsWith('data:application/pdf') ? (
                <iframe
                  title="Certificate PDF Preview"
                  src={previewCert.certificatePreviewUrl}
                  className="h-[420px] w-full rounded-lg border border-[#E2E7EE]"
                />
              ) : (
                <img
                  src={previewCert.certificatePreviewUrl}
                  alt={previewCert.name}
                  className="max-h-[420px] w-full rounded-lg border border-[#E2E7EE] object-contain bg-[#F4F6F9]"
                />
              )
            ) : (
              <div className="rounded-xl border border-[#DCEBF8] bg-[#EFF6FC]/50 p-8 text-center">
                <Award className="mx-auto h-10 w-10 text-[#075A96]" />
                <p className="mt-2 text-xs font-bold uppercase tracking-widest text-[#075A96]">
                  Certificate Record Summary
                </p>
                <h3 className="mt-2 text-xl font-bold text-[#14264B]">{previewCert.name}</h3>
                <p className="mt-1 text-sm text-[#202B3C]">
                  Awarded to <strong>{student.name}</strong> (PRN {student.prn})
                </p>
                <p className="mt-2 text-xs text-[#667085]">
                  Issuing Organization: {previewCert.issuingOrganization} • Issued:{' '}
                  {formatDate(previewCert.issueDate)}
                  {previewCert.credentialId ? ` • Credential ID: ${previewCert.credentialId}` : ''}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteStudentCertification(student.id, deleteTarget.id);
            showToast('Certification deleted', 'info', deleteTarget.name);
          }
        }}
        title="Delete Certification"
        description={`Remove "${deleteTarget?.name}" from your profile?`}
        confirmLabel="Delete"
      />
    </StudentLayout>
  );
};
