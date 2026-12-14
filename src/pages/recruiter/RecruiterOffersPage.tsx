import React, { useState } from 'react';
import { Gift, PlusCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { formatDate } from '@/utils/formatters';
import {
  FieldErrors,
  hasErrors,
  validateDate,
  validateFreeText,
  validateLocation,
  validateNumberRange,
  validatePackageLabel,
  validateTitleText,
} from '@/utils/validation';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { FieldError, inputBorderClass } from '@/components/common/FieldError';
import { Modal } from '@/components/common/Modal';
import { Tabs } from '@/components/common/Tabs';
import { RecruiterLayout } from './RecruiterLayout';

export const RecruiterOffersPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, publishOffer } = useDemoData();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'ALL' | 'Pending' | 'Released' | 'Accepted' | 'Rejected'>('ALL');
  const [modalOpen, setModalOpen] = useState(false);

  const companyOffers = dataset.offers.filter((o) => o.companyId === currentUser?.companyId);
  const existingOfferAppIds = new Set(companyOffers.map((o) => o.applicationId));

  const eligibleApplications = dataset.applications.filter(
    (a) =>
      a.companyId === currentUser?.companyId &&
      !['Rejected', 'Withdrawn'].includes(a.status) &&
      !existingOfferAppIds.has(a.id)
  );

  const [applicationId, setApplicationId] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [packageLpa, setPackageLpa] = useState(9.0);
  const [packageLabel, setPackageLabel] = useState('₹9.0 LPA');
  const [offerDate, setOfferDate] = useState('2026-12-03');
  const [joiningDate, setJoiningDate] = useState('2027-07-01');
  const [location, setLocation] = useState('Pune, Maharashtra');
  const [offerDetails, setOfferDetails] = useState(
    'Full-Time campus offer with annual variable bonus, medical coverage, and zero service bond.'
  );
  const [errors, setErrors] = useState<
    FieldErrors<
      'jobRole' | 'location' | 'packageLpa' | 'packageLabel' | 'offerDate' | 'joiningDate' | 'offerDetails'
    >
  >({});

  const openPublishModal = () => {
    const first = eligibleApplications[0];
    const firstDrive = first ? dataset.drives.find((d) => d.id === first.driveId) : null;
    setApplicationId(first?.id ?? '');
    setJobRole(firstDrive?.jobTitle ?? 'Software Engineer');
    setPackageLpa(firstDrive?.packageLpa ?? 9.0);
    setPackageLabel(firstDrive?.packageLabel ?? '₹9.0 LPA');
    setLocation(firstDrive?.location ?? 'Pune');
    setErrors({});
    setModalOpen(true);
  };

  const handleApplicationSelect = (appId: string) => {
    setApplicationId(appId);
    const app = eligibleApplications.find((a) => a.id === appId);
    const drv = app ? dataset.drives.find((d) => d.id === app.driveId) : null;
    if (drv) {
      setJobRole(drv.jobTitle);
      setPackageLpa(drv.packageLpa);
      setPackageLabel(drv.packageLabel);
      setLocation(drv.location);
    }
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicationId) {
      showToast('No eligible candidate application selected', 'warning');
      return;
    }
    const nextErrors: FieldErrors<
      'jobRole' | 'location' | 'packageLpa' | 'packageLabel' | 'offerDate' | 'joiningDate' | 'offerDetails'
    > = {
      jobRole: validateTitleText(jobRole, 'Job role', { minLength: 2, maxLength: 120 }),
      location: validateLocation(location, 'Location', true),
      packageLpa: validateNumberRange(Number(packageLpa), 'Package (LPA)', 0.5, 200),
      packageLabel: validatePackageLabel(packageLabel),
      offerDate: validateDate(offerDate, 'Offer date', true),
      joiningDate: validateDate(joiningDate, 'Joining date', true, {
        minDate: offerDate || undefined,
      }),
      offerDetails: validateFreeText(offerDetails, 'Offer terms & details', {
        minLength: 5,
        maxLength: 1500,
      }),
    };
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      const firstErr = Object.values(nextErrors).find(Boolean);
      showToast('Please fix offer details', 'warning', firstErr);
      return;
    }
    try {
      publishOffer({
        applicationId,
        jobRole: jobRole.trim(),
        packageLpa: Number(packageLpa),
        packageLabel: packageLabel.trim(),
        joiningDate,
        location: location.trim(),
        offerDate,
        offerDetails: offerDetails.trim(),
      });
      setModalOpen(false);
      showToast('Simulated offer published', 'success', 'Student notified to accept or decline.');
    } catch (err) {
      showToast('Cannot publish offer', 'error', err instanceof Error ? err.message : 'Error');
    }
  };

  const filtered =
    tab === 'ALL' ? companyOffers : companyOffers.filter((o) => o.status === tab);

  return (
    <RecruiterLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#141D49] sm:text-2xl">
              Offer Release &amp; Tracking
            </h1>
            <p className="text-xs text-slate-500">
              Issue simulated digital placement offers to selected candidates and track acceptance.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={openPublishModal}>
            <PlusCircle className="h-4 w-4" /> Publish Offer
          </Button>
        </div>

        <Tabs
          activeTab={tab}
          onChange={(t) => setTab(t as typeof tab)}
          tabs={[
            { id: 'ALL', label: 'All Offers', count: companyOffers.length },
            { id: 'Pending', label: 'Pending', count: companyOffers.filter((o) => o.status === 'Pending').length },
            { id: 'Released', label: 'Released', count: companyOffers.filter((o) => o.status === 'Released').length },
            { id: 'Accepted', label: 'Accepted', count: companyOffers.filter((o) => o.status === 'Accepted').length },
            { id: 'Rejected', label: 'Rejected', count: companyOffers.filter((o) => o.status === 'Rejected').length },
          ]}
        />

        {filtered.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Gift className="h-6 w-6" />}
              title="No offers in this status"
              message="Select a shortlisted or selected candidate to publish a simulated placement offer."
              action={
                eligibleApplications.length > 0 ? (
                  <Button variant="primary" size="sm" onClick={openPublishModal}>
                    Publish Offer
                  </Button>
                ) : undefined
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filtered.map((offer) => {
              const stu = dataset.students.find((s) => s.id === offer.studentId);
              return (
                <Card key={offer.id} className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-[#141D49]">{stu?.name}</h3>
                      <p className="text-xs text-slate-500">
                        {stu?.branch} • PRN {stu?.prn}
                      </p>
                    </div>
                    <Badge status={offer.status}>{offer.status}</Badge>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3.5 text-xs border border-slate-200 space-y-1">
                    <p className="font-bold text-[#095395]">
                      {offer.jobRole} • {offer.packageLabel}
                    </p>
                    <p className="text-slate-600">
                      Offer Date: {formatDate(offer.offerDate)} • Joining:{' '}
                      {formatDate(offer.joiningDate)}
                    </p>
                    <p className="text-slate-600">{offer.offerDetails}</p>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Release Placement Offer"
        subtitle="Updates Student Offers and TPO Placement Reports immediately"
        size="md"
      >
        <form onSubmit={handlePublish} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700">
              Select Candidate Application
            </label>
            <select
              required
              value={applicationId}
              onChange={(e) => handleApplicationSelect(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              {eligibleApplications.length === 0 && (
                <option value="">No candidate without an existing offer</option>
              )}
              {eligibleApplications.map((app) => {
                const stu = dataset.students.find((s) => s.id === app.studentId);
                const drv = dataset.drives.find((d) => d.id === app.driveId);
                return (
                  <option key={app.id} value={app.id}>
                    {stu?.name} ({stu?.prn}) — {drv?.jobTitle} [{app.status}]
                  </option>
                );
              })}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-700">Job Role</label>
              <input
                type="text"
                required
                value={jobRole}
                onChange={(e) => {
                  const val = e.target.value;
                  setJobRole(val);
                  setErrors((prev) => ({
                    ...prev,
                    jobRole: val
                      ? validateTitleText(val, 'Job role', { minLength: 2, maxLength: 120 })
                      : undefined,
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  errors.jobRole
                )}`}
              />
              <FieldError message={errors.jobRole} />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Location</label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => {
                  const val = e.target.value;
                  setLocation(val);
                  setErrors((prev) => ({
                    ...prev,
                    location: val ? validateLocation(val, 'Location', true) : undefined,
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  errors.location
                )}`}
              />
              <FieldError message={errors.location} />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Package (LPA)</label>
              <input
                type="number"
                step="0.1"
                required
                value={packageLpa}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setPackageLpa(v);
                  const lbl = `₹${v} LPA`;
                  setPackageLabel(lbl);
                  setErrors((prev) => ({
                    ...prev,
                    packageLpa: validateNumberRange(v, 'Package (LPA)', 0.5, 200),
                    packageLabel: validatePackageLabel(lbl),
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  errors.packageLpa
                )}`}
              />
              <FieldError message={errors.packageLpa} />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Display Package</label>
              <input
                type="text"
                required
                value={packageLabel}
                onChange={(e) => {
                  const val = e.target.value;
                  setPackageLabel(val);
                  setErrors((prev) => ({
                    ...prev,
                    packageLabel: val ? validatePackageLabel(val) : undefined,
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  errors.packageLabel
                )}`}
              />
              <FieldError message={errors.packageLabel} />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Offer Date</label>
              <input
                type="date"
                required
                value={offerDate}
                onChange={(e) => {
                  const val = e.target.value;
                  setOfferDate(val);
                  setErrors((prev) => ({
                    ...prev,
                    offerDate: validateDate(val, 'Offer date', true),
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  errors.offerDate
                )}`}
              />
              <FieldError message={errors.offerDate} />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Joining Date</label>
              <input
                type="date"
                required
                value={joiningDate}
                onChange={(e) => {
                  const val = e.target.value;
                  setJoiningDate(val);
                  setErrors((prev) => ({
                    ...prev,
                    joiningDate: validateDate(val, 'Joining date', true, {
                      minDate: offerDate || undefined,
                    }),
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  errors.joiningDate
                )}`}
              />
              <FieldError message={errors.joiningDate} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700">Offer Terms &amp; Details</label>
            <textarea
              rows={2}
              required
              value={offerDetails}
              onChange={(e) => {
                const val = e.target.value;
                setOfferDetails(val);
                setErrors((prev) => ({
                  ...prev,
                  offerDetails: val
                    ? validateFreeText(val, 'Offer terms & details', {
                        minLength: 5,
                        maxLength: 1500,
                      })
                    : undefined,
                }));
              }}
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                errors.offerDetails
              )}`}
            />
            <FieldError message={errors.offerDetails} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={eligibleApplications.length === 0}
            >
              Publish Simulated Offer
            </Button>
          </div>
        </form>
      </Modal>
    </RecruiterLayout>
  );
};
