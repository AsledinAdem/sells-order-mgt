"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  createProduct as createProductAction,
  deleteProducts as deleteProductsAction,
} from "@/db/actions/products";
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
  children,
}: {
  initialProducts: Product[];
  children: ReactNode;
}) {
  const [products, setProducts] = useState<Product[]>(initialProducts);

  const addProduct = useCallback(async (draft: ProductDraft) => {
    const result = await createProductAction(draft);

    if (result.ok) {
      setProducts((current) => [...current, result.data]);
    }

    return result;
  }, []);

  const deleteProducts = useCallback(async (productIds: string[]) => {
    const result = await deleteProductsAction(productIds);

    if (result.ok) {
      const removedIds = new Set(result.data.map((product) => product.id));
      setProducts((current) =>
        current.filter((product) => !removedIds.has(product.id)),
      );
    }

    return result;
  }, []);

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
