import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { users } from "./auth";

export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    scent: text("scent").notNull(),
    price: numeric("price", { precision: 10, scale: 2 }).notNull(),
    startingStock: integer("starting_stock").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("products_user_id_idx").on(table.userId),
    check(
      "products_price_positive",
      sql`${table.price} > 0`,
    ),
    check(
      "products_starting_stock_non_negative",
      sql`${table.startingStock} >= 0`,
    ),
  ],
);
