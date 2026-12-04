import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";

import * as schema from "./schema";

/**
 * Creates a Drizzle client from a Neon connection string. The pooled URL is
 * used by the app; scripts can pass the unpooled URL for migrations/seeding.
 */
export function createDatabase(connectionString: string, max = 5) {
  const pool = new Pool({ connectionString, max });

  return {
    db: drizzle(pool, { schema }),
    pool,
  };
}
