import React from 'react';
import { Download, Gift, GraduationCap, TrendingUp } from 'lucide-react';
import { useDemoData } from '@/context/DemoDataContext';
import { useToast } from '@/context/ToastContext';
import { mockReportService } from '@/services/mockReportService';
import { Button } from '@/components/common/Button';
import { Card, CardHeader, StatCard } from '@/components/common/Card';
import {
  ApplicationStatusChart,
  BranchPlacementChart,
  CompanyRecruitmentChart,
} from '@/components/charts/PlacementCharts';
import { TpoLayout } from './TpoLayout';

export const TpoReportsPage: React.FC = () => {
  const { reportSummary } = useDemoData();
  const { showToast } = useToast();

  const handleExportCsv = () => {
    const csv = mockReportService.generatePlacementCsv();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MITAOE_Placement_Report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('CSV Report Exported', 'success', 'Downloaded placement report CSV.');
  };

  return (
    <TpoLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-bold text-[#14264B] sm:text-[28px]">
              Placement Analytics &amp; Reports
            </h1>
            <p className="mt-1 text-xs text-[#667085]">
              Institutional analytics dynamically calculated from active student, drive, and offer records.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={handleExportCsv}>
            <Download className="h-4 w-4" /> Export CSV Report
          </Button>
        </div>

        {/* Package & Overall Metrics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Overall Placement"
            value={`${reportSummary.placementPercentage}%`}
            sublabel={`${reportSummary.placedStudentsCount} of ${reportSummary.totalStudents} registered students`}
            icon={<GraduationCap className="h-5 w-5" />}
            tone="navy"
          />
          <StatCard
            label="Highest Package"
            value={`₹${reportSummary.highestPackageLpa} LPA`}
            sublabel={`Median: ₹${reportSummary.medianPackageLpa} LPA`}
            icon={<TrendingUp className="h-5 w-5" />}
            tone="success"
          />
          <StatCard
            label="Average Package"
            value={`₹${reportSummary.averagePackageLpa} LPA`}
            sublabel="Calculated across active offers"
            icon={<TrendingUp className="h-5 w-5" />}
            tone="brand"
          />
          <StatCard
            label="Total Offers"
            value={reportSummary.totalOffers}
            sublabel={`${reportSummary.fullTimeOffers} Full-Time • ${reportSummary.internshipOffers} Internship/PPO`}
            icon={<Gift className="h-5 w-5" />}
            tone="success"
          />
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader
              title="Branch-wise Placement Distribution"
              subtitle="Student cohort strength vs. offer holders per department"
            />
            <div className="mt-3">
              <BranchPlacementChart data={reportSummary.branchStats} />
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Application Status Breakdown"
              subtitle="Live pipeline distribution across all applications"
            />
            <div className="mt-3">
              <ApplicationStatusChart data={reportSummary.applicationStatusStats} />
            </div>
          </Card>
        </div>

        {/* Company Recruitment Chart */}
        <Card>
          <CardHeader
            title="Company-wise Recruitment Performance"
            subtitle="Applications received, candidates shortlisted, and offers released"
          />
          <div className="mt-3">
            <CompanyRecruitmentChart data={reportSummary.companyStats} />
          </div>
        </Card>

        {/* Department & Graduation Year Tables */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card padding="none">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-bold text-[#14264B]">Department-wise Placement Breakdown</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Department / School</th>
                    <th className="px-4 py-3">Students</th>
                    <th className="px-4 py-3">Offer Holders</th>
                    <th className="px-4 py-3">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reportSummary.departmentStats.map((d) => (
                    <tr key={d.department}>
                      <td className="px-4 py-3 font-semibold text-slate-800">{d.department}</td>
                      <td className="px-4 py-3 tabular-nums">{d.totalStudents}</td>
                      <td className="px-4 py-3 tabular-nums font-bold text-[#095395]">
                        {d.placedStudents}
                      </td>
                      <td className="px-4 py-3 tabular-nums font-bold text-emerald-700">
                        {d.placementRate}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card padding="none">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-bold text-[#14264B]">Graduation Year Breakdown</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Graduation Year</th>
                    <th className="px-4 py-3">Students</th>
                    <th className="px-4 py-3">Offer Holders</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reportSummary.graduationYearStats.map((y) => (
                    <tr key={y.year}>
                      <td className="px-4 py-3 font-bold text-[#141D49]">Class of {y.year}</td>
                      <td className="px-4 py-3 tabular-nums">{y.totalStudents}</td>
                      <td className="px-4 py-3 tabular-nums font-bold text-emerald-700">
                        {y.placedStudents}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </TpoLayout>
  );
};
