import React from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { EmptyState } from './EmptyState';
import { Pagination } from './Pagination';

export interface TableColumn<T> {
  key: string;
  header: string;
  sortable?: boolean;
  align?: 'left' | 'right' | 'center';
  render: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  keyExtractor: (row: T) => string;
  sortKey?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (key: string) => void;
  page?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  emptyTitle?: string;
  emptyMessage?: string;
  mobileCardRender?: (row: T) => React.ReactNode;
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  sortKey,
  sortDirection,
  onSort,
  page = 1,
  pageSize = 8,
  onPageChange,
  emptyTitle = 'No matching records',
  emptyMessage = 'Try adjusting your search query or active filters.',
  mobileCardRender,
}: DataTableProps<T>) {
  if (data.length === 0) {
    return (
      <div className="rounded-2xl border border-[#D8D2C7] bg-white/95 p-6 backdrop-blur-sm shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A68B65]/80 hover:shadow-panel">
        <EmptyState title={emptyTitle} message={emptyMessage} />
      </div>
    );
  }

  const paginated = onPageChange
    ? data.slice((page - 1) * pageSize, page * pageSize)
    : data;

  return (
    <div className="overflow-hidden rounded-2xl border border-[#D8D2C7] bg-white/95 backdrop-blur-sm shadow-card transition-all duration-200 hover:border-[#A68B65]/80 hover:shadow-panel">
      {/* Desktop / Tablet Table */}
      <div className={`${mobileCardRender ? 'hidden md:block' : 'block'} overflow-x-auto`}>
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#D8D2C7] bg-[#F7F5F0]/85 text-xs font-bold uppercase tracking-wider text-[#52677F]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 whitespace-nowrap ${
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                        ? 'text-center'
                        : 'text-left'
                  }`}
                >
                  {col.sortable && onSort ? (
                    <button
                      type="button"
                      onClick={() => onSort(col.key)}
                      className="inline-flex items-center gap-1 hover:text-[#172B4D]"
                    >
                      <span>{col.header}</span>
                      {sortKey === col.key &&
                        (sortDirection === 'asc' ? (
                          <ArrowUp className="h-3.5 w-3.5 text-[#172B4D]" />
                        ) : (
                          <ArrowDown className="h-3.5 w-3.5 text-[#172B4D]" />
                        ))}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D8D2C7]/55">
            {paginated.map((row) => (
              <tr key={keyExtractor(row)} className="transition hover:bg-[#F7F5F0]/65">
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3 align-middle text-[#343A40] ${
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                          ? 'text-center'
                          : 'text-left'
                    }`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List (zero horizontal overflow on 375px / 425px) */}
      {mobileCardRender && (
        <div className="divide-y divide-[#D8D2C7]/70 md:hidden">
          {paginated.map((row) => (
            <div key={keyExtractor(row)} className="p-4">
              {mobileCardRender(row)}
            </div>
          ))}
        </div>
      )}

      {onPageChange && (
        <Pagination
          currentPage={page}
          totalItems={data.length}
          pageSize={pageSize}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}
