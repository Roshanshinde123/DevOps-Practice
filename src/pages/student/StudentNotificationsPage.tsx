import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, ExternalLink, MailOpen } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { NotificationCategory, NotificationItem } from '@/types';
import { formatDateTime } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { StudentLayout } from './StudentLayout';

export const NotificationsPanelView: React.FC<{
  filterCategories?: NotificationCategory[];
}> = () => {
  const { currentUser } = useAuth();
  const { dataset, markNotificationRead, markAllNotificationsRead } = useDemoData();
  const navigate = useNavigate();

  const [filter, setFilter] = useState<'ALL' | 'UNREAD' | NotificationCategory>('ALL');
  const [selected, setSelected] = useState<NotificationItem | null>(null);

  if (!currentUser) return null;

  const userNotifs = dataset.notifications
    .filter((n) => n.recipientUserId === currentUser.id || n.recipientUserId === 'ALL')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const unreadCount = userNotifs.filter((n) => !n.isRead).length;

  const filtered = userNotifs.filter((n) => {
    if (filter === 'UNREAD') return !n.isRead;
    if (filter !== 'ALL') return n.category === filter;
    return true;
  });

  const openDetail = (n: NotificationItem) => {
    if (!n.isRead) markNotificationRead(n.id);
    setSelected(n);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#141D49] sm:text-2xl">Notification Center</h1>
          <p className="text-xs text-slate-500">
            Real-time simulated alerts triggered by drive publications, shortlisting, interviews, and offers.
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => markAllNotificationsRead(currentUser.id)}
          >
            <CheckCheck className="h-4 w-4" /> Mark All Read ({unreadCount})
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'ALL', label: `All (${userNotifs.length})` },
          { id: 'UNREAD', label: `Unread (${unreadCount})` },
          { id: 'NEW_OPPORTUNITY', label: 'Opportunities' },
          { id: 'APPLICATION_UPDATE', label: 'Applications' },
          { id: 'INTERVIEW', label: 'Interviews' },
          { id: 'OFFER', label: 'Offers' },
          { id: 'VERIFICATION', label: 'Verification' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id as typeof filter)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === item.id
                ? 'bg-[#095395] text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Bell className="h-6 w-6" />}
            title="No notifications matching filter"
            message="Notifications appear automatically when actions happen across Recruiter, TPO, or Student dashboards."
          />
        </Card>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((n) => (
            <Card
              key={n.id}
              padding="sm"
              className={`flex flex-col justify-between gap-3 sm:flex-row sm:items-center ${
                !n.isRead ? 'border-l-4 border-l-[#095395] bg-[#EFF6FF]/30' : ''
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={!n.isRead ? 'brand' : 'neutral'}>
                    {n.category.replace('_', ' ')}
                  </Badge>
                  <span className="text-[11px] text-slate-400">{formatDateTime(n.createdAt)}</span>
                  {!n.isRead && (
                    <span className="rounded bg-[#095395] px-1.5 py-0.5 text-[10px] font-bold text-white">
                      NEW
                    </span>
                  )}
                </div>
                <h3 className="mt-1.5 text-sm font-bold text-[#141D49]">{n.title}</h3>
                <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {!n.isRead && (
                  <Button variant="ghost" size="xs" onClick={() => markNotificationRead(n.id)}>
                    <MailOpen className="h-3.5 w-3.5" /> Mark Read
                  </Button>
                )}
                <Button variant="outline" size="xs" onClick={() => openDetail(n)}>
                  Details
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title || ''}
        subtitle={selected ? formatDateTime(selected.createdAt) : ''}
        size="sm"
        footer={
          <div className="flex gap-2">
            {selected?.relatedPath && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  const p = selected.relatedPath!;
                  setSelected(null);
                  navigate(p);
                }}
              >
                <ExternalLink className="h-3.5 w-3.5" /> Open Related Module
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => setSelected(null)}>
              Close
            </Button>
          </div>
        }
      >
        <p className="text-sm leading-relaxed text-slate-700">{selected?.message}</p>
      </Modal>
    </div>
  );
};

export const StudentNotificationsPage: React.FC = () => (
  <StudentLayout>
    <NotificationsPanelView />
  </StudentLayout>
);
