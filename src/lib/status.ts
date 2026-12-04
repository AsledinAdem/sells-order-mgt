import type { OrderStatus } from "@/lib/types";

interface StatusMeta {
  label: string;
  description: string;
  badgeClass: string;
  dotClass: string;
  barClass: string;
}

export const STATUS_ORDER: OrderStatus[] = ["pending", "preparing", "delivered"];

export const STATUS_META: Record<OrderStatus, StatusMeta> = {
  pending: {
    label: "Pending",
    description: "Waiting to be prepared",
    badgeClass: "bg-amber-50 text-amber-700 ring-amber-200/80",
    dotClass: "bg-amber-500",
    barClass: "bg-amber-400",
  },
  preparing: {
    label: "Preparing",
    description: "Being packed right now",
    badgeClass: "bg-blue-50 text-blue-700 ring-blue-200/80",
    dotClass: "bg-blue-500",
    barClass: "bg-blue-400",
  },
  delivered: {
    label: "Delivered",
    description: "Completed and handed over",
    badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
    dotClass: "bg-emerald-500",
    barClass: "bg-emerald-400",
  },
};
