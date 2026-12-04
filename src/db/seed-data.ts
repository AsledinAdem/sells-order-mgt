import type { OrderStatus } from "@/lib/types";

export const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";

export const DEMO_WORKSPACE = {
  companyName: "Aurora Candle Co.",
  displayName: "Ava Thompson",
  currency: "USD",
  timeZone: "Africa/Lagos",
} as const;

export interface SeedProduct {
  slug: string;
  id: string;
  name: string;
  scent: string;
  price: number;
  stock: number;
}

export const SEED_PRODUCTS: SeedProduct[] = [
  {
    slug: "vanilla-bean",
    id: "10000000-0000-4000-8000-000000000001",
    name: "Vanilla Bean Candle",
    scent: "Warm vanilla & tonka",
    price: 15,
    stock: 21,
  },
  {
    slug: "lavender-fields",
    id: "10000000-0000-4000-8000-000000000002",
    name: "Lavender Fields Candle",
    scent: "French lavender",
    price: 18,
    stock: 13,
  },
  {
    slug: "sandalwood-amber",
    id: "10000000-0000-4000-8000-000000000003",
    name: "Sandalwood Amber Candle",
    scent: "Sandalwood & amber",
    price: 22,
    stock: 14,
  },
  {
    slug: "sea-salt-sage",
    id: "10000000-0000-4000-8000-000000000004",
    name: "Sea Salt & Sage Candle",
    scent: "Sea salt & white sage",
    price: 19,
    stock: 5,
  },
  {
    slug: "cedar-smoke",
    id: "10000000-0000-4000-8000-000000000005",
    name: "Cedar & Smoke Candle",
    scent: "Cedarwood & smoke",
    price: 24,
    stock: 10,
  },
  {
    slug: "rose-petal",
    id: "10000000-0000-4000-8000-000000000006",
    name: "Rose Petal Candle",
    scent: "Damask rose",
    price: 16,
    stock: 23,
  },
  {
    slug: "citrus-grove",
    id: "10000000-0000-4000-8000-000000000007",
    name: "Citrus Grove Candle",
    scent: "Bergamot & orange",
    price: 17,
    stock: 15,
  },
  {
    slug: "midnight-jasmine",
    id: "10000000-0000-4000-8000-000000000008",
    name: "Midnight Jasmine Candle",
    scent: "Night jasmine",
    price: 21,
    stock: 9,
  },
];

export interface SeedOrder {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  email: string;
  countryIso: string;
  phone: string;
  productSlug: string;
  quantity: number;
  status: OrderStatus;
}

export const SEED_ORDERS: SeedOrder[] = [
  { orderNumber: "ORD-1064", createdAt: "2026-12-01T08:42:00.000Z", customerName: "Amara Okafor", email: "amara.okafor@example.com", countryIso: "NG", phone: "803 555 0142", productSlug: "sea-salt-sage", quantity: 2, status: "pending" },
  { orderNumber: "ORD-1063", createdAt: "2026-11-30T18:15:00.000Z", customerName: "Lucas Meyer", email: "lucas.meyer@example.com", countryIso: "DE", phone: "151 2345 6789", productSlug: "cedar-smoke", quantity: 1, status: "preparing" },
  { orderNumber: "ORD-1062", createdAt: "2026-11-30T12:03:00.000Z", customerName: "Sofia Rossi", email: "sofia.rossi@example.com", countryIso: "IT", phone: "320 555 0198", productSlug: "lavender-fields", quantity: 3, status: "delivered" },
  { orderNumber: "ORD-1061", createdAt: "2026-11-29T20:47:00.000Z", customerName: "Noah Williams", email: "noah.williams@example.com", countryIso: "US", phone: "415 555 0123", productSlug: "vanilla-bean", quantity: 1, status: "pending" },
  { orderNumber: "ORD-1060", createdAt: "2026-11-29T10:22:00.000Z", customerName: "Yuki Tanaka", email: "yuki.tanaka@example.com", countryIso: "JP", phone: "90 1234 5678", productSlug: "midnight-jasmine", quantity: 2, status: "delivered" },
  { orderNumber: "ORD-1059", createdAt: "2026-11-28T16:05:00.000Z", customerName: "Fatima Al-Sayed", email: "fatima.alsayed@example.com", countryIso: "AE", phone: "50 555 0176", productSlug: "rose-petal", quantity: 4, status: "preparing" },
  { orderNumber: "ORD-1058", createdAt: "2026-11-28T09:38:00.000Z", customerName: "Daniel Osei", email: "daniel.osei@example.com", countryIso: "GH", phone: "24 555 0134", productSlug: "citrus-grove", quantity: 1, status: "delivered" },
  { orderNumber: "ORD-1057", createdAt: "2026-11-27T14:51:00.000Z", customerName: "Emma Johansson", email: "emma.johansson@example.com", countryIso: "SE", phone: "70 555 0187", productSlug: "sandalwood-amber", quantity: 2, status: "pending" },
  { orderNumber: "ORD-1056", createdAt: "2026-11-26T19:09:00.000Z", customerName: "Marco Silva", email: "marco.silva@example.com", countryIso: "BR", phone: "11 95555 0143", productSlug: "lavender-fields", quantity: 1, status: "delivered" },
  { orderNumber: "ORD-1055", createdAt: "2026-11-26T11:27:00.000Z", customerName: "Priya Nair", email: "priya.nair@example.com", countryIso: "IN", phone: "98765 43210", productSlug: "vanilla-bean", quantity: 5, status: "preparing" },
  { orderNumber: "ORD-1054", createdAt: "2026-11-25T17:33:00.000Z", customerName: "Oliver Bennett", email: "oliver.bennett@example.com", countryIso: "GB", phone: "7700 900123", productSlug: "cedar-smoke", quantity: 2, status: "delivered" },
  { orderNumber: "ORD-1053", createdAt: "2026-11-25T08:14:00.000Z", customerName: "Aisha Rahman", email: "aisha.rahman@example.com", countryIso: "BD", phone: "1712 345678", productSlug: "sea-salt-sage", quantity: 1, status: "pending" },
  { orderNumber: "ORD-1052", createdAt: "2026-11-24T15:48:00.000Z", customerName: "Karim Haddad", email: "karim.haddad@example.com", countryIso: "MA", phone: "612 345678", productSlug: "rose-petal", quantity: 2, status: "delivered" },
  { orderNumber: "ORD-1051", createdAt: "2026-11-23T12:56:00.000Z", customerName: "Chloé Dubois", email: "chloe.dubois@example.com", countryIso: "FR", phone: "6 12 34 56 78", productSlug: "midnight-jasmine", quantity: 1, status: "preparing" },
  { orderNumber: "ORD-1050", createdAt: "2026-11-22T18:02:00.000Z", customerName: "Mateo García", email: "mateo.garcia@example.com", countryIso: "ES", phone: "612 345 678", productSlug: "citrus-grove", quantity: 3, status: "delivered" },
  { orderNumber: "ORD-1049", createdAt: "2026-11-22T10:39:00.000Z", customerName: "Zainab Khan", email: "zainab.khan@example.com", countryIso: "PK", phone: "300 1234567", productSlug: "sandalwood-amber", quantity: 2, status: "pending" },
  { orderNumber: "ORD-1048", createdAt: "2026-11-21T16:21:00.000Z", customerName: "Henry Clarke", email: "henry.clarke@example.com", countryIso: "AU", phone: "412 345 678", productSlug: "vanilla-bean", quantity: 2, status: "delivered" },
  { orderNumber: "ORD-1047", createdAt: "2026-11-20T09:07:00.000Z", customerName: "Leila Mansour", email: "leila.mansour@example.com", countryIso: "EG", phone: "100 123 4567", productSlug: "lavender-fields", quantity: 1, status: "preparing" },
  { orderNumber: "ORD-1046", createdAt: "2026-11-19T13:44:00.000Z", customerName: "Viktor Petrov", email: "viktor.petrov@example.com", countryIso: "PL", phone: "512 345 678", productSlug: "cedar-smoke", quantity: 1, status: "delivered" },
  { orderNumber: "ORD-1045", createdAt: "2026-11-18T19:30:00.000Z", customerName: "Grace Kim", email: "grace.kim@example.com", countryIso: "KR", phone: "10 1234 5678", productSlug: "sea-salt-sage", quantity: 2, status: "pending" },
  { orderNumber: "ORD-1044", createdAt: "2026-11-17T11:18:00.000Z", customerName: "Samuel Adeyemi", email: "samuel.adeyemi@example.com", countryIso: "NG", phone: "805 555 0110", productSlug: "rose-petal", quantity: 3, status: "delivered" },
  { orderNumber: "ORD-1043", createdAt: "2026-11-16T08:55:00.000Z", customerName: "Isabella Rossi", email: "isabella.rossi@example.com", countryIso: "IT", phone: "333 555 0164", productSlug: "vanilla-bean", quantity: 1, status: "delivered" },
  { orderNumber: "ORD-1042", createdAt: "2026-11-12T17:26:00.000Z", customerName: "Ahmed Al-Farsi", email: "ahmed.alfarsi@example.com", countryIso: "OM", phone: "9123 4567", productSlug: "citrus-grove", quantity: 2, status: "delivered" },
  { orderNumber: "ORD-1041", createdAt: "2026-11-08T10:12:00.000Z", customerName: "Charlotte Evans", email: "charlotte.evans@example.com", countryIso: "CA", phone: "604 555 0155", productSlug: "midnight-jasmine", quantity: 1, status: "delivered" },
];
