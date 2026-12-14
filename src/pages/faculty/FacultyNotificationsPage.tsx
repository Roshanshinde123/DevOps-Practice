import React from 'react';
import { NotificationsPanelView } from '@/pages/student/StudentNotificationsPage';
import { FacultyLayout } from './FacultyLayout';

export const FacultyNotificationsPage: React.FC = () => {
  return (
    <FacultyLayout>
      <NotificationsPanelView />
    </FacultyLayout>
  );
};
