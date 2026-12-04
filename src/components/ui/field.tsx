import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface FieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

export function Field({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
  className,
}: FieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label
          htmlFor={htmlFor}
          className="text-sm leading-none font-medium text-ink"
        >
          {label}
          {required ? <span className="ml-0.5 text-brand">*</span> : null}
        </label>
        {hint ? (
          <span className="text-[13px] leading-none text-muted">{hint}</span>
        ) : null}
      </div>
      {children}
      {error ? (
        <p
          id={`${htmlFor}-error`}
          role="alert"
          className="text-[13px] leading-snug text-red-600"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
