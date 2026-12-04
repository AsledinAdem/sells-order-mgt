"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

interface PaginationProps {
  page: number;
  totalPages: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

function buildPageItems(page: number, totalPages: number) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set<number>([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages]
    .filter((value) => value >= 1 && value <= totalPages)
    .sort((a, b) => a - b);

  const items: (number | "ellipsis")[] = [];

  sorted.forEach((value, index) => {
    const previous = sorted[index - 1];

    if (previous && value - previous > 1) {
      items.push("ellipsis");
    }

    items.push(value);
  });

  return items;
}

export function OrdersPagination({
  page,
  totalPages,
  pageSize,
  totalItems,
  onPageChange,
}: PaginationProps) {
  const start = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);
  const pageItems = buildPageItems(page, totalPages);

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-line/80 px-3 py-2.5 sm:px-5">
      <p className="text-[13px] text-muted">
        Showing{" "}
        <span className="font-semibold text-ink tabular-nums">
          {start}–{end}
        </span>{" "}
        of <span className="font-semibold text-ink tabular-nums">{totalItems}</span>{" "}
        orders
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className="grid size-8 place-items-center rounded-lg border border-line bg-white text-muted shadow-xs transition-colors outline-none hover:border-stone-300 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40 disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronLeft className="size-3.5" />
        </button>

        <div className="hidden items-center gap-1 sm:flex">
          {pageItems.map((item, index) =>
            item === "ellipsis" ? (
              <span
                key={`ellipsis-${index}`}
                className="px-1 text-[13px] text-muted"
                aria-hidden
              >
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                aria-label={`Page ${item}`}
                aria-current={item === page ? "page" : undefined}
                className={cn(
                  "grid size-8 place-items-center rounded-lg text-[13px] font-medium tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
                  item === page
                    ? "bg-ink text-white shadow-xs"
                    : "border border-line bg-white text-muted hover:border-stone-300 hover:text-ink",
                )}
              >
                {item}
              </button>
            ),
          )}
        </div>

        <span className="text-[13px] text-muted tabular-nums sm:hidden">
          Page {page} of {totalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
          className="grid size-8 place-items-center rounded-lg border border-line bg-white text-muted shadow-xs transition-colors outline-none hover:border-stone-300 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40 disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronRight className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
