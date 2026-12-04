"use client";

import { PackageOpen, PackagePlus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { formatMoney } from "@/lib/format";
import { isOutOfStock, type Product } from "@/lib/products";
import { useSettings } from "@/providers/settings-provider";

export function ProductManagerModal({
  open,
  products,
  dismissible = true,
  onClose,
  onAddProduct,
  onDeleteProduct,
  onDeleteOutOfStock,
}: {
  open: boolean;
  products: Product[];
  dismissible?: boolean;
  onClose: () => void;
  onAddProduct: () => void;
  onDeleteProduct: (productId: string) => void;
  onDeleteOutOfStock: () => void;
}) {
  const { resolved } = useSettings();
  const outOfStock = products.filter(isOutOfStock);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Products"
      description="Manage the items available when you add an order."
      eyebrow="Product catalog"
      size="lg"
      dismissible={dismissible}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button onClick={onAddProduct}>
            <PackagePlus className="size-4" />
            Add product
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-stone-50/70 px-4 py-3">
          <div>
            <p className="font-display text-lg font-semibold text-ink">
              {products.length} products
            </p>
            <p className="mt-0.5 text-[13px] text-muted">
              {outOfStock.length === 0
                ? "Everything is in stock."
                : `${outOfStock.length} out of stock`}
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            disabled={outOfStock.length === 0}
            onClick={onDeleteOutOfStock}
          >
            <Trash2 className="size-3.5" />
            Delete out of stock
          </Button>
        </div>

        {products.length === 0 ? (
          <div className="grid min-h-[200px] place-items-center rounded-2xl border border-dashed border-line px-6 text-center">
            <div>
              <span className="mx-auto mb-3 grid size-12 place-items-center rounded-2xl bg-stone-100 text-muted">
                <PackageOpen className="size-5" />
              </span>
              <p className="font-display text-base font-semibold text-ink">
                No products yet
              </p>
              <p className="mt-1 text-[13px] text-muted">
                Add a product to start creating orders.
              </p>
            </div>
          </div>
        ) : (
          <div className="scrollbar-subtle overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full min-w-[560px] border-separate border-spacing-0 text-sm">
              <caption className="sr-only">Product catalog</caption>
              <thead>
                <tr>
                  <th className="border-b border-line/80 bg-stone-50 px-4 py-3 text-left text-xs font-semibold tracking-[0.1em] text-muted uppercase">
                    Product
                  </th>
                  <th className="border-b border-line/80 bg-stone-50 px-4 py-3 text-right text-xs font-semibold tracking-[0.1em] text-muted uppercase">
                    Price
                  </th>
                  <th className="border-b border-line/80 bg-stone-50 px-4 py-3 text-right text-xs font-semibold tracking-[0.1em] text-muted uppercase">
                    Stock
                  </th>
                  <th className="border-b border-line/80 bg-stone-50 px-4 py-3 text-right text-xs font-semibold tracking-[0.1em] text-muted uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const empty = isOutOfStock(product);
                  return (
                    <tr key={product.id} className="hover:bg-brand-soft/20">
                      <td className="border-b border-line/60 px-4 py-3">
                        <span className="block font-medium text-ink">
                          {product.name}
                        </span>
                        <span className="mt-0.5 block text-[13px] text-muted">
                          {product.scent}
                        </span>
                      </td>
                      <td className="border-b border-line/60 px-4 py-3 text-right text-ink tabular-nums">
                        {formatMoney(product.price, resolved.currency)}
                      </td>
                      <td className="border-b border-line/60 px-4 py-3 text-right">
                        <span
                          className={
                            empty
                              ? "inline-flex rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700"
                              : "inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700"
                          }
                        >
                          {empty
                            ? "Out of stock"
                            : `${product.stock} in stock`}
                        </span>
                      </td>
                      <td className="border-b border-line/60 px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={!empty}
                          onClick={() => onDeleteProduct(product.id)}
                          aria-label={`Delete ${product.name}`}
                          title={empty ? "Delete product" : "Only out-of-stock products can be deleted"}
                        >
                          <Trash2 className="size-3.5" />
                          Delete
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Modal>
  );
}
