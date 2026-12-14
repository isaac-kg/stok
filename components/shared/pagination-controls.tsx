"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PaginationControlsProps {
  page: number;
  size: number;
  total: number;
  onPageChange: (page: number) => void;
  onSizeChange: (size: number) => void;
}

export default function PaginationControls({
  page,
  size,
  total,
  onPageChange,
  onSizeChange,
}: PaginationControlsProps): React.ReactElement {
  const totalPages = Math.max(1, Math.ceil(total / size));
  const firstItem = total === 0 ? 0 : (page - 1) * size + 1;
  const lastItem = Math.min(page * size, total);

  return (
    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500">
        Showing {firstItem}–{lastItem} of {total}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <label
          htmlFor="pagination-size"
          className="text-sm text-slate-500"
        >
          Rows per page
        </label>
        <select
          id="pagination-size"
          value={size}
          onChange={(event) => onSizeChange(Number(event.target.value))}
          className="h-9 rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-700"
        >
          {[10, 25, 50, 100].map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <span className="min-w-20 text-center text-sm text-slate-500">
          Page {page} of {totalPages}
        </span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Next page"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
