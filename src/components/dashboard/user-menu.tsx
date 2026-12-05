"use client";

import { ChevronDown, Loader2, LogOut, Settings } from "lucide-react";
import { signOut } from "next-auth/react";
import { useEffect, useRef, useState } from "react";

import { clearDemoData } from "@/lib/demo";
import { cn, getInitials } from "@/lib/utils";

export function UserMenu({
  name,
  email,
  onOpenSettings,
}: {
  name: string;
  email: string;
  onOpenSettings: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  async function handleSignOut() {
    setSigningOut(true);

    try {
      clearDemoData();
      await signOut({ callbackUrl: "/login" });
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${name}`}
        className="flex items-center gap-2 rounded-full border border-line bg-white p-1 pr-1.5 text-left shadow-xs transition-colors outline-none hover:border-stone-300 focus-visible:ring-2 focus-visible:ring-brand/40 lg:pr-2.5"
      >
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-amber-100 text-sm font-semibold text-amber-800 ring-1 ring-amber-200/70">
          {getInitials(name)}
        </span>
        <span className="hidden max-w-[110px] truncate text-sm font-medium text-ink lg:block">
          {name}
        </span>
        <ChevronDown
          className={cn(
            "hidden size-3.5 text-muted transition-transform lg:block",
            open && "rotate-180",
          )}
          aria-hidden
        />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Account"
          className="animate-fade-in absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-line bg-white shadow-xl shadow-ink/10"
        >
          <div className="border-b border-line/70 px-4 py-3">
            <p className="truncate text-sm font-semibold text-ink">{name}</p>
            <p className="mt-0.5 truncate text-[13px] text-muted">{email}</p>
          </div>

          <div className="p-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onOpenSettings();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-ink transition-colors outline-none hover:bg-stone-100 focus-visible:bg-stone-100"
            >
              <Settings className="size-3.5 text-muted" />
              Workspace settings
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={handleSignOut}
              disabled={signingOut}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-red-600 transition-colors outline-none hover:bg-red-50 focus-visible:bg-red-50 disabled:opacity-60"
            >
              {signingOut ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <LogOut className="size-3.5" />
              )}
              {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
