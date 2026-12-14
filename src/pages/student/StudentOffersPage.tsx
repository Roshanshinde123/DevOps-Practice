import React, { useState } from 'react';
import { Building2, Calendar, CheckCircle2, Gift, MapPin, ShieldAlert, XCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { OfferRecord } from '@/types';
import { formatDate, formatDateTime } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { StudentLayout } from './StudentLayout';

export const StudentOffersPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, respondToOffer } = useDemoData();
  const { showToast } = useToast();

  const student = dataset.students.find((s) => s.userId === currentUser?.id);
  const [confirmState, setConfirmState] = useState<{
    offer: OfferRecord;
    decision: 'Accepted' | 'Rejected';
  } | null>(null);

  if (!student) return null;

  const myOffers = dataset.offers
    .filter((o) => o.studentId === student.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleConfirmDecision = () => {
    if (!confirmState) return;
    try {
      respondToOffer(confirmState.offer.id, confirmState.decision);
      showToast(
        `Offer ${confirmState.decision}`,
        confirmState.decision === 'Accepted' ? 'success' : 'info',
        `${confirmState.offer.jobRole} (${confirmState.offer.packageLabel})`
      );
    } catch (err) {
      showToast(
        'Policy Restriction',
        'error',
        err instanceof Error ? err.message : 'Unable to update offer response.'
      );
    }
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
              Placement Offers
            </h1>
            <p className="mt-1 text-sm text-[#667085]">
              Review compensation details and record your offer acceptance or decline.
            </p>
          </div>
          <Badge tone={dataset.settings.allowMultipleOfferAcceptance ? 'success' : 'warning'}>
            Policy:{' '}
            {dataset.settings.allowMultipleOfferAcceptance
              ? 'Multiple Offers Allowed'
              : 'Single Accepted Offer Limit'}
          </Badge>
        </div>

        {!dataset.settings.allowMultipleOfferAcceptance && (
          <div className="flex items-start gap-2.5 rounded-xl border border-[#F8DFAA] bg-[#FEF6E6] p-3.5 text-xs text-[#B7791F]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <strong>MITAOE Single-Offer Policy:</strong> Students can accept one campus placement
              offer unless multiple-offer acceptance is enabled by Super Admin in System Configuration.
            </span>
          </div>
        )}

        {myOffers.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Gift className="h-6 w-6" />}
              title="No placement offers released yet"
              message="When an employer publishes an offer for your application, it appears here for your decision."
            />
          </Card>
        ) : (
          <div className="space-y-4">
            {myOffers.map((offer) => {
              const comp = dataset.companies.find((c) => c.id === offer.companyId);
              return (
                <Card key={offer.id} className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <img
                        src={comp?.logoUrl || '/img/companies/company-placeholder.png'}
                        alt={comp?.name || 'Company'}
                        className="h-12 w-12 rounded-xl border border-[#E2E7EE] bg-white p-1 object-contain"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base font-bold text-[#14264B]">{offer.jobRole}</h2>
                          <Badge status={offer.status}>{offer.status}</Badge>
                        </div>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-[#667085]">
                          <Building2 className="h-3.5 w-3.5 text-[#075A96]" /> {comp?.name}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#EFF6FC] px-4 py-2 text-right">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-[#075A96]">
                        Offered Package
                      </p>
                      <p className="text-lg font-bold text-[#14264B] tabular-nums">
                        {offer.packageLabel}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E7EE] bg-[#F4F6F9] p-4 text-xs sm:grid-cols-3">
                    <div>
                      <span className="text-[#667085]">Offer Release Date</span>
                      <p className="mt-0.5 flex items-center gap-1.5 font-bold text-[#202B3C]">
                        <Calendar className="h-3.5 w-3.5 text-[#075A96]" />
                        {formatDate(offer.offerDate)}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#667085]">Target Joining Date</span>
                      <p className="mt-0.5 font-bold text-[#202B3C]">
                        {formatDate(offer.joiningDate)}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#667085]">Work Location</span>
                      <p className="mt-0.5 flex items-center gap-1.5 font-bold text-[#202B3C]">
                        <MapPin className="h-3.5 w-3.5 text-[#075A96]" />
                        {offer.location}
                      </p>
                    </div>
                    <div className="sm:col-span-3 border-t border-[#E2E7EE] pt-2.5">
                      <span className="font-bold text-[#202B3C]">Compensation &amp; Terms: </span>
                      <span className="text-[#667085]">{offer.offerDetails}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <span className="text-xs text-[#667085]">
                      {offer.studentRespondedAt
                        ? `Decision recorded on ${formatDateTime(offer.studentRespondedAt)}`
                        : 'Awaiting your acceptance or decline decision'}
                    </span>

                    {offer.status === 'Released' && (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-[#F6C2C2] text-[#D64545] hover:bg-[#FDECEC]"
                          onClick={() => setConfirmState({ offer, decision: 'Rejected' })}
                        >
                          <XCircle className="h-4 w-4" /> Reject Offer
                        </Button>
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => setConfirmState({ offer, decision: 'Accepted' })}
                        >
                          <CheckCircle2 className="h-4 w-4" /> Accept Offer
                        </Button>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmState)}
        onClose={() => setConfirmState(null)}
        onConfirm={handleConfirmDecision}
        variant={confirmState?.decision === 'Accepted' ? 'success' : 'danger'}
        title={
          confirmState?.decision === 'Accepted' ? 'Accept Placement Offer' : 'Reject Placement Offer'
        }
        description={
          confirmState?.decision === 'Accepted'
            ? `Confirm acceptance of "${confirmState?.offer.jobRole}" (${confirmState?.offer.packageLabel})?`
            : `Are you sure you want to decline "${confirmState?.offer.jobRole}"?`
        }
        confirmLabel={
          confirmState?.decision === 'Accepted' ? 'Yes, Accept Offer' : 'Yes, Reject Offer'
        }
      />
    </StudentLayout>
  );
};
