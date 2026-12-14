import React from 'react';
import { Calendar, Clock, Gift } from 'lucide-react';
import { useDemoData } from '@/context/DemoDataContext';
import { formatDate } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { Card } from '@/components/common/Card';
import { NotificationsPanelView } from '@/pages/student/StudentNotificationsPage';
import { TpoLayout } from './TpoLayout';

export const TpoInterviewsPage: React.FC = () => {
  const { dataset } = useDemoData();

  return (
    <TpoLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-extrabold text-[#141D49] sm:text-2xl">
            Campus Interview Schedule
          </h1>
          <p className="text-xs text-slate-500">
            Central view of all upcoming and completed interview rounds across partner companies.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {dataset.interviews.map((iv) => {
            const stu = dataset.students.find((s) => s.id === iv.studentId);
            const comp = dataset.companies.find((c) => c.id === iv.companyId);
            const drv = dataset.drives.find((d) => d.id === iv.driveId);
            return (
              <Card key={iv.id} className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#141D49]">{stu?.name}</h3>
                    <p className="text-xs text-slate-600">
                      {comp?.name} • {drv?.jobTitle}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge status={iv.status}>{iv.status}</Badge>
                    {iv.outcome !== 'Pending' && <Badge status={iv.outcome}>{iv.outcome}</Badge>}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 text-xs border border-slate-200/80 space-y-1">
                  <p className="font-bold text-[#095395]">{iv.roundName}</p>
                  <p className="flex items-center gap-2 text-slate-700">
                    <Calendar className="h-3.5 w-3.5 text-[#095395]" /> {formatDate(iv.date)}
                    <Clock className="ml-2 h-3.5 w-3.5 text-[#095395]" /> {iv.time} ({iv.mode})
                  </p>
                  <p className="text-slate-500 break-all">{iv.locationOrLink}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </TpoLayout>
  );
};

export const TpoOffersPage: React.FC = () => {
  const { dataset } = useDemoData();

  return (
    <TpoLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-extrabold text-[#141D49] sm:text-2xl">
            Campus Offer Registry
          </h1>
          <p className="text-xs text-slate-500">
            All offers published by verified companies and current student acceptance statuses.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {dataset.offers.map((offer) => {
            const stu = dataset.students.find((s) => s.id === offer.studentId);
            const comp = dataset.companies.find((c) => c.id === offer.companyId);
            return (
              <Card key={offer.id} className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#095395]">
                      <Gift className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#141D49]">{stu?.name}</h3>
                      <p className="text-xs text-slate-500">
                        {stu?.branch} • PRN {stu?.prn}
                      </p>
                    </div>
                  </div>
                  <Badge status={offer.status}>{offer.status}</Badge>
                </div>
                <div className="rounded-lg bg-slate-50 p-3 text-xs border border-slate-200 space-y-1">
                  <p className="font-bold text-[#095395]">
                    {comp?.name} — {offer.jobRole} ({offer.packageLabel})
                  </p>
                  <p className="text-slate-600">
                    Offer Date: {formatDate(offer.offerDate)} • Joining: {formatDate(offer.joiningDate)}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </TpoLayout>
  );
};

export const TpoNotificationsPage: React.FC = () => (
  <TpoLayout>
    <NotificationsPanelView />
  </TpoLayout>
);
