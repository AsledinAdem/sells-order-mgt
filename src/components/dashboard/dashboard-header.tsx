"use client";

import { Package, Plus } from "lucide-react";

import { LogoMark } from "@/components/brand";
import { LiveClock } from "@/components/dashboard/live-clock";
import { UserMenu } from "@/components/dashboard/user-menu";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/providers/settings-provider";

export function DashboardHeader({
  email,
  onAddOrder,
  onOpenProducts,
  onOpenSettings,
}: {
  email: string;
  onAddOrder: () => void;
  onOpenProducts: () => void;
  onOpenSettings: () => void;
}) {
  const { resolved } = useSettings();
  const companyName = resolved.companyName || "Your workspace";

  return (
    <header className="relative z-40 shrink-0 border-b border-line/80 bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-[1500px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <LogoMark />
          <div className="min-w-0 leading-tight">
            <p className="truncate font-display text-[17px] font-semibold tracking-tight text-ink">
              {companyName}
            </p>
            <p className="truncate text-[13px] text-muted">
              Signed in as{" "}
              <span className="font-medium text-ink/80">
                {resolved.displayName}
              </span>
            </p>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <LiveClock className="hidden md:inline-flex" />
          <Button
            variant="secondary"
            onClick={onOpenProducts}
            size="sm"
            className="h-9 px-3"
            title="Products"
          >
            <Package className="size-4" strokeWidth={2.1} />
            <span className="hidden sm:inline">Products</span>
          </Button>
          <Button
            onClick={onAddOrder}
            size="sm"
            className="h-9 px-3"
            title="Add order"
          >
            <Plus className="size-4" strokeWidth={2.4} />
            <span className="hidden sm:inline">Add order</span>
          </Button>
          <UserMenu
            name={resolved.displayName}
            email={email}
            onOpenSettings={onOpenSettings}
          />
        </div>

        <LiveClock className="flex w-full justify-center md:hidden" />
      </div>
    </header>
  );
}
