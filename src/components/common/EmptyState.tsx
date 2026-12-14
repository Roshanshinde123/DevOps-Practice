import React from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  message: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  message,
  icon,
  action,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8D2C7] bg-[#F7F5F0]/70 px-6 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D8D2C7]/80 bg-white text-[#172B4D] shadow-sm">
        {icon ?? <Inbox className="h-6 w-6 text-[#A68B65]" />}
      </div>
      <h3 className="mt-3 text-sm font-bold text-[#172B4D]">{title}</h3>
      <p className="mt-1 max-w-md text-xs leading-relaxed text-[#52677F]">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};
