import React from 'react';

export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}> = ({ children, className = '', padding = 'md' }) => {
  const padMap = {
    none: '',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
  };
  return (
    <div
      className={`rounded-2xl border border-[#D8D2C7]/85 bg-white/95 backdrop-blur-sm shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A68B65]/75 hover:bg-white hover:shadow-panel ${padMap[padding]} ${className}`}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, action, className = '' }) => (
  <div className={`flex flex-wrap items-start justify-between gap-3 ${className}`}>
    <div>
      <h2 className="text-[16px] sm:text-[17px] font-bold text-[#172B4D] leading-snug">{title}</h2>
      {subtitle && <p className="mt-0.5 text-[13px] text-[#52677F]">{subtitle}</p>}
    </div>
    {action && <div className="flex items-center gap-2">{action}</div>}
  </div>
);

export const StatCard: React.FC<{
  label: string;
  value: string | number;
  sublabel?: string;
  icon: React.ReactNode;
  tone?: 'brand' | 'navy' | 'success' | 'warning' | 'danger';
  onClick?: () => void;
}> = ({ label, value, sublabel, icon, tone = 'brand', onClick }) => {
  const iconTone = {
    brand: 'bg-[#52677F]/10 text-[#172B4D] ring-1 ring-[#D8D2C7]',
    navy: 'bg-[#172B4D]/8 text-[#172B4D] ring-1 ring-[#D8D2C7]',
    success: 'bg-[#EEF6F3] text-[#2F6F5E] ring-1 ring-[#2F6F5E]/20',
    warning: 'bg-[#A68B65]/12 text-[#856A43] ring-1 ring-[#A68B65]/30',
    danger: 'bg-[#FDF0F0] text-[#B83A3A] ring-1 ring-[#B83A3A]/20',
  }[tone];

  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`group flex w-full items-start justify-between gap-3 rounded-2xl border border-[#D8D2C7]/85 bg-white/95 p-4 text-left backdrop-blur-sm shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A68B65] hover:bg-white hover:shadow-panel ${
        onClick
          ? 'cursor-pointer active:translate-y-0 focus:outline-none focus:ring-2 focus:ring-[#172B4D]/25'
          : ''
      }`}
    >
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#858585]">{label}</p>
        <p className="mt-1.5 text-2xl font-extrabold text-[#172B4D] tabular-nums">{value}</p>
        {sublabel && <p className="mt-1 truncate text-[12px] text-[#52677F]">{sublabel}</p>}
      </div>
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${iconTone}`}
      >
        {icon}
      </div>
    </Tag>
  );
};
