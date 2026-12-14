import React, { useState } from 'react';
import { Calendar, CalendarPlus, CheckCircle2, Clock, MapPin, Video } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { InterviewMode, InterviewOutcome, InterviewRecord } from '@/types';
import { formatDate } from '@/utils/formatters';
import {
  FieldErrors,
  hasErrors,
  validateDate,
  validateFreeText,
  validateLocation,
  validateNumberRange,
  validateTimeText,
  validateTitleText,
  validateUrl,
} from '@/utils/validation';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { FieldError, inputBorderClass } from '@/components/common/FieldError';
import { Modal } from '@/components/common/Modal';
import { Tabs } from '@/components/common/Tabs';
import { RecruiterLayout } from './RecruiterLayout';

export const RecruiterInterviewsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset, scheduleInterview, recordInterviewResult } = useDemoData();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'upcoming' | 'completed'>('upcoming');
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [resultTarget, setResultTarget] = useState<InterviewRecord | null>(null);

  const companyApps = dataset.applications.filter(
    (a) =>
      a.companyId === currentUser?.companyId &&
      !['Rejected', 'Withdrawn'].includes(a.status)
  );

  const [applicationId, setApplicationId] = useState(companyApps[0]?.id ?? '');
  const [roundName, setRoundName] = useState('Technical Interview – Round 1');
  const [roundNumber, setRoundNumber] = useState(3);
  const [date, setDate] = useState('2026-12-14');
  const [time, setTime] = useState('11:00 AM');
  const [mode, setMode] = useState<InterviewMode>('Online');
  const [locationOrLink, setLocationOrLink] = useState('https://meet.nexoracloud.example.test/panel-1');
  const [instructions, setInstructions] = useState(
    'Prepare live system design and project architecture walkthrough.'
  );

  const [outcome, setOutcome] = useState<Exclude<InterviewOutcome, 'Pending'>>('Cleared');
  const [feedback, setFeedback] = useState(
    'Strong problem-solving, clean code design, recommended for offer release.'
  );
  const [scheduleErrors, setScheduleErrors] = useState<
    FieldErrors<'roundName' | 'roundNumber' | 'date' | 'time' | 'locationOrLink' | 'instructions'>
  >({});
  const [feedbackError, setFeedbackError] = useState<string | undefined>();

  const companyInterviews = dataset.interviews
    .filter((i) => i.companyId === currentUser?.companyId)
    .sort((a, b) => a.date.localeCompare(b.date));

  const upcoming = companyInterviews.filter((i) => i.status === 'Scheduled');
  const completed = companyInterviews.filter((i) => i.status !== 'Scheduled');
  const visible = tab === 'upcoming' ? upcoming : completed;

  const openScheduleModal = () => {
    setApplicationId(companyApps[0]?.id ?? '');
    setScheduleErrors({});
    setScheduleOpen(true);
  };

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicationId) {
      showToast('Select a candidate application first', 'warning');
      return;
    }
    const nextErrors: FieldErrors<
      'roundName' | 'roundNumber' | 'date' | 'time' | 'locationOrLink' | 'instructions'
    > = {
      roundName: validateTitleText(roundName, 'Round name', { minLength: 2, maxLength: 100 }),
      roundNumber: validateNumberRange(Number(roundNumber), 'Round number', 1, 20, {
        integer: true,
      }),
      date: validateDate(date, 'Interview date', true),
      time: validateTimeText(time),
      locationOrLink:
        mode === 'Online'
          ? validateUrl(locationOrLink, 'Meeting link', true)
          : validateLocation(locationOrLink, 'Campus venue', true),
      instructions: validateFreeText(instructions, 'Instructions', {
        required: false,
        minLength: 5,
        maxLength: 1000,
      }),
    };
    setScheduleErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      const firstErr = Object.values(nextErrors).find(Boolean);
      showToast('Please fix interview details', 'warning', firstErr);
      return;
    }
    try {
      scheduleInterview({
        applicationId,
        roundName: roundName.trim(),
        roundNumber: Number(roundNumber),
        date,
        time: time.trim(),
        mode,
        locationOrLink: locationOrLink.trim(),
        instructions: instructions.trim(),
      });
      setScheduleOpen(false);
      showToast('Interview scheduled', 'success', 'Student notified automatically.');
    } catch (err) {
      showToast('Cannot schedule', 'error', err instanceof Error ? err.message : 'Error');
    }
  };

  const handleRecordResult = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resultTarget) return;
    const err = validateFreeText(feedback, 'Panel feedback', { minLength: 5, maxLength: 1000 });
    setFeedbackError(err);
    if (err) {
      showToast('Invalid panel feedback', 'warning', err);
      return;
    }
    try {
      recordInterviewResult(resultTarget.id, outcome, feedback.trim());
      setResultTarget(null);
      setFeedbackError(undefined);
      showToast('Interview result recorded', 'success', `Marked as ${outcome}`);
    } catch (err) {
      showToast('Error', 'error', err instanceof Error ? err.message : 'Unable to save result');
    }
  };

  return (
    <RecruiterLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#141D49] sm:text-2xl">
              Interview Scheduling &amp; Results
            </h1>
            <p className="text-xs text-slate-500">
              Schedule technical/HR rounds and record evaluation outcomes that update candidate status.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={openScheduleModal}>
            <CalendarPlus className="h-4 w-4" /> Schedule Interview
          </Button>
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
              icon={<Calendar className="h-6 w-6" />}
              title={`No ${tab} interviews`}
              message="Click Schedule Interview to invite shortlisted applicants to a technical or HR panel."
              action={
                <Button variant="primary" size="sm" onClick={openScheduleModal}>
                  Schedule Interview
                </Button>
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visible.map((iv) => {
              const stu = dataset.students.find((s) => s.id === iv.studentId);
              const drv = dataset.drives.find((d) => d.id === iv.driveId);
              return (
                <Card key={iv.id} className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#141D49]">{stu?.name}</h3>
                      <p className="text-xs text-slate-600">
                        {drv?.jobTitle} • {stu?.branch} (CGPA {stu?.cgpa.toFixed(2)})
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge status={iv.status}>{iv.status}</Badge>
                      {iv.outcome !== 'Pending' && <Badge status={iv.outcome}>{iv.outcome}</Badge>}
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3 text-xs space-y-1.5 border border-slate-200/80">
                    <p className="font-bold text-[#095395]">
                      Round {iv.roundNumber}: {iv.roundName}
                    </p>
                    <p className="flex items-center gap-1.5 text-slate-700">
                      <Clock className="h-3.5 w-3.5 text-[#095395]" />
                      {formatDate(iv.date)} at {iv.time} ({iv.mode})
                    </p>
                    <p className="flex items-start gap-1.5 text-slate-600 break-all">
                      {iv.mode === 'Online' ? (
                        <Video className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#095395]" />
                      ) : (
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#095395]" />
                      )}
                      {iv.locationOrLink}
                    </p>
                    {iv.feedback && (
                      <p className="mt-1 rounded bg-white p-2 text-slate-700 border border-slate-200">
                        <strong>Feedback:</strong> {iv.feedback}
                      </p>
                    )}
                  </div>

                  {iv.status === 'Scheduled' && (
                    <div className="flex justify-end pt-1">
                      <Button
                        variant="success"
                        size="xs"
                        onClick={() => {
                          setResultTarget(iv);
                          setOutcome('Cleared');
                        }}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Record Interview Result
                      </Button>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Schedule Interview Modal */}
      <Modal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        title="Schedule Candidate Interview"
        size="md"
      >
        <form onSubmit={handleSchedule} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700">
              Select Candidate &amp; Application
            </label>
            <select
              required
              value={applicationId}
              onChange={(e) => setApplicationId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              {companyApps.map((app) => {
                const stu = dataset.students.find((s) => s.id === app.studentId);
                const drv = dataset.drives.find((d) => d.id === app.driveId);
                return (
                  <option key={app.id} value={app.id}>
                    {stu?.name} ({stu?.prn}) — {drv?.jobTitle} [{app.status}]
                  </option>
                );
              })}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700">Round Name</label>
              <input
                type="text"
                required
                value={roundName}
                onChange={(e) => {
                  const val = e.target.value;
                  setRoundName(val);
                  setScheduleErrors((prev) => ({
                    ...prev,
                    roundName: val
                      ? validateTitleText(val, 'Round name', { minLength: 2, maxLength: 100 })
                      : undefined,
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  scheduleErrors.roundName
                )}`}
              />
              <FieldError message={scheduleErrors.roundName} />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Round No.</label>
              <input
                type="number"
                min={1}
                value={roundNumber}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setRoundNumber(val);
                  setScheduleErrors((prev) => ({
                    ...prev,
                    roundNumber: validateNumberRange(val, 'Round number', 1, 20, {
                      integer: true,
                    }),
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  scheduleErrors.roundNumber
                )}`}
              />
              <FieldError message={scheduleErrors.roundNumber} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-slate-700">Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => {
                  const val = e.target.value;
                  setDate(val);
                  setScheduleErrors((prev) => ({
                    ...prev,
                    date: validateDate(val, 'Interview date', true),
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  scheduleErrors.date
                )}`}
              />
              <FieldError message={scheduleErrors.date} />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Time</label>
              <input
                type="text"
                required
                value={time}
                onChange={(e) => {
                  const val = e.target.value;
                  setTime(val);
                  setScheduleErrors((prev) => ({
                    ...prev,
                    time: val ? validateTimeText(val) : undefined,
                  }));
                }}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                  scheduleErrors.time
                )}`}
              />
              <FieldError message={scheduleErrors.time} />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Mode</label>
              <select
                value={mode}
                onChange={(e) => {
                  const nextMode = e.target.value as InterviewMode;
                  setMode(nextMode);
                  setScheduleErrors((prev) => ({
                    ...prev,
                    locationOrLink: locationOrLink.trim()
                      ? nextMode === 'Online'
                        ? validateUrl(locationOrLink, 'Meeting link', true)
                        : validateLocation(locationOrLink, 'Campus venue', true)
                      : undefined,
                  }));
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="Online">Online</option>
                <option value="On-Campus">On-Campus</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700">
              {mode === 'Online' ? 'Meeting Link' : 'MITAOE Campus Venue'}
            </label>
            <input
              type="text"
              required
              value={locationOrLink}
              onChange={(e) => {
                const val = e.target.value;
                setLocationOrLink(val);
                setScheduleErrors((prev) => ({
                  ...prev,
                  locationOrLink: val
                    ? mode === 'Online'
                      ? validateUrl(val, 'Meeting link', true)
                      : validateLocation(val, 'Campus venue', true)
                    : undefined,
                }));
              }}
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                scheduleErrors.locationOrLink
              )}`}
            />
            <FieldError message={scheduleErrors.locationOrLink} />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700">Instructions</label>
            <textarea
              rows={2}
              value={instructions}
              onChange={(e) => {
                const val = e.target.value;
                setInstructions(val);
                setScheduleErrors((prev) => ({
                  ...prev,
                  instructions: val.trim()
                    ? validateFreeText(val, 'Instructions', {
                        required: false,
                        minLength: 5,
                        maxLength: 1000,
                      })
                    : undefined,
                }));
              }}
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                scheduleErrors.instructions
              )}`}
            />
            <FieldError message={scheduleErrors.instructions} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setScheduleOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Schedule &amp; Notify Student
            </Button>
          </div>
        </form>
      </Modal>

      {/* Record Interview Result Modal */}
      <Modal
        open={Boolean(resultTarget)}
        onClose={() => setResultTarget(null)}
        title="Record Interview Outcome"
        subtitle={
          resultTarget
            ? `${dataset.students.find((s) => s.id === resultTarget.studentId)?.name} — ${
                resultTarget.roundName
              }`
            : ''
        }
        size="sm"
      >
        <form onSubmit={handleRecordResult} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700">Outcome</label>
            <select
              value={outcome}
              onChange={(e) => setOutcome(e.target.value as Exclude<InterviewOutcome, 'Pending'>)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="Cleared">Cleared (Mark Candidate Selected)</option>
              <option value="Needs Review">Needs Review</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Panel Feedback</label>
            <textarea
              rows={3}
              required
              value={feedback}
              onChange={(e) => {
                const val = e.target.value;
                setFeedback(val);
                setFeedbackError(
                  val
                    ? validateFreeText(val, 'Panel feedback', { minLength: 5, maxLength: 1000 })
                    : undefined
                );
              }}
              className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${inputBorderClass(
                feedbackError
              )}`}
            />
            <FieldError message={feedbackError} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setResultTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="success" size="sm">
              Save Result
            </Button>
          </div>
        </form>
      </Modal>
    </RecruiterLayout>
  );
};
