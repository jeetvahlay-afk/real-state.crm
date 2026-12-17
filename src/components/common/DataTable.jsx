import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import EmptyState from './EmptyState';

export default function DataTable({
  data = [],
  columns = [],
  keyField = 'id',
  pageSize = 8,
  onRowClick,
  emptyTitle,
  emptyDescription,
  emptyAction,
}) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [page, setPage] = useState(1);

  const sortedData = useMemo(() => {
    if (!sortConfig.key) return data;
    const col = columns.find((c) => c.key === sortConfig.key);
    return [...data].sort((a, b) => {
      const aVal = col?.sortValue ? col.sortValue(a) : a[sortConfig.key];
      const bVal = col?.sortValue ? col.sortValue(b) : b[sortConfig.key];
      if (aVal === bVal) return 0;
      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
      }
      return sortConfig.direction === 'asc'
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });
  }, [data, columns, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageRows = sortedData.slice(startIdx, startIdx + pageSize);

  const handleSort = (key) => {
    setPage(1);
    setSortConfig((prev) => {
      if (prev.key !== key) return { key, direction: 'asc' };
      return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
    });
  };

  if (data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#E7ECF2] bg-white shadow-[0_1px_2px_rgba(16,43,70,0.03)]">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[#E7ECF2] bg-[#F5F7FA]/80 text-[11px] font-semibold uppercase tracking-wider text-[#758397]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-3 py-2.5 sm:px-4 sm:py-3 whitespace-nowrap ${col.align === 'right' ? 'text-right' : ''} ${
                    col.sortable ? 'cursor-pointer select-none hover:text-[#172B45]' : ''
                  }`}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <span
                    className={`inline-flex items-center gap-1 ${
                      col.align === 'right' ? 'flex-row-reverse' : ''
                    }`}
                  >
                    {col.label}
                    {col.sortable && (
                      <span className="text-[#758397]/70">
                        {sortConfig.key === col.key ? (
                          sortConfig.direction === 'asc' ? (
                            <ArrowUp className="h-3 w-3 text-[#078C91]" />
                          ) : (
                            <ArrowDown className="h-3 w-3 text-[#078C91]" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3" />
                        )}
                      </span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7ECF2]">
            {pageRows.map((row) => (
              <tr
                key={row[keyField]}
                onClick={() => onRowClick?.(row)}
                className={`transition-colors ${
                  onRowClick ? 'cursor-pointer hover:bg-[#F5F7FA]/80' : 'hover:bg-[#F5F7FA]/40'
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-3 py-2.5 sm:px-4 sm:py-3 whitespace-nowrap text-[#172B45] ${
                      col.align === 'right' ? 'text-right tabular-nums' : ''
                    } ${col.className || ''}`}
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      <div className="flex flex-col gap-2 border-t border-[#E7ECF2] bg-white px-4 py-3 text-xs text-[#758397] sm:flex-row sm:items-center sm:justify-between">
        <div>
          Showing <span className="font-semibold text-[#172B45]">{startIdx + 1}</span>–
          <span className="font-semibold text-[#172B45]">
            {Math.min(startIdx + pageSize, sortedData.length)}
          </span>{' '}
          of <span className="font-semibold text-[#172B45]">{sortedData.length}</span> records
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex h-7 items-center gap-1 rounded-md border border-[#E7ECF2] px-2.5 font-medium text-[#172B45] hover:bg-[#F5F7FA] disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>
          <span className="px-2 font-medium text-[#172B45]">
            Page {safePage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex h-7 items-center gap-1 rounded-md border border-[#E7ECF2] px-2.5 font-medium text-[#172B45] hover:bg-[#F5F7FA] disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
