import React, { useState } from 'react';
import { useDemoData } from '@/context/DemoDataContext';
import { mockDriveService } from '@/services/mockDriveService';
import { formatDate } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { Card, CardHeader } from '@/components/common/Card';
import { DataTable, TableColumn } from '@/components/common/DataTable';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { Tabs } from '@/components/common/Tabs';
import { Application } from '@/types';
import { TpoLayout } from './TpoLayout';

export const TpoMonitoringPage: React.FC<{ initialTab?: 'applications' | 'monitoring' }> = ({
  initialTab = 'monitoring',
}) => {
  const { dataset, reportSummary } = useDemoData();
  const [tab, setTab] = useState<'drives' | 'companies' | 'unplaced' | 'applications'>(
    initialTab === 'applications' ? 'applications' : 'drives'
  );
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const placedIds = new Set(
    dataset.offers
      .filter((o) => o.status === 'Accepted' || o.status === 'Released')
      .map((o) => o.studentId)
  );
  const unplacedStudents = dataset.students.filter((s) => !placedIds.has(s.id));

  const filteredApps = dataset.applications.filter((a) => {
    if (!search.trim()) return true;
    const stu = dataset.students.find((s) => s.id === a.studentId);
    const comp = dataset.companies.find((c) => c.id === a.companyId);
    const drv = dataset.drives.find((d) => d.id === a.driveId);
    return `${stu?.name ?? ''} ${stu?.prn ?? ''} ${comp?.name ?? ''} ${drv?.jobTitle ?? ''} ${a.status}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  const appColumns: TableColumn<Application>[] = [
    {
      key: 'student',
      header: 'Student',
      render: (a) => {
        const stu = dataset.students.find((s) => s.id === a.studentId);
        return (
          <div>
            <p className="font-bold text-[#141D49]">{stu?.name}</p>
            <p className="text-[11px] text-slate-500">
              {stu?.prn} • {stu?.branch} ({a.cgpaSnapshot.toFixed(2)})
            </p>
          </div>
        );
      },
    },
    {
      key: 'drive',
      header: 'Company & Drive',
      render: (a) => {
        const comp = dataset.companies.find((c) => c.id === a.companyId);
        const drv = dataset.drives.find((d) => d.id === a.driveId);
        return (
          <div className="text-xs">
            <p className="font-semibold text-slate-800">{drv?.jobTitle}</p>
            <p className="text-slate-500">{comp?.name}</p>
          </div>
        );
      },
    },
    {
      key: 'appliedAt',
      header: 'Applied Date',
      render: (a) => <span className="text-xs tabular-nums">{formatDate(a.appliedAt)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (a) => <Badge status={a.status}>{a.status}</Badge>,
    },
  ];

  return (
    <TpoLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-extrabold text-[#141D49] sm:text-2xl">
            {initialTab === 'applications'
              ? 'Campus Applications Monitor'
              : 'Recruitment Monitoring'}
          </h1>
          <p className="text-xs text-slate-500">
            Track drive-wise eligibility vs. applications, company conversion metrics, and unplaced students.
          </p>
        </div>

        <Tabs
          activeTab={tab}
          onChange={(t) => setTab(t as typeof tab)}
          tabs={[
            { id: 'drives', label: 'Drive-wise Funnel', count: dataset.drives.length },
            { id: 'companies', label: 'Company-wise', count: reportSummary.companyStats.length },
            { id: 'applications', label: 'All Applications', count: dataset.applications.length },
            { id: 'unplaced', label: 'Not Yet Placed', count: unplacedStudents.length },
          ]}
        />

        {tab === 'drives' && (
          <Card padding="none">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Drive &amp; Company</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Eligible</th>
                    <th className="px-4 py-3">Applied</th>
                    <th className="px-4 py-3">Shortlisted</th>
                    <th className="px-4 py-3">Selected / Offer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {dataset.drives.map((drv) => {
                    const comp = dataset.companies.find((c) => c.id === drv.companyId);
                    const eligibleCount = dataset.students.filter(
                      (s) => mockDriveService.evaluateEligibility(s, drv).isEligible
                    ).length;
                    const drvApps = dataset.applications.filter((a) => a.driveId === drv.id);
                    const shortCount = drvApps.filter((a) =>
                      ['Shortlisted', 'Technical Interview', 'HR Interview', 'Selected', 'Offer Released'].includes(
                        a.status
                      )
                    ).length;
                    const selCount = drvApps.filter((a) =>
                      ['Selected', 'Offer Released'].includes(a.status)
                    ).length;
                    return (
                      <tr key={drv.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <p className="font-bold text-[#141D49]">{drv.jobTitle}</p>
                          <p className="text-slate-500">{comp?.name}</p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge status={drv.status}>{drv.status}</Badge>
                        </td>
                        <td className="px-4 py-3 font-semibold tabular-nums">{eligibleCount}</td>
                        <td className="px-4 py-3 font-semibold tabular-nums">{drvApps.length}</td>
                        <td className="px-4 py-3 font-semibold text-[#095395] tabular-nums">
                          {shortCount}
                        </td>
                        <td className="px-4 py-3 font-bold text-emerald-700 tabular-nums">
                          {selCount}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {tab === 'companies' && (
          <Card padding="none">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Company</th>
                    <th className="px-4 py-3">Verification</th>
                    <th className="px-4 py-3">Drives</th>
                    <th className="px-4 py-3">Applied</th>
                    <th className="px-4 py-3">Shortlisted</th>
                    <th className="px-4 py-3">Selected</th>
                    <th className="px-4 py-3">Offers</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {reportSummary.companyStats.map((c) => (
                    <tr key={c.companyId} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-bold text-[#141D49]">{c.companyName}</td>
                      <td className="px-4 py-3">
                        <Badge status={c.verificationStatus}>{c.verificationStatus}</Badge>
                      </td>
                      <td className="px-4 py-3 tabular-nums">{c.drivesCount}</td>
                      <td className="px-4 py-3 tabular-nums">{c.applicationsCount}</td>
                      <td className="px-4 py-3 tabular-nums text-[#095395] font-semibold">
                        {c.shortlistedCount}
                      </td>
                      <td className="px-4 py-3 tabular-nums font-semibold">{c.selectedCount}</td>
                      <td className="px-4 py-3 tabular-nums font-bold text-emerald-700">
                        {c.offersCount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {tab === 'applications' && (
          <div className="space-y-4">
            <SearchFilterBar
              search={search}
              onSearchChange={(v) => {
                setSearch(v);
                setPage(1);
              }}
              searchPlaceholder="Search student, PRN, company, or status..."
            />
            <DataTable
              data={filteredApps}
              columns={appColumns}
              keyExtractor={(a) => a.id}
              page={page}
              pageSize={8}
              onPageChange={setPage}
              mobileCardRender={(a) => {
                const stu = dataset.students.find((s) => s.id === a.studentId);
                const comp = dataset.companies.find((c) => c.id === a.companyId);
                const drv = dataset.drives.find((d) => d.id === a.driveId);
                return (
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#141D49]">{stu?.name}</p>
                        <p className="text-xs text-slate-500">
                          {comp?.name} • {drv?.jobTitle}
                        </p>
                      </div>
                      <Badge status={a.status}>{a.status}</Badge>
                    </div>
                    <p className="text-[11px] text-slate-400">Applied {formatDate(a.appliedAt)}</p>
                  </div>
                );
              }}
            />
          </div>
        )}

        {tab === 'unplaced' && (
          <Card>
            <CardHeader
              title={`Students Without Active Offer (${unplacedStudents.length})`}
              subtitle="Candidates to prioritize for upcoming placement drives and training sessions"
            />
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {unplacedStudents.map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl border border-slate-200 p-3.5 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-[#141D49]">{s.name}</p>
                    <Badge status={s.academicVerified ? 'Verified' : 'Pending'}>
                      {s.academicVerified ? 'Verified' : 'Unverified'}
                    </Badge>
                  </div>
                  <p className="text-slate-500">
                    {s.branch} • Batch {s.graduationYear}
                  </p>
                  <p className="font-semibold text-slate-700">
                    CGPA {s.cgpa.toFixed(2)} • Active Backlogs: {s.activeBacklogs}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </TpoLayout>
  );
};
