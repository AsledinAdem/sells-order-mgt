"use client";

import { CalendarDays, Loader2, Mail, Phone, Trash2, TriangleAlert } from "lucide-react";
import { useState } from "react";

import { StatusBadge } from "@/components/orders/status-badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { getCountry } from "@/lib/countries";
import {
  formatMoney,
  formatOrderDateTime,
  formatOrderTotal,
} from "@/lib/format";
import type { Order } from "@/lib/types";
import { useSettings } from "@/providers/settings-provider";

export function DeleteOrderModal({
  open,
  order,
  onClose,
  onConfirm,
}: {
  open: boolean;
  order: Order;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const { resolved } = useSettings();
  const [pending, setPending] = useState(false);
  const country = getCountry(order.countryIso);

  async function handleConfirm() {
    setPending(true);

    try {
      await onConfirm();
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Delete this order?"
      description={`${order.id} will be permanently removed from your workspace.`}
      eyebrow="Confirm deletion"
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleConfirm}
            disabled={pending}
          >
            {pending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Trash2 className="size-3.5" />
            )}
            {pending ? "Deleting…" : "Delete order"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50/80 p-4">
          <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-red-100 text-red-600">
            <TriangleAlert className="size-3.5" />
          </span>
          <p className="text-[13px] leading-relaxed text-red-800">
            This can&apos;t be undone. Review the order details below before
            confirming.
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-stone-50/60 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-sm font-semibold text-ink">
                {order.id}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-[13px] text-muted">
                <CalendarDays className="size-3" />
                {formatOrderDateTime(order.createdAt, resolved.timeZone)}
              </p>
            </div>
            <StatusBadge status={order.status} />
          </div>

          <dl className="mt-3.5 space-y-2 border-t border-line/80 pt-3 text-[13px]">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-muted">Customer</dt>
              <dd className="text-right font-medium text-ink">
                {order.customerName}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="mt-0.5 shrink-0 text-muted">Email</dt>
              <dd className="flex items-start gap-1 text-right break-all text-ink">
                <Mail className="mt-0.5 hidden size-3 shrink-0 text-muted sm:block" />
                {order.email}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-muted">Phone</dt>
              <dd className="flex items-center gap-1 text-right text-ink">
                <Phone className="size-3 text-muted" />
                {country.dial} {order.phone}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-muted">Product</dt>
              <dd className="text-right text-ink">{order.productName}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-muted">Qty × unit</dt>
              <dd className="text-right text-ink tabular-nums">
                {order.quantity} ×{" "}
                {formatMoney(order.unitPrice, resolved.currency)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 border-t border-line/70 pt-2">
              <dt className="font-medium text-ink">Total</dt>
              <dd className="text-right font-display text-base font-semibold text-ink tabular-nums">
                {formatOrderTotal(order, resolved.currency)}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </Modal>
  );
}
