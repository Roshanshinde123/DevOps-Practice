import { AuditLogEntry, DemoSettings, DemoUser, SystemActivityEntry } from '@/types';
import { generateId } from '@/utils/formatters';
import { loadDataset, saveDataset } from './storage';

/**
 * Future Microservice Target: Reporting Projection & Audit Feed
 * Endpoints: GET /api/v1/tpo/reports/placements
 */
export interface PlacementReportSummary {
  totalStudents: number;
  placedStudentsCount: number;
  placementPercentage: number;
  totalOffers: number;
  acceptedOffers: number;
  internshipOffers: number;
  fullTimeOffers: number;
  highestPackageLpa: number;
  averagePackageLpa: number;
  medianPackageLpa: number;
  branchStats: Array<{
    branch: string;
    shortBranch: string;
    totalStudents: number;
    placedStudents: number;
    offersCount: number;
    avgPackageLpa: number;
  }>;
  departmentStats: Array<{
    department: string;
    totalStudents: number;
    placedStudents: number;
    placementRate: number;
  }>;
  graduationYearStats: Array<{
    year: string;
    totalStudents: number;
    placedStudents: number;
  }>;
  companyStats: Array<{
    companyId: string;
    companyName: string;
    verificationStatus: string;
    drivesCount: number;
    applicationsCount: number;
    shortlistedCount: number;
    selectedCount: number;
    offersCount: number;
  }>;
  applicationStatusStats: Array<{
    status: string;
    count: number;
  }>;
}

const BRANCH_SHORT: Record<string, string> = {
  'Computer Engineering': 'Comp',
  'Information Technology': 'IT',
  'Electronics & Telecommunication': 'E&TC',
  'Mechanical Engineering': 'Mech',
  'Chemical Engineering': 'Chem',
  'Civil Engineering': 'Civil',
};

export const mockReportService = {
  getPlacementSummary(): PlacementReportSummary {
    const dataset = loadDataset();
    const { students, companies, drives, applications, offers } = dataset;

    const placedStudentIds = new Set(
      offers
        .filter((o) => o.status === 'Accepted' || o.status === 'Released')
        .map((o) => o.studentId)
    );

    const activeOfferPackages = offers
      .filter((o) => o.status !== 'Rejected')
      .map((o) => o.packageLpa)
      .sort((a, b) => a - b);

    const highestPackageLpa = activeOfferPackages.length
      ? Math.max(...activeOfferPackages)
      : 0;
    const averagePackageLpa = activeOfferPackages.length
      ? Number(
          (
            activeOfferPackages.reduce((sum, v) => sum + v, 0) / activeOfferPackages.length
          ).toFixed(2)
        )
      : 0;

    let medianPackageLpa = 0;
    if (activeOfferPackages.length > 0) {
      const mid = Math.floor(activeOfferPackages.length / 2);
      medianPackageLpa =
        activeOfferPackages.length % 2 !== 0
          ? activeOfferPackages[mid]
          : Number(((activeOfferPackages[mid - 1] + activeOfferPackages[mid]) / 2).toFixed(2));
    }

    const internshipOffers = offers.filter((o) => {
      const drive = drives.find((d) => d.id === o.driveId);
      return drive && drive.jobType !== 'Full-Time';
    }).length;

    const fullTimeOffers = offers.length - internshipOffers;

    // Branch-wise stats
    const branches = Array.from(new Set(students.map((s) => s.branch)));
    const branchStats = branches.map((branch) => {
      const branchStudents = students.filter((s) => s.branch === branch);
      const placed = branchStudents.filter((s) => placedStudentIds.has(s.id)).length;
      const branchOffers = offers.filter((o) => {
        const stu = students.find((s) => s.id === o.studentId);
        return stu?.branch === branch && o.status !== 'Rejected';
      });
      const avgPkg = branchOffers.length
        ? Number(
            (branchOffers.reduce((sum, o) => sum + o.packageLpa, 0) / branchOffers.length).toFixed(2)
          )
        : 0;

      return {
        branch,
        shortBranch: BRANCH_SHORT[branch] || branch,
        totalStudents: branchStudents.length,
        placedStudents: placed,
        offersCount: branchOffers.length,
        avgPackageLpa: avgPkg,
      };
    });

    // Department-wise stats
    const departments = Array.from(new Set(students.map((s) => s.department)));
    const departmentStats = departments.map((department) => {
      const deptStudents = students.filter((s) => s.department === department);
      const placed = deptStudents.filter((s) => placedStudentIds.has(s.id)).length;
      return {
        department,
        totalStudents: deptStudents.length,
        placedStudents: placed,
        placementRate: deptStudents.length ? Math.round((placed / deptStudents.length) * 100) : 0,
      };
    });

    // Graduation year stats
    const years = Array.from(new Set(students.map((s) => s.graduationYear))).sort();
    const graduationYearStats = years.map((yr) => {
      const yrStudents = students.filter((s) => s.graduationYear === yr);
      const placed = yrStudents.filter((s) => placedStudentIds.has(s.id)).length;
      return {
        year: String(yr),
        totalStudents: yrStudents.length,
        placedStudents: placed,
      };
    });

    // Company-wise stats
    const companyStats = companies.map((company) => {
      const compDrives = drives.filter((d) => d.companyId === company.id);
      const compApps = applications.filter((a) => a.companyId === company.id);
      const shortlisted = compApps.filter((a) =>
        ['Shortlisted', 'Technical Interview', 'HR Interview', 'Selected', 'Offer Released'].includes(
          a.status
        )
      ).length;
      const selected = compApps.filter((a) =>
        ['Selected', 'Offer Released'].includes(a.status)
      ).length;
      const compOffers = offers.filter((o) => o.companyId === company.id).length;

      return {
        companyId: company.id,
        companyName: company.name,
        verificationStatus: company.verificationStatus,
        drivesCount: compDrives.length,
        applicationsCount: compApps.length,
        shortlistedCount: shortlisted,
        selectedCount: selected,
        offersCount: compOffers,
      };
    });

    // Application status distribution
    const statusMap = new Map<string, number>();
    applications.forEach((a) => {
      statusMap.set(a.status, (statusMap.get(a.status) || 0) + 1);
    });
    const applicationStatusStats = Array.from(statusMap.entries()).map(([status, count]) => ({
      status,
      count,
    }));

    return {
      totalStudents: students.length,
      placedStudentsCount: placedStudentIds.size,
      placementPercentage: students.length
        ? Number(((placedStudentIds.size / students.length) * 100).toFixed(1))
        : 0,
      totalOffers: offers.length,
      acceptedOffers: offers.filter((o) => o.status === 'Accepted').length,
      internshipOffers,
      fullTimeOffers,
      highestPackageLpa,
      averagePackageLpa,
      medianPackageLpa,
      branchStats,
      departmentStats,
      graduationYearStats,
      companyStats,
      applicationStatusStats,
    };
  },

  listAuditLogs(): AuditLogEntry[] {
    return loadDataset().auditLogs;
  },

  listSystemActivities(): SystemActivityEntry[] {
    return loadDataset().systemActivities;
  },

  updateDemoSettings(actor: DemoUser, patch: Partial<DemoSettings>): DemoSettings {
    if (actor.role !== 'SUPER_ADMIN') {
      throw new Error('Forbidden: Only Super Admin can update demo configuration.');
    }
    const dataset = loadDataset();
    const updatedSettings: DemoSettings = { ...dataset.settings, ...patch };
    const now = new Date().toISOString();

    saveDataset({
      ...dataset,
      settings: updatedSettings,
      auditLogs: [
        {
          id: generateId('aud'),
          actorUserId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          action: 'DEMO_SETTINGS_UPDATED',
          module: 'System Administration',
          description: `Updated portal rules: multipleOffers=${updatedSettings.allowMultipleOfferAcceptance}, requireCompanyVerification=${updatedSettings.requireCompanyVerificationBeforePublish}.`,
          timestamp: now,
        },
        ...dataset.auditLogs,
      ],
    });
    return updatedSettings;
  },

  generatePlacementCsv(): string {
    const summary = this.getPlacementSummary();
    const lines = [
      'MITAOE Smart Placement Portal - Sample Demo Placement Report (Fictional Dataset)',
      '',
      'Metric,Value',
      `Total Students,${summary.totalStudents}`,
      `Placed / Offer Holders,${summary.placedStudentsCount}`,
      `Placement Percentage,${summary.placementPercentage}%`,
      `Total Offers,${summary.totalOffers}`,
      `Accepted Offers,${summary.acceptedOffers}`,
      `Highest Package (LPA),${summary.highestPackageLpa}`,
      `Average Package (LPA),${summary.averagePackageLpa}`,
      `Median Package (LPA),${summary.medianPackageLpa}`,
      '',
      'Branch,Total Students,Placed Students,Offers Count,Average Package (LPA)',
      ...summary.branchStats.map(
        (b) => `"${b.branch}",${b.totalStudents},${b.placedStudents},${b.offersCount},${b.avgPackageLpa}`
      ),
      '',
      'Company,Verification,Drives,Applications,Shortlisted,Selected,Offers',
      ...summary.companyStats.map(
        (c) =>
          `"${c.companyName}","${c.verificationStatus}",${c.drivesCount},${c.applicationsCount},${c.shortlistedCount},${c.selectedCount},${c.offersCount}`
      ),
    ];
    return lines.join('\n');
  },
};
