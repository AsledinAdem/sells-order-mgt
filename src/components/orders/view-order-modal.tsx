"use client";

import {
  Check,
  Mail,
  Pencil,
  Phone,
  ShoppingBag,
  User,
} from "lucide-react";

import { StatusBadge } from "@/components/orders/status-badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { getCountry, getCountryFlag } from "@/lib/countries";
import {
  formatMoney,
  formatOrderDateTime,
  formatOrderTotal,
} from "@/lib/format";
import { STATUS_META, STATUS_ORDER } from "@/lib/status";
import type { Order } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useSettings } from "@/providers/settings-provider";

function DetailRow({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Mail;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon
        className="mt-0.5 size-3.5 shrink-0 text-muted/70"
        strokeWidth={1.9}
      />
      <div className="min-w-0 flex-1">
        <dt className="text-xs font-medium tracking-wide text-muted uppercase">
          {label}
        </dt>
        <dd className="mt-0.5 text-[13px] leading-snug break-words text-ink">
          {children}
        </dd>
      </div>
    </div>
  );
}

export function ViewOrderModal({
  open,
  order,
  onClose,
  onEdit,
}: {
  open: boolean;
  order: Order;
  onClose: () => void;
  onEdit: () => void;
}) {
  const { resolved } = useSettings();
  const country = getCountry(order.countryIso);
  const currentIndex = STATUS_ORDER.indexOf(order.status);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={order.id}
      description={formatOrderDateTime(order.createdAt, resolved.timeZone)}
      eyebrow="Order details"
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button onClick={onEdit}>
            <Pencil className="size-3.5" />
            Edit order
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between rounded-2xl border border-line bg-stone-50/70 px-4 py-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">
              Status
            </p>
            <p className="mt-0.5 text-[13px] text-muted">
              {STATUS_META[order.status].description}
            </p>
          </div>
          <StatusBadge status={order.status} />
        </div>

        <div className="rounded-2xl border border-line bg-white p-4">
          <div className="flex items-start">
            {STATUS_ORDER.map((status, index) => {
              const reached = index <= currentIndex;
              const isLast = index === STATUS_ORDER.length - 1;

              return (
                <div
                  key={status}
                  className={cn("flex items-start", !isLast && "flex-1")}
                >
                  <div className="flex flex-col items-center gap-1.5">
                    <span
                      className={cn(
                        "grid size-6 place-items-center rounded-full ring-1 transition-colors",
                        reached
                          ? "bg-brand-soft text-brand ring-brand/25"
                          : "bg-stone-50 text-muted/60 ring-line",
                      )}
                    >
                      {reached ? (
                        <Check className="size-3" strokeWidth={3} />
                      ) : (
                        <span className="size-1.5 rounded-full bg-current" />
                      )}
                    </span>
                    <span
                      className={cn(
                        "text-[11px] font-medium whitespace-nowrap",
                        reached ? "text-ink" : "text-muted/70",
                      )}
                    >
                      {STATUS_META[status].label}
                    </span>
                  </div>
                  {!isLast ? (
                    <div
                      className={cn(
                        "mx-1.5 mt-[11px] h-0.5 flex-1 rounded-full",
                        index < currentIndex ? "bg-brand/40" : "bg-line",
                      )}
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        <section className="rounded-2xl border border-line bg-stone-50/60 p-4">
          <h3 className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">
            Customer
          </h3>
          <dl className="mt-3 space-y-2.5">
            <DetailRow icon={User} label="Full name">
              {order.customerName}
            </DetailRow>
            <DetailRow icon={Mail} label="Email address">
              <a
                href={`mailto:${order.email}`}
                className="transition-colors hover:text-brand hover:underline"
              >
                {order.email}
              </a>
            </DetailRow>
            <DetailRow icon={Phone} label="Phone number">
              <span className="whitespace-nowrap">
                <span aria-hidden>{getCountryFlag(order.countryIso)}</span>{" "}
                {country.dial} {order.phone}
              </span>
            </DetailRow>
          </dl>
        </section>

        <section className="rounded-2xl border border-line bg-white p-4">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
              <ShoppingBag className="size-4" strokeWidth={2} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm leading-snug font-semibold text-ink">
                {order.productName}
              </p>
              <p className="mt-0.5 text-[13px] text-muted">
                {order.quantity} × {formatMoney(order.unitPrice, resolved.currency)}
              </p>
            </div>
            <p className="shrink-0 text-sm font-semibold text-ink tabular-nums">
              {formatOrderTotal(order, resolved.currency)}
            </p>
          </div>

          <div className="mt-3.5 flex items-center justify-between border-t border-line/80 pt-3">
            <p className="text-[13px] font-medium text-muted">Total price</p>
            <p className="font-display text-xl font-semibold text-ink tabular-nums">
              {formatOrderTotal(order, resolved.currency)}
            </p>
          </div>
        </section>
      </div>
    </Modal>
  );
}
