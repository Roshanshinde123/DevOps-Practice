import React from 'react';

type BadgeTone = 'neutral' | 'brand' | 'navy' | 'success' | 'warning' | 'danger' | 'info';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-[#F7F5F0] text-[#52677F] border-[#D8D2C7]',
  brand: 'bg-[#52677F]/10 text-[#172B4D] border-[#52677F]/25',
  navy: 'bg-[#172B4D]/8 text-[#172B4D] border-[#172B4D]/20',
  success: 'bg-[#EEF6F3] text-[#2F6F5E] border-[#BBDAD0]',
  warning: 'bg-[#A68B65]/12 text-[#7A613E] border-[#A68B65]/35',
  danger: 'bg-[#FDF0F0] text-[#B83A3A] border-[#EBC7C7]',
  info: 'bg-[#52677F]/10 text-[#52677F] border-[#D8D2C7]',
};

const STATUS_TONE_MAP: Record<string, BadgeTone> = {
  // Verification & Accounts
  Verified: 'success',
  Active: 'success',
  Pending: 'warning',
  'Pending Approval': 'warning',
  'Not Submitted': 'neutral',
  'Changes Requested': 'warning',
  Rejected: 'danger',
  Inactive: 'neutral',
  Blocked: 'danger',
  Draft: 'neutral',
  Closed: 'neutral',
  Published: 'success',
  Approved: 'success',

  // Applications & Recruitment
  Applied: 'brand',
  'Under Review': 'info',
  'Resume Screening': 'info',
  Assessment: 'warning',
  'Technical Interview': 'brand',
  'HR Interview': 'navy',
  Shortlisted: 'success',
  Selected: 'success',
  'Offer Released': 'success',
  Withdrawn: 'neutral',

  // Interviews & Offers
  Scheduled: 'brand',
  Completed: 'success',
  Cancelled: 'danger',
  Cleared: 'success',
  'Needs Review': 'warning',
  Released: 'brand',
  Accepted: 'success',

  // Eligibility
  ELIGIBLE: 'success',
  Eligible: 'success',
  NOT_ELIGIBLE: 'danger',
  'Not Eligible': 'danger',
  VERIFICATION_REQUIRED: 'warning',
  'Verification Required': 'warning',
  PASS: 'success',
  FAIL: 'danger',

  // Roles
  STUDENT: 'brand',
  FACULTY: 'info',
  RECRUITER: 'navy',
  TPO: 'success',
  SUPER_ADMIN: 'warning',
};

export interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  status?: string;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, tone, status, className = '' }) => {
  const resolvedTone: BadgeTone = tone ?? (status ? STATUS_TONE_MAP[status] ?? 'neutral' : 'neutral');
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-5 whitespace-nowrap ${TONE_CLASSES[resolvedTone]} ${className}`}
    >
      {children}
    </span>
  );
};
