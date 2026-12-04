"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-right"
      closeButton
      offset={16}
      duration={3800}
      toastOptions={{
        classNames: {
          toast:
            "!rounded-2xl !border !border-line !bg-white !font-sans !text-ink !shadow-xl !shadow-ink/10",
          title: "!text-sm !font-semibold !text-ink",
          description: "!text-[13px] !text-muted",
          actionButton:
            "!rounded-lg !bg-brand !px-3 !text-sm !font-medium !text-white",
          cancelButton:
            "!rounded-lg !bg-stone-100 !px-3 !text-sm !font-medium !text-muted",
          closeButton:
            "!border-line !bg-white !text-muted hover:!bg-stone-100 hover:!text-ink",
          success: "!border-emerald-200/70",
          error: "!border-red-200/80",
          info: "!border-amber-200/70",
        },
      }}
    />
  );
}
