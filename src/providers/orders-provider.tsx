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
  createOrder as createOrderAction,
  deleteOrder as deleteOrderAction,
  updateOrder as updateOrderAction,
} from "@/db/actions/orders";
import { loadDemoData, saveDemoData } from "@/lib/demo";
import { getDemoDashboardData } from "@/lib/demo-data";
import type { ActionResult } from "@/lib/errors";
import type { Order, OrderDraft } from "@/lib/types";

interface OrdersContextValue {
  orders: Order[];
  addOrder: (draft: OrderDraft) => Promise<ActionResult<Order>>;
  updateOrder: (
    orderId: string,
    draft: OrderDraft,
  ) => Promise<ActionResult<Order>>;
  deleteOrder: (orderId: string) => Promise<ActionResult<string>>;
}

const OrdersContext = createContext<OrdersContextValue | null>(null);

function nextOrderId(orders: Order[]) {
  const max = orders.reduce((acc, o) => {
    const n = Number(o.id.replace("ORD-", ""));
    return Number.isFinite(n) ? Math.max(acc, n) : acc;
  }, 0);
  return `ORD-${String(max + 1).padStart(4, "0")}`;
}

/**
 * Orders are loaded on the server and every mutation goes through a Server
 * Action. The local state mirrors the database response so the dashboard
 * updates immediately, while `revalidatePath` keeps the server in sync.
 */
export function OrdersProvider({
  initialOrders,
  demoMode = false,
  children,
}: {
  initialOrders: Order[];
  demoMode?: boolean;
  children: ReactNode;
}) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);

  useEffect(() => {
    if (!demoMode) return;
    const stored = loadDemoData();
    if (stored?.orders) setOrders(stored.orders);
  }, [demoMode]);

  const persist = useCallback(
    (next: Order[]) => {
      if (!demoMode) return;
      const stored = loadDemoData() ?? getDemoDashboardData();
      saveDemoData({ ...stored, orders: next });
    },
    [demoMode],
  );

  const addOrder = useCallback(
    async (draft: OrderDraft) => {
      if (demoMode) {
        let created!: Order;
        setOrders((current) => {
          created = {
            id: nextOrderId(current),
            createdAt: new Date().toISOString(),
            customerName: draft.customerName,
            email: draft.email,
            countryIso: draft.countryIso,
            phone: draft.phone,
            productId: draft.productId,
            productName: draft.productName,
            quantity: draft.quantity,
            unitPrice: draft.unitPrice,
            status: "pending",
          };
          const next = [created, ...current];
          persist(next);
          return next;
        });
        return { ok: true as const, data: created };
      }

      const result = await createOrderAction(draft);

      if (result.ok) {
        setOrders((current) => [result.data, ...current]);
      }

      return result;
    },
    [demoMode, persist],
  );

  const updateOrder = useCallback(
    async (orderId: string, draft: OrderDraft) => {
      if (demoMode) {
        let updated: Order | undefined;
        setOrders((current) => {
          const next = current.map((order) => {
            if (order.id !== orderId) return order;
            updated = {
              ...order,
              customerName: draft.customerName,
              email: draft.email,
              countryIso: draft.countryIso,
              phone: draft.phone,
              productId: draft.productId,
              productName: draft.productName,
              quantity: draft.quantity,
              unitPrice: draft.unitPrice,
              status: draft.status,
            };
            return updated;
          });
          persist(next);
          return next;
        });

        if (!updated) {
          return { ok: false as const, error: "That order no longer exists." };
        }

        return { ok: true as const, data: updated };
      }

      const result = await updateOrderAction(orderId, draft);

      if (result.ok) {
        setOrders((current) =>
          current.map((order) =>
            order.id === orderId ? result.data : order,
          ),
        );
      }

      return result;
    },
    [demoMode, persist],
  );

  const deleteOrder = useCallback(
    async (orderId: string) => {
      if (demoMode) {
        setOrders((current) => {
          const next = current.filter((order) => order.id !== orderId);
          persist(next);
          return next;
        });
        return { ok: true as const, data: orderId };
      }

      const result = await deleteOrderAction(orderId);

      if (result.ok) {
        setOrders((current) =>
          current.filter((order) => order.id !== result.data),
        );
      }

      return result;
    },
    [demoMode, persist],
  );

  const value = useMemo<OrdersContextValue>(
    () => ({ orders, addOrder, updateOrder, deleteOrder }),
    [orders, addOrder, updateOrder, deleteOrder],
  );

  return (
    <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrdersContext);

  if (!context) {
    throw new Error("useOrders must be used inside OrdersProvider");
  }

  return context;
}
