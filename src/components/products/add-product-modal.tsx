"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, PackagePlus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import type { ActionResult } from "@/lib/errors";
import { formatMoney } from "@/lib/format";
import type { Product, ProductDraft } from "@/lib/types";
import { useSettings } from "@/providers/settings-provider";

const productFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter a product name.")
    .max(80, "That name is too long."),
  scent: z
    .string()
    .trim()
    .min(2, "Describe the scent or style.")
    .max(120, "That description is too long."),
  price: z
    .number({ error: "Enter a price." })
    .positive("Price must be greater than zero.")
    .max(100_000, "That price is too high."),
  stock: z
    .number({ error: "Enter the stock quantity." })
    .int("Use a whole number.")
    .min(0, "Stock can't be negative.")
    .max(9999, "That stock quantity is too high."),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

export function AddProductModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (draft: ProductDraft) => Promise<ActionResult<Product>>;
}) {
  const { resolved } = useSettings();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: { name: "", scent: "", price: 0, stock: 1 },
  });

  const price = watch("price");
  const stock = watch("stock");

  async function submit(values: ProductFormValues) {
    setFormError(null);
    clearErrors();

    const result = await onSubmit({
      name: values.name.trim(),
      scent: values.scent.trim(),
      price: Math.round(values.price * 100) / 100,
      stock: values.stock,
    });

    if (!result.ok) {
      setFormError(result.error);

      for (const [field, messages] of Object.entries(result.fieldErrors ?? {})) {
        if (messages?.[0]) {
          setError(field as keyof ProductFormValues, {
            message: messages[0],
          });
        }
      }
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add product"
      description="Create an item you can select when adding new orders."
      eyebrow="Product catalog"
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="product-form" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <PackagePlus className="size-4" />
            )}
            {isSubmitting ? "Saving…" : "Add product"}
          </Button>
        </>
      }
    >
      <form
        id="product-form"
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
        <section className="space-y-3">
          <p className="text-xs font-semibold tracking-[0.12em] text-muted uppercase">
            Product details
          </p>

          <Field
            label="Product name"
            htmlFor="productName"
            required
            error={errors.name?.message}
          >
            <Input
              id="productName"
              data-autofocus
              placeholder="e.g. Vanilla Bean Candle"
              invalid={Boolean(errors.name)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "productName-error" : undefined}
              {...register("name")}
            />
          </Field>

          <Field
            label="Scent / description"
            htmlFor="productScent"
            required
            error={errors.scent?.message}
          >
            <Input
              id="productScent"
              placeholder="e.g. Warm vanilla & tonka"
              invalid={Boolean(errors.scent)}
              aria-invalid={Boolean(errors.scent)}
              aria-describedby={errors.scent ? "productScent-error" : undefined}
              {...register("scent")}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Price"
              htmlFor="productPrice"
              required
              error={errors.price?.message}
            >
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted">
                  {resolved.currency}
                </span>
                <Input
                  id="productPrice"
                  type="number"
                  min={0.01}
                  step={0.01}
                  inputMode="decimal"
                  className="pl-12 tabular-nums"
                  invalid={Boolean(errors.price)}
                  aria-invalid={Boolean(errors.price)}
                  aria-describedby={errors.price ? "productPrice-error" : undefined}
                  {...register("price", { valueAsNumber: true })}
                />
              </div>
            </Field>

            <Field
              label="Stock quantity"
              htmlFor="productStock"
              required
              error={errors.stock?.message}
            >
              <Input
                id="productStock"
                type="number"
                min={0}
                max={9999}
                step={1}
                inputMode="numeric"
                className="tabular-nums"
                invalid={Boolean(errors.stock)}
                aria-invalid={Boolean(errors.stock)}
                aria-describedby={errors.stock ? "productStock-error" : undefined}
                {...register("stock", { valueAsNumber: true })}
              />
            </Field>
          </div>
        </section>

        <div className="flex items-center justify-between gap-4 rounded-2xl border border-brand/20 bg-brand-soft/70 px-4 py-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.12em] text-brand-strong uppercase">
              Preview
            </p>
            <p className="mt-0.5 truncate text-[13px] text-brand-strong/75">
              {Number(stock) <= 0 ? "Out of stock" : `${Number(stock) || 0} in stock`}
            </p>
          </div>
          <p className="shrink-0 font-display text-xl font-semibold text-brand-strong tabular-nums">
            {formatMoney(Number(price) || 0, resolved.currency)}
          </p>
        </div>
      </form>
    </Modal>
  );
}
