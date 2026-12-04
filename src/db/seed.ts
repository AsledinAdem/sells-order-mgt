import { config } from "dotenv";
import bcrypt from "bcryptjs";
import { eq, sql } from "drizzle-orm";

import { getDemoAccount } from "../lib/demo-account";
import { createDatabase } from "./client";
import {
  DEMO_USER_ID,
  DEMO_WORKSPACE,
  SEED_ORDERS,
  SEED_PRODUCTS,
} from "./seed-data";
import { orders, products, users, workspaceSettings } from "./schema";

config({ path: ".env.local" });

const connectionString =
  process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "Set DATABASE_URL_UNPOOLED (preferred) or DATABASE_URL in .env.local before seeding.",
  );
}

const { db, pool } = createDatabase(connectionString, 1);

async function seed() {
  const demo = getDemoAccount();
  const email = demo.email.toLowerCase();
  const passwordHash = await bcrypt.hash(demo.password, 12);

  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  const userId = existing?.id ?? DEMO_USER_ID;

  await db
    .insert(users)
    .values({
      id: userId,
      email,
      name: demo.name,
      passwordHash,
      emailVerified: new Date(),
    })
    .onConflictDoUpdate({
      target: users.id,
      set: {
        email,
        name: demo.name,
        passwordHash,
        emailVerified: new Date(),
        updatedAt: new Date(),
      },
    });

  await db
    .insert(workspaceSettings)
    .values({
      userId,
      ...DEMO_WORKSPACE,
    })
    .onConflictDoUpdate({
      target: workspaceSettings.userId,
      set: {
        ...DEMO_WORKSPACE,
        updatedAt: new Date(),
      },
    });

  for (const product of SEED_PRODUCTS) {
    await db
      .insert(products)
      .values({
        id: product.id,
        userId,
        name: product.name,
        scent: product.scent,
        price: product.price.toFixed(2),
        startingStock: product.stock,
      })
      .onConflictDoUpdate({
        target: products.id,
        set: {
          name: product.name,
          scent: product.scent,
          price: product.price.toFixed(2),
          startingStock: product.stock,
          updatedAt: new Date(),
        },
      });
  }

  const productBySlug = new Map(
    SEED_PRODUCTS.map((product) => [product.slug, product]),
  );

  for (const order of SEED_ORDERS) {
    const product = productBySlug.get(order.productSlug);

    if (!product) {
      throw new Error(`Unknown seed product slug: ${order.productSlug}`);
    }

    await db
      .insert(orders)
      .values({
        orderNumber: order.orderNumber,
        userId,
        productId: product.id,
        productNameSnapshot: product.name,
        unitPriceSnapshot: product.price.toFixed(2),
        quantity: order.quantity,
        status: order.status,
        customerName: order.customerName,
        email: order.email,
        countryIso: order.countryIso,
        phone: order.phone,
        createdAt: new Date(order.createdAt),
        updatedAt: new Date(order.createdAt),
      })
      .onConflictDoNothing({ target: orders.orderNumber });
  }

  // Keep the human-facing sequence ahead of any explicit numbers that were
  // inserted by an older seed run. `setval` with `is_called = true` makes the
  // next value `last_value + 1`.
  await db.execute(sql`
    select setval(
      'order_number_seq',
      greatest(
        (select coalesce(max(substring(order_number from 5)::integer), 1064) from orders),
        1064
      ),
      true
    )
  `);

  const [{ count: orderCount }] = await db
    .select({ count: sql<string>`count(*)` })
    .from(orders);
  const [{ count: productCount }] = await db
    .select({ count: sql<string>`count(*)` })
    .from(products);

  console.log(
    `Seeded ${email}: ${productCount} products, ${orderCount} orders.`,
  );
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
