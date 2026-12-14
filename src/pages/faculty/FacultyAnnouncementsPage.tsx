import React, { useState } from 'react';
import { Megaphone, Send } from 'lucide-react';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { AnnouncementItem } from '@/types';
import { formatDateTime } from '@/utils/formatters';
import {
  FieldErrors,
  hasErrors,
  validateFreeText,
  validateTitleText,
} from '@/utils/validation';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardHeader } from '@/components/common/Card';
import { FieldError, inputBorderClass } from '@/components/common/FieldError';
import { FacultyLayout } from './FacultyLayout';

export const FacultyAnnouncementsPage: React.FC = () => {
  const { dataset, postAnnouncement } = useDemoData();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [audience, setAudience] = useState<AnnouncementItem['audience']>('STUDENT');
  const [errors, setErrors] = useState<FieldErrors<'title' | 'content'>>({});

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FieldErrors<'title' | 'content'> = {
      title: validateTitleText(title, 'Announcement title', { minLength: 3, maxLength: 140 }),
      content: validateFreeText(content, 'Notice details', { minLength: 5, maxLength: 2000 }),
    };
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      showToast('Please fix announcement fields', 'warning', nextErrors.title || nextErrors.content);
      return;
    }
    postAnnouncement({ title: title.trim(), content: content.trim(), audience });
    setTitle('');
    setContent('');
    setErrors({});
    showToast('Announcement published', 'success', `Delivered to ${audience} audience.`);
  };

  return (
    <FacultyLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
            Department &amp; Placement Announcements
          </h1>
          <p className="text-xs text-[#667085]">
            Review institutional circulars from the TPO office and publish department preparation notices.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader
              title="Publish Department Notice"
              subtitle="Creates a visible announcement and triggers portal notifications"
            />
            <form onSubmit={handlePublish} noValidate className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#202B3C]">Announcement Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setTitle(val);
                    setErrors((prev) => ({
                      ...prev,
                      title: val
                        ? validateTitleText(val, 'Announcement title', {
                            minLength: 3,
                            maxLength: 140,
                          })
                        : undefined,
                    }));
                  }}
                  placeholder="e.g., Computer Engineering Pre-Placement Mock Test"
                  className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                    errors.title
                  )}`}
                />
                <FieldError message={errors.title} />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#202B3C]">Target Audience</label>
                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value as AnnouncementItem['audience'])}
                  className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-sm"
                >
                  <option value="STUDENT">Students Only</option>
                  <option value="ALL">All Portal Roles</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#202B3C]">Notice Details</label>
                <textarea
                  rows={4}
                  required
                  value={content}
                  onChange={(e) => {
                    const val = e.target.value;
                    setContent(val);
                    setErrors((prev) => ({
                      ...prev,
                      content: val
                        ? validateFreeText(val, 'Notice details', {
                            minLength: 5,
                            maxLength: 2000,
                          })
                        : undefined,
                    }));
                  }}
                  placeholder="Include schedule, lab/auditorium venue, and student preparation instructions..."
                  className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                    errors.content
                  )}`}
                />
                <FieldError message={errors.content} />
              </div>

              <Button type="submit" variant="primary" size="md" className="w-full">
                <Send className="h-4 w-4" /> Publish Announcement
              </Button>
            </form>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader
              title={`Announcement Feed (${dataset.announcements.length})`}
              subtitle="Sorted by most recent institutional notice"
            />
            <div className="mt-4 space-y-3">
              {dataset.announcements.map((ann) => (
                <div
                  key={ann.id}
                  className="rounded-lg border border-[#E2E7EE] bg-white p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Megaphone className="h-4 w-4 text-[#075A96]" />
                      <h3 className="text-sm font-bold text-[#14264B]">{ann.title}</h3>
                    </div>
                    <Badge tone="brand">{ann.audience}</Badge>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#202B3C]">{ann.content}</p>
                  <p className="mt-2 text-[11px] text-[#667085]">
                    {ann.authorName} ({ann.authorRole}) • {formatDateTime(ann.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </FacultyLayout>
  );
};
