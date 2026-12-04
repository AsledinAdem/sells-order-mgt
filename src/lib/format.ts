import { getCountry } from "@/lib/countries";
import type { Order } from "@/lib/types";

function formatCurrency(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export function formatMoney(amount: number, currency: string) {
  return formatCurrency(Number.isFinite(amount) ? amount : 0, currency);
}

export function formatOrderTotal(order: Pick<Order, "quantity" | "unitPrice">, currency: string) {
  return formatMoney(order.quantity * order.unitPrice, currency);
}

function safeTimeZone(timeZone?: string) {
  if (!timeZone) return undefined;

  try {
    new Intl.DateTimeFormat("en-GB", { timeZone }).format(new Date());
    return timeZone;
  } catch {
    return undefined;
  }
}

export function formatOrderDate(iso: string, timeZone?: string) {
  const zone = safeTimeZone(timeZone);
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) {
    return { date: "Unknown", time: "" };
  }

  return {
    date: new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: zone,
    }).format(date),
    time: new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: zone,
    }).format(date),
  };
}

export function formatOrderDateTime(iso: string, timeZone?: string) {
  const zone = safeTimeZone(timeZone);
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) return "Unknown date";

  const datePart = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: zone,
  }).format(date);

  const timePart = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: zone,
  }).format(date);

  return `${datePart} · ${timePart}`;
}

export function formatFullPhone(iso: string, phone: string) {
  return `${getCountry(iso).dial} ${phone}`.trim();
}

export function getTimeZoneOffsetLabel(timeZone: string) {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "shortOffset",
    }).formatToParts(new Date());

    return parts.find((part) => part.type === "timeZoneName")?.value ?? "";
  } catch {
    return "";
  }
}
