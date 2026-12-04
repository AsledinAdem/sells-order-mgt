"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { resetPassword } from "@/db/actions/auth";
import { resetPasswordSchema } from "@/lib/validation";

type ResetValues = z.infer<typeof resetPasswordSchema>;

export function ResetPasswordForm({
  email,
  token,
}: {
  email: string;
  token: string;
}) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email,
      token,
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: ResetValues) {
    setFormError(null);
    clearErrors();

    const result = await resetPassword(values);

    if (!result.ok) {
      setFormError(result.error);

      for (const [field, messages] of Object.entries(result.fieldErrors ?? {})) {
        if (messages?.[0]) {
          setError(field as keyof ResetValues, { message: messages[0] });
        }
      }

      return;
    }

    toast.success("Password updated", {
      description: "Sign in with your new password.",
    });
    router.push("/login");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {formError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-[13px] leading-relaxed text-red-700"
        >
          {formError}
        </div>
      ) : null}

      <p className="rounded-2xl border border-line bg-stone-50/80 p-4 text-[13px] leading-relaxed text-muted">
        Choose a new password for{" "}
        <span className="font-medium text-ink">{email}</span>. Reset links expire
        after one hour.
      </p>

      <Field
        label="New password"
        htmlFor="new-password"
        required
        error={errors.password?.message}
      >
        <div className="relative">
          <Lock
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted/70"
          />
          <Input
            id="new-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="8+ characters"
            className="px-10"
            invalid={Boolean(errors.password)}
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted transition-colors hover:bg-stone-100 hover:text-ink"
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
      </Field>

      <Field
        label="Confirm new password"
        htmlFor="confirm-new-password"
        required
        error={errors.confirmPassword?.message}
      >
        <Input
          id="confirm-new-password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Repeat password"
          invalid={Boolean(errors.confirmPassword)}
          {...register("confirmPassword")}
        />
      </Field>

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
        {isSubmitting ? "Updating…" : "Update password"}
      </Button>

      <p className="text-center text-[13px] text-muted">
        <Link
          href="/login"
          className="font-medium text-brand hover:underline focus-visible:underline"
        >
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
