"use client";

import { Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { LogoMark } from "@/components/brand";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { OrdersPagination } from "@/components/dashboard/pagination";
import { OrdersTable } from "@/components/dashboard/orders-table";
import {
  OrdersToolbar,
  type StatusFilter,
} from "@/components/dashboard/orders-toolbar";
import { SummaryCards } from "@/components/dashboard/summary-cards";
import { DeleteOrderModal } from "@/components/orders/delete-order-modal";
import { OrderFormModal } from "@/components/orders/order-form-modal";
import { ViewOrderModal } from "@/components/orders/view-order-modal";
import { AddProductModal } from "@/components/products/add-product-modal";
import { DeleteProductModal } from "@/components/products/delete-product-modal";
import { ProductManagerModal } from "@/components/products/product-manager-modal";
import { SettingsModal } from "@/components/settings/settings-modal";
import { ORDERS_PER_PAGE } from "@/lib/constants";
import {
  getAvailableStockByProduct,
  isOutOfStock,
  type Product,
  type ProductDraft,
} from "@/lib/products";
import type { OrderDraft, SessionUser } from "@/lib/types";
import { useOrders } from "@/providers/orders-provider";
import { useProducts } from "@/providers/products-provider";
import { useSettings } from "@/providers/settings-provider";

type ActiveModal =
  | { type: "add" }
  | { type: "view"; orderId: string }
  | { type: "edit"; orderId: string }
  | { type: "delete"; orderId: string }
  | null;

type ProductModal =
  | { type: "add" }
  | { type: "delete"; products: Product[] }
  | null;

function DashboardSkeleton() {
  return (
    <div className="grid h-dvh place-items-center bg-canvas">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <LogoMark className="size-12 rounded-2xl" />
          <span className="absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full border border-line bg-white">
            <Loader2 className="size-3 animate-spin text-brand" />
          </span>
        </div>
        <div className="text-center">
          <p className="font-display text-sm font-semibold text-ink">
            Preparing your order desk
          </p>
          <p className="mt-1 text-[13px] text-muted">
            Loading your workspace settings…
          </p>
        </div>
      </div>
    </div>
  );
}

export function DashboardContent({ user }: { user: SessionUser }) {
  const { isReady, isFirstRun, resolved } = useSettings();
  const { orders, addOrder, updateOrder, deleteOrder } = useOrders();
  const { products, addProduct, deleteProducts } = useProducts();

  const [modal, setModal] = useState<ActiveModal>(null);
  const [productsOpen, setProductsOpen] = useState(false);
  const [productModal, setProductModal] = useState<ProductModal>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);

  const filteredOrders = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return [...orders]
      .sort((left, right) => {
        const dateDifference =
          new Date(right.createdAt).getTime() -
          new Date(left.createdAt).getTime();

        if (dateDifference !== 0) return dateDifference;

        return right.id.localeCompare(left.id, undefined, { numeric: true });
      })
      .filter((order) =>
        statusFilter === "all" ? true : order.status === statusFilter,
      )
      .filter((order) => {
        if (!normalizedQuery) return true;

        return [
          order.id,
          order.customerName,
          order.email,
          order.phone,
          order.productName,
        ].some((value) => value.toLowerCase().includes(normalizedQuery));
      });
  }, [orders, query, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredOrders.length / ORDERS_PER_PAGE),
  );
  const currentPage = Math.min(page, totalPages);
  const pageOrders = filteredOrders.slice(
    (currentPage - 1) * ORDERS_PER_PAGE,
    currentPage * ORDERS_PER_PAGE,
  );
  const isFiltered = query.trim().length > 0 || statusFilter !== "all";

  const availableStock = useMemo(
    () => getAvailableStockByProduct(products, orders),
    [orders, products],
  );
  const stockProducts = useMemo<Product[]>(
    () =>
      products.map((product) => ({
        ...product,
        stock: availableStock.get(product.id) ?? 0,
      })),
    [availableStock, products],
  );

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  function closeModal() {
    setModal(null);
  }

  async function handleCreateOrder(draft: OrderDraft) {
    const result = await addOrder(draft);

    if (!result.ok) return result;

    setQuery("");
    setStatusFilter("all");
    setPage(1);
    setModal(null);

    toast.success(`Order ${result.data.id} created`, {
      description: "Added to the top of your order list.",
    });

    return result;
  }

  async function handleUpdateOrder(orderId: string, draft: OrderDraft) {
    const result = await updateOrder(orderId, draft);

    if (!result.ok) return result;

    setModal(null);

    toast.success(`Order ${orderId} updated`, {
      description: "Your changes have been saved.",
    });

    return result;
  }

  async function handleDeleteOrder(orderId: string) {
    const result = await deleteOrder(orderId);

    if (!result.ok) {
      toast.error("Couldn't delete that order", {
        description: result.error,
      });
      return;
    }

    setModal(null);

    toast.success(`Order ${orderId} deleted`, {
      description: "The order has been removed from your workspace.",
    });
  }

  async function handleAddProduct(draft: ProductDraft) {
    const result = await addProduct(draft);

    if (!result.ok) return result;

    setProductModal(null);

    toast.success(`${result.data.name} added`, {
      description:
        result.data.stock > 0
          ? `Saved with ${result.data.stock} in stock for new orders.`
          : "Saved as out of stock. It won't appear in the new-order picker.",
    });

    return result;
  }

  function handleDeleteProduct(productId: string) {
    const product = stockProducts.find((item) => item.id === productId);
    if (!product) return;
    setProductModal({ type: "delete", products: [product] });
  }

  function handleDeleteOutOfStock() {
    const outOfStock = stockProducts.filter(isOutOfStock);
    if (outOfStock.length === 0) {
      toast.info("No out-of-stock products", {
        description: "Every product currently has stock available.",
      });
      return;
    }
    setProductModal({ type: "delete", products: outOfStock });
  }

  async function handleConfirmProductDelete() {
    if (!productModal || productModal.type !== "delete") return;

    const targets = productModal.products;
    const result = await deleteProducts(targets.map((product) => product.id));

    if (!result.ok) {
      toast.error("Couldn't delete those products", {
        description: result.error,
      });
      return;
    }

    setProductModal(null);
    toast.success(
      result.data.length === 1
        ? `${result.data[0].name} deleted`
        : `${result.data.length} products deleted`,
      {
        description:
          "Existing orders keep their original product name and price.",
      },
    );
  }

  function handleQueryChange(nextQuery: string) {
    setQuery(nextQuery);
    setPage(1);
  }

  function handleStatusChange(nextStatus: StatusFilter) {
    setStatusFilter(nextStatus);
    setPage(1);
  }

  function clearFilters() {
    setQuery("");
    setStatusFilter("all");
    setPage(1);
  }

  if (!isReady) {
    return <DashboardSkeleton />;
  }

  const activeOrder =
    modal && "orderId" in modal
      ? orders.find((order) => order.id === modal.orderId)
      : undefined;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-canvas">
      <DashboardHeader
        email={user.email}
        onAddOrder={() => setModal({ type: "add" })}
        onOpenProducts={() => setProductsOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="mx-auto flex min-h-0 w-full max-w-[1500px] flex-1 flex-col gap-3 px-3 py-3 sm:gap-4 sm:px-6 sm:py-5 lg:px-8">
        <SummaryCards orders={orders} />

        <section
          aria-label="Order list"
          className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-line/90 bg-surface shadow-card"
        >
          <OrdersToolbar
            orders={orders}
            query={query}
            onQueryChange={handleQueryChange}
            status={statusFilter}
            onStatusChange={handleStatusChange}
          />

          <OrdersTable
            orders={pageOrders}
            currency={resolved.currency}
            timeZone={resolved.timeZone}
            hasOrders={orders.length > 0}
            isFiltered={isFiltered}
            onView={(orderId) => setModal({ type: "view", orderId })}
            onEdit={(orderId) => setModal({ type: "edit", orderId })}
            onDelete={(orderId) => setModal({ type: "delete", orderId })}
            onAddOrder={() => setModal({ type: "add" })}
            onClearFilters={clearFilters}
          />

          <OrdersPagination
            page={currentPage}
            totalPages={totalPages}
            pageSize={ORDERS_PER_PAGE}
            totalItems={filteredOrders.length}
            onPageChange={setPage}
          />
        </section>
      </main>

      {modal?.type === "add" ? (
        <OrderFormModal
          mode="add"
          open
          onClose={closeModal}
          onSubmit={handleCreateOrder}
        />
      ) : null}

      {modal?.type === "edit" && activeOrder ? (
        <OrderFormModal
          key={activeOrder.id}
          mode="edit"
          order={activeOrder}
          open
          onClose={closeModal}
          onSubmit={(draft) => handleUpdateOrder(activeOrder.id, draft)}
        />
      ) : null}

      {modal?.type === "view" && activeOrder ? (
        <ViewOrderModal
          open
          order={activeOrder}
          onClose={closeModal}
          onEdit={() => setModal({ type: "edit", orderId: activeOrder.id })}
        />
      ) : null}

      {modal?.type === "delete" && activeOrder ? (
        <DeleteOrderModal
          open
          order={activeOrder}
          onClose={closeModal}
          onConfirm={() => handleDeleteOrder(activeOrder.id)}
        />
      ) : null}

      {productsOpen ? (
        <ProductManagerModal
          open
          products={stockProducts}
          dismissible={!productModal}
          onClose={() => setProductsOpen(false)}
          onAddProduct={() => setProductModal({ type: "add" })}
          onDeleteProduct={handleDeleteProduct}
          onDeleteOutOfStock={handleDeleteOutOfStock}
        />
      ) : null}

      {productModal?.type === "add" ? (
        <AddProductModal
          open
          onClose={() => setProductModal(null)}
          onSubmit={handleAddProduct}
        />
      ) : null}

      {productModal?.type === "delete" && productModal.products.length > 0 ? (
        <DeleteProductModal
          open
          products={productModal.products}
          onClose={() => setProductModal(null)}
          onConfirm={handleConfirmProductDelete}
        />
      ) : null}

      {isFirstRun || settingsOpen ? (
        <SettingsModal
          open
          required={isFirstRun}
          onClose={() => setSettingsOpen(false)}
        />
      ) : null}
    </div>
  );
}
