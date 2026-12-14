import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Edit2, Eye, Lock, PlusCircle, Send } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { Drive } from '@/types';
import { formatDate } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { Tabs } from '@/components/common/Tabs';
import { RecruiterLayout } from './RecruiterLayout';

export const RecruiterDrivesPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, submitDriveForApproval, closeDrive } = useDemoData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState('all');
  const [viewDrive, setViewDrive] = useState<Drive | null>(null);
  const [closeTarget, setCloseTarget] = useState<Drive | null>(null);

  const companyDrives = dataset.drives.filter((d) => d.companyId === currentUser?.companyId);

  const filtered = companyDrives.filter((d) => {
    if (tab === 'all') return true;
    if (tab === 'draft') return d.status === 'Draft' || d.status === 'Changes Requested';
    if (tab === 'pending') return d.status === 'Pending Approval';
    if (tab === 'published') return d.status === 'Published';
    if (tab === 'rejected') return d.status === 'Rejected';
    if (tab === 'closed') return d.status === 'Closed';
    return true;
  });

  const handleSubmitDraft = (drive: Drive) => {
    try {
      submitDriveForApproval(drive.id);
      showToast('Submitted for approval', 'success', `${drive.jobTitle} sent to MITAOE TPO.`);
    } catch (err) {
      showToast(
        'Cannot submit drive',
        'error',
        err instanceof Error ? err.message : 'Submission error'
      );
    }
  };

  return (
    <RecruiterLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
              Manage Job Postings &amp; Drives
            </h1>
            <p className="text-xs text-[#667085]">
              View all company drives, edit details, submit drafts for TPO approval, or close open drives.
            </p>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/recruiter/create-drive')}
          >
            <PlusCircle className="h-4 w-4" /> Create Drive
          </Button>
        </div>

        <Tabs
          activeTab={tab}
          onChange={setTab}
          tabs={[
            { id: 'all', label: 'All Drives', count: companyDrives.length },
            {
              id: 'draft',
              label: 'Drafts',
              count: companyDrives.filter(
                (d) => d.status === 'Draft' || d.status === 'Changes Requested'
              ).length,
            },
            {
              id: 'pending',
              label: 'Pending Approval',
              count: companyDrives.filter((d) => d.status === 'Pending Approval').length,
            },
            {
              id: 'published',
              label: 'Published',
              count: companyDrives.filter((d) => d.status === 'Published').length,
            },
            {
              id: 'rejected',
              label: 'Rejected',
              count: companyDrives.filter((d) => d.status === 'Rejected').length,
            },
            {
              id: 'closed',
              label: 'Closed',
              count: companyDrives.filter((d) => d.status === 'Closed').length,
            },
          ]}
        />

        {filtered.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Briefcase className="h-6 w-6" />}
              title="No drives in this status"
              message="Create a new placement drive draft or adjust your status filter."
              action={
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate('/recruiter/create-drive')}
                >
                  Create Placement Drive
                </Button>
              }
            />
          </Card>
        ) : (
          <div className="space-y-4">
            {filtered.map((drive) => {
              const appCount = dataset.applications.filter((a) => a.driveId === drive.id).length;
              return (
                <Card key={drive.id} className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-[#14264B]">{drive.jobTitle}</h3>
                        <Badge status={drive.status}>{drive.status}</Badge>
                        <Badge tone="navy">{drive.jobType}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {drive.packageLabel} • {drive.location} • Openings: {drive.openings} •
                        Applicants: <strong>{appCount}</strong>
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Branches: {drive.eligibleBranches.join(', ')} • Min CGPA:{' '}
                        {drive.minimumCgpa} • Max Backlogs: {drive.maximumBacklogs} • Deadline:{' '}
                        {formatDate(drive.applicationDeadline)}
                      </p>
                      {drive.tpoReviewNotes && (
                        <p className="mt-2 rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-700 border border-slate-200">
                          <strong>TPO Review Note:</strong> {drive.tpoReviewNotes}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button variant="outline" size="xs" onClick={() => setViewDrive(drive)}>
                        <Eye className="h-3.5 w-3.5" /> View
                      </Button>
                      {drive.status !== 'Closed' && (
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() =>
                            navigate(`/recruiter/create-drive?editDriveId=${drive.id}`)
                          }
                        >
                          <Edit2 className="h-3.5 w-3.5" /> Edit
                        </Button>
                      )}
                      {(drive.status === 'Draft' || drive.status === 'Changes Requested') && (
                        <Button
                          variant="primary"
                          size="xs"
                          onClick={() => handleSubmitDraft(drive)}
                        >
                          <Send className="h-3.5 w-3.5" /> Submit for Approval
                        </Button>
                      )}
                      {drive.status === 'Published' && (
                        <Button
                          variant="outline"
                          size="xs"
                          className="border-rose-300 text-rose-700 hover:bg-rose-50"
                          onClick={() => setCloseTarget(drive)}
                        >
                          <Lock className="h-3.5 w-3.5" /> Close Drive
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* View Drive Modal */}
      <Modal
        open={Boolean(viewDrive)}
        onClose={() => setViewDrive(null)}
        title={viewDrive?.jobTitle || ''}
        subtitle={viewDrive ? `${viewDrive.jobType} • ${viewDrive.packageLabel}` : ''}
        size="lg"
        footer={
          <Button variant="primary" size="sm" onClick={() => setViewDrive(null)}>
            Close
          </Button>
        }
      >
        {viewDrive && (
          <div className="space-y-4 text-xs">
            <p className="text-sm text-slate-700">{viewDrive.jobDescription}</p>
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5 border border-slate-200">
              <div>
                <span className="text-slate-500">Status</span>
                <div className="mt-1">
                  <Badge status={viewDrive.status}>{viewDrive.status}</Badge>
                </div>
              </div>
              <div>
                <span className="text-slate-500">Eligibility</span>
                <p className="mt-1 font-bold text-slate-900">
                  CGPA ≥ {viewDrive.minimumCgpa}, Backlogs ≤ {viewDrive.maximumBacklogs}, Batch{' '}
                  {viewDrive.graduationYear}
                </p>
              </div>
              <div className="col-span-2">
                <span className="text-slate-500">Approval History</span>
                <ul className="mt-1.5 space-y-1">
                  {viewDrive.approvalHistory.map((h) => (
                    <li key={h.id} className="text-slate-700">
                      <strong>{h.action}</strong> by {h.actorName} (
                      {formatDate(h.timestamp)}){h.notes ? ` — ${h.notes}` : ''}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(closeTarget)}
        onClose={() => setCloseTarget(null)}
        onConfirm={() => {
          if (closeTarget) {
            closeDrive(closeTarget.id);
            showToast('Drive closed', 'info', closeTarget.jobTitle);
          }
        }}
        title="Close Published Drive"
        description={`Close "${closeTarget?.jobTitle}" so no further student applications are accepted?`}
        confirmLabel="Close Drive"
      />
    </RecruiterLayout>
  );
};
