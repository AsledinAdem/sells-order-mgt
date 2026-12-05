"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  createProduct as createProductAction,
  deleteProducts as deleteProductsAction,
} from "@/db/actions/products";
import { loadDemoData, saveDemoData } from "@/lib/demo";
import { getDemoDashboardData } from "@/lib/demo-data";
import type { ActionResult } from "@/lib/errors";
import type { Product, ProductDraft } from "@/lib/types";

interface ProductsContextValue {
  products: Product[];
  addProduct: (draft: ProductDraft) => Promise<ActionResult<Product>>;
  deleteProducts: (productIds: string[]) => Promise<ActionResult<Product[]>>;
}

const ProductsContext = createContext<ProductsContextValue | null>(null);

/**
 * Products are loaded on the server and persisted through Server Actions.
 * `stock` is the starting stock; availability is still derived from orders.
 */
export function ProductsProvider({
  initialProducts,
  demoMode = false,
  children,
}: {
  initialProducts: Product[];
  demoMode?: boolean;
  children: ReactNode;
}) {
  const [products, setProducts] = useState<Product[]>(initialProducts);

  useEffect(() => {
    if (!demoMode) return;
    const stored = loadDemoData();
    if (stored?.products) setProducts(stored.products);
  }, [demoMode]);

  const persist = useCallback(
    (next: Product[]) => {
      if (!demoMode) return;
      const stored = loadDemoData() ?? getDemoDashboardData();
      saveDemoData({ ...stored, products: next });
    },
    [demoMode],
  );

  const addProduct = useCallback(
    async (draft: ProductDraft) => {
      if (demoMode) {
        const created: Product = {
          id: `demo-p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: draft.name,
          scent: draft.scent,
          price: draft.price,
          stock: draft.stock,
        };
        setProducts((current) => {
          const next = [...current, created];
          persist(next);
          return next;
        });
        return { ok: true as const, data: created };
      }

      const result = await createProductAction(draft);

      if (result.ok) {
        setProducts((current) => [...current, result.data]);
      }

      return result;
    },
    [demoMode, persist],
  );

  const deleteProducts = useCallback(
    async (productIds: string[]) => {
      if (demoMode) {
        const ids = new Set(productIds);
        let removed: Product[] = [];
        setProducts((current) => {
          removed = current.filter((product) => ids.has(product.id));
          const next = current.filter((product) => !ids.has(product.id));
          persist(next);
          return next;
        });
        return { ok: true as const, data: removed };
      }

      const result = await deleteProductsAction(productIds);

      if (result.ok) {
        const removedIds = new Set(result.data.map((product) => product.id));
        setProducts((current) =>
          current.filter((product) => !removedIds.has(product.id)),
        );
      }

      return result;
    },
    [demoMode, persist],
  );

  const value = useMemo<ProductsContextValue>(
    () => ({ products, addProduct, deleteProducts }),
    [products, addProduct, deleteProducts],
  );

  return (
    <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductsContext);

  if (!context) {
    throw new Error("useProducts must be used inside ProductsProvider");
  }

  return context;
}
