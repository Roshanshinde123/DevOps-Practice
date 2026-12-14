import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Edit3, Save, Send, ShieldCheck, Upload, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { Company } from '@/types';
import { formatDateTime } from '@/utils/formatters';
import {
  FieldErrors,
  hasErrors,
  validateEmail,
  validateFreeText,
  validateLocation,
  validateOrganizationText,
  validatePersonName,
  validatePhone,
  validateTitleText,
  validateUrl,
} from '@/utils/validation';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardHeader } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { FieldError, inputBorderClass } from '@/components/common/FieldError';
import { RecruiterLayout } from './RecruiterLayout';

export const RecruiterCompanyPage: React.FC<{ initialFocusVerification?: boolean }> = ({
  initialFocusVerification = false,
}) => {
  const { currentUser } = useAuth();
  const { dataset, updateCompanyProfile, submitCompanyVerification } = useDemoData();
  const { showToast } = useToast();

  const company = dataset.companies.find((c) => c.id === currentUser?.companyId);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Company | null>(company ?? null);
  const [verificationNotes, setVerificationNotes] = useState(
    'AY 2026–27 Corporate registration, compensation sheet, and MITAOE campus hiring authorization attached.'
  );
  const [verificationNotesError, setVerificationNotesError] = useState<string | undefined>();
  const [errors, setErrors] = useState<FieldErrors<string>>({});
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);

  useEffect(() => {
    if (company && !editing) {
      setForm(company);
    }
  }, [company, editing]);

  if (!company || !form) {
    return (
      <RecruiterLayout>
        <Card>Company profile not found.</Card>
      </RecruiterLayout>
    );
  }

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => (prev ? { ...prev, logoUrl: reader.result as string } : prev));
        showToast('Logo preview loaded', 'info', 'Click Save Profile to apply.');
      }
    };
    reader.readAsDataURL(file);
  };

  const validateCompanyForm = (data: Company): FieldErrors<string> => ({
    name: validateOrganizationText(data.name, 'Company name', true),
    industry: validateOrganizationText(data.industry, 'Industry', true),
    website: validateUrl(data.website, 'Website', false),
    headquarters: validateLocation(data.headquarters, 'Headquarters', false),
    companySize: validateTitleText(data.companySize, 'Company size', {
      required: false,
      minLength: 2,
      maxLength: 60,
    }),
    hrLeadName: validatePersonName(data.hrLeadName, 'Lead recruiter name'),
    contactEmail: validateEmail(data.contactEmail, 'Contact email'),
    contactPhone: validatePhone(data.contactPhone, false),
    description: validateFreeText(data.description, 'Company overview', {
      required: false,
      minLength: 5,
      maxLength: 1500,
    }),
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validateCompanyForm(form);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      const firstErr = Object.values(nextErrors).find(Boolean);
      showToast('Please fix company profile errors', 'error', firstErr);
      return;
    }

    updateCompanyProfile(company.id, {
      name: form.name.trim(),
      logoUrl: form.logoUrl,
      industry: form.industry.trim(),
      description: form.description.trim(),
      website: form.website.trim(),
      headquarters: form.headquarters.trim(),
      companySize: form.companySize.trim(),
      contactEmail: form.contactEmail.trim(),
      contactPhone: form.contactPhone.trim(),
      hrLeadName: form.hrLeadName.trim(),
    });
    setErrors({});
    setEditing(false);
    showToast('Company profile saved', 'success', form.name.trim());
  };

  const handleSubmitVerification = () => {
    const noteErr = validateFreeText(verificationNotes, 'Verification notes', {
      required: false,
      minLength: 5,
      maxLength: 500,
    });
    setVerificationNotesError(noteErr);
    if (noteErr) {
      showToast('Invalid verification notes', 'warning', noteErr);
      return;
    }
    try {
      submitCompanyVerification(company.id, verificationNotes.trim());
      showToast(
        'Verification submitted to TPO',
        'success',
        'TPO will review and verify your company profile.'
      );
    } catch (err) {
      showToast(
        'Submission error',
        'error',
        err instanceof Error ? err.message : 'Unable to submit verification'
      );
    }
  };

  return (
    <RecruiterLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#141D49] sm:text-2xl">
              {initialFocusVerification ? 'Company Verification Center' : 'Company Profile & Verification'}
            </h1>
            <p className="text-xs text-slate-500">
              Maintain corporate details and complete mandatory MITAOE TPO verification before publishing drives.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {!editing ? (
              <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                <Edit3 className="h-4 w-4" /> Edit Company Profile
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setForm(company);
                    setErrors({});
                    setEditing(false);
                  }}
                >
                  <X className="h-4 w-4" /> Cancel
                </Button>
                <Button type="submit" form="company-form" variant="success" size="sm">
                  <Save className="h-4 w-4" /> Save Profile
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Verification Action Banner */}
        <Card className="border-[#D8D2C7] bg-[#F7F5F0]/90">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#172B4D]" />
                <h2 className="text-base font-bold text-[#172B4D]">
                  Corporate Verification Status:
                </h2>
                <Badge status={company.verificationStatus}>{company.verificationStatus}</Badge>
              </div>
              <p className="text-xs text-slate-600 max-w-2xl">
                {company.verificationNotes ||
                  'Verified companies can have placement drives approved and published directly by the MITAOE Placement Office.'}
              </p>
            </div>

            {company.verificationStatus !== 'Verified' && (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                {company.verificationStatus === 'Pending' ? (
                  <Badge tone="warning">Awaiting TPO Review</Badge>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      const noteErr = validateFreeText(verificationNotes, 'Verification notes', {
                        required: false,
                        minLength: 5,
                        maxLength: 500,
                      });
                      setVerificationNotesError(noteErr);
                      if (noteErr) {
                        showToast('Invalid verification notes', 'warning', noteErr);
                        return;
                      }
                      setConfirmSubmitOpen(true);
                    }}
                  >
                    <Send className="h-4 w-4" /> Submit Verification to TPO
                  </Button>
                )}
              </div>
            )}
          </div>

          {company.verificationStatus !== 'Verified' && company.verificationStatus !== 'Pending' && (
            <div className="mt-4">
              <label className="block text-xs font-bold text-slate-700">
                Verification Submission Notes for TPO
              </label>
              <input
                type="text"
                value={verificationNotes}
                onChange={(e) => {
                  const val = e.target.value;
                  setVerificationNotes(val);
                  setVerificationNotesError(
                    val.trim()
                      ? validateFreeText(val, 'Verification notes', {
                          required: false,
                          minLength: 5,
                          maxLength: 500,
                        })
                      : undefined
                  );
                }}
                className={`mt-1 w-full rounded-lg border bg-white px-3 py-2 text-xs focus:outline-none ${inputBorderClass(
                  verificationNotesError
                )}`}
              />
              <FieldError message={verificationNotesError} />
            </div>
          )}
        </Card>

        {/* Company Details Form */}
        <form id="company-form" onSubmit={handleSave} noValidate>
          <Card>
            <CardHeader
              title="Corporate & Recruiter Information"
              subtitle="Displayed to MITAOE Placement Office and eligible students on job listings"
            />

            <div className="mt-4 flex flex-wrap items-center gap-4 border-b border-slate-100 pb-4">
              <img
                src={form.logoUrl || '/img/companies/company-placeholder.png'}
                alt={form.name}
                className="h-16 w-16 rounded-xl border border-slate-200 bg-white p-1 object-contain"
              />
              <div>
                <p className="text-sm font-bold text-[#141D49]">{form.name}</p>
                <p className="text-xs text-slate-500">{form.industry}</p>
                {editing && (
                  <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                    <Upload className="h-3.5 w-3.5" /> Change Logo
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                  </label>
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-600">Company Name</label>
                <input
                  type="text"
                  disabled={!editing}
                  value={form.name}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm({ ...form, name: val });
                    setErrors((prev) => ({
                      ...prev,
                      name: val ? validateOrganizationText(val, 'Company name', true) : undefined,
                    }));
                  }}
                  className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm disabled:bg-slate-50 focus:outline-none ${inputBorderClass(
                    errors.name
                  )}`}
                />
                <FieldError message={errors.name} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Industry</label>
                <input
                  type="text"
                  disabled={!editing}
                  value={form.industry}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm({ ...form, industry: val });
                    setErrors((prev) => ({
                      ...prev,
                      industry: val ? validateOrganizationText(val, 'Industry', true) : undefined,
                    }));
                  }}
                  className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm disabled:bg-slate-50 focus:outline-none ${inputBorderClass(
                    errors.industry
                  )}`}
                />
                <FieldError message={errors.industry} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Website</label>
                <input
                  type="url"
                  disabled={!editing}
                  value={form.website}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm({ ...form, website: val });
                    setErrors((prev) => ({
                      ...prev,
                      website: val.trim() ? validateUrl(val, 'Website', false) : undefined,
                    }));
                  }}
                  className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm disabled:bg-slate-50 focus:outline-none ${inputBorderClass(
                    errors.website
                  )}`}
                />
                <FieldError message={errors.website} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Headquarters</label>
                <input
                  type="text"
                  disabled={!editing}
                  value={form.headquarters}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm({ ...form, headquarters: val });
                    setErrors((prev) => ({
                      ...prev,
                      headquarters: val.trim()
                        ? validateLocation(val, 'Headquarters', false)
                        : undefined,
                    }));
                  }}
                  className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm disabled:bg-slate-50 focus:outline-none ${inputBorderClass(
                    errors.headquarters
                  )}`}
                />
                <FieldError message={errors.headquarters} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Company Size</label>
                <input
                  type="text"
                  disabled={!editing}
                  value={form.companySize}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm({ ...form, companySize: val });
                    setErrors((prev) => ({
                      ...prev,
                      companySize: val.trim()
                        ? validateTitleText(val, 'Company size', {
                            required: false,
                            minLength: 2,
                            maxLength: 60,
                          })
                        : undefined,
                    }));
                  }}
                  className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm disabled:bg-slate-50 focus:outline-none ${inputBorderClass(
                    errors.companySize
                  )}`}
                />
                <FieldError message={errors.companySize} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Lead Recruiter Name</label>
                <input
                  type="text"
                  disabled={!editing}
                  value={form.hrLeadName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm({ ...form, hrLeadName: val });
                    setErrors((prev) => ({
                      ...prev,
                      hrLeadName: val ? validatePersonName(val, 'Lead recruiter name') : undefined,
                    }));
                  }}
                  className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm disabled:bg-slate-50 focus:outline-none ${inputBorderClass(
                    errors.hrLeadName
                  )}`}
                />
                <FieldError message={errors.hrLeadName} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Contact Email</label>
                <input
                  type="email"
                  disabled={!editing}
                  value={form.contactEmail}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm({ ...form, contactEmail: val });
                    setErrors((prev) => ({
                      ...prev,
                      contactEmail: val.trim() ? validateEmail(val, 'Contact email') : undefined,
                    }));
                  }}
                  className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm disabled:bg-slate-50 focus:outline-none ${inputBorderClass(
                    errors.contactEmail
                  )}`}
                />
                <FieldError message={errors.contactEmail} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">Contact Phone</label>
                <input
                  type="text"
                  disabled={!editing}
                  value={form.contactPhone}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm({ ...form, contactPhone: val });
                    setErrors((prev) => ({
                      ...prev,
                      contactPhone: val.trim() ? validatePhone(val, false) : undefined,
                    }));
                  }}
                  className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm disabled:bg-slate-50 focus:outline-none ${inputBorderClass(
                    errors.contactPhone
                  )}`}
                />
                <FieldError message={errors.contactPhone} />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600">Company Overview</label>
                <textarea
                  rows={3}
                  disabled={!editing}
                  value={form.description}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm({ ...form, description: val });
                    setErrors((prev) => ({
                      ...prev,
                      description: val.trim()
                        ? validateFreeText(val, 'Company overview', {
                            required: false,
                            minLength: 5,
                            maxLength: 1500,
                          })
                        : undefined,
                    }));
                  }}
                  className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm disabled:bg-slate-50 focus:outline-none ${inputBorderClass(
                    errors.description
                  )}`}
                />
                <FieldError message={errors.description} />
              </div>
            </div>
          </Card>
        </form>

        {/* Verification Audit History */}
        <Card>
          <CardHeader
            title="Verification Audit History"
            subtitle="Documented submissions and MITAOE TPO review outcomes"
          />
          <div className="mt-4 space-y-3">
            {company.verificationHistory.map((h) => (
              <div
                key={h.id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 p-3.5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge status={h.status}>{h.status}</Badge>
                    <span className="text-xs font-bold text-slate-800">{h.reviewedBy}</span>
                  </div>
                  <p className="text-xs text-slate-600">{h.notes}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 shrink-0">
                  <Clock className="h-3.5 w-3.5" /> {formatDateTime(h.timestamp)}
                </span>
              </div>
            ))}
            {company.verificationStatus === 'Verified' && (
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Company verified for drive publication.
              </div>
            )}
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmSubmitOpen}
        onClose={() => setConfirmSubmitOpen(false)}
        onConfirm={handleSubmitVerification}
        variant="primary"
        title="Submit Company Verification"
        description={`Submit ${company.name} to the MITAOE Training & Placement Office for AY 2026–27 verification?`}
        confirmLabel="Submit for Review"
      />
    </RecruiterLayout>
  );
};
