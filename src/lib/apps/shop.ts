import { createStore } from "@/lib/store";

/**
 * Nova Shop: the same users, catalogue, coupons and price rules as the website's /shop,
 * so a scenario can be automated on the web and on the phone with the same data.
 */
export const SHOP_USERS: Record<string, { password: string; note: string }> = {
  demo_user: { password: "Demo@123", note: "Standard account" },
  locked_user: { password: "Demo@123", note: "Locked out: login shows an error" },
  slow_user: { password: "Demo@123", note: "Login takes about 3 seconds: practise waits" },
};

export type Category = "Electronics" | "Fashion" | "Home" | "Sports";
export type Product = { id: string; name: string; category: Category; price: number; rating: number; emoji: string; colors: string[]; stock: number; description: string; badge?: "New" | "Sale" | "Bestseller" };

export const products: Product[] = [
  { id: "p1", name: "Aurora Wireless Headphones", category: "Electronics", price: 129.99, rating: 4.6, emoji: "🎧", colors: ["Midnight", "Lilac", "Snow"], stock: 12, badge: "Bestseller", description: "Over-ear headphones with active noise cancelling, 40-hour battery and a fold-flat design." },
  { id: "p2", name: "Pulse Smartwatch", category: "Electronics", price: 199.0, rating: 4.3, emoji: "⌚", colors: ["Graphite", "Ocean"], stock: 5, badge: "New", description: "Heart-rate, sleep and GPS tracking with a 7-day battery and always-on display." },
  { id: "p3", name: "Nimbus Bluetooth Speaker", category: "Electronics", price: 59.5, rating: 4.1, emoji: "🔊", colors: ["Teal", "Charcoal"], stock: 0, description: "Waterproof pocket speaker with 360° sound and 12 hours of playback." },
  { id: "p4", name: "Lumen Desk Lamp", category: "Home", price: 34.99, rating: 4.7, emoji: "💡", colors: ["White", "Black"], stock: 30, description: "Dimmable LED lamp with warm-to-cool colour temperature and a USB-C charging port." },
  { id: "p5", name: "Terra Ceramic Mug Set", category: "Home", price: 24.0, rating: 4.4, emoji: "☕", colors: ["Sand", "Clay"], stock: 18, badge: "Sale", description: "Four hand-glazed 350 ml mugs. Dishwasher and microwave safe." },
  { id: "p6", name: "Bloom Indoor Plant Kit", category: "Home", price: 19.99, rating: 4.0, emoji: "🪴", colors: ["Green"], stock: 22, description: "Self-watering pot, soil and seeds for three easy-care herbs." },
  { id: "p7", name: "Drift Denim Jacket", category: "Fashion", price: 89.0, rating: 4.2, emoji: "🧥", colors: ["Indigo", "Stone"], stock: 9, description: "Relaxed-fit jacket in organic cotton denim with brass buttons." },
  { id: "p8", name: "Stride Running Shoes", category: "Sports", price: 109.99, rating: 4.8, emoji: "👟", colors: ["Coral", "Black", "White"], stock: 14, badge: "Bestseller", description: "Lightweight trainers with a responsive foam midsole and breathable knit upper." },
  { id: "p9", name: "Summit Backpack", category: "Sports", price: 74.5, rating: 4.5, emoji: "🎒", colors: ["Forest", "Slate"], stock: 7, description: "28 L hiking pack with a rain cover, hip belt and laptop sleeve." },
  { id: "p10", name: "Flow Yoga Mat", category: "Sports", price: 39.0, rating: 4.3, emoji: "🧘", colors: ["Plum", "Mint"], stock: 25, badge: "Sale", description: "6 mm non-slip mat with alignment lines and a carry strap." },
  { id: "p11", name: "Classic Aviator Sunglasses", category: "Fashion", price: 49.99, rating: 3.9, emoji: "🕶️", colors: ["Gold", "Silver"], stock: 16, description: "Polarised lenses with UV400 protection in a lightweight metal frame." },
  { id: "p12", name: "Cozy Knit Beanie", category: "Fashion", price: 15.0, rating: 4.6, emoji: "🧢", colors: ["Rust", "Cream", "Navy"], stock: 40, badge: "New", description: "Soft merino-blend beanie with a turn-up cuff." },
];
export const categories: Category[] = ["Electronics", "Fashion", "Home", "Sports"];
export const getProduct = (id: string) => products.find((p) => p.id === id);

export const COUPONS: Record<string, { label: string; apply: (subtotal: number) => number }> = {
  SAVE10: { label: "10% off your order", apply: (s) => +(s * 0.1).toFixed(2) },
  FLAT20: { label: "$20 off orders over $100", apply: (s) => (s >= 100 ? 20 : 0) },
};
/** A card number that is always declined. */
export const DECLINED_CARD = "4000000000000002";
export const SHIPPING = { standard: { label: "Standard (5–7 days)", price: 5 }, express: { label: "Express (1–2 days)", price: 15 } };
export const TAX_RATE = 0.08;

export type CartLine = { id: string; qty: number; color: string };
export type Shipping = keyof typeof SHIPPING;

export function cartTotals(cart: CartLine[], coupon: string | null, shipping: Shipping = "standard") {
  const subtotal = +cart.reduce((sum, l) => sum + (getProduct(l.id)?.price ?? 0) * l.qty, 0).toFixed(2);
  const discount = coupon && COUPONS[coupon] ? COUPONS[coupon].apply(subtotal) : 0;
  const shippingCost = subtotal === 0 ? 0 : shipping === "standard" && subtotal >= 75 ? 0 : SHIPPING[shipping].price;
  const tax = +((subtotal - discount) * TAX_RATE).toFixed(2);
  const total = +(subtotal - discount + shippingCost + tax).toFixed(2);
  const count = cart.reduce((n, l) => n + l.qty, 0);
  return { subtotal, discount, shippingCost, tax, total, count };
}

export const money = (n: number) => `$${n.toFixed(2)}`;

export type Order = { id: string; total: number; items: number; name: string; city: string; payment: "card" | "cod"; shipping: Shipping };

export const shop = createStore("shop", {
  user: null as string | null,
  cart: [] as CartLine[],
  coupon: null as string | null,
  shipping: "standard" as Shipping,
  orders: [] as Order[],
});

export function addToCart(id: string, qty: number, color: string) {
  const p = getProduct(id);
  if (!p || p.stock === 0) return;
  shop.set((s) => {
    const existing = s.cart.find((l) => l.id === id && l.color === color);
    return {
      cart: existing
        ? s.cart.map((l) => (l === existing ? { ...l, qty: Math.min(l.qty + qty, p.stock) } : l))
        : [...s.cart, { id, qty: Math.min(qty, p.stock), color }],
    };
  });
}

export function setQty(id: string, color: string, qty: number) {
  const p = getProduct(id);
  if (!p) return;
  shop.set((s) => ({
    cart: qty <= 0 ? s.cart.filter((l) => !(l.id === id && l.color === color)) : s.cart.map((l) => (l.id === id && l.color === color ? { ...l, qty: Math.min(qty, p.stock) } : l)),
  }));
}

/** Order IDs like NS-48213: unique enough for practice, short enough to assert on. */
export const newOrderId = () => `NS-${Math.floor(10000 + Math.random() * 90000)}`;
