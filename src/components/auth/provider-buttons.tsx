"use client";

import { Loader2 } from "lucide-react";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { toast } from "sonner";

import { GoogleIcon } from "@/components/auth/provider-icons";
import { Button } from "@/components/ui/button";
import {
  AUTH_PROVIDERS,
  type AuthProviderId,
  type ProviderAvailability,
} from "@/lib/auth-providers";
import { cn } from "@/lib/utils";

const providerIcons: Record<AuthProviderId, typeof GoogleIcon> = {
  google: GoogleIcon,
};

const providerOrder: AuthProviderId[] = ["google"];

export function ProviderButtons({
  availability,
}: {
  availability: ProviderAvailability;
}) {
  const [pending, setPending] = useState<AuthProviderId | null>(null);
  const anyConfigured = Object.values(availability).some(Boolean);

  async function handleProviderClick(providerId: AuthProviderId) {
    if (!availability[providerId]) {
      const provider = AUTH_PROVIDERS[providerId];

      toast.info(`${provider.label} sign-in isn't connected yet`, {
        description: `Add ${provider.envKeys.join(" and ")} to .env.local to activate the official ${provider.label} flow.`,
      });
      return;
    }

    setPending(providerId);

    try {
      await signIn(providerId, { callbackUrl: "/dashboard" });
    } catch {
      setPending(null);
      toast.error("We couldn't start that sign-in. Please try again.");
    }
  }

  return (
    <div>
      <div className="my-5 flex items-center gap-3 text-xs font-medium tracking-[0.14em] text-muted uppercase">
        <span className="h-px flex-1 bg-line" />
        or continue with
        <span className="h-px flex-1 bg-line" />
      </div>

      <div className="grid grid-cols-1 gap-2">
        {providerOrder.map((providerId) => {
          const provider = AUTH_PROVIDERS[providerId];
          const Icon = providerIcons[providerId];
          const isPending = pending === providerId;

          return (
            <Button
              key={providerId}
              variant="secondary"
              size="sm"
              onClick={() => handleProviderClick(providerId)}
              disabled={pending !== null}
              aria-label={`Continue with ${provider.label}`}
              title={`Continue with ${provider.label}`}
              className={cn(
                "h-10 justify-center px-2 text-sm font-medium",
                !availability[providerId] && "text-muted",
              )}
            >
              {isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Icon className="size-4 shrink-0" />
              )}
              <span className="truncate">{provider.label}</span>
            </Button>
          );
        })}
      </div>

      {!anyConfigured ? (
        <p className="mt-2.5 text-center text-[13px] leading-relaxed text-muted">
          Social sign-in uses the official provider flows and activates once
          credentials are added.
        </p>
      ) : null}
    </div>
  );
}
