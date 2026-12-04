import { createDatabase } from "./client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Add it to .env.local.");
}

const globalForDatabase = globalThis as unknown as {
  orderDeskDatabase?: ReturnType<typeof createDatabase>;
};

const database =
  globalForDatabase.orderDeskDatabase ??
  createDatabase(connectionString, process.env.NODE_ENV === "production" ? 5 : 2);

if (process.env.NODE_ENV !== "production") {
  globalForDatabase.orderDeskDatabase = database;
}

export const db = database.db;
export const pool = database.pool;
