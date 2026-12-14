import React, { useState } from 'react';
import { CheckCircle2, Clock, ExternalLink, Eye, ShieldCheck, XCircle } from 'lucide-react';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { Company } from '@/types';
import { formatDateTime } from '@/utils/formatters';
import { validateFreeText } from '@/utils/validation';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { FieldError, inputBorderClass } from '@/components/common/FieldError';
import { Modal } from '@/components/common/Modal';
import { Tabs } from '@/components/common/Tabs';
import { TpoLayout } from './TpoLayout';

export const TpoCompaniesPage: React.FC<{ initialTab?: 'queue' | 'all' }> = ({
  initialTab = 'all',
}) => {
  const { dataset, reviewCompanyVerification } = useDemoData();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'all' | 'pending' | 'verified' | 'rejected'>(
    initialTab === 'queue' ? 'pending' : 'all'
  );
  const [selected, setSelected] = useState<Company | null>(null);
  const [notes, setNotes] = useState('');
  const [notesError, setNotesError] = useState<string | undefined>();

  const openCompanyModal = (company: Company) => {
    setSelected(company);
    setNotesError(undefined);
    setNotes(
      company.verificationStatus === 'Pending'
        ? 'Verified corporate domain, HR authorization, and compensation structure for AY 2026–27.'
        : ''
    );
  };

  const handleDecision = (decision: 'Verified' | 'Rejected') => {
    if (!selected) return;
    const err = validateFreeText(notes, 'Review notes', {
      required: decision === 'Rejected',
      minLength: 5,
      maxLength: 500,
    });
    setNotesError(err);
    if (err) {
      showToast('Invalid review notes', 'warning', err);
      return;
    }
    try {
      reviewCompanyVerification(selected.id, decision, notes.trim() || 'Reviewed by MITAOE TPO.');
      showToast(
        `Company ${decision}`,
        decision === 'Verified' ? 'success' : 'info',
        `${selected.name} marked ${decision}.`
      );
      setSelected(null);
    } catch (err) {
      showToast('Error', 'error', err instanceof Error ? err.message : 'Unable to review');
    }
  };

  const filtered = dataset.companies.filter((c) => {
    if (tab === 'pending')
      return c.verificationStatus === 'Pending' || c.verificationStatus === 'Not Submitted';
    if (tab === 'verified') return c.verificationStatus === 'Verified';
    if (tab === 'rejected') return c.verificationStatus === 'Rejected';
    return true;
  });

  return (
    <TpoLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-extrabold text-[#141D49] sm:text-2xl">
            {initialTab === 'queue' ? 'Company Verification Queue' : 'Registered Companies'}
          </h1>
          <p className="text-xs text-slate-500">
            Review recruiter submissions, verify corporate legitimacy, and record verification history.
          </p>
        </div>

        <Tabs
          activeTab={tab}
          onChange={(t) => setTab(t as typeof tab)}
          tabs={[
            { id: 'all', label: 'All Companies', count: dataset.companies.length },
            {
              id: 'pending',
              label: 'Needs Verification',
              count: dataset.companies.filter(
                (c) => c.verificationStatus === 'Pending' || c.verificationStatus === 'Not Submitted'
              ).length,
            },
            {
              id: 'verified',
              label: 'Verified',
              count: dataset.companies.filter((c) => c.verificationStatus === 'Verified').length,
            },
            {
              id: 'rejected',
              label: 'Rejected',
              count: dataset.companies.filter((c) => c.verificationStatus === 'Rejected').length,
            },
          ]}
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((comp) => {
            const driveCount = dataset.drives.filter((d) => d.companyId === comp.id).length;
            return (
              <Card key={comp.id} className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <img
                        src={comp.logoUrl || '/img/companies/company-placeholder.png'}
                        alt={comp.name}
                        className="h-12 w-12 rounded-xl border border-slate-200 bg-white p-1 object-contain"
                      />
                      <div>
                        <h3 className="text-base font-bold text-[#141D49]">{comp.name}</h3>
                        <p className="text-xs text-slate-500">{comp.industry}</p>
                      </div>
                    </div>
                    <Badge status={comp.verificationStatus}>{comp.verificationStatus}</Badge>
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs text-slate-600">{comp.description}</p>

                  <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs space-y-1 border border-slate-200/80">
                    <p>
                      <span className="text-slate-500">HR Lead:</span>{' '}
                      <strong className="text-slate-800">{comp.hrLeadName}</strong> ({comp.contactEmail})
                    </p>
                    <p>
                      <span className="text-slate-500">HQ:</span> {comp.headquarters} •{' '}
                      <strong>{driveCount}</strong> drives
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <Button variant="outline" size="xs" onClick={() => openCompanyModal(comp)}>
                    <Eye className="h-3.5 w-3.5" /> Inspect &amp; History
                  </Button>
                  {comp.verificationStatus !== 'Verified' && (
                    <Button variant="primary" size="xs" onClick={() => openCompanyModal(comp)}>
                      <ShieldCheck className="h-3.5 w-3.5" /> Review Verification
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Company Review Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || ''}
        subtitle={selected ? `${selected.industry} • ${selected.headquarters}` : ''}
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
                  onClick={() => handleDecision('Rejected')}
                >
                  <XCircle className="h-4 w-4" /> Reject
                </Button>
                <Button
                  variant="success"
                  size="sm"
                  onClick={() => handleDecision('Verified')}
                >
                  <CheckCircle2 className="h-4 w-4" /> Verify Company
                </Button>
              </div>
            </div>
          )
        }
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3.5 border border-slate-200">
              <div>
                <span className="text-slate-500">Current Verification Status</span>
                <div className="mt-1">
                  <Badge status={selected.verificationStatus}>{selected.verificationStatus}</Badge>
                </div>
              </div>
              <div>
                <span className="text-slate-500">Corporate Website</span>
                <p className="mt-1">
                  <a
                    href={selected.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#095395] hover:underline"
                  >
                    {selected.website} <ExternalLink className="h-3 w-3" />
                  </a>
                </p>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-800">TPO Verification Review Notes</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => {
                  const val = e.target.value;
                  setNotes(val);
                  setNotesError(
                    val.trim()
                      ? validateFreeText(val, 'Review notes', {
                          required: false,
                          minLength: 5,
                          maxLength: 500,
                        })
                      : undefined
                  );
                }}
                placeholder="Enter verification approval notes or rejection reasons..."
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  notesError
                )}`}
              />
              <FieldError message={notesError} />
            </div>

            <div>
              <p className="font-bold uppercase tracking-wider text-slate-500">
                Verification History
              </p>
              <div className="mt-2 space-y-2">
                {selected.verificationHistory.map((h) => (
                  <div
                    key={h.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-2.5"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge status={h.status}>{h.status}</Badge>
                        <span className="font-bold text-slate-800">{h.reviewedBy}</span>
                      </div>
                      <p className="mt-1 text-slate-600">{h.notes}</p>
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
    </TpoLayout>
  );
};
