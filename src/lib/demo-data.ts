import type { DashboardData, Order, Product } from "@/lib/types";

const now = Date.now();
const min = 60_000;
const hr = 3_600_000;
const day = 86_400_000;

const iso = (msAgo: number) => new Date(now - msAgo).toISOString();

const products: Product[] = [
  { id: "demo-p-vanilla", name: "Vanilla Bean Candle", scent: "Warm vanilla & tonka", price: 15, stock: 24 },
  { id: "demo-p-lavender", name: "Lavender Fields Candle", scent: "French lavender", price: 18, stock: 18 },
  { id: "demo-p-sandalwood", name: "Sandalwood Amber Candle", scent: "Sandalwood & amber", price: 22, stock: 12 },
  { id: "demo-p-sea-salt", name: "Sea Salt & Sage Candle", scent: "Sea salt & white sage", price: 19, stock: 3 },
  { id: "demo-p-cedar", name: "Cedar & Smoke Candle", scent: "Cedarwood & smoke", price: 24, stock: 0 },
  { id: "demo-p-rose", name: "Rose Petal Candle", scent: "Damask rose", price: 16, stock: 20 },
  { id: "demo-p-citrus", name: "Citrus Grove Candle", scent: "Bergamot & orange", price: 17, stock: 15 },
  { id: "demo-p-jasmine", name: "Midnight Jasmine Candle", scent: "Night jasmine", price: 21, stock: 10 },
];

function order(
  id: string,
  msAgo: number,
  product: Product,
  qty: number,
  status: Order["status"],
  customerName: string,
  email: string,
  countryIso: string,
  phone: string,
): Order {
  return {
    id,
    createdAt: iso(msAgo),
    customerName,
    email,
    countryIso,
    phone,
    productId: product.id,
    productName: product.name,
    quantity: qty,
    unitPrice: product.price,
    status,
  };
}

const p = Object.fromEntries(products.map((x) => [x.id, x])) as Record<string, Product>;

const orders: Order[] = [
  order("ORD-1064", 25 * min, p["demo-p-lavender"], 2, "pending", "Amara Okafor", "amara.okafor@example.com", "NG", "803 555 0142"),
  order("ORD-1063", 2 * hr, p["demo-p-cedar"], 1, "preparing", "Lucas Meyer", "lucas.meyer@example.com", "DE", "151 2345 6789"),
  order("ORD-1062", 5 * hr, p["demo-p-vanilla"], 3, "delivered", "Sofia Rossi", "sofia.rossi@example.com", "IT", "320 555 0198"),
  order("ORD-1061", 1 * day, p["demo-p-rose"], 1, "pending", "Noah Williams", "noah.williams@example.com", "US", "415 555 0123"),
  order("ORD-1060", 1 * day + 3 * hr, p["demo-p-jasmine"], 2, "delivered", "Yuki Tanaka", "yuki.tanaka@example.com", "JP", "90 1234 5678"),
  order("ORD-1059", 2 * day, p["demo-p-citrus"], 4, "preparing", "Fatima Al-Sayed", "fatima.alsayed@example.com", "AE", "50 555 0176"),
  order("ORD-1058", 2 * day + 4 * hr, p["demo-p-sandalwood"], 1, "delivered", "Daniel Osei", "daniel.osei@example.com", "GH", "24 555 0134"),
  order("ORD-1057", 3 * day, p["demo-p-sea-salt"], 2, "pending", "Emma Johansson", "emma.johansson@example.com", "SE", "70 555 0187"),
  order("ORD-1056", 3 * day + 5 * hr, p["demo-p-lavender"], 1, "delivered", "Marco Silva", "marco.silva@example.com", "BR", "11 95555 0143"),
  order("ORD-1055", 4 * day, p["demo-p-vanilla"], 5, "preparing", "Priya Nair", "priya.nair@example.com", "IN", "98765 43210"),
  order("ORD-1054", 5 * day, p["demo-p-rose"], 2, "delivered", "Oliver Bennett", "oliver.bennett@example.com", "GB", "7700 900123"),
  order("ORD-1053", 6 * day, p["demo-p-sea-salt"], 1, "pending", "Aisha Rahman", "aisha.rahman@example.com", "BD", "1712 345678"),
];

export function getDemoDashboardData(): DashboardData {
  return {
    orders: orders.map((o) => ({ ...o })),
    products: products.map((p) => ({ ...p })),
    settings: {
      companyName: "Aurora Candle Co.",
      displayName: "Ava Thompson",
      currency: "USD",
      timeZone: "Africa/Lagos",
    },
  };
}
