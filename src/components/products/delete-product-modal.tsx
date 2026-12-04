"use client";

import { Loader2, Trash2, TriangleAlert } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { formatMoney } from "@/lib/format";
import type { Product } from "@/lib/types";
import { useSettings } from "@/providers/settings-provider";

export function DeleteProductModal({
  open,
  products,
  onClose,
  onConfirm,
}: {
  open: boolean;
  products: Product[];
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const { resolved } = useSettings();
  const [pending, setPending] = useState(false);
  const isBulk = products.length > 1;
  const title = isBulk
    ? `Delete ${products.length} out-of-stock products?`
    : "Delete this product?";
  const description = isBulk
    ? "Every out-of-stock product will be permanently removed from your catalog."
    : `${products[0]?.name ?? "This product"} will be permanently removed from your catalog.`;

  async function handleConfirm() {
    setPending(true);

    try {
      await onConfirm();
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      eyebrow="Confirm deletion"
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleConfirm}
            disabled={pending}
          >
            {pending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Trash2 className="size-3.5" />
            )}
            {pending
              ? "Deleting…"
              : isBulk
                ? `Delete ${products.length} products`
                : "Delete product"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50/80 p-4">
          <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-red-100 text-red-600">
            <TriangleAlert className="size-3.5" />
          </span>
          <p className="text-sm leading-relaxed text-red-800">
            This can&apos;t be undone. Existing orders keep their original product name and price.
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-stone-50/60 p-4">
          <div className="space-y-2.5">
            {products.slice(0, 6).map((product) => (
              <div
                key={product.id}
                className="flex items-baseline justify-between gap-3 text-sm"
              >
                <span className="min-w-0 truncate font-medium text-ink">
                  {product.name}
                </span>
                <span className="shrink-0 text-muted tabular-nums">
                  {formatMoney(product.price, resolved.currency)} ·{" "}
                  {product.stock > 0
                    ? `${product.stock} in stock`
                    : "Out of stock"}
                </span>
              </div>
            ))}
            {products.length > 6 ? (
              <p className="border-t border-line/70 pt-2 text-sm text-muted">
                and {products.length - 6} more…
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </Modal>
  );
}
