import React, { useState } from 'react';
import { MailOpen, MessageSquare, Send } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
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
import { RecruiterLayout } from './RecruiterLayout';

export const RecruiterMessagesPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, sendMessage, markMessageRead } = useDemoData();
  const { showToast } = useToast();

  const contacts = dataset.users.filter(
    (u) =>
      u.id !== currentUser?.id &&
      (u.role === 'TPO' || u.role === 'FACULTY' || u.role === 'STUDENT' || u.role === 'SUPER_ADMIN')
  );

  const [recipientUserId, setRecipientUserId] = useState(
    contacts.find((u) => u.role === 'TPO')?.id || contacts[0]?.id || ''
  );
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [errors, setErrors] = useState<FieldErrors<'subject' | 'body'>>({});

  const myMessages = dataset.messages.filter(
    (m) => m.senderUserId === currentUser?.id || m.recipientUserId === currentUser?.id
  );

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientUserId) return;
    const nextErrors: FieldErrors<'subject' | 'body'> = {
      subject: validateTitleText(subject, 'Subject', { minLength: 2, maxLength: 120 }),
      body: validateFreeText(body, 'Message body', { minLength: 2, maxLength: 1500 }),
    };
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      showToast('Please fix message fields', 'warning', nextErrors.subject || nextErrors.body);
      return;
    }
    sendMessage({ recipientUserId, subject: subject.trim(), body: body.trim() });
    const recipient = contacts.find((c) => c.id === recipientUserId);
    setSubject('');
    setBody('');
    setErrors({});
    showToast('Message sent', 'success', `Delivered to ${recipient?.name || 'recipient'}.`);
  };

  return (
    <RecruiterLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
            Campus Communication &amp; Messages
          </h1>
          <p className="text-xs text-[#667085]">
            Coordinate directly with the MITAOE TPO Office, Faculty Coordinators, and shortlisted applicants.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader
              title="Compose Message"
              subtitle="Send placement scheduling updates or shortlisted follow-ups"
            />
            <form onSubmit={handleSend} noValidate className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#202B3C]">Recipient</label>
                <select
                  value={recipientUserId}
                  onChange={(e) => setRecipientUserId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-sm"
                >
                  {contacts.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.role} – {u.departmentOrTitle})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#202B3C]">Subject</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSubject(val);
                    setErrors((prev) => ({
                      ...prev,
                      subject: val
                        ? validateTitleText(val, 'Subject', { minLength: 2, maxLength: 120 })
                        : undefined,
                    }));
                  }}
                  placeholder="e.g., Pre-Placement Talk & Interview Room Request"
                  className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                    errors.subject
                  )}`}
                />
                <FieldError message={errors.subject} />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#202B3C]">Message Body</label>
                <textarea
                  rows={4}
                  required
                  value={body}
                  onChange={(e) => {
                    const val = e.target.value;
                    setBody(val);
                    setErrors((prev) => ({
                      ...prev,
                      body: val
                        ? validateFreeText(val, 'Message body', { minLength: 2, maxLength: 1500 })
                        : undefined,
                    }));
                  }}
                  placeholder="Write your message..."
                  className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                    errors.body
                  )}`}
                />
                <FieldError message={errors.body} />
              </div>
              <Button type="submit" variant="primary" size="md" className="w-full">
                <Send className="h-4 w-4" /> Send Message
              </Button>
            </form>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader
              title={`Message Threads (${myMessages.length})`}
              subtitle="Click unread messages to mark them as read"
            />
            <div className="mt-4 space-y-3">
              {myMessages.length === 0 ? (
                <p className="text-xs text-[#667085]">No messages yet.</p>
              ) : (
                myMessages.map((msg) => {
                  const isIncoming = msg.recipientUserId === currentUser?.id;
                  return (
                    <div
                      key={msg.id}
                      className={`rounded-lg border p-4 ${
                        isIncoming && !msg.isRead
                          ? 'border-[#075A96]/40 bg-[#EFF6FC]'
                          : 'border-[#E2E7EE] bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <MessageSquare className="h-4 w-4 text-[#075A96]" />
                          <p className="text-sm font-bold text-[#14264B]">{msg.subject}</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Badge tone={isIncoming ? 'brand' : 'neutral'}>
                            {isIncoming ? `From ${msg.senderName}` : `To ${msg.recipientName}`}
                          </Badge>
                          {isIncoming && !msg.isRead && (
                            <Button
                              variant="ghost"
                              size="xs"
                              onClick={() => markMessageRead(msg.id)}
                            >
                              <MailOpen className="h-3.5 w-3.5" /> Mark Read
                            </Button>
                          )}
                        </div>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#202B3C]">{msg.body}</p>
                      <p className="mt-1.5 text-[11px] text-[#667085]">
                        {formatDateTime(msg.createdAt)}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        </div>
      </div>
    </RecruiterLayout>
  );
};
