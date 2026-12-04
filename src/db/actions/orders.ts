"use server";

import { and, eq, ne, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { auth } from "@/auth";
import { db } from "@/db";
import { mapOrder } from "@/db/mappers";
import { orders, products } from "@/db/schema";
import {
  ActionError,
  actionErrorMessage,
  type ActionResult,
} from "@/lib/errors";
import type { Order } from "@/lib/types";
import { orderFormSchema } from "@/lib/validation";

async function requireUserId() {
  const session = await auth();

  if (!session?.user?.id) {
    throw new ActionError("Your session expired. Please sign in again.");
  }

  return session.user.id;
}

function validationFailure(error: z.ZodError): ActionResult<never> {
  return {
    ok: false,
    error: "Check the order details and try again.",
    fieldErrors: z.flattenError(error).fieldErrors,
  };
}

async function getReservedQuantity(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  userId: string,
  productId: string,
  ignoreOrderId?: string,
) {
  const condition = ignoreOrderId
    ? and(
        eq(orders.userId, userId),
        eq(orders.productId, productId),
        ne(orders.id, ignoreOrderId),
      )
    : and(eq(orders.userId, userId), eq(orders.productId, productId));

  const [row] = await tx
    .select({ total: sql<string>`coalesce(sum(${orders.quantity}), 0)` })
    .from(orders)
    .where(condition);

  return Number(row?.total ?? 0);
}

export async function createOrder(input: unknown): Promise<ActionResult<Order>> {
  try {
    const userId = await requireUserId();
    const parsed = orderFormSchema.safeParse(input);

    if (!parsed.success) return validationFailure(parsed.error);

    const data = parsed.data;

    const row = await db.transaction(async (tx) => {
      const [product] = await tx
        .select()
        .from(products)
        .where(
          and(eq(products.id, data.productId), eq(products.userId, userId)),
        )
        .for("update");

      if (!product) {
        throw new ActionError("That product is no longer available.");
      }

      const reserved = await getReservedQuantity(tx, userId, product.id);
      const available = product.startingStock - reserved;

      if (available <= 0) {
        throw new ActionError("This product is out of stock.");
      }

      if (data.quantity > available) {
        throw new ActionError(`Only ${available} in stock.`);
      }

      const [created] = await tx
        .insert(orders)
        .values({
          userId,
          productId: product.id,
          productNameSnapshot: product.name,
          unitPriceSnapshot: product.price,
          quantity: data.quantity,
          status: "pending",
          customerName: data.customerName,
          email: data.email.toLowerCase(),
          countryIso: data.countryIso.toUpperCase(),
          phone: data.phone,
        })
        .returning();

      return created;
    });

    revalidatePath("/dashboard");

    return { ok: true, data: mapOrder(row) };
  } catch (error) {
    return { ok: false, error: actionErrorMessage(error) };
  }
}

export async function updateOrder(
  orderId: string,
  input: unknown,
): Promise<ActionResult<Order>> {
  try {
    const userId = await requireUserId();
    const parsed = orderFormSchema.safeParse(input);

    if (!parsed.success) return validationFailure(parsed.error);

    const data = parsed.data;

    const row = await db.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(orders)
        .where(
          and(
            eq(orders.orderNumber, orderId),
            eq(orders.userId, userId),
          ),
        )
        .for("update");

      if (!existing) {
        throw new ActionError("That order no longer exists.");
      }

      const [product] = await tx
        .select()
        .from(products)
        .where(
          and(eq(products.id, data.productId), eq(products.userId, userId)),
        )
        .for("update");

      if (!product) {
        throw new ActionError("That product is no longer available.");
      }

      const reserved = await getReservedQuantity(
        tx,
        userId,
        product.id,
        existing.id,
      );
      const available = product.startingStock - reserved;

      if (available <= 0) {
        throw new ActionError("This product is out of stock.");
      }

      if (data.quantity > available) {
        throw new ActionError(`Only ${available} in stock.`);
      }

      const [updated] = await tx
        .update(orders)
        .set({
          productId: product.id,
          productNameSnapshot: product.name,
          unitPriceSnapshot: data.unitPrice.toFixed(2),
          quantity: data.quantity,
          status: data.status,
          customerName: data.customerName,
          email: data.email.toLowerCase(),
          countryIso: data.countryIso.toUpperCase(),
          phone: data.phone,
          updatedAt: new Date(),
        })
        .where(eq(orders.id, existing.id))
        .returning();

      return updated;
    });

    revalidatePath("/dashboard");

    return { ok: true, data: mapOrder(row) };
  } catch (error) {
    return { ok: false, error: actionErrorMessage(error) };
  }
}

export async function deleteOrder(
  orderId: string,
): Promise<ActionResult<string>> {
  try {
    const userId = await requireUserId();

    const [deleted] = await db
      .delete(orders)
      .where(
        and(eq(orders.orderNumber, orderId), eq(orders.userId, userId)),
      )
      .returning({ orderNumber: orders.orderNumber });

    if (!deleted) {
      throw new ActionError("That order no longer exists.");
    }

    revalidatePath("/dashboard");

    return { ok: true, data: deleted.orderNumber };
  } catch (error) {
    return { ok: false, error: actionErrorMessage(error) };
  }
}
