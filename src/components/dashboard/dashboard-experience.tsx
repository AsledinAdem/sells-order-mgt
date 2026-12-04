"use client";

import { DashboardContent } from "@/components/dashboard/dashboard-content";
import type { DashboardData, SessionUser } from "@/lib/types";
import { OrdersProvider } from "@/providers/orders-provider";
import { ProductsProvider } from "@/providers/products-provider";
import { SettingsProvider } from "@/providers/settings-provider";

export function DashboardExperience({
  user,
  initialData,
}: {
  user: SessionUser;
  initialData: DashboardData;
}) {
  return (
    <SettingsProvider
      initialSettings={initialData.settings}
      defaultName={user.name}
    >
      <ProductsProvider initialProducts={initialData.products}>
        <OrdersProvider initialOrders={initialData.orders}>
          <DashboardContent user={user} />
        </OrdersProvider>
      </ProductsProvider>
    </SettingsProvider>
  );
}
