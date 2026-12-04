import { ChevronDown } from "lucide-react";
import { forwardRef, type SelectHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, invalid, children, ...props },
  ref,
) {
  return (
    <div className="relative min-w-0">
      <select
        ref={ref}
        className={cn(
          "h-10 w-full appearance-none truncate rounded-xl border border-line bg-white py-0 pr-9 pl-3.5 text-base text-ink shadow-xs outline-none transition focus:border-brand/50 focus:ring-4 focus:ring-brand/10 disabled:cursor-not-allowed disabled:bg-stone-50 disabled:text-muted sm:text-sm",
          invalid &&
            "border-red-300 focus:border-red-400 focus:ring-red-100",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted"
        strokeWidth={2}
      />
    </div>
  );
});
