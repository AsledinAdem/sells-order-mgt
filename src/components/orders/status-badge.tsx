import { STATUS_META } from "@/lib/status";
import type { OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export function StatusBadge({
  status,
  className,
  withDot = true,
}: {
  status: OrderStatus;
  className?: string;
  withDot?: boolean;
}) {
  const meta = STATUS_META[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ring-1 ring-inset",
        meta.badgeClass,
        className,
      )}
    >
      {withDot ? (
        <span className={cn("size-1.5 rounded-full", meta.dotClass)} />
      ) : null}
      {meta.label}
    </span>
  );
}
