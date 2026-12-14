import React from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BarChart3, CheckCircle2, Gift, Users } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { Card, CardHeader, StatCard } from '@/components/common/Card';
import { NotificationsPanelView } from '@/pages/student/StudentNotificationsPage';
import { RecruiterLayout } from './RecruiterLayout';

export const RecruiterReportsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset } = useDemoData();

  const company = dataset.companies.find((c) => c.id === currentUser?.companyId);
  const drives = dataset.drives.filter((d) => d.companyId === currentUser?.companyId);
  const apps = dataset.applications.filter((a) => a.companyId === currentUser?.companyId);
  const offers = dataset.offers.filter((o) => o.companyId === currentUser?.companyId);

  const driveChartData = drives.map((d) => ({
    name: d.jobTitle.split(' ').slice(0, 2).join(' '),
    applicants: apps.filter((a) => a.driveId === d.id).length,
    shortlisted: apps.filter(
      (a) =>
        a.driveId === d.id &&
        ['Shortlisted', 'Technical Interview', 'HR Interview', 'Selected', 'Offer Released'].includes(
          a.status
        )
    ).length,
    offers: offers.filter((o) => o.driveId === d.id).length,
  }));

  return (
    <RecruiterLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
            Recruiter Analytics &amp; Funnel Summary
          </h1>
          <p className="text-xs text-[#667085]">
            Hiring funnel and selection metrics calculated dynamically for {company?.name}.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Total Applicants"
            value={apps.length}
            sublabel="Across all company drives"
            icon={<Users className="h-5 w-5" />}
            tone="brand"
          />
          <StatCard
            label="Shortlist Conversion"
            value={
              apps.length
                ? `${Math.round(
                    (apps.filter((a) =>
                      ['Shortlisted', 'Technical Interview', 'HR Interview', 'Selected', 'Offer Released'].includes(
                        a.status
                      )
                    ).length /
                      apps.length) *
                      100
                  )}%`
                : '0%'
            }
            sublabel="Reached interview or selection"
            icon={<BarChart3 className="h-5 w-5" />}
            tone="navy"
          />
          <StatCard
            label="Offers Accepted"
            value={`${offers.filter((o) => o.status === 'Accepted').length} / ${offers.length}`}
            sublabel="Student offer acceptance"
            icon={<Gift className="h-5 w-5" />}
            tone="success"
          />
        </div>

        <Card>
          <CardHeader
            title="Drive-wise Conversion Funnel"
            subtitle="Applications vs. Shortlisted vs. Offers Released (Sample Demo Data)"
          />
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={driveChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="applicants" name="Applicants" fill="#94A3B8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="shortlisted" name="Shortlisted" fill="#095395" radius={[4, 4, 0, 0]} />
                <Bar dataKey="offers" name="Offers" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Metrics derive directly from shared demo dataset.
          </p>
        </Card>
      </div>
    </RecruiterLayout>
  );
};

export const RecruiterNotificationsPage: React.FC = () => (
  <RecruiterLayout>
    <NotificationsPanelView />
  </RecruiterLayout>
);
