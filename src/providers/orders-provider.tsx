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
  createOrder as createOrderAction,
  deleteOrder as deleteOrderAction,
  updateOrder as updateOrderAction,
} from "@/db/actions/orders";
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

/**
 * Orders are loaded on the server and every mutation goes through a Server
 * Action. The local state mirrors the database response so the dashboard
 * updates immediately, while `revalidatePath` keeps the server in sync.
 */
export function OrdersProvider({
  initialOrders,
  children,
}: {
  initialOrders: Order[];
  children: ReactNode;
}) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);

  const addOrder = useCallback(async (draft: OrderDraft) => {
    const result = await createOrderAction(draft);

    if (result.ok) {
      setOrders((current) => [result.data, ...current]);
    }

    return result;
  }, []);

  const updateOrder = useCallback(
    async (orderId: string, draft: OrderDraft) => {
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
    [],
  );

  const deleteOrder = useCallback(async (orderId: string) => {
    const result = await deleteOrderAction(orderId);

    if (result.ok) {
      setOrders((current) =>
        current.filter((order) => order.id !== result.data),
      );
    }

    return result;
  }, []);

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
