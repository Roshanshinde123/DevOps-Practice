import React from 'react';
import {
  Award,
  Bell,
  ClipboardCheck,
  LayoutDashboard,
  Megaphone,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useDemoData } from '@/context/DemoDataContext';
import { PortalShell, SidebarNavItem } from '@/components/layout/PortalShell';

export const FacultyLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const { dataset } = useDemoData();

  const unreadNotifs = dataset.notifications.filter(
    (n) => (n.recipientUserId === currentUser?.id || n.recipientUserId === 'ALL') && !n.isRead
  ).length;

  const assignedStudents = dataset.students.filter((s) =>
    s.assignedFacultyId
      ? s.assignedFacultyId === currentUser?.id
      : currentUser?.assignedBranch
      ? s.branch === currentUser.assignedBranch
      : true
  );
  const pendingVerifications = assignedStudents.filter((s) => !s.academicVerified).length;

  const navItems: SidebarNavItem[] = [
    { to: '/faculty/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    {
      to: '/faculty/students',
      label: 'Assigned Students',
      icon: <Users className="h-4 w-4" />,
      badge: assignedStudents.length,
    },
    { to: '/faculty/profiles', label: 'Student Profiles', icon: <UserCheck className="h-4 w-4" /> },
    {
      to: '/faculty/verification',
      label: 'Academic Verification',
      icon: <ShieldCheck className="h-4 w-4" />,
      badge: pendingVerifications,
    },
    {
      to: '/faculty/assessments',
      label: 'Skill Assessment',
      icon: <ClipboardCheck className="h-4 w-4" />,
    },
    {
      to: '/faculty/recommendations',
      label: 'Placement Recommendations',
      icon: <Award className="h-4 w-4" />,
    },
    { to: '/faculty/announcements', label: 'Announcements', icon: <Megaphone className="h-4 w-4" /> },
    {
      to: '/faculty/notifications',
      label: 'Notifications',
      icon: <Bell className="h-4 w-4" />,
      badge: unreadNotifs,
    },
  ];

  return (
    <PortalShell
      navItems={navItems}
      brandSubtitle="Faculty Coordination Portal"
      headerVariant="faculty"
      notificationsPath="/faculty/notifications"
    >
      {children}
    </PortalShell>
  );
};
