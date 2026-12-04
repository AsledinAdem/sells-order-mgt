import {
  CircleCheck,
  Clock3,
  ShoppingBag,
  type LucideIcon,
} from "lucide-react";

import type { Order } from "@/lib/types";
import { cn } from "@/lib/utils";

interface StatCard {
  label: string;
  value: number;
  hint: string;
  icon: LucideIcon;
  tileClass: string;
  barClass: string;
}

export function SummaryCards({ orders }: { orders: Order[] }) {
  const total = orders.length;
  const pending = orders.filter((order) => order.status === "pending").length;
  const delivered = orders.filter(
    (order) => order.status === "delivered",
  ).length;

  const pendingShare = total > 0 ? Math.round((pending / total) * 100) : 0;
  const deliveredShare =
    total > 0 ? Math.round((delivered / total) * 100) : 0;

  const cards: StatCard[] = [
    {
      label: "Total orders",
      value: total,
      hint: "All orders in your workspace",
      icon: ShoppingBag,
      tileClass: "bg-stone-100 text-stone-600",
      barClass: "bg-stone-300",
    },
    {
      label: "Pending orders",
      value: pending,
      hint: `${pendingShare}% waiting to be prepared`,
      icon: Clock3,
      tileClass: "bg-amber-50 text-amber-700",
      barClass: "bg-amber-400",
    },
    {
      label: "Delivered orders",
      value: delivered,
      hint: `${deliveredShare}% completed and handed over`,
      icon: CircleCheck,
      tileClass: "bg-emerald-50 text-emerald-700",
      barClass: "bg-emerald-400",
    },
  ];

  return (
    <section
      aria-label="Order summary"
      className="grid shrink-0 grid-cols-3 gap-2.5 sm:gap-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <article
            key={card.label}
            className="relative overflow-hidden rounded-2xl border border-line/90 bg-surface p-3 shadow-card sm:p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-muted">
                  {card.label}
                </p>
                <p className="mt-1 font-display text-2xl leading-none font-semibold text-ink tabular-nums sm:mt-1.5 sm:text-3xl">
                  {card.value}
                </p>
                <p className="mt-1.5 hidden truncate text-[13px] text-muted sm:block">
                  {card.hint}
                </p>
              </div>
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-xl sm:size-9",
                  card.tileClass,
                )}
                aria-hidden
              >
                <Icon className="size-4" strokeWidth={2.1} />
              </span>
            </div>
            <span
              className={cn(
                "absolute inset-x-0 bottom-0 h-0.5 opacity-70",
                card.barClass,
              )}
              aria-hidden
            />
          </article>
        );
      })}
    </section>
  );
}
