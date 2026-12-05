"use client";

import { useEffect } from "react";

import { DashboardContent } from "@/components/dashboard/dashboard-content";
import { getDemoDashboardData } from "@/lib/demo-data";
import { loadDemoData, saveDemoData } from "@/lib/demo";
import type { DashboardData, SessionUser } from "@/lib/types";
import { OrdersProvider } from "@/providers/orders-provider";
import { ProductsProvider } from "@/providers/products-provider";
import { SettingsProvider } from "@/providers/settings-provider";

export function DashboardExperience({
  user,
  initialData,
  demoMode = false,
}: {
  user: SessionUser;
  initialData: DashboardData;
  demoMode?: boolean;
}) {
  useEffect(() => {
    if (!demoMode) return;
    if (!loadDemoData()) {
      saveDemoData(getDemoDashboardData());
    }
  }, [demoMode]);

  return (
    <SettingsProvider
      initialSettings={initialData.settings}
      defaultName={user.name}
      demoMode={demoMode}
    >
      <ProductsProvider initialProducts={initialData.products} demoMode={demoMode}>
        <OrdersProvider initialOrders={initialData.orders} demoMode={demoMode}>
          <DashboardContent user={user} />
        </OrdersProvider>
      </ProductsProvider>
    </SettingsProvider>
  );
}
