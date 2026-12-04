"use server";

import { and, eq, inArray, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { auth } from "@/auth";
import { db } from "@/db";
import { mapProduct } from "@/db/mappers";
import { orders, products } from "@/db/schema";
import {
  ActionError,
  actionErrorMessage,
  type ActionResult,
} from "@/lib/errors";
import type { Product } from "@/lib/types";
import { productFormSchema } from "@/lib/validation";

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
    error: "Check the product details and try again.",
    fieldErrors: z.flattenError(error).fieldErrors,
  };
}

export async function createProduct(
  input: unknown,
): Promise<ActionResult<Product>> {
  try {
    const userId = await requireUserId();
    const parsed = productFormSchema.safeParse(input);

    if (!parsed.success) return validationFailure(parsed.error);

    const data = parsed.data;

    const [row] = await db
      .insert(products)
      .values({
        userId,
        name: data.name,
        scent: data.scent,
        price: data.price.toFixed(2),
        startingStock: data.stock,
      })
      .returning();

    revalidatePath("/dashboard");

    return { ok: true, data: mapProduct(row) };
  } catch (error) {
    return { ok: false, error: actionErrorMessage(error) };
  }
}

export async function deleteProducts(
  productIds: string[],
): Promise<ActionResult<Product[]>> {
  try {
    const userId = await requireUserId();
    const ids = Array.from(new Set(productIds)).filter(Boolean);

    if (ids.length === 0) {
      return { ok: true, data: [] };
    }

    const removed = await db.transaction(async (tx) => {
      const targets = await tx
        .select()
        .from(products)
        .where(
          and(eq(products.userId, userId), inArray(products.id, ids)),
        );

      if (targets.length === 0) {
        throw new ActionError("Those products no longer exist.");
      }

      const reservedRows = await tx
        .select({
          productId: orders.productId,
          total: sql<string>`coalesce(sum(${orders.quantity}), 0)`,
        })
        .from(orders)
        .where(
          and(
            eq(orders.userId, userId),
            inArray(
              orders.productId,
              targets.map((product) => product.id),
            ),
          ),
        )
        .groupBy(orders.productId);

      const reservedByProduct = new Map(
        reservedRows.map((row) => [row.productId, Number(row.total)]),
      );

      for (const product of targets) {
        const available =
          product.startingStock - (reservedByProduct.get(product.id) ?? 0);

        if (available > 0) {
          throw new ActionError(
            `${product.name} still has ${available} in stock. Only out-of-stock products can be deleted.`,
          );
        }
      }

      await tx
        .delete(products)
        .where(
          and(
            eq(products.userId, userId),
            inArray(
              products.id,
              targets.map((product) => product.id),
            ),
          ),
        );

      return targets.map(mapProduct);
    });

    revalidatePath("/dashboard");

    return { ok: true, data: removed };
  } catch (error) {
    return { ok: false, error: actionErrorMessage(error) };
  }
}
