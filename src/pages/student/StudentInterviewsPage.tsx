import React, { useState } from 'react';
import { Calendar, CalendarCheck, Clock, ExternalLink, MapPin, Video } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { InterviewRecord } from '@/types';
import { formatDate } from '@/utils/formatters';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { Tabs } from '@/components/common/Tabs';
import { StudentLayout } from './StudentLayout';

export const StudentInterviewsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset } = useDemoData();
  const [tab, setTab] = useState<'upcoming' | 'completed'>('upcoming');
  const [selected, setSelected] = useState<InterviewRecord | null>(null);

  const student = dataset.students.find((s) => s.userId === currentUser?.id);
  if (!student) return null;

  const myInterviews = dataset.interviews
    .filter((i) => i.studentId === student.id)
    .sort((a, b) => a.date.localeCompare(b.date));

  const upcoming = myInterviews.filter((i) => i.status === 'Scheduled');
  const completed = myInterviews.filter((i) => i.status !== 'Scheduled');
  const visible = tab === 'upcoming' ? upcoming : completed;

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-extrabold text-[#141D49] sm:text-2xl">
            Interview Schedule &amp; Rounds
          </h1>
          <p className="text-xs text-slate-500">
            View upcoming campus or online interview links, instructions, and completed round feedback.
          </p>
        </div>

        <Tabs
          activeTab={tab}
          onChange={(t) => setTab(t as 'upcoming' | 'completed')}
          tabs={[
            { id: 'upcoming', label: 'Upcoming Interviews', count: upcoming.length },
            { id: 'completed', label: 'Completed Interviews', count: completed.length },
          ]}
        />

        {visible.length === 0 ? (
          <Card>
            <EmptyState
              icon={<CalendarCheck className="h-6 w-6" />}
              title={
                tab === 'upcoming' ? 'No upcoming interviews scheduled' : 'No completed interviews yet'
              }
              message="When a recruiter schedules an assessment or interview round, details appear here immediately."
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visible.map((interview) => {
              const comp = dataset.companies.find((c) => c.id === interview.companyId);
              const drive = dataset.drives.find((d) => d.id === interview.driveId);
              const isLink = interview.locationOrLink.startsWith('http');

              return (
                <Card key={interview.id} className="flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <img
                          src={comp?.logoUrl || '/img/companies/company-placeholder.png'}
                          alt={comp?.name || 'Company'}
                          className="h-11 w-11 rounded-xl border border-slate-200 bg-white p-1 object-contain"
                        />
                        <div>
                          <h3 className="text-sm font-bold text-[#141D49]">{comp?.name}</h3>
                          <p className="text-xs font-medium text-slate-600">{drive?.jobTitle}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge status={interview.status}>{interview.status}</Badge>
                        {interview.outcome !== 'Pending' && (
                          <Badge status={interview.outcome}>{interview.outcome}</Badge>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 rounded-xl bg-slate-50 p-3.5 text-xs space-y-2 border border-slate-200/80">
                      <p className="font-bold text-[#095395]">
                        Round {interview.roundNumber}: {interview.roundName}
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-700">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#095395]" />
                          {formatDate(interview.date)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#095395]" />
                          {interview.time}
                        </span>
                        <Badge tone="navy">{interview.mode}</Badge>
                      </div>
                      <p className="flex items-start gap-1.5 text-slate-600">
                        {interview.mode === 'Online' ? (
                          <Video className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#095395]" />
                        ) : (
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#095395]" />
                        )}
                        <span className="break-all">{interview.locationOrLink}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <Button variant="outline" size="xs" onClick={() => setSelected(interview)}>
                      View Instructions &amp; Details
                    </Button>
                    {isLink && interview.status === 'Scheduled' && (
                      <a
                        href={interview.locationOrLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#095395] hover:underline"
                      >
                        Open Meeting Link <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.roundName || 'Interview Details'}
        subtitle={
          selected
            ? `${dataset.companies.find((c) => c.id === selected.companyId)?.name ?? ''} • ${
                dataset.drives.find((d) => d.id === selected.driveId)?.jobTitle ?? ''
              }`
            : ''
        }
        size="md"
        footer={
          <Button variant="primary" size="sm" onClick={() => setSelected(null)}>
            Close
          </Button>
        }
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div>
                <p className="text-slate-500">Date &amp; Time</p>
                <p className="font-bold text-slate-900">
                  {formatDate(selected.date)} at {selected.time}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Mode</p>
                <p className="font-bold text-slate-900">{selected.mode}</p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-500">Venue / Meeting Link</p>
                <p className="font-semibold text-[#095395] break-all">{selected.locationOrLink}</p>
              </div>
            </div>
            <div>
              <p className="font-bold text-slate-800">Candidate Instructions</p>
              <p className="mt-1 rounded-lg border border-slate-200 p-3 text-slate-600">
                {selected.instructions || 'Carry your MITAOE student ID and primary resume.'}
              </p>
            </div>
            {selected.feedback && (
              <div>
                <p className="font-bold text-slate-800">Panel Feedback ({selected.outcome})</p>
                <p className="mt-1 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-emerald-900">
                  {selected.feedback}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </StudentLayout>
  );
};
