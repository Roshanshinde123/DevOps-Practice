import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PlacementReportSummary } from '@/services/mockReportService';

const CHART_COLORS = ['#172B4D', '#52677F', '#A68B65', '#2F6F5E', '#8E734E', '#B0A99B'];

const GLASS_TOOLTIP_STYLE: React.CSSProperties = {
  borderRadius: '12px',
  border: '1px solid #D8D2C7',
  backgroundColor: 'rgba(255, 255, 255, 0.96)',
  backdropFilter: 'blur(8px)',
  boxShadow: '0 8px 24px -8px rgba(23, 43, 77, 0.14)',
  fontSize: '12px',
};

export const BranchPlacementChart: React.FC<{
  data: PlacementReportSummary['branchStats'];
}> = ({ data }) => (
  <div className="h-72 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E8E3DA" />
        <XAxis dataKey="shortBranch" tick={{ fontSize: 12, fill: '#52677F' }} />
        <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#52677F' }} />
        <Tooltip contentStyle={GLASS_TOOLTIP_STYLE} />
        <Legend wrapperStyle={{ fontSize: '12px' }} />
        <Bar dataKey="totalStudents" name="Total Students" fill="#D8D2C7" radius={[6, 6, 0, 0]} />
        <Bar dataKey="placedStudents" name="Offer Holders" fill="#172B4D" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </div>
);

export const ApplicationStatusChart: React.FC<{
  data: PlacementReportSummary['applicationStatusStats'];
}> = ({ data }) => (
  <div className="h-72 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="count"
          nameKey="status"
          cx="50%"
          cy="50%"
          innerRadius={52}
          outerRadius={88}
          paddingAngle={3}
        >
          {data.map((entry, idx) => (
            <Cell key={entry.status} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={GLASS_TOOLTIP_STYLE} />
        <Legend wrapperStyle={{ fontSize: '11px' }} />
      </PieChart>
    </ResponsiveContainer>
  </div>
);

export const CompanyRecruitmentChart: React.FC<{
  data: PlacementReportSummary['companyStats'];
}> = ({ data }) => (
  <div className="h-72 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E8E3DA" />
        <XAxis
          dataKey="companyName"
          tickFormatter={(v: string) => v.split(' ')[0]}
          tick={{ fontSize: 12, fill: '#52677F' }}
        />
        <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#52677F' }} />
        <Tooltip contentStyle={GLASS_TOOLTIP_STYLE} />
        <Legend wrapperStyle={{ fontSize: '12px' }} />
        <Bar dataKey="applicationsCount" name="Applications" fill="#172B4D" radius={[6, 6, 0, 0]} />
        <Bar dataKey="shortlistedCount" name="Shortlisted" fill="#52677F" radius={[6, 6, 0, 0]} />
        <Bar dataKey="offersCount" name="Offers" fill="#A68B65" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </div>
);
