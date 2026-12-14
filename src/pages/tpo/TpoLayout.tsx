import React from 'react';
import {
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  CalendarClock,
  CheckSquare,
  FileCheck2,
  Gift,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { PortalShell, SidebarNavItem } from '@/components/layout/PortalShell';

export const TpoLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const { dataset } = useDemoData();

  const pendingDrives = dataset.drives.filter((d) => d.status === 'Pending Approval').length;
  const pendingRecs = dataset.recommendations.filter((r) => r.status === 'Recommended').length;
  const unreadNotifs = dataset.notifications.filter(
    (n) => (n.recipientUserId === currentUser?.id || n.recipientUserId === 'ALL') && !n.isRead
  ).length;

  const navItems: SidebarNavItem[] = [
    { to: '/tpo/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    { to: '/tpo/students', label: 'Students', icon: <GraduationCap className="h-4 w-4" /> },
    { to: '/tpo/companies', label: 'Companies', icon: <Building2 className="h-4 w-4" /> },
    { to: '/tpo/drives', label: 'Placement Drives', icon: <Briefcase className="h-4 w-4" /> },
    {
      to: '/tpo/drive-approvals',
      label: 'Job Approvals',
      icon: <CheckSquare className="h-4 w-4" />,
      badge: pendingDrives,
    },
    {
      to: '/tpo/eligibility',
      label: 'Eligibility Management',
      icon: <ShieldCheck className="h-4 w-4" />,
    },
    { to: '/tpo/applications', label: 'Applications', icon: <FileCheck2 className="h-4 w-4" /> },
    { to: '/tpo/interviews', label: 'Interviews', icon: <CalendarClock className="h-4 w-4" /> },
    { to: '/tpo/offers', label: 'Offers', icon: <Gift className="h-4 w-4" /> },
    {
      to: '/tpo/faculty',
      label: 'Faculty Coordination',
      icon: <UserCheck className="h-4 w-4" />,
      badge: pendingRecs,
    },
    { to: '/tpo/announcements', label: 'Announcements', icon: <Megaphone className="h-4 w-4" /> },
    { to: '/tpo/reports', label: 'Reports', icon: <BarChart3 className="h-4 w-4" /> },
    {
      to: '/tpo/notifications',
      label: 'Notifications',
      icon: <Bell className="h-4 w-4" />,
      badge: unreadNotifs,
    },
  ];

  const sidebarHeader = (
    <div className="rounded-2xl border border-[#D8D2C7] bg-[#F7F5F0]/90 p-3 shadow-sm">
      <p className="text-[11px] font-bold uppercase tracking-wider text-[#A68B65]">
        Placement Office
      </p>
      <p className="mt-0.5 text-sm font-bold text-[#172B4D]">{currentUser?.name}</p>
      <p className="text-[11px] text-[#52677F]">MITAOE Alandi • {dataset.settings.academicCycle}</p>
    </div>
  );

  return (
    <PortalShell
      navItems={navItems}
      sidebarHeader={sidebarHeader}
      brandSubtitle="Training & Placement Governance Console"
      headerVariant="tpo"
      notificationsPath="/tpo/notifications"
    >
      {children}
    </PortalShell>
  );
};
