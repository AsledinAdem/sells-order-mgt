/**
 * The seeded demo account shown on the sign-in screen. The same values are
 * used by `src/db/seed.ts` so the credentials always match the database row.
 */
export function getDemoAccount() {
  return {
    email: process.env.DEMO_EMAIL?.trim() || "demo@orderdesk.app",
    password: process.env.DEMO_PASSWORD || "demo1234",
    name: process.env.DEMO_NAME?.trim() || "Ava Thompson",
  };
}
