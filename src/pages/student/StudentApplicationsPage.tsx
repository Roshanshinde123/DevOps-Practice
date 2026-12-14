import React, { useState } from 'react';
import { Clock, Eye, FileCheck2, RotateCcw } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { Application } from '@/types';
import { formatDate, formatDateTime } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { DataTable, TableColumn } from '@/components/common/DataTable';
import { Modal } from '@/components/common/Modal';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { Tabs } from '@/components/common/Tabs';
import { StudentLayout } from './StudentLayout';

export const StudentApplicationsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, withdrawApplication } = useDemoData();
  const { showToast } = useToast();

  const student = dataset.students.find((s) => s.userId === currentUser?.id);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [withdrawTarget, setWithdrawTarget] = useState<Application | null>(null);

  if (!student) return null;

  const myApps = dataset.applications
    .filter((a) => a.studentId === student.id)
    .sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime());

  const matchesTab = (app: Application, tab: string) => {
    if (tab === 'all') return true;
    if (tab === 'applied') return app.status === 'Applied';
    if (tab === 'under_review')
      return ['Under Review', 'Resume Screening', 'Assessment'].includes(app.status);
    if (tab === 'shortlisted')
      return ['Shortlisted', 'Technical Interview', 'HR Interview', 'Selected', 'Offer Released'].includes(
        app.status
      );
    if (tab === 'rejected') return app.status === 'Rejected';
    if (tab === 'withdrawn') return app.status === 'Withdrawn';
    return true;
  };

  const filtered = myApps.filter((app) => {
    if (!matchesTab(app, activeTab)) return false;
    if (search.trim()) {
      const comp = dataset.companies.find((c) => c.id === app.companyId);
      const drive = dataset.drives.find((d) => d.id === app.driveId);
      const hay = `${comp?.name ?? ''} ${drive?.jobTitle ?? ''} ${app.status}`.toLowerCase();
      if (!hay.includes(search.toLowerCase())) return false;
    }
    return true;
  });

  const canWithdraw = (app: Application) =>
    !['Rejected', 'Withdrawn', 'Selected', 'Offer Released'].includes(app.status);

  const columns: TableColumn<Application>[] = [
    {
      key: 'company',
      header: 'Company & Position',
      render: (app) => {
        const comp = dataset.companies.find((c) => c.id === app.companyId);
        const drive = dataset.drives.find((d) => d.id === app.driveId);
        return (
          <div className="flex items-center gap-3">
            <img
              src={comp?.logoUrl || '/img/companies/company-placeholder.png'}
              alt={comp?.name || 'Company'}
              className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-1"
            />
            <div>
              <p className="font-bold text-[#141D49]">{drive?.jobTitle || 'Drive'}</p>
              <p className="text-xs text-slate-500">
                {comp?.name} • {drive?.packageLabel}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'appliedAt',
      header: 'Applied Date',
      render: (app) => <span className="text-xs tabular-nums">{formatDate(app.appliedAt)}</span>,
    },
    {
      key: 'resume',
      header: 'Resume Snapshot',
      render: (app) => <span className="text-xs text-slate-600">{app.resumeTitleSnapshot}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (app) => <Badge status={app.status}>{app.status}</Badge>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (app) => (
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" size="xs" onClick={() => setSelectedApp(app)}>
            <Eye className="h-3.5 w-3.5" /> Details
          </Button>
          {canWithdraw(app) && (
            <Button
              variant="ghost"
              size="xs"
              className="text-rose-600 hover:bg-rose-50"
              onClick={() => setWithdrawTarget(app)}
            >
              <RotateCcw className="h-3.5 w-3.5" /> Withdraw
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-extrabold text-[#141D49] sm:text-2xl">My Applications</h1>
          <p className="text-xs text-slate-500">
            Track status progression, recruiter notes, and timeline history for all submitted applications.
          </p>
        </div>

        <Tabs
          activeTab={activeTab}
          onChange={(t) => {
            setActiveTab(t);
            setPage(1);
          }}
          tabs={[
            { id: 'all', label: 'All', count: myApps.length },
            { id: 'applied', label: 'Applied', count: myApps.filter((a) => matchesTab(a, 'applied')).length },
            { id: 'under_review', label: 'Under Review', count: myApps.filter((a) => matchesTab(a, 'under_review')).length },
            { id: 'shortlisted', label: 'Shortlisted', count: myApps.filter((a) => matchesTab(a, 'shortlisted')).length },
            { id: 'rejected', label: 'Rejected', count: myApps.filter((a) => matchesTab(a, 'rejected')).length },
            { id: 'withdrawn', label: 'Withdrawn', count: myApps.filter((a) => matchesTab(a, 'withdrawn')).length },
          ]}
        />

        <SearchFilterBar
          search={search}
          onSearchChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          searchPlaceholder="Filter by company, position, or status..."
        />

        <DataTable
          data={filtered}
          columns={columns}
          keyExtractor={(a) => a.id}
          page={page}
          pageSize={6}
          onPageChange={setPage}
          emptyTitle="No applications in this status"
          emptyMessage="Explore Jobs & Internships to apply for eligible published drives."
          mobileCardRender={(app) => {
            const comp = dataset.companies.find((c) => c.id === app.companyId);
            const drive = dataset.drives.find((d) => d.id === app.driveId);
            return (
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#141D49]">{drive?.jobTitle}</p>
                    <p className="text-xs text-slate-500">{comp?.name}</p>
                  </div>
                  <Badge status={app.status}>{app.status}</Badge>
                </div>
                <p className="text-xs text-slate-500">
                  Applied: {formatDate(app.appliedAt)} • {drive?.packageLabel}
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="xs" onClick={() => setSelectedApp(app)}>
                    View Timeline
                  </Button>
                  {canWithdraw(app) && (
                    <Button
                      variant="ghost"
                      size="xs"
                      className="text-rose-600"
                      onClick={() => setWithdrawTarget(app)}
                    >
                      Withdraw
                    </Button>
                  )}
                </div>
              </div>
            );
          }}
        />
      </div>

      {/* Application Details & History Modal */}
      <Modal
        open={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title="Application Status & History"
        subtitle={
          selectedApp
            ? `${dataset.companies.find((c) => c.id === selectedApp.companyId)?.name ?? ''} — ${
                dataset.drives.find((d) => d.id === selectedApp.driveId)?.jobTitle ?? ''
              }`
            : ''
        }
        size="md"
        footer={
          <Button variant="primary" size="sm" onClick={() => setSelectedApp(null)}>
            Close
          </Button>
        }
      >
        {selectedApp && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3.5 border border-slate-200 text-xs">
              <div>
                <p className="text-slate-500">Current Stage</p>
                <div className="mt-1">
                  <Badge status={selectedApp.status}>{selectedApp.status}</Badge>
                </div>
              </div>
              <div>
                <p className="text-slate-500">Academic Snapshot at Application</p>
                <p className="mt-1 font-bold text-slate-800">
                  CGPA {selectedApp.cgpaSnapshot.toFixed(2)} • {selectedApp.branchSnapshot} •{' '}
                  {selectedApp.backlogsSnapshot} backlogs
                </p>
              </div>
            </div>

            <div>
              <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                <FileCheck2 className="h-4 w-4 text-[#095395]" /> Status History Timeline
              </h4>
              <ol className="mt-3 space-y-3 border-l-2 border-[#095395]/25 pl-4">
                {selectedApp.statusHistory.map((h) => (
                  <li key={h.id} className="relative">
                    <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-[#095395]" />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge status={h.status}>{h.status}</Badge>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <Clock className="h-3 w-3" /> {formatDateTime(h.timestamp)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-700">{h.note}</p>
                    <p className="text-[11px] text-slate-400">Updated by {h.updatedBy}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(withdrawTarget)}
        onClose={() => setWithdrawTarget(null)}
        onConfirm={() => {
          if (withdrawTarget) {
            try {
              withdrawApplication(withdrawTarget.id);
              showToast('Application withdrawn', 'info');
            } catch (err) {
              showToast(
                'Cannot withdraw',
                'error',
                err instanceof Error ? err.message : 'Action blocked'
              );
            }
          }
        }}
        title="Withdraw Application"
        description="Are you sure you want to withdraw this application? You can track withdrawn records in the Withdrawn tab."
        confirmLabel="Confirm Withdraw"
      />
    </StudentLayout>
  );
};
