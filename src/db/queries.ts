import { desc, eq } from "drizzle-orm";

import type { DashboardData } from "@/lib/types";

import { db } from "./index";
import { mapOrder, mapProduct, mapWorkspaceSettings } from "./mappers";
import { orders, products, workspaceSettings } from "./schema";

export async function getDashboardData(userId: string): Promise<DashboardData> {
  const [orderRows, productRows, settingsRows] = await Promise.all([
    db
      .select()
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt), desc(orders.orderNumber)),
    db
      .select()
      .from(products)
      .where(eq(products.userId, userId))
      .orderBy(products.createdAt),
    db
      .select()
      .from(workspaceSettings)
      .where(eq(workspaceSettings.userId, userId))
      .limit(1),
  ]);

  return {
    orders: orderRows.map(mapOrder),
    products: productRows.map(mapProduct),
    settings: settingsRows[0] ? mapWorkspaceSettings(settingsRows[0]) : null,
  };
}
