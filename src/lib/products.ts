import type { Order, Product } from "@/lib/types";

export type { Product, ProductDraft } from "@/lib/types";

export function isOutOfStock(product: Product) {
  return product.stock <= 0;
}

/**
 * Quantity of each product already reserved by the given orders. An optional
 * `ignoreOrderId` excludes one order, which lets the edit form treat that
 * order's own quantity as still available.
 */
export function getReservedQuantities(
  orders: Order[],
  ignoreOrderId?: string,
) {
  const reserved = new Map<string, number>();

  for (const order of orders) {
    if (order.id === ignoreOrderId) continue;
    if (!order.productId) continue;

    reserved.set(
      order.productId,
      (reserved.get(order.productId) ?? 0) + order.quantity,
    );
  }

  return reserved;
}

export function getAvailableStock(
  product: Product,
  orders: Order[],
  ignoreOrderId?: string,
) {
  const reserved =
    getReservedQuantities(orders, ignoreOrderId).get(product.id) ?? 0;

  return Math.max(0, product.stock - reserved);
}

export function getAvailableStockByProduct(
  products: Product[],
  orders: Order[],
  ignoreOrderId?: string,
) {
  const reserved = getReservedQuantities(orders, ignoreOrderId);

  return new Map(
    products.map((product) => [
      product.id,
      Math.max(0, product.stock - (reserved.get(product.id) ?? 0)),
    ]),
  );
}
