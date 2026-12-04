"use client";

import { Sparkles } from "lucide-react";
import { useState } from "react";

import { BrandLockup, LogoMark } from "@/components/brand";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { ProviderButtons } from "@/components/auth/provider-buttons";
import { SignInForm } from "@/components/auth/sign-in-form";
import { SignUpForm } from "@/components/auth/sign-up-form";
import type { ProviderAvailability } from "@/lib/auth-providers";
import { cn } from "@/lib/utils";

type AuthView = "signin" | "signup" | "forgot";

interface DemoAccount {
  email: string;
  password: string;
  name: string;
}

const viewCopy: Record<AuthView, { title: string; subtitle: string }> = {
  signin: {
    title: "Welcome back",
    subtitle: "Sign in to pick up where you left off.",
  },
  signup: {
    title: "Create your account",
    subtitle: "Start tracking every order in one calm place.",
  },
  forgot: {
    title: "Reset your password",
    subtitle: "We'll help you get back into your workspace.",
  },
};

export function LoginScreen({
  demo,
  providers,
  initialError,
}: {
  demo: DemoAccount;
  providers: ProviderAvailability;
  initialError?: string;
}) {
  const [view, setView] = useState<AuthView>("signin");
  const copy = viewCopy[view];

  return (
    <main className="relative min-h-dvh overflow-hidden bg-canvas">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -left-28 size-[520px] rounded-full bg-amber-200/45 blur-3xl" />
        <div className="absolute top-1/4 -right-28 size-[460px] rounded-full bg-orange-200/40 blur-3xl" />
        <div className="absolute -bottom-48 left-1/3 size-[560px] rounded-full bg-stone-300/35 blur-3xl" />
        <div className="auth-grid absolute inset-0" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(247,244,238,0.92)_100%)]" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-4 py-5 sm:px-6 sm:py-6">
        <header className="flex items-center justify-between gap-4">
          <BrandLockup subtitle="Sales order management" />
          <span className="hidden items-center gap-1.5 rounded-full border border-white/70 bg-white/60 px-3 py-1.5 text-[13px] font-medium text-muted shadow-xs backdrop-blur-sm sm:inline-flex">
            <Sparkles className="size-3 text-brand" />
            Your workspace, saved
          </span>
        </header>

        <div className="flex flex-1 items-center justify-center py-8">
          <div className="animate-rise-in w-full max-w-[432px]">
            <section
              aria-labelledby="auth-heading"
              className="rounded-[28px] border border-white/70 bg-white/90 p-5 shadow-[0_36px_90px_-42px_rgba(92,58,18,0.5)] backdrop-blur-xl sm:p-7"
            >
              <div className="flex items-start gap-3">
                <LogoMark className="mt-0.5 size-10 rounded-2xl" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">
                    Order Desk
                  </p>
                  <h1
                    id="auth-heading"
                    className="font-display text-[23px] leading-tight font-semibold text-ink"
                  >
                    {copy.title}
                  </h1>
                  <p className="mt-0.5 text-[13px] text-muted">{copy.subtitle}</p>
                </div>
              </div>

              {view !== "forgot" ? (
                <div
                  role="tablist"
                  aria-label="Authentication"
                  className="mt-5 mb-5 grid grid-cols-2 gap-1 rounded-xl bg-stone-100/90 p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={view === "signin"}
                    onClick={() => setView("signin")}
                    className={cn(
                      "h-[34px] rounded-lg text-sm font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
                      view === "signin"
                        ? "bg-white text-ink shadow-xs"
                        : "text-muted hover:text-ink",
                    )}
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={view === "signup"}
                    onClick={() => setView("signup")}
                    className={cn(
                      "h-[34px] rounded-lg text-sm font-medium transition-all outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
                      view === "signup"
                        ? "bg-white text-ink shadow-xs"
                        : "text-muted hover:text-ink",
                    )}
                  >
                    Create account
                  </button>
                </div>
              ) : (
                <div className="mt-5 mb-4" />
              )}

              {view === "signin" ? (
                <SignInForm
                  demo={demo}
                  initialError={initialError}
                  onForgotPassword={() => setView("forgot")}
                />
              ) : null}

              {view === "signup" ? (
                <SignUpForm onSignIn={() => setView("signin")} />
              ) : null}

              {view === "forgot" ? (
                <ForgotPasswordForm onBack={() => setView("signin")} />
              ) : null}

              {view !== "forgot" ? (
                <ProviderButtons availability={providers} />
              ) : null}
            </section>
          </div>
        </div>

        <footer className="space-y-1 pb-1 text-center">
          <p className="text-[13px] text-muted">
            © {new Date().getFullYear()} Order Desk · A calm order desk for
            small businesses.
          </p>
          <p className="text-xs text-muted/70">
            Orders, products, and settings are saved to your workspace.
          </p>
        </footer>
      </div>
    </main>
  );
}
