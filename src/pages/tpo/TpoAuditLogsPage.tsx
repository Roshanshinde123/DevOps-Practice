import React, { useMemo, useState } from 'react';
import { useDemoData } from '@/context/DemoDataContext';
import { AuditLogEntry } from '@/types';
import { formatDateTime } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { DataTable, TableColumn } from '@/components/common/DataTable';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { TpoLayout } from './TpoLayout';

export const AuditLogsView: React.FC = () => {
  const { dataset } = useDemoData();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [moduleFilter, setModuleFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return dataset.auditLogs
      .filter((log) => {
        if (roleFilter !== 'ALL' && log.actorRole !== roleFilter) return false;
        if (moduleFilter !== 'ALL' && log.module !== moduleFilter) return false;
        if (search.trim()) {
          const hay = `${log.actorName} ${log.action} ${log.module} ${log.description}`.toLowerCase();
          if (!hay.includes(search.toLowerCase())) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [dataset.auditLogs, roleFilter, moduleFilter, search]);

  const columns: TableColumn<AuditLogEntry>[] = [
    {
      key: 'actor',
      header: 'User & Role',
      render: (log) => (
        <div className="space-y-0.5">
          <p className="font-bold text-[#141D49]">{log.actorName}</p>
          <Badge status={log.actorRole}>{log.actorRole}</Badge>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (log) => (
        <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-800">
          {log.action}
        </span>
      ),
    },
    {
      key: 'module',
      header: 'Module',
      render: (log) => <span className="text-xs font-semibold text-[#095395]">{log.module}</span>,
    },
    {
      key: 'description',
      header: 'Description',
      render: (log) => <span className="text-xs text-slate-700">{log.description}</span>,
    },
    {
      key: 'timestamp',
      header: 'Timestamp',
      render: (log) => (
        <span className="text-xs text-slate-500 whitespace-nowrap tabular-nums">
          {formatDateTime(log.timestamp)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-[#141D49] sm:text-2xl">
          Governance &amp; Audit Logs
        </h1>
        <p className="text-xs text-slate-500">
          Immutable-style activity trail recording company verification, drive approval, shortlisting, interviews, and offers.
        </p>
      </div>

      <SearchFilterBar
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search actor, action, or description..."
        filters={[
          {
            id: 'roleFilter',
            label: 'Filter by role',
            value: roleFilter,
            onChange: (v) => {
              setRoleFilter(v);
              setPage(1);
            },
            options: [
              { label: 'All Roles', value: 'ALL' },
              { label: 'STUDENT', value: 'STUDENT' },
              { label: 'RECRUITER', value: 'RECRUITER' },
              { label: 'TPO', value: 'TPO' },
              { label: 'SUPER_ADMIN', value: 'SUPER_ADMIN' },
            ],
          },
          {
            id: 'moduleFilter',
            label: 'Filter by module',
            value: moduleFilter,
            onChange: (v) => {
              setModuleFilter(v);
              setPage(1);
            },
            options: [
              { label: 'All Modules', value: 'ALL' },
              { label: 'Company Verification', value: 'Company Verification' },
              { label: 'Placement Drive', value: 'Placement Drive' },
              { label: 'Application', value: 'Application' },
              { label: 'Recruitment & Interview', value: 'Recruitment & Interview' },
              { label: 'Offer', value: 'Offer' },
              { label: 'System Administration', value: 'System Administration' },
            ],
          },
        ]}
      />

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(l) => l.id}
        page={page}
        pageSize={10}
        onPageChange={setPage}
        mobileCardRender={(log) => (
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-[#141D49]">{log.actorName}</span>
              <Badge status={log.actorRole}>{log.actorRole}</Badge>
            </div>
            <p className="font-mono text-[11px] font-semibold text-[#095395]">
              {log.action} • {log.module}
            </p>
            <p className="text-slate-700">{log.description}</p>
            <p className="text-[11px] text-slate-400">{formatDateTime(log.timestamp)}</p>
          </div>
        )}
      />
    </div>
  );
};

export const TpoAuditLogsPage: React.FC = () => (
  <TpoLayout>
    <AuditLogsView />
  </TpoLayout>
);
