import { forwardRef, type InputHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, invalid, ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      className={cn(
        "h-10 w-full min-w-0 rounded-xl border border-line bg-white px-3.5 text-base text-ink shadow-xs outline-none transition placeholder:text-muted/55 focus:border-brand/50 focus:ring-4 focus:ring-brand/10 disabled:cursor-not-allowed disabled:bg-stone-50 disabled:text-muted sm:text-sm",
        invalid &&
          "border-red-300 focus:border-red-400 focus:ring-red-100",
        className,
      )}
      {...props}
    />
  );
});
