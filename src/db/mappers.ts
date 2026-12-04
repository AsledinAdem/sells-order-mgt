import type { InferSelectModel } from "drizzle-orm";

import type { CurrencyCode } from "@/lib/constants";
import type { Product, Order, OrderStatus } from "@/lib/types";
import type { WorkspaceSettings } from "@/lib/settings";

import type { orders, products, workspaceSettings } from "./schema";

export function mapOrder(row: InferSelectModel<typeof orders>): Order {
  return {
    id: row.orderNumber,
    createdAt: row.createdAt.toISOString(),
    customerName: row.customerName,
    email: row.email,
    countryIso: row.countryIso,
    phone: row.phone,
    productId: row.productId,
    productName: row.productNameSnapshot,
    quantity: row.quantity,
    unitPrice: Number(row.unitPriceSnapshot),
    status: row.status as OrderStatus,
  };
}

export function mapProduct(row: InferSelectModel<typeof products>): Product {
  return {
    id: row.id,
    name: row.name,
    price: Number(row.price),
    scent: row.scent,
    stock: row.startingStock,
  };
}

export function mapWorkspaceSettings(
  row: InferSelectModel<typeof workspaceSettings>,
): WorkspaceSettings {
  return {
    companyName: row.companyName,
    displayName: row.displayName,
    currency: row.currency as CurrencyCode,
    timeZone: row.timeZone,
  };
}
