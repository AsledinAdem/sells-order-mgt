"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, KeyRound, Loader2, Lock, Mail } from "lucide-react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address.")
    .email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

type SignInValues = z.infer<typeof signInSchema>;

const errorMessages: Record<string, string> = {
  Configuration:
    "Sign-in isn't configured correctly. Check the provider credentials in .env.local.",
  AccessDenied: "Access was denied. Try signing in with a different account.",
  Verification: "That sign-in link is no longer valid. Please try again.",
  OAuthAccountNotLinked:
    "That email is already connected to another sign-in method.",
  CredentialsSignin: "That email and password don't match an account.",
};

export function SignInForm({
  demo,
  initialError,
  onForgotPassword,
}: {
  demo: { email: string; password: string };
  initialError?: string;
  onForgotPassword: () => void;
}) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(
    initialError
      ? (errorMessages[initialError] ??
          "We couldn't complete that sign-in. Please try again.")
      : null,
  );

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  function fillDemoAccount() {
    setValue("email", demo.email, { shouldValidate: true });
    setValue("password", demo.password, { shouldValidate: true });
    toast.success("Demo credentials filled in", {
      description: "Press “Sign in” to open the workspace.",
    });
  }

  async function onSubmit(values: SignInValues) {
    setFormError(null);

    try {
      const result = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });

      if (!result || result.error) {
        setFormError(
          "That email and password don't match an account. Check your details or continue with a provider.",
        );
        return;
      }

      toast.success("Welcome back");
      router.push("/dashboard");
      router.refresh();
    } catch {
      setFormError("Something went wrong while signing in. Please try again.");
    }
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

      <Field label="Email address" htmlFor="email" required error={errors.email?.message}>
        <div className="relative">
          <Mail
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted/70"
          />
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            className="pl-10"
            invalid={Boolean(errors.email)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            {...register("email")}
          />
        </div>
      </Field>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor="password"
            className="text-sm leading-none font-medium text-ink"
          >
            Password<span className="ml-0.5 text-brand">*</span>
          </label>
          <button
            type="button"
            onClick={onForgotPassword}
            className="text-[13px] font-medium text-brand transition-colors outline-none hover:text-brand-strong hover:underline focus-visible:underline"
          >
            Forgot password?
          </button>
        </div>
        <div className="relative">
          <Lock
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted/70"
          />
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            className="px-10"
            invalid={Boolean(errors.password)}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : undefined}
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
        {errors.password ? (
          <p id="password-error" role="alert" className="text-[13px] text-red-600">
            {errors.password.message}
          </p>
        ) : null}
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
        {isSubmitting ? "Signing in…" : "Sign in"}
      </Button>

      <div className="rounded-2xl border border-dashed border-amber-300/80 bg-amber-50/70 p-3">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-amber-100 text-amber-700">
            <KeyRound className="size-3.5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold text-amber-950">
              Demo account
            </p>
            <p className="mt-0.5 text-[13px] leading-relaxed text-amber-900/75">
              {demo.email} <span className="px-1 text-amber-700/50">·</span>{" "}
              {demo.password}
            </p>
          </div>
          <button
            type="button"
            onClick={fillDemoAccount}
            className="shrink-0 rounded-lg bg-white/80 px-2 py-1 text-[13px] font-semibold text-amber-800 ring-1 ring-amber-200/80 transition hover:bg-white focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            Use
          </button>
        </div>
      </div>
    </form>
  );
}
