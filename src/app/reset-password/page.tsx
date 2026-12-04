import Link from "next/link";

import { BrandLockup, LogoMark } from "@/components/brand";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata = {
  title: "Reset password",
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; email?: string }>;
}) {
  const { token, email } = await searchParams;
  const validLink = Boolean(token) && Boolean(email);

  return (
    <main className="relative min-h-dvh overflow-hidden bg-canvas">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -left-28 size-[520px] rounded-full bg-amber-200/45 blur-3xl" />
        <div className="absolute top-1/4 -right-28 size-[460px] rounded-full bg-orange-200/40 blur-3xl" />
        <div className="auth-grid absolute inset-0" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 py-6 sm:px-6">
        <header>
          <BrandLockup subtitle="Sales order management" />
        </header>

        <div className="flex flex-1 items-center justify-center py-8">
          <section className="animate-rise-in w-full rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[0_36px_90px_-42px_rgba(92,58,18,0.5)] backdrop-blur-xl">
            <div className="mb-5 flex items-start gap-3">
              <LogoMark className="mt-0.5 size-10 rounded-2xl" />
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">
                  Order Desk
                </p>
                <h1 className="font-display text-[23px] leading-tight font-semibold text-ink">
                  Choose a new password
                </h1>
                <p className="mt-0.5 text-[13px] text-muted">
                  Secure your account and get back to your orders.
                </p>
              </div>
            </div>

            {validLink && token && email ? (
              <ResetPasswordForm email={email} token={token} />
            ) : (
              <div className="space-y-4">
                <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[13px] leading-relaxed text-amber-800">
                  This reset link is missing or incomplete. Request a new one
                  from the sign-in screen.
                </p>
                <Link
                  href="/login"
                  className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-strong"
                >
                  Back to sign in
                </Link>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
