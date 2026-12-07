import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (nextPage: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  pageSize,
  totalItems,
  onPageChange,
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / Math.max(1, pageSize)));
  const current = Math.min(Math.max(1, page), totalPages);
  const startItem = totalItems === 0 ? 0 : (current - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, current * pageSize);

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-between wrap gap-2"
      style={{ marginTop: 12, fontSize: 12 }}
    >
      <span className="muted">
        Showing {startItem}–{endItem} of {totalItems}
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={current <= 1}
          onClick={() => onPageChange(current - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={14} /> Prev
        </button>
        <span style={{ padding: '0 8px', fontWeight: 600 }}>
          Page {current} / {totalPages}
        </span>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={current >= totalPages}
          onClick={() => onPageChange(current + 1)}
          aria-label="Next page"
        >
          Next <ChevronRight size={14} />
        </button>
      </div>
    </nav>
  );
};
