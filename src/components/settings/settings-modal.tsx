"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Loader2, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { LogoMark } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import {
  CURRENCIES,
  CURRENCY_META,
  TIME_ZONE_OPTIONS,
} from "@/lib/constants";
import { getTimeZoneOffsetLabel } from "@/lib/format";
import {
  detectTimeZone,
  workspaceSettingsSchema,
  type WorkspaceSettings,
} from "@/lib/settings";
import { useSettings } from "@/providers/settings-provider";

export function SettingsModal({
  open,
  required,
  onClose,
}: {
  open: boolean;
  required: boolean;
  onClose: () => void;
}) {
  const { resolved, saveSettings } = useSettings();
  const [formError, setFormError] = useState<string | null>(null);

  const timeZoneOptions = useMemo(() => {
    const detected = detectTimeZone();
    const items: { value: string; label: string }[] = TIME_ZONE_OPTIONS.map(
      (option) => ({ value: option.value, label: option.label }),
    );

    if (detected && !items.some((item) => item.value === detected)) {
      items.unshift({
        value: detected,
        label: detected.split("/").pop()?.replaceAll("_", " ") ?? detected,
      });
    }

    return items.map((item) => ({
      ...item,
      offset: getTimeZoneOffsetLabel(item.value),
    }));
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<WorkspaceSettings>({
    resolver: zodResolver(workspaceSettingsSchema),
    defaultValues: {
      companyName: resolved.companyName,
      displayName: resolved.displayName,
      currency: resolved.currency,
      timeZone: resolved.timeZone,
    },
  });

  const companyName = watch("companyName");
  const displayName = watch("displayName");
  const currencyValue = watch("currency");
  const isKnownCurrency = (CURRENCIES as readonly string[]).includes(currencyValue ?? "");
  const [customCurrency, setCustomCurrency] = useState(
    () => !((CURRENCIES as readonly string[]).includes(resolved.currency)),
  );

  async function submit(values: WorkspaceSettings) {
    setFormError(null);
    clearErrors();

    const result = await saveSettings(values);

    if (!result.ok) {
      setFormError(result.error);

      for (const [field, messages] of Object.entries(result.fieldErrors ?? {})) {
        if (messages?.[0]) {
          setError(field as keyof WorkspaceSettings, {
            message: messages[0],
          });
        }
      }

      return;
    }

    toast.success(required ? "Workspace ready" : "Workspace settings saved", {
      description: required
        ? "Your order desk is set up. Let's get to work."
        : "Company details and preferences have been updated.",
    });
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={!required}
      title={required ? "Set up your workspace" : "Workspace settings"}
      description={
        required
          ? "A few details so the dashboard feels like your business."
          : "Update how your workspace appears across Order Desk."
      }
      eyebrow={required ? "Welcome aboard" : "Workspace"}
      size="md"
      footer={
        <>
          {!required ? (
            <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
          ) : null}
          <Button
            type="submit"
            form="workspace-settings-form"
            disabled={isSubmitting}
          >
            {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
            {isSubmitting
              ? "Saving…"
              : required
                ? "Save & continue"
                : "Save changes"}
          </Button>
        </>
      }
    >
      <form
        id="workspace-settings-form"
        onSubmit={handleSubmit(submit)}
        className="space-y-5"
        noValidate
      >
        {formError ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-[13px] leading-relaxed text-red-700"
          >
            {formError}
          </div>
        ) : null}
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-stone-50/70 p-3.5">
          <LogoMark className="size-10 rounded-xl" />
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-semibold text-ink">
              {companyName.trim() || "Your company"}
            </p>
            <p className="truncate text-[13px] text-muted">
              Order desk for {displayName.trim() || "you"}
            </p>
          </div>
          <Sparkles className="ml-auto size-3.5 shrink-0 text-brand/70" />
        </div>

        <Field
          label="Company name"
          htmlFor="companyName"
          required
          hint="Shown in the header"
          error={errors.companyName?.message}
        >
          <div className="relative">
            <Building2
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted/70"
            />
            <Input
              id="companyName"
              data-autofocus
              autoComplete="organization"
              placeholder="e.g. Aurora Candle Co."
              className="pl-10"
              invalid={Boolean(errors.companyName)}
              aria-invalid={Boolean(errors.companyName)}
              aria-describedby={
                errors.companyName ? "companyName-error" : undefined
              }
              {...register("companyName")}
            />
          </div>
        </Field>

        <Field
          label="Your display name"
          htmlFor="displayName"
          required
          hint="Your login name"
          error={errors.displayName?.message}
        >
          <Input
            id="displayName"
            autoComplete="name"
            placeholder="e.g. Ava Thompson"
            invalid={Boolean(errors.displayName)}
            aria-invalid={Boolean(errors.displayName)}
            aria-describedby={
              errors.displayName ? "displayName-error" : undefined
            }
            {...register("displayName")}
          />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Currency"
            htmlFor="currency"
            required
            error={errors.currency?.message}
          >
            <div className="space-y-2">
              <input type="hidden" {...register("currency")} />
              <Select
                id="currency"
                value={customCurrency ? "__custom__" : (isKnownCurrency ? currencyValue : "__custom__")}
                onChange={(e) => {
                  const v = e.target.value;
                  if (v === "__custom__") {
                    setCustomCurrency(true);
                    if (isKnownCurrency) setValue("currency", "", { shouldValidate: true });
                    return;
                  }
                  setCustomCurrency(false);
                  setValue("currency", v, { shouldValidate: true });
                }}
              >
                {CURRENCIES.map((currency) => (
                  <option key={currency} value={currency}>
                    {currency} - {CURRENCY_META[currency]?.label ?? currency}
                  </option>
                ))}
                {!isKnownCurrency && currencyValue && !customCurrency ? (
                  <option value={currencyValue}>{currencyValue}</option>
                ) : null}
                <option value="__custom__">Custom code...</option>
              </Select>
              {customCurrency ? (
                <Input
                  id="currency-custom"
                  placeholder="e.g. SAR"
                  value={currencyValue ?? ""}
                  onChange={(e) =>
                    setValue("currency", e.target.value.toUpperCase(), {
                      shouldValidate: true,
                    })
                  }
                  invalid={Boolean(errors.currency)}
                  aria-label="Custom currency code"
                />
              ) : null}
            </div>
          </Field>

          <Field
            label="Time zone"
            htmlFor="timeZone"
            required
            error={errors.timeZone?.message}
          >
            <Select id="timeZone" {...register("timeZone")}>
              {timeZoneOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                  {option.offset ? ` (${option.offset})` : ""}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <p className="rounded-xl border border-dashed border-line bg-stone-50/60 px-3 py-2.5 text-[13px] leading-relaxed text-muted">
          These preferences are saved to your workspace and apply on every
          device you sign in from.
        </p>
      </form>
    </Modal>
  );
}
