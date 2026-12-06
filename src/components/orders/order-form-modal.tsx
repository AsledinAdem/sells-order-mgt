"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Lock } from "lucide-react";
import { useEffect, useState, type ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { StatusBadge } from "@/components/orders/status-badge";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import {
  COUNTRIES,
  getCountry,
  getCountryFlag,
  loadCountries,
  type Country,
} from "@/lib/countries";
import type { ActionResult } from "@/lib/errors";
import { formatMoney, formatOrderDate } from "@/lib/format";
import {
  getAvailableStock,
  getAvailableStockByProduct,
  type Product,
} from "@/lib/products";
import { STATUS_META, STATUS_ORDER } from "@/lib/status";
import type { Order, OrderDraft, OrderStatus } from "@/lib/types";
import { useOrders } from "@/providers/orders-provider";
import { useProducts } from "@/providers/products-provider";
import { useSettings } from "@/providers/settings-provider";

const orderFormSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Enter the customer's full name.")
    .max(80, "That name is too long."),
  email: z
    .string()
    .trim()
    .min(1, "Enter an email address.")
    .email("Enter a valid email address."),
  countryIso: z.string().min(1, "Select a country."),
  phone: z
    .string()
    .trim()
    .min(6, "Enter a valid phone number.")
    .max(20, "That phone number is too long.")
    .regex(/^[0-9()+\-\s]+$/, "Use digits, spaces, or hyphens."),
  productId: z.string().min(1, "Select a product."),
  quantity: z
    .number({ error: "Enter a quantity." })
    .int("Use a whole number.")
    .min(1, "Minimum quantity is 1.")
    .max(999, "Maximum quantity is 999."),
  unitPrice: z
    .number({ error: "Select a product to set a price." })
    .positive("Select a product to set a price.")
    .max(100_000, "That price is too high."),
  status: z.enum(["pending", "preparing", "delivered"]),
});

type OrderFormValues = z.infer<typeof orderFormSchema>;

export function OrderFormModal({
  mode,
  order,
  open,
  onClose,
  onSubmit,
}: {
  mode: "add" | "edit";
  order?: Order;
  open: boolean;
  onClose: () => void;
  onSubmit: (draft: OrderDraft) => Promise<ActionResult<Order>>;
}) {
  const { resolved } = useSettings();
  const { products } = useProducts();
  const { orders } = useOrders();
  const [formError, setFormError] = useState<string | null>(null);
  const [countries, setCountries] = useState<Country[]>(COUNTRIES);
  const [countryQuery, setCountryQuery] = useState("");
  const [countryOpen, setCountryOpen] = useState(false);

  useEffect(() => {
    let active = true;
    loadCountries().then((list) => {
      if (active) setCountries(list);
    });
    return () => {
      active = false;
    };
  }, []);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    clearErrors,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<OrderFormValues>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: order
      ? {
          customerName: order.customerName,
          email: order.email,
          countryIso: order.countryIso,
          phone: order.phone,
          productId: order.productId ?? "",
          quantity: order.quantity,
          unitPrice: order.unitPrice,
          status: order.status,
        }
      : {
          customerName: "",
          email: "",
          countryIso: "US",
          phone: "",
          productId: "",
          quantity: 1,
          unitPrice: 0,
          status: "pending",
        },
  });

  const quantity = watch("quantity");
  const unitPrice = watch("unitPrice");
  const selectedCountryIso = watch("countryIso") ?? "US";
  const selectedCountry = getCountry(selectedCountryIso, countries);
  const filteredCountries = countries.filter((country) => {
    const q = countryQuery.trim().toLowerCase();
    if (!q) return true;
    const dialDigits = country.dial.replace(/\D/g, "");
    const qDigits = q.replace(/[^\d]/g, "");
    return (
      country.name.toLowerCase().includes(q) ||
      country.iso.toLowerCase().includes(q) ||
      country.dial.toLowerCase().includes(q) ||
      (qDigits.length > 0 && dialDigits.includes(qDigits))
    );
  });

  const productId = watch("productId");

  const savedProduct = products.find(
    (product) => product.id === order?.productId,
  );
  const missingOrderProduct: Product | null =
    order && order.productId && !savedProduct
      ? {
          id: order.productId,
          name: order.productName,
          scent: "Unavailable product",
          price: order.unitPrice,
          stock: order.quantity,
        }
      : null;

  const availability = getAvailableStockByProduct(products, orders, order?.id);
  const isAvailableForOrder = (product: Product) =>
    (availability.get(product.id) ?? 0) > 0 || product.id === order?.productId;

  const selectableProducts = [
    ...products.filter(isAvailableForOrder),
    ...(missingOrderProduct ? [missingOrderProduct] : []),
  ];
  const selectedProduct = productId
    ? selectableProducts.find((product) => product.id === productId)
    : undefined;

  const availableStock = selectedProduct
    ? missingOrderProduct?.id === selectedProduct.id
      ? order?.quantity ?? 0
      : getAvailableStock(selectedProduct, orders, order?.id)
    : 0;
  const maxQuantity = availableStock > 0 ? availableStock : undefined;

  const safeQuantity = Number.isFinite(quantity) ? quantity : 0;
  const safeUnitPrice = Number.isFinite(unitPrice) ? unitPrice : 0;
  const total = Math.max(0, safeQuantity) * Math.max(0, safeUnitPrice);

  function handleProductChange(event: ChangeEvent<HTMLSelectElement>) {
    const nextProductId = event.target.value;
    const product = selectableProducts.find(
      (item) => item.id === nextProductId,
    );
    const nextAvailable =
      product && missingOrderProduct?.id !== product.id
        ? getAvailableStock(product, orders, order?.id)
        : product?.stock ?? 0;
    const currentQuantity = watch("quantity");

    setValue("productId", nextProductId, {
      shouldValidate: true,
      shouldDirty: true,
    });
    setValue("unitPrice", product?.price ?? 0, {
      shouldValidate: true,
      shouldDirty: true,
    });

    if (
      nextAvailable > 0 &&
      Number.isFinite(currentQuantity) &&
      currentQuantity > nextAvailable
    ) {
      setValue("quantity", nextAvailable, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }

    clearErrors("quantity");
  }

  async function submit(values: OrderFormValues) {
    setFormError(null);
    clearErrors();

    const product = selectableProducts.find(
      (item) => item.id === values.productId,
    );

    if (!product) {
      setError("productId", { message: "Select a product." });
      return;
    }

    const limit =
      missingOrderProduct?.id === product.id
        ? order?.quantity ?? 0
        : getAvailableStock(product, orders, order?.id);

    if (values.quantity > limit) {
      setError("quantity", {
        message: limit > 0 ? `Only ${limit} in stock.` : "This product is out of stock.",
      });
      return;
    }

    const result = await onSubmit({
      customerName: values.customerName.trim(),
      email: values.email.trim(),
      countryIso: values.countryIso,
      phone: values.phone.trim(),
      productId: values.productId,
      productName: product.name,
      quantity: values.quantity,
      unitPrice: Math.round(values.unitPrice * 100) / 100,
      status: values.status,
    });

    if (!result.ok) {
      setFormError(result.error);

      for (const [field, messages] of Object.entries(result.fieldErrors ?? {})) {
        if (messages?.[0]) {
          setError(field as keyof OrderFormValues, {
            message: messages[0],
          });
        }
      }
    }
  }

  const title = mode === "add" ? "New order" : `Edit ${order?.id ?? "order"}`;
  const description =
    mode === "add"
      ? "Add a sale and it will appear at the top of your order list."
      : `Update the details for ${order?.customerName ?? "this customer"}.`;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      eyebrow={mode === "add" ? "Order desk" : "Editing order"}
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="order-form" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
            {isSubmitting
              ? "Savingâ€¦"
              : mode === "add"
                ? "Create order"
                : "Save changes"}
          </Button>
        </>
      }
    >
      <form
        id="order-form"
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
          <p className="text-xs font-semibold tracking-[0.16em] text-muted uppercase">
            Customer details
          </p>

          <Field
            label="Full name"
            htmlFor="customerName"
            required
            error={errors.customerName?.message}
          >
            <Input
              id="customerName"
              data-autofocus
              autoComplete="name"
              placeholder="e.g. Amara Okafor"
              invalid={Boolean(errors.customerName)}
              aria-invalid={Boolean(errors.customerName)}
              aria-describedby={
                errors.customerName ? "customerName-error" : undefined
              }
              {...register("customerName")}
            />
          </Field>

          <Field
            label="Email address"
            htmlFor="order-email"
            required
            error={errors.email?.message}
          >
            <Input
              id="order-email"
              type="email"
              autoComplete="email"
              placeholder="customer@example.com"
              invalid={Boolean(errors.email)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "order-email-error" : undefined}
              {...register("email")}
            />
          </Field>

          <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-3">
          <Field
            label="Country code"
            htmlFor="country-search"
            required
            error={errors.countryIso?.message}
          >
            <div className="relative">
              <input type="hidden" {...register("countryIso")} />
              <Input
                id="country-search"
                value={countryOpen ? countryQuery : `${getCountryFlag(selectedCountry.iso)} ${selectedCountry.name} (${selectedCountry.dial})`}
                onChange={(e) => {
                  setCountryQuery(e.target.value);
                  setCountryOpen(true);
                }}
                onFocus={() => {
                  setCountryQuery("");
                  setCountryOpen(true);
                }}
                onBlur={() => {
                  window.setTimeout(() => setCountryOpen(false), 120);
                }}
                placeholder="Type to search country..."
                invalid={Boolean(errors.countryIso)}
                aria-invalid={Boolean(errors.countryIso)}
                autoComplete="off"
              />
              {countryOpen ? (
                <div className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-xl border border-line bg-white py-1 shadow-lg">
                  {filteredCountries.length > 0 ? (
                    filteredCountries.map((country) => (
                      <button
                        key={country.iso}
                        type="button"
                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] text-ink hover:bg-stone-50"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setValue("countryIso", country.iso, { shouldValidate: true });
                          setCountryQuery("");
                          setCountryOpen(false);
                        }}
                      >
                        <span>{getCountryFlag(country.iso)}</span>
                        <span className="min-w-0 flex-1 truncate">{country.name}</span>
                        <span className="shrink-0 text-muted">{country.dial}</span>
                      </button>
                    ))
                  ) : (
                    <p className="px-3 py-2 text-[13px] text-muted">No country found.</p>
                  )}
                </div>
              ) : null}
            </div>
          </Field>

            <Field
              label="Phone number"
              htmlFor="phone"
              required
              error={errors.phone?.message}
            >
              <Input
                id="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="555 123 4567"
                invalid={Boolean(errors.phone)}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "phone-error" : undefined}
                {...register("phone")}
              />
            </Field>
          </div>
          <p className="-mt-1 text-right text-[13px] text-muted">
            Selected code:{" "}
            <span className="font-medium text-ink">
              {getCountry(watch("countryIso") ?? "US", countries).dial}
            </span>
          </p>
        </section>

        <div className="h-px bg-line/80" />

        <section className="space-y-3">
          <p className="text-xs font-semibold tracking-[0.16em] text-muted uppercase">
            Order details
          </p>

          <Field
            label="Product"
            htmlFor="productId"
            required
            hint="Price fills automatically"
            error={errors.productId?.message}
          >
            <Select
              id="productId"
              invalid={Boolean(errors.productId)}
              aria-describedby={errors.productId ? "productId-error" : undefined}
              {...register("productId")}
              onChange={handleProductChange}
            >
              <option value="" disabled>
                Select a productâ€¦
              </option>
              {selectableProducts.map((product) => (
                <option
                  key={product.id}
                  value={product.id}
                  disabled={
                    missingOrderProduct?.id === product.id ||
                    ((availability.get(product.id) ?? 0) <= 0 &&
                      product.id !== order?.productId)
                  }
                >
                  {product.name} â€” {formatMoney(product.price, resolved.currency)}
                  {(availability.get(product.id) ?? 0) <= 0 &&
                  product.id !== order?.productId
                    ? " (Out of stock)"
                    : ""}
                  {missingOrderProduct?.id === product.id ? " (Unavailable)" : ""}
                </option>
              ))}
            </Select>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Quantity"
              htmlFor="quantity"
              required
              hint={
                !selectedProduct
                  ? undefined
                  : missingOrderProduct?.id === selectedProduct.id
                    ? "Product unavailable"
                    : availableStock > 0
                      ? mode === "edit"
                        ? `Up to ${availableStock}`
                        : `${availableStock} available`
                      : "Out of stock"
              }
              error={errors.quantity?.message}
            >
              <Input
                id="quantity"
                type="number"
                min={1}
                max={maxQuantity ?? 999}
                step={1}
                inputMode="numeric"
                invalid={Boolean(errors.quantity)}
                aria-invalid={Boolean(errors.quantity)}
                aria-describedby={
                  errors.quantity ? "quantity-error" : undefined
                }
                {...register("quantity", { valueAsNumber: true })}
              />
            </Field>

            <Field
              label="Unit price"
              htmlFor="unitPrice"
              required
              hint={mode === "add" ? "Auto-filled" : "Adjustable"}
              error={errors.unitPrice?.message}
            >
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[13px] text-muted">
                  {resolved.currency}
                </span>
                <Input
                  id="unitPrice"
                  type="number"
                  min={0.01}
                  step={0.01}
                  inputMode="decimal"
                  disabled={mode === "add"}
                  className="pl-12 tabular-nums"
                  invalid={Boolean(errors.unitPrice)}
                  aria-invalid={Boolean(errors.unitPrice)}
                  aria-describedby={
                    errors.unitPrice ? "unitPrice-error" : undefined
                  }
                  {...register("unitPrice", { valueAsNumber: true })}
                />
              </div>
            </Field>
          </div>

          {mode === "add" && selectedProduct ? (
            <p className="flex items-center gap-1.5 text-[13px] text-muted">
              <Lock className="size-3" />
              Price is set by the product. You can adjust it after creating the
              order.
            </p>
          ) : null}

          {mode === "edit" ? (
            <Field label="Status" htmlFor="status" required>
              <Select id="status" {...register("status")}>
                {STATUS_ORDER.map((status: OrderStatus) => (
                  <option key={status} value={status}>
                    {STATUS_META[status].label}
                  </option>
                ))}
              </Select>
            </Field>
          ) : (
            <div className="flex items-center justify-between rounded-xl border border-line bg-stone-50/70 px-3.5 py-2.5">
              <div>
                <p className="text-[13px] font-medium text-ink">Status</p>
                <p className="text-[13px] text-muted">
                  New orders start as Pending.
                </p>
              </div>
              <StatusBadge status="pending" />
            </div>
          )}

          <div
            className="flex items-center justify-between gap-4 rounded-2xl border border-brand/20 bg-brand-soft/70 px-4 py-3"
            aria-live="polite"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-[0.14em] text-brand-strong uppercase">
                Total price
              </p>
              <p className="mt-0.5 truncate text-[13px] text-brand-strong/75">
                {selectedProduct
                  ? `${safeQuantity || 0} Ã— ${formatMoney(safeUnitPrice, resolved.currency)} Â· ${selectedProduct.name}`
                  : "Select a product to see the total."}
              </p>
            </div>
            <p className="shrink-0 font-display text-2xl font-semibold text-brand-strong tabular-nums">
              {formatMoney(total, resolved.currency)}
            </p>
          </div>
        </section>

        {order ? (
          <p className="text-xs text-muted">
            Created {formatOrderDate(order.createdAt, resolved.timeZone).date} Â·{" "}
            {order.id}
          </p>
        ) : null}
      </form>
    </Modal>
  );
}

