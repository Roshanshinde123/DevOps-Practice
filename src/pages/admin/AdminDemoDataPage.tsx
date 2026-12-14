import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  CheckCircle2,
  DatabaseBackup,
  LogOut,
  Power,
  RotateCcw,
  Settings,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { AccountStatus } from '@/types';
import { formatDateTime } from '@/utils/formatters';
import { validateAcademicCycle } from '@/utils/validation';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardHeader } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { FieldError, inputBorderClass } from '@/components/common/FieldError';
import { AuditLogsView } from '@/pages/tpo/TpoAuditLogsPage';
import { NotificationsPanelView } from '@/pages/student/StudentNotificationsPage';
import { AdminLayout } from './AdminLayout';

export const AdminCompaniesPage: React.FC = () => {
  const { dataset, updateCompanyProfile, reviewCompanyVerification, updateUserStatus } =
    useDemoData();
  const { showToast } = useToast();

  const toggleCompanyAccount = (companyId: string, current: AccountStatus, name: string) => {
    const next = current === 'Active' ? 'Inactive' : 'Active';
    updateCompanyProfile(companyId, { accountStatus: next });
    showToast(`Company account ${next}`, next === 'Active' ? 'success' : 'warning', name);
  };

  const approveCompanyRegistration = (
    companyId: string,
    recruiterUserId: string,
    name: string
  ) => {
    reviewCompanyVerification(companyId, 'Verified', 'Approved by Super Admin after corporate review.');
    updateCompanyProfile(companyId, { accountStatus: 'Active' });
    const recUser = dataset.users.find((u) => u.id === recruiterUserId);
    if (recUser && recUser.status !== 'Active') {
      updateUserStatus(recUser.id, 'Active');
    }
    showToast('Company registration approved', 'success', `${name} and recruiter account activated.`);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
            Company &amp; Registration Management
          </h1>
          <p className="text-xs text-[#667085]">
            Review pending company registration requests, verify corporate partners, and manage recruiter account statuses.
          </p>
        </div>

        <Card padding="none">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Company</th>
                  <th className="px-4 py-3">Recruiter</th>
                  <th className="px-4 py-3">Verification</th>
                  <th className="px-4 py-3">Drives</th>
                  <th className="px-4 py-3">Account</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {dataset.companies.map((c) => {
                  const rec = dataset.users.find((u) => u.id === c.recruiterUserId);
                  const drivesCount = dataset.drives.filter((d) => d.companyId === c.id).length;
                  return (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <p className="font-bold text-[#141D49]">{c.name}</p>
                        <p className="text-slate-500">{c.industry}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-800">{rec?.name ?? c.hrLeadName}</p>
                        <p className="font-mono text-[11px] text-slate-500">{rec?.email ?? c.contactEmail}</p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge status={c.verificationStatus}>{c.verificationStatus}</Badge>
                      </td>
                      <td className="px-4 py-3 font-bold tabular-nums">{drivesCount}</td>
                      <td className="px-4 py-3">
                        <Badge status={c.accountStatus}>{c.accountStatus}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                          {c.verificationStatus === 'Pending' && (
                            <Button
                              variant="primary"
                              size="xs"
                              onClick={() =>
                                approveCompanyRegistration(c.id, c.recruiterUserId, c.name)
                              }
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                            </Button>
                          )}
                          <Button
                            variant={c.accountStatus === 'Active' ? 'outline' : 'success'}
                            size="xs"
                            onClick={() => toggleCompanyAccount(c.id, c.accountStatus, c.name)}
                          >
                            <Power className="h-3.5 w-3.5" />
                            {c.accountStatus === 'Active' ? 'Suspend' : 'Activate'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
};

export const AdminActivityPage: React.FC = () => {
  const { dataset } = useDemoData();

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-extrabold text-[#141D49] sm:text-2xl">
            System Activity Monitor
          </h1>
          <p className="text-xs text-slate-500">
            Simulated login events, account updates, company registrations, and administrative actions.
          </p>
        </div>

        <Card>
          <div className="divide-y divide-slate-100">
            {dataset.systemActivities.map((act) => (
              <div key={act.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="flex items-start gap-3">
                  <Activity className="mt-0.5 h-4 w-4 shrink-0 text-[#095395]" />
                  <div className="text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#141D49]">{act.actorName}</span>
                      <Badge status={act.actorRole}>{act.actorRole}</Badge>
                      <Badge tone="neutral">{act.eventType}</Badge>
                    </div>
                    <p className="mt-1 text-slate-700">{act.summary}</p>
                  </div>
                </div>
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {formatDateTime(act.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
};

export const AdminAuditLogsPage: React.FC = () => (
  <AdminLayout>
    <AuditLogsView />
  </AdminLayout>
);

export const AdminDemoDataPage: React.FC<{ initialFocus?: 'data' | 'settings' }> = ({
  initialFocus = 'settings',
}) => {
  const { dataset, resetDemoData, clearDemoSessionAndData, updateDemoSettings } = useDemoData();
  const { refreshAuth } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [clearSessionOpen, setClearSessionOpen] = useState(false);
  const [academicCycle, setAcademicCycle] = useState(dataset.settings.academicCycle);
  const [cycleError, setCycleError] = useState<string | undefined>();

  const handleReset = () => {
    resetDemoData();
    refreshAuth();
    showToast(
      'Portal baseline data restored',
      'success',
      'Students, Faculty, Companies, Drives, and Notifications reset to initial institutional baseline.'
    );
  };

  const handleClearAll = () => {
    clearDemoSessionAndData();
    showToast('Session & local storage cleared', 'info', 'Redirected to login.');
    navigate('/login');
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
            {initialFocus === 'data'
              ? 'Portal Data Management & Reset'
              : 'System Configuration & Policy Control'}
          </h1>
          <p className="text-xs text-[#667085]">
            Configure institutional placement cycle policies or reset local portal state between evaluation sessions.
          </p>
        </div>

        {/* Reset & Restore Actions */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <Card className="flex flex-col justify-between gap-4 border-amber-200 bg-amber-50/40">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
                <DatabaseBackup className="h-5 w-5" />
              </div>
              <h2 className="mt-3 text-base font-bold text-[#14264B]">Reset Seed Dataset</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#667085]">
                Restores the initial institutional dataset (Students, Faculty, Companies, Drives, Applications, and Policies).
              </p>
            </div>
            <Button variant="primary" size="sm" onClick={() => setResetConfirmOpen(true)}>
              <RotateCcw className="h-4 w-4" /> Restore Baseline Data
            </Button>
          </Card>

          <Card className="flex flex-col justify-between gap-4">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF6FC] text-[#075A96]">
                <RotateCcw className="h-5 w-5" />
              </div>
              <h2 className="mt-3 text-base font-bold text-[#14264B]">Restore Default Accounts</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#667085]">
                Re-enables all role accounts (Student, Faculty, Recruiter, TPO, Super Admin) and reverts modified statuses.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setResetConfirmOpen(true)}>
              Restore Default Accounts
            </Button>
          </Card>

          <Card className="flex flex-col justify-between gap-4 border-rose-200 bg-rose-50/30">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-100 text-rose-700">
                <LogOut className="h-5 w-5" />
              </div>
              <h2 className="mt-3 text-base font-bold text-[#14264B]">Clear Local Storage</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#667085]">
                Wipes browser persistence and signs out immediately to the `/login` page for a clean evaluation run.
              </p>
            </div>
            <Button variant="danger" size="sm" onClick={() => setClearSessionOpen(true)}>
              Clear Storage &amp; Logout
            </Button>
          </Card>
        </div>

        {/* Configurable Placement Policy Rules */}
        <Card>
          <CardHeader
            title="Institutional Placement Policy Rules"
            subtitle="Changes apply immediately across Student Offer acceptance and TPO Drive approvals"
            action={<Settings className="h-5 w-5 text-[#075A96]" />}
          />

          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E7EE] p-4">
              <div>
                <p className="text-sm font-bold text-[#14264B]">Active Academic Cycle</p>
                <p className="mt-0.5 text-xs text-[#667085]">
                  Displayed across headers, reports, and campus drives.
                </p>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={academicCycle}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAcademicCycle(val);
                      setCycleError(val ? validateAcademicCycle(val) : undefined);
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-sm focus:outline-none ${inputBorderClass(
                      cycleError
                    )}`}
                  />
                  <Button
                    variant="primary"
                    size="xs"
                    onClick={() => {
                      const err = validateAcademicCycle(academicCycle);
                      setCycleError(err);
                      if (err) {
                        showToast('Invalid academic cycle', 'warning', err);
                        return;
                      }
                      updateDemoSettings({ academicCycle: academicCycle.trim() });
                      showToast('Academic cycle updated', 'success');
                    }}
                  >
                    Save
                  </Button>
                </div>
                <FieldError message={cycleError} />
              </div>
            </div>

            <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[#E2E7EE] p-4 hover:bg-[#F4F6F9]">
              <div>
                <p className="text-sm font-bold text-[#14264B]">
                  Allow Multiple Offer Acceptance
                </p>
                <p className="mt-0.5 text-xs text-[#667085]">
                  When disabled, students can accept at most 1 campus placement offer (Single-Offer policy). Enable to permit multiple acceptances.
                </p>
              </div>
              <input
                type="checkbox"
                checked={dataset.settings.allowMultipleOfferAcceptance}
                onChange={(e) => {
                  updateDemoSettings({ allowMultipleOfferAcceptance: e.target.checked });
                  showToast(
                    'Offer policy updated',
                    'success',
                    e.target.checked ? 'Multiple offers allowed' : 'Single-offer policy active'
                  );
                }}
                className="mt-1 h-5 w-5 rounded border-slate-300 text-[#075A96]"
              />
            </label>

            <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[#E2E7EE] p-4 hover:bg-[#F4F6F9]">
              <div>
                <p className="text-sm font-bold text-[#14264B]">
                  Require Company Verification Before Publishing Drives
                </p>
                <p className="mt-0.5 text-xs text-[#667085]">
                  Enforces that TPO must verify a corporate partner before any submitted placement drive transitions to Published.
                </p>
              </div>
              <input
                type="checkbox"
                checked={dataset.settings.requireCompanyVerificationBeforePublish}
                onChange={(e) => {
                  updateDemoSettings({
                    requireCompanyVerificationBeforePublish: e.target.checked,
                  });
                  showToast('Verification policy updated', 'success');
                }}
                className="mt-1 h-5 w-5 rounded border-slate-300 text-[#075A96]"
              />
            </label>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={handleReset}
        variant="primary"
        title="Restore Baseline Dataset?"
        description="This restores initial students, faculty, companies, drives, applications, offers, notifications, and audit logs."
        confirmLabel="Restore Baseline"
      />

      <ConfirmDialog
        open={clearSessionOpen}
        onClose={() => setClearSessionOpen(false)}
        onConfirm={handleClearAll}
        variant="danger"
        title="Clear Local Storage & Sign Out?"
        description="This clears persisted local data and logs you out to the login page."
        confirmLabel="Clear & Sign Out"
      />
    </AdminLayout>
  );
};

export const AdminNotificationsPage: React.FC = () => (
  <AdminLayout>
    <NotificationsPanelView />
  </AdminLayout>
);
