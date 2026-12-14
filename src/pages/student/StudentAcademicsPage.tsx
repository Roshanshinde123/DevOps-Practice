import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BookOpen, CheckCircle2, GraduationCap, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { Badge } from '@/components/common/Badge';
import { Card, CardHeader, StatCard } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { Tabs } from '@/components/common/Tabs';
import { StudentLayout } from './StudentLayout';

export const StudentAcademicsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { dataset } = useDemoData();
  const [activeTab, setActiveTab] = useState('overview');

  const student = dataset.students.find((s) => s.userId === currentUser?.id);
  if (!student) {
    return (
      <StudentLayout>
        <Card>Student record not found.</Card>
      </StudentLayout>
    );
  }

  const semChartData = student.semesterResults.map((s) => ({
    name: `Sem ${s.semester}`,
    sgpa: s.sgpa,
    credits: s.creditsEarned,
  }));

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
              Academics &amp; Results
            </h1>
            <p className="mt-1 text-sm text-[#667085]">
              {student.department} • {student.branch} • PRN {student.prn}
            </p>
          </div>
          <Badge status={student.academicVerified ? 'Verified' : 'Pending'}>
            {student.academicVerified ? 'Academic Record Verified' : 'Pending Faculty Verification'}
          </Badge>
        </div>

        <Tabs
          activeTab={activeTab}
          onChange={setActiveTab}
          tabs={[
            { id: 'overview', label: 'Overview' },
            { id: 'semesters', label: 'Semester Results', count: student.semesterResults.length },
            { id: 'subjects', label: 'Subjects', count: student.subjectMarks.length },
            { id: 'backlogs', label: 'Backlogs', count: student.backlogHistory.length },
          ]}
        />

        {activeTab === 'overview' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="Cumulative CGPA"
                value={student.cgpa > 0 ? student.cgpa.toFixed(2) : '—'}
                sublabel="Out of 10.00 scale"
                icon={<GraduationCap className="h-5 w-5" />}
                tone="navy"
              />
              <StatCard
                label="Current Semester"
                value={`Sem ${student.currentSemester}`}
                sublabel={`Class of ${student.graduationYear}`}
                icon={<BookOpen className="h-5 w-5" />}
                tone="brand"
              />
              <StatCard
                label="Active Backlogs"
                value={student.activeBacklogs}
                sublabel={`Previous cleared: ${student.previousBacklogs}`}
                icon={<ShieldAlert className="h-5 w-5" />}
                tone={student.activeBacklogs === 0 ? 'success' : 'danger'}
              />
              <StatCard
                label="Verification"
                value={student.academicVerified ? 'Verified' : 'Pending'}
                sublabel="Faculty & TPO Audit"
                icon={<CheckCircle2 className="h-5 w-5" />}
                tone={student.academicVerified ? 'success' : 'warning'}
              />
            </div>

            <Card>
              <CardHeader
                title="Semester-wise SGPA Trajectory"
                subtitle="Academic performance progression across completed semesters"
              />
              {semChartData.length === 0 ? (
                <div className="mt-4">
                  <EmptyState
                    title="No semester SGPA entries yet"
                    message="Semester performance trends will display once your semester marks are recorded."
                  />
                </div>
              ) : (
                <div className="mt-4 h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={semChartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                      <defs>
                        <linearGradient id="sgpaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#075A96" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#075A96" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E7EE" />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#667085' }} />
                      <YAxis domain={[5, 10]} tick={{ fontSize: 12, fill: '#667085' }} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '8px',
                          border: '1px solid #E2E7EE',
                          fontSize: '12px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="sgpa"
                        name="SGPA"
                        stroke="#075A96"
                        strokeWidth={2.5}
                        fill="url(#sgpaGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>
          </div>
        )}

        {activeTab === 'semesters' && (
          <Card>
            <CardHeader
              title="Semester-wise SGPA Breakdown"
              subtitle="Credits earned and semester standing"
            />
            {student.semesterResults.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="No semester records uploaded"
                  message="Semester results appear after academic record verification."
                />
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {student.semesterResults.map((sem) => (
                  <div
                    key={sem.semester}
                    className="rounded-xl border border-[#E2E7EE] bg-[#F4F6F9] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#14264B]">
                        Semester {sem.semester}
                      </span>
                      <Badge status={sem.status === 'Passed' ? 'Verified' : 'Rejected'}>
                        {sem.status}
                      </Badge>
                    </div>
                    <p className="mt-3 text-2xl font-bold text-[#075A96] tabular-nums">
                      {sem.sgpa.toFixed(2)}{' '}
                      <span className="text-xs font-semibold text-[#667085]">SGPA</span>
                    </p>
                    <p className="mt-1 text-xs text-[#667085]">
                      Credits Earned: {sem.creditsEarned}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}

        {activeTab === 'subjects' && (
          <Card padding="none">
            <div className="border-b border-[#E2E7EE] px-5 py-4">
              <h2 className="text-base font-bold text-[#14264B]">Subject-wise Marks Record</h2>
              <p className="text-xs text-[#667085]">Internal, end-semester, and grade points</p>
            </div>
            {student.subjectMarks.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="Detailed subject marks not available"
                  message="Only semester SGPA summary is populated for this student profile."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E2E7EE] bg-[#F4F6F9] text-xs font-semibold uppercase text-[#667085]">
                    <tr>
                      <th className="px-4 py-3">Code</th>
                      <th className="px-4 py-3">Subject</th>
                      <th className="px-4 py-3">Sem</th>
                      <th className="px-4 py-3">Internal</th>
                      <th className="px-4 py-3">External</th>
                      <th className="px-4 py-3">Total</th>
                      <th className="px-4 py-3">Grade</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E7EE]">
                    {student.subjectMarks.map((sub) => (
                      <tr key={sub.code} className="hover:bg-[#F4F6F9]/60">
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-[#14264B]">
                          {sub.code}
                        </td>
                        <td className="px-4 py-3 font-medium text-[#202B3C]">{sub.name}</td>
                        <td className="px-4 py-3 tabular-nums">Sem {sub.semester}</td>
                        <td className="px-4 py-3 tabular-nums">{sub.internalMarks}/40</td>
                        <td className="px-4 py-3 tabular-nums">{sub.externalMarks}/60</td>
                        <td className="px-4 py-3 font-bold tabular-nums">
                          {sub.totalMarks}/{sub.maxMarks}
                        </td>
                        <td className="px-4 py-3 font-bold text-[#075A96]">{sub.grade}</td>
                        <td className="px-4 py-3">
                          <Badge status={sub.status === 'Pass' ? 'Verified' : 'Rejected'}>
                            {sub.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {activeTab === 'backlogs' && (
          <Card>
            <CardHeader
              title="Backlog & Academic Standing"
              subtitle={`Active Backlogs: ${student.activeBacklogs} • Previous Cleared: ${student.previousBacklogs}`}
            />
            <div className="mt-4">
              {student.backlogHistory.length === 0 ? (
                <EmptyState
                  icon={<CheckCircle2 className="h-6 w-6 text-[#16865B]" />}
                  title="Zero Active or Previous Backlogs"
                  message="Clean academic standing across completed semesters."
                />
              ) : (
                <div className="space-y-2.5">
                  {student.backlogHistory.map((b) => (
                    <div
                      key={b.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E2E7EE] p-3.5"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#14264B]">
                          {b.subjectCode} – {b.subjectName}
                        </p>
                        <p className="text-xs text-[#667085]">
                          Semester {b.semester}{' '}
                          {b.clearedInAttempt ? `• Cleared in ${b.clearedInAttempt}` : ''}
                        </p>
                      </div>
                      <Badge status={b.status === 'Cleared' ? 'Verified' : 'Rejected'}>
                        {b.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        )}
      </div>
    </StudentLayout>
  );
};
