import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems <= pageSize) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(totalItems, currentPage * pageSize);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D8D2C7]/80 bg-[#F7F5F0]/60 px-4 py-3 text-xs text-[#52677F]">
      <p className="tabular-nums">
        Showing <span className="font-semibold text-[#172B4D]">{start}</span>–
        <span className="font-semibold text-[#172B4D]">{end}</span> of{' '}
        <span className="font-semibold text-[#172B4D]">{totalItems}</span>
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1}
          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#D8D2C7] bg-white px-2.5 py-1.5 font-semibold text-[#172B4D] transition-colors hover:bg-[#F7F5F0] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" /> Prev
        </button>
        <span className="px-2 font-semibold text-[#172B4D] tabular-nums">
          Page {currentPage} / {totalPages}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage >= totalPages}
          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#D8D2C7] bg-white px-2.5 py-1.5 font-semibold text-[#172B4D] transition-colors hover:bg-[#F7F5F0] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
