import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-amber-500 via-orange-600 to-amber-800 text-white shadow-sm shadow-amber-900/20 ring-1 ring-white/30",
        className,
      )}
      aria-hidden
    >
      {/*
        An order slip with a completed check — the visual shorthand for an
        "order desk". Drawn as inline SVG (rather than a generic icon) so the
        mark reads clearly at header, dialog, and empty-state sizes.
      */}
      <svg viewBox="0 0 24 24" fill="none" className="size-1/2">
        <path
          d="M6.6 4.1h7.2l3.6 3.6v11.05c0 .72-.58 1.3-1.3 1.3H6.6c-.72 0-1.3-.58-1.3-1.3V5.4c0-.72.58-1.3 1.3-1.3Z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M13.8 4.1v3.6h3.6"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M8.7 11.3h6.6"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="m8.9 15.1 1.55 1.55 3.1-3.35"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

interface BrandLockupProps {
  subtitle?: string;
  className?: string;
  markClassName?: string;
  titleClassName?: string;
}

export function BrandLockup({
  subtitle,
  className,
  markClassName,
  titleClassName,
}: BrandLockupProps) {
  return (
    <div className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <LogoMark className={markClassName} />
      <div className="min-w-0 leading-tight">
        <p
          className={cn(
            "truncate font-display text-lg font-semibold tracking-tight text-ink",
            titleClassName,
          )}
        >
          {APP_NAME}
        </p>
        {subtitle ? (
          <p className="truncate text-[13px] text-muted">{subtitle}</p>
        ) : null}
      </div>
    </div>
  );
}
