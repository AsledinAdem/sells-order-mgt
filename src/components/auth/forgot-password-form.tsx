"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Mail, MailCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { requestPasswordReset } from "@/db/actions/auth";

const forgotSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address.")
    .email("Enter a valid email address."),
});

type ForgotValues = z.infer<typeof forgotSchema>;

export function ForgotPasswordForm({ onBack }: { onBack: () => void }) {
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: ForgotValues) {
    setFormError(null);

    const result = await requestPasswordReset(values);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    setSent(true);
    toast.success("Reset request received");
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted transition-colors hover:text-ink focus-visible:underline"
      >
        <ArrowLeft className="size-3.5" />
        Back to sign in
      </button>

      {sent ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-center">
          <span className="mx-auto mb-3 grid size-11 place-items-center rounded-full bg-emerald-100 text-emerald-700">
            <MailCheck className="size-5" />
          </span>
          <p className="font-display text-base font-semibold text-ink">
            Check your inbox
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-muted">
            If that email belongs to an account, a reset link is on its way. It
            expires in one hour.
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={onBack}
            className="mt-4"
          >
            Return to sign in
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {formError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-[13px] leading-relaxed text-red-700"
            >
              {formError}
            </div>
          ) : null}

          <div className="rounded-2xl border border-line bg-stone-50/80 p-4">
            <p className="text-[13px] leading-relaxed text-muted">
              Enter the email you use for Order Desk. We&apos;ll send
              instructions to reset your password.
            </p>
          </div>

          <Field
            label="Email address"
            htmlFor="forgot-email"
            required
            error={errors.email?.message}
          >
            <div className="relative">
              <Mail
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted/70"
              />
              <Input
                id="forgot-email"
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                className="pl-10"
                invalid={Boolean(errors.email)}
                {...register("email")}
              />
            </div>
          </Field>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
            {isSubmitting ? "Sending…" : "Send reset link"}
          </Button>

          <p className="text-center text-[13px] leading-relaxed text-muted">
            For your security, we always show the same confirmation whether or
            not an account exists.
          </p>
        </form>
      )}
    </div>
  );
}
