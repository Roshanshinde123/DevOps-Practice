import React, { useState } from 'react';
import { ArrowRight, Clock, XCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { Application, ApplicationStatus } from '@/types';
import { formatDateTime } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Modal } from '@/components/common/Modal';
import { RecruiterLayout } from './RecruiterLayout';

const PIPELINE_COLUMNS: Array<{
  id: string;
  label: string;
  statuses: ApplicationStatus[];
  nextStage?: ApplicationStatus;
}> = [
  { id: 'applied', label: 'Applied', statuses: ['Applied', 'Under Review'], nextStage: 'Resume Screening' },
  { id: 'screening', label: 'Resume Screening', statuses: ['Resume Screening'], nextStage: 'Assessment' },
  { id: 'assessment', label: 'Assessment', statuses: ['Assessment', 'Shortlisted'], nextStage: 'Technical Interview' },
  { id: 'tech', label: 'Technical Interview', statuses: ['Technical Interview'], nextStage: 'HR Interview' },
  { id: 'hr', label: 'HR Interview', statuses: ['HR Interview'], nextStage: 'Selected' },
  { id: 'outcome', label: 'Selected / Rejected', statuses: ['Selected', 'Rejected'] },
  { id: 'offer', label: 'Offer Released', statuses: ['Offer Released'] },
];

export const RecruiterPipelinePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, updateApplicationStatus } = useDemoData();
  const { showToast } = useToast();

  const companyDrives = dataset.drives.filter((d) => d.companyId === currentUser?.companyId);
  const [driveFilter, setDriveFilter] = useState('ALL');
  const [historyApp, setHistoryApp] = useState<Application | null>(null);

  const companyApps = dataset.applications.filter(
    (a) =>
      a.companyId === currentUser?.companyId &&
      a.status !== 'Withdrawn' &&
      (driveFilter === 'ALL' || a.driveId === driveFilter)
  );

  const moveStage = (app: Application, target: ApplicationStatus) => {
    try {
      updateApplicationStatus(app.id, target, `Pipeline stage changed to ${target}.`);
      showToast('Pipeline updated', 'success', `Moved candidate to ${target}`);
    } catch (err) {
      showToast('Update error', 'error', err instanceof Error ? err.message : 'Blocked');
    }
  };

  return (
    <RecruiterLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#141D49] sm:text-2xl">
              Visual Recruitment Pipeline
            </h1>
            <p className="text-xs text-slate-500">
              Advance shortlisted candidates through structured hiring stages with full audit history.
            </p>
          </div>
          <select
            value={driveFilter}
            onChange={(e) => setDriveFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="ALL">All Drives ({companyApps.length})</option>
            {companyDrives.map((d) => (
              <option key={d.id} value={d.id}>
                {d.jobTitle}
              </option>
            ))}
          </select>
        </div>

        {/* Horizontal Scrollable Pipeline on Desktop, Stacked Cards on Mobile */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {PIPELINE_COLUMNS.map((col) => {
            const items = companyApps.filter((a) => col.statuses.includes(a.status));
            return (
              <Card key={col.id} padding="sm" className="flex flex-col bg-slate-50/70">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#141D49]">
                    {col.label}
                  </h2>
                  <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-xs font-bold text-[#095395] tabular-nums">
                    {items.length}
                  </span>
                </div>

                <div className="mt-3 space-y-2.5 flex-1">
                  {items.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-400">No candidates</p>
                  ) : (
                    items.map((app) => {
                      const stu = dataset.students.find((s) => s.id === app.studentId);
                      const drv = dataset.drives.find((d) => d.id === app.driveId);
                      const canAdvance =
                        col.nextStage &&
                        app.status !== 'Rejected' &&
                        app.status !== 'Offer Released';
                      return (
                        <div
                          key={app.id}
                          className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-[#141D49]">
                                {stu?.name}
                              </p>
                              <p className="truncate text-[11px] text-slate-500">
                                {stu?.branch} • CGPA {app.cgpaSnapshot.toFixed(2)}
                              </p>
                              <p className="truncate text-[11px] font-medium text-[#095395]">
                                {drv?.jobTitle}
                              </p>
                            </div>
                            <Badge status={app.status}>{app.status}</Badge>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-100 pt-2">
                            <button
                              type="button"
                              onClick={() => setHistoryApp(app)}
                              className="text-[11px] font-semibold text-slate-500 hover:text-[#095395]"
                            >
                              History ({app.statusHistory.length})
                            </button>
                            <div className="flex items-center gap-1">
                              {canAdvance && col.nextStage && (
                                <Button
                                  variant="primary"
                                  size="xs"
                                  onClick={() => moveStage(app, col.nextStage!)}
                                >
                                  Move <ArrowRight className="h-3 w-3" />
                                </Button>
                              )}
                              {app.status !== 'Rejected' && app.status !== 'Offer Released' && (
                                <button
                                  type="button"
                                  onClick={() => moveStage(app, 'Rejected')}
                                  title="Reject candidate"
                                  className="rounded p-1 text-rose-600 hover:bg-rose-50"
                                >
                                  <XCircle className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <Modal
        open={Boolean(historyApp)}
        onClose={() => setHistoryApp(null)}
        title="Candidate Status History"
        subtitle={
          historyApp
            ? dataset.students.find((s) => s.id === historyApp.studentId)?.name
            : undefined
        }
        size="md"
        footer={
          <Button variant="primary" size="sm" onClick={() => setHistoryApp(null)}>
            Close
          </Button>
        }
      >
        {historyApp && (
          <ol className="space-y-3 border-l-2 border-[#095395]/25 pl-4">
            {historyApp.statusHistory.map((h) => (
              <li key={h.id} className="relative">
                <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-[#095395]" />
                <div className="flex items-center justify-between gap-2">
                  <Badge status={h.status}>{h.status}</Badge>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                    <Clock className="h-3 w-3" /> {formatDateTime(h.timestamp)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-700">{h.note}</p>
                <p className="text-[11px] text-slate-400">By {h.updatedBy}</p>
              </li>
            ))}
          </ol>
        )}
      </Modal>
    </RecruiterLayout>
  );
};
