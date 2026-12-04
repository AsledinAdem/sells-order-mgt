"use client";

import { Search, X } from "lucide-react";

import { STATUS_META, STATUS_ORDER } from "@/lib/status";
import type { Order, OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export type StatusFilter = OrderStatus | "all";

interface OrdersToolbarProps {
  orders: Order[];
  query: string;
  onQueryChange: (query: string) => void;
  status: StatusFilter;
  onStatusChange: (status: StatusFilter) => void;
}

export function OrdersToolbar({
  orders,
  query,
  onQueryChange,
  status,
  onStatusChange,
}: OrdersToolbarProps) {
  const counts: Record<StatusFilter, number> = {
    all: orders.length,
    pending: orders.filter((order) => order.status === "pending").length,
    preparing: orders.filter((order) => order.status === "preparing").length,
    delivered: orders.filter((order) => order.status === "delivered").length,
  };

  const filters: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "All" },
    ...STATUS_ORDER.map((value) => ({
      value,
      label: STATUS_META[value].label,
    })),
  ];

  return (
    <div className="shrink-0 border-b border-line/80 px-3 py-3 sm:px-5">
      <div className="flex flex-col gap-2.5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-base font-semibold text-ink sm:text-lg">
            Orders
          </h2>
          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[13px] font-medium text-muted tabular-nums">
            {counts.all}
          </span>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-56">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted/70"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Search orders…"
              aria-label="Search orders"
              className="h-10 w-full rounded-lg border border-line bg-white pr-8 pl-[34px] text-base text-ink shadow-xs outline-none transition placeholder:text-muted/55 focus:border-brand/50 focus:ring-4 focus:ring-brand/10 sm:h-[34px] sm:text-[13px] [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-1.5 grid size-6 -translate-y-1/2 place-items-center rounded-md text-muted hover:bg-stone-100 hover:text-ink"
              >
                <X className="size-3" />
              </button>
            ) : null}
          </div>

          <div
            className="no-scrollbar -mx-3 flex gap-1.5 overflow-x-auto px-3 sm:mx-0 sm:px-0"
            role="group"
            aria-label="Filter by status"
          >
            {filters.map((filter) => {
              const active = status === filter.value;
              const meta =
                filter.value === "all" ? null : STATUS_META[filter.value];

              return (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => onStatusChange(filter.value)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex h-[34px] shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
                    active
                      ? "border-ink bg-ink text-white shadow-xs"
                      : "border-line bg-white text-muted hover:border-stone-300 hover:text-ink",
                  )}
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      active
                        ? "bg-white/80"
                        : meta
                          ? meta.dotClass
                          : "bg-stone-400",
                    )}
                    aria-hidden
                  />
                  {filter.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 text-[11px] tabular-nums",
                      active
                        ? "bg-white/15 text-white"
                        : "bg-stone-100 text-muted",
                    )}
                  >
                    {counts[filter.value]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
