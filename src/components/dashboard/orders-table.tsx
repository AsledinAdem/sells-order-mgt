"use client";

import {
  Eye,
  PackageOpen,
  Pencil,
  Plus,
  SearchX,
  Trash2,
  type LucideIcon,
} from "lucide-react";

import { StatusBadge } from "@/components/orders/status-badge";
import { Button } from "@/components/ui/button";
import { getCountry, getCountryFlag } from "@/lib/countries";
import {
  formatMoney,
  formatOrderDate,
  formatOrderTotal,
} from "@/lib/format";
import type { Order } from "@/lib/types";
import { cn } from "@/lib/utils";

interface OrdersTableProps {
  orders: Order[];
  currency: string;
  timeZone: string;
  hasOrders: boolean;
  isFiltered: boolean;
  onView: (orderId: string) => void;
  onEdit: (orderId: string) => void;
  onDelete: (orderId: string) => void;
  onAddOrder: () => void;
  onClearFilters: () => void;
}

const headerCellClass =
  "sticky top-0 z-10 border-b border-line/80 bg-[#fbfaf7]/95 px-3 py-2.5 text-left text-xs font-semibold tracking-[0.12em] whitespace-nowrap text-muted uppercase backdrop-blur-sm";

const bodyCellClass = "border-b border-line/60 px-3 py-2.5 align-middle";

function RowAction({
  label,
  icon: Icon,
  onClick,
  danger,
}: {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={cn(
        "grid size-8 place-items-center rounded-lg text-muted transition-colors outline-none hover:bg-stone-100 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40",
        danger && "hover:bg-red-50 hover:text-red-600",
      )}
    >
      <Icon className="size-3.5" strokeWidth={2} />
    </button>
  );
}

function EmptyState({
  hasOrders,
  onAddOrder,
  onClearFilters,
}: {
  hasOrders: boolean;
  onAddOrder: () => void;
  onClearFilters: () => void;
}) {
  const Icon = hasOrders ? SearchX : PackageOpen;

  return (
    <div className="grid h-full min-h-[220px] place-items-center px-6 py-10">
      <div className="flex max-w-xs flex-col items-center text-center">
        <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-stone-100 text-muted">
          <Icon className="size-5" strokeWidth={1.8} />
        </span>
        <p className="font-display text-base font-semibold text-ink">
          {hasOrders ? "No matching orders" : "No orders yet"}
        </p>
        <p className="mt-1 text-[13px] leading-relaxed text-muted">
          {hasOrders
            ? "Try a different search term or clear the status filter."
            : "Create your first order and it will appear here, newest first."}
        </p>
        <Button
          variant={hasOrders ? "secondary" : "primary"}
          size="sm"
          className="mt-4"
          onClick={hasOrders ? onClearFilters : onAddOrder}
        >
          {hasOrders ? (
            "Clear filters"
          ) : (
            <>
              <Plus className="size-3.5" />
              Add order
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

export function OrdersTable({
  orders,
  currency,
  timeZone,
  hasOrders,
  isFiltered,
  onView,
  onEdit,
  onDelete,
  onAddOrder,
  onClearFilters,
}: OrdersTableProps) {
  return (
    <div className="scrollbar-subtle min-h-0 flex-1 overflow-auto">
      {orders.length === 0 ? (
        <EmptyState
          hasOrders={isFiltered}
          onAddOrder={onAddOrder}
          onClearFilters={onClearFilters}
        />
      ) : (
        <table className="w-full min-w-[1120px] border-separate border-spacing-0 text-sm">
          <caption className="sr-only">Sales orders</caption>
          <thead>
            <tr>
              <th scope="col" className={headerCellClass}>
                Order ID
              </th>
              <th scope="col" className={headerCellClass}>
                Order date
              </th>
              <th scope="col" className={headerCellClass}>
                Customer
              </th>
              <th scope="col" className={headerCellClass}>
                Email
              </th>
              <th scope="col" className={headerCellClass}>
                Phone
              </th>
              <th scope="col" className={cn(headerCellClass, "text-center")}>
                Qty
              </th>
              <th scope="col" className={cn(headerCellClass, "text-right")}>
                Unit price
              </th>
              <th scope="col" className={cn(headerCellClass, "text-right")}>
                Total price
              </th>
              <th scope="col" className={headerCellClass}>
                Status
              </th>
              <th scope="col" className={cn(headerCellClass, "text-right")}>
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const { date, time } = formatOrderDate(
                order.createdAt,
                timeZone,
              );

              return (
                <tr
                  key={order.id}
                  className="group transition-colors hover:bg-brand-soft/25"
                >
                  <td className={bodyCellClass}>
                    <span className="font-mono text-[13px] font-semibold tracking-tight text-ink">
                      {order.id}
                    </span>
                  </td>
                  <td className={bodyCellClass}>
                    <span className="block font-medium whitespace-nowrap text-ink">
                      {date}
                    </span>
                    <span className="block text-[13px] text-muted tabular-nums">
                      {time}
                    </span>
                  </td>
                  <td className={bodyCellClass}>
                    <span className="block max-w-[150px] truncate font-medium text-ink">
                      {order.customerName}
                    </span>
                  </td>
                  <td className={bodyCellClass}>
                    <span
                      className="block max-w-[180px] truncate text-[13px] text-muted"
                      title={order.email}
                    >
                      {order.email}
                    </span>
                  </td>
                  <td className={bodyCellClass}>
                    <span className="inline-flex items-center gap-1.5 text-[13px] whitespace-nowrap text-muted">
                      <span aria-hidden>{getCountryFlag(order.countryIso)}</span>
                      {getCountry(order.countryIso).dial} {order.phone}
                    </span>
                  </td>
                  <td className={cn(bodyCellClass, "text-center")}>
                    <span className="font-medium text-ink tabular-nums">
                      {order.quantity}
                    </span>
                  </td>
                  <td className={cn(bodyCellClass, "text-right")}>
                    <span className="text-[13px] whitespace-nowrap text-muted tabular-nums">
                      {formatMoney(order.unitPrice, currency)}
                    </span>
                  </td>
                  <td className={cn(bodyCellClass, "text-right")}>
                    <span className="font-semibold whitespace-nowrap text-ink tabular-nums">
                      {formatOrderTotal(order, currency)}
                    </span>
                  </td>
                  <td className={bodyCellClass}>
                    <StatusBadge status={order.status} />
                  </td>
                  <td className={cn(bodyCellClass, "text-right")}>
                    <div className="flex items-center justify-end gap-0.5">
                      <RowAction
                        label={`View order ${order.id}`}
                        icon={Eye}
                        onClick={() => onView(order.id)}
                      />
                      <RowAction
                        label={`Edit order ${order.id}`}
                        icon={Pencil}
                        onClick={() => onEdit(order.id)}
                      />
                      <RowAction
                        label={`Delete order ${order.id}`}
                        icon={Trash2}
                        onClick={() => onDelete(order.id)}
                        danger
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
