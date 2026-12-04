import type { WorkspaceSettings } from "@/lib/settings";

export type OrderStatus = "pending" | "preparing" | "delivered";

export interface Order {
  /** Human-facing order number, e.g. ORD-1065. The UUID stays server-side. */
  id: string;
  createdAt: string;
  customerName: string;
  email: string;
  countryIso: string;
  phone: string;
  productId: string | null;
  productName: string;
  quantity: number;
  unitPrice: number;
  status: OrderStatus;
}

/** A new or edited order always references a real product. */
export type OrderDraft = Omit<Order, "id" | "createdAt" | "productId"> & {
  productId: string;
};

export interface Product {
  id: string;
  name: string;
  price: number;
  scent: string;
  /** Starting quantity; availability is derived by subtracting order quantities. */
  stock: number;
}

export type ProductDraft = Omit<Product, "id">;

export interface SessionUser {
  name: string;
  email: string;
}

export interface DashboardData {
  orders: Order[];
  products: Product[];
  settings: WorkspaceSettings | null;
}
