"use client";

import { CalendarDays, Clock3 } from "lucide-react";
import { useEffect, useState } from "react";

import { useSettings } from "@/providers/settings-provider";
import { cn } from "@/lib/utils";

export function LiveClock({ className }: { className?: string }) {
  const { resolved } = useSettings();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const interval = window.setInterval(() => setNow(new Date()), 1000);

    return () => window.clearInterval(interval);
  }, []);

  const timeZone = resolved.timeZone;

  const fullDate = now
    ? new Intl.DateTimeFormat("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone,
      }).format(now)
    : "—";

  const shortDate = now
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        timeZone,
      }).format(now)
    : "—";

  const time = now
    ? new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
        timeZone,
      }).format(now)
    : "—";

  const shortTime = now
    ? new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone,
      }).format(now)
    : "—";

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-line/80 bg-white/70 px-3 py-1.5 text-[13px] text-muted shadow-xs backdrop-blur-sm",
        className,
      )}
      aria-label="Current date and time"
    >
      <CalendarDays className="size-3.5 text-brand/80" aria-hidden />
      <span className="hidden font-medium text-ink sm:inline">{fullDate}</span>
      <span className="font-medium text-ink sm:hidden">{shortDate}</span>
      <span className="h-3 w-px bg-line" aria-hidden />
      <Clock3 className="size-3.5 text-brand/80" aria-hidden />
      <span className="hidden font-medium text-ink tabular-nums sm:inline">
        {time}
      </span>
      <span className="font-medium text-ink tabular-nums sm:hidden">
        {shortTime}
      </span>
    </div>
  );
}
