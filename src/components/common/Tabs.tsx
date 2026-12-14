import React, { useId } from 'react';
import { motion } from 'framer-motion';

export interface TabOption {
  id: string;
  label: string;
  count?: number;
}

interface TabsProps {
  tabs: TabOption[];
  activeTab: string;
  onChange: (id: string) => void;
  variant?: 'underline' | 'pills';
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  variant = 'pills',
}) => {
  const layoutGroupId = useId();

  if (variant === 'underline') {
    return (
      <div className="flex gap-1 overflow-x-auto border-b border-[#D8D2C7] pb-px">
        {tabs.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={`relative inline-flex shrink-0 cursor-pointer items-center gap-2 px-3.5 py-2.5 text-sm font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#172B4D]/25 ${
                active ? 'text-[#172B4D]' : 'text-[#858585] hover:text-[#343A40]'
              }`}
            >
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                    active ? 'bg-[#172B4D]/10 text-[#172B4D]' : 'bg-[#F7F5F0] text-[#52677F]'
                  }`}
                >
                  {tab.count}
                </span>
              )}
              {active && (
                <motion.span
                  layoutId={`tab-underline-${layoutGroupId}`}
                  transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-[#A68B65]"
                />
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#D8D2C7]/85 bg-[#F7F5F0]/80 p-1.5 backdrop-blur-sm">
      {tabs.map((tab) => {
        const active = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`relative inline-flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#172B4D]/25 sm:text-sm ${
              active ? 'text-[#172B4D]' : 'text-[#52677F] hover:text-[#172B4D]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={`tab-pill-${layoutGroupId}`}
                transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                className="absolute inset-0 rounded-xl border border-[#D8D2C7]/80 bg-white shadow-sm"
              />
            )}
            <span className="relative z-10">{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={`relative z-10 rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                  active ? 'bg-[#172B4D]/10 text-[#172B4D]' : 'bg-white/70 text-[#52677F]'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
