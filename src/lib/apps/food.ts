import { createStore } from "@/lib/store";

/** FoodDash: the same restaurants, menus, promo code and bill rules as the website's /apps/food. */
export const cuisines = [
  { id: "north-indian", label: "North Indian" },
  { id: "south-indian", label: "South Indian" },
  { id: "pizza", label: "Pizza" },
  { id: "chinese", label: "Chinese" },
  { id: "desserts", label: "Desserts" },
];

export type Custom = { sizes: { id: string; label: string; extra: number }[]; toppings: { id: string; label: string; price: number }[] };
export type MenuItem = { id: string; name: string; price: number; veg: boolean; category: string; desc: string; custom?: Custom; bestseller?: boolean };
export type Restaurant = { id: string; name: string; cuisine: string; rating: number; eta: number; costForTwo: number; veg: boolean; emoji: string; area: string; menu: MenuItem[] };

const pizzaCustom: Custom = {
  sizes: [{ id: "regular", label: "Regular 7\"", extra: 0 }, { id: "medium", label: "Medium 10\"", extra: 150 }, { id: "large", label: "Large 13\"", extra: 300 }],
  toppings: [{ id: "olives", label: "Olives", price: 40 }, { id: "jalapeno", label: "Jalapeño", price: 40 }, { id: "paneer", label: "Paneer", price: 60 }, { id: "extra-cheese", label: "Extra cheese", price: 70 }],
};

export const restaurants: Restaurant[] = [
  { id: "r1", name: "Punjab Grill House", cuisine: "north-indian", rating: 4.5, eta: 32, costForTwo: 600, veg: false, emoji: "🍛", area: "Koregaon Park", menu: [
    { id: "r1i1", name: "Butter Chicken", price: 349, veg: false, category: "Mains", desc: "Tandoori chicken in a silky tomato-butter gravy.", bestseller: true },
    { id: "r1i2", name: "Dal Makhani", price: 249, veg: true, category: "Mains", desc: "Black lentils slow-cooked overnight." },
    { id: "r1i3", name: "Paneer Tikka", price: 279, veg: true, category: "Starters", desc: "Char-grilled cottage cheese with peppers." },
    { id: "r1i4", name: "Garlic Naan", price: 69, veg: true, category: "Breads", desc: "Clay-oven bread with garlic butter." },
    { id: "r1i5", name: "Gulab Jamun (2)", price: 99, veg: true, category: "Desserts", desc: "Warm milk dumplings in rose syrup." },
  ] },
  { id: "r2", name: "Dosa Junction", cuisine: "south-indian", rating: 4.3, eta: 24, costForTwo: 300, veg: true, emoji: "🥞", area: "Baner", menu: [
    { id: "r2i1", name: "Masala Dosa", price: 129, veg: true, category: "Dosas", desc: "Crisp dosa with spiced potato filling.", bestseller: true },
    { id: "r2i2", name: "Idli Sambar (3)", price: 99, veg: true, category: "Classics", desc: "Steamed rice cakes with sambar & chutneys." },
    { id: "r2i3", name: "Medu Vada (2)", price: 89, veg: true, category: "Classics", desc: "Crunchy lentil doughnuts." },
    { id: "r2i4", name: "Filter Coffee", price: 59, veg: true, category: "Drinks", desc: "Strong decoction with frothy milk." },
  ] },
  { id: "r3", name: "Slice of Napoli", cuisine: "pizza", rating: 4.6, eta: 28, costForTwo: 700, veg: false, emoji: "🍕", area: "Viman Nagar", menu: [
    { id: "r3i1", name: "Margherita", price: 299, veg: true, category: "Pizzas", desc: "San Marzano tomatoes, mozzarella, basil.", custom: pizzaCustom, bestseller: true },
    { id: "r3i2", name: "Pepperoni Feast", price: 449, veg: false, category: "Pizzas", desc: "Double pepperoni, oregano.", custom: pizzaCustom },
    { id: "r3i3", name: "Farmhouse Veggie", price: 379, veg: true, category: "Pizzas", desc: "Peppers, onion, mushroom, corn.", custom: pizzaCustom },
    { id: "r3i4", name: "Garlic Bread", price: 149, veg: true, category: "Sides", desc: "With cheesy dip." },
    { id: "r3i5", name: "Tiramisu", price: 229, veg: true, category: "Desserts", desc: "Coffee-soaked, mascarpone cream." },
  ] },
  { id: "r4", name: "Wok This Way", cuisine: "chinese", rating: 4.1, eta: 36, costForTwo: 500, veg: false, emoji: "🥡", area: "Aundh", menu: [
    { id: "r4i1", name: "Hakka Noodles", price: 199, veg: true, category: "Noodles", desc: "Wok-tossed with vegetables." },
    { id: "r4i2", name: "Chilli Chicken", price: 279, veg: false, category: "Starters", desc: "Crispy chicken, peppers, soy-chilli glaze.", bestseller: true },
    { id: "r4i3", name: "Veg Manchurian", price: 219, veg: true, category: "Starters", desc: "Vegetable dumplings in a tangy sauce." },
    { id: "r4i4", name: "Fried Rice", price: 189, veg: true, category: "Rice", desc: "Egg-free, smoky wok rice." },
  ] },
  { id: "r5", name: "Sugar Rush", cuisine: "desserts", rating: 4.7, eta: 20, costForTwo: 400, veg: true, emoji: "🧁", area: "Kalyani Nagar", menu: [
    { id: "r5i1", name: "Belgian Waffle", price: 219, veg: true, category: "Waffles", desc: "With maple and berries.", bestseller: true },
    { id: "r5i2", name: "Brownie Sundae", price: 189, veg: true, category: "Sundaes", desc: "Warm brownie, vanilla, fudge." },
    { id: "r5i3", name: "Mango Cheesecake", price: 249, veg: true, category: "Cakes", desc: "Seasonal Alphonso mango." },
  ] },
  { id: "r6", name: "Green Bowl", cuisine: "north-indian", rating: 4.2, eta: 26, costForTwo: 450, veg: true, emoji: "🥗", area: "Hinjewadi", menu: [
    { id: "r6i1", name: "Rajma Chawal Bowl", price: 199, veg: true, category: "Bowls", desc: "Kidney beans, jeera rice, salad.", bestseller: true },
    { id: "r6i2", name: "Chole Kulche", price: 179, veg: true, category: "Mains", desc: "Spiced chickpeas with soft kulchas." },
    { id: "r6i3", name: "Fresh Lime Soda", price: 79, veg: true, category: "Drinks", desc: "Sweet, salted or mixed." },
  ] },
];

export const PROMO = { code: "FEAST50", rate: 0.5, max: 100, minOrder: 299 };
export const DELIVERY_FEE = 35;
export const FREE_DELIVERY_ABOVE = 499;
export const TIPS = [0, 20, 30, 50];
export const addresses = [
  { id: "home", label: "Home", line: "Flat 12B, Palm Residency, Baner, Pune 411045" },
  { id: "work", label: "Work", line: "Floor 6, Tech Park One, Hinjewadi, Pune 411057" },
];
export const PAYMENTS = [{ id: "upi", label: "UPI" }, { id: "card", label: "Card" }, { id: "cod", label: "Cash on delivery" }];

export type CartLine = { key: string; itemId: string; qty: number; size?: string; toppings: string[]; unit: number };
export type Order = { id: string; restaurantId: string; lines: CartLine[]; total: number; placedAt: number; address: string; payment: string };

export const food = createStore("food", { restaurantId: null as string | null, cart: [] as CartLine[], orders: [] as Order[] });

export const findItem = (id: string) => restaurants.flatMap((r) => r.menu).find((m) => m.id === id);
export const restaurantById = (id: string) => restaurants.find((r) => r.id === id);
export const inr = (n: number) => `₹${n}`;

export function unitPrice(item: MenuItem, size?: string, toppings: string[] = []) {
  const s = item.custom?.sizes.find((x) => x.id === size)?.extra ?? 0;
  const t = toppings.reduce((sum, id) => sum + (item.custom?.toppings.find((x) => x.id === id)?.price ?? 0), 0);
  return item.price + s + t;
}

export function bill(cart: CartLine[], tip: number, promo: boolean) {
  const items = cart.reduce((s, l) => s + l.unit * l.qty, 0);
  const delivery = items === 0 || items >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
  const discount = promo && items >= PROMO.minOrder ? Math.min(Math.round(items * PROMO.rate), PROMO.max) : 0;
  const taxes = Math.round((items - discount) * 0.05);
  return { items, delivery, discount, taxes, tip, total: items - discount + delivery + taxes + tip };
}

/** Adds to the cart. Returns false (and adds nothing) when the cart holds another restaurant's food. */
export function addLine(restaurantId: string, itemId: string, size: string | undefined, toppings: string[]) {
  const s = food.get();
  if (s.restaurantId && s.restaurantId !== restaurantId && s.cart.length > 0) return false;
  const item = findItem(itemId);
  if (!item) return false;
  const key = [itemId, size ?? "", ...[...toppings].sort()].join("|");
  const existing = s.cart.find((l) => l.key === key);
  food.set({
    restaurantId,
    cart: existing ? s.cart.map((l) => (l === existing ? { ...l, qty: l.qty + 1 } : l)) : [...s.cart, { key, itemId, qty: 1, size, toppings, unit: unitPrice(item, size, toppings) }],
  });
  return true;
}

export function changeQty(key: string, delta: number) {
  food.set((s) => {
    const cart = s.cart.map((l) => (l.key === key ? { ...l, qty: l.qty + delta } : l)).filter((l) => l.qty > 0);
    return { cart, restaurantId: cart.length ? s.restaurantId : null };
  });
}

export const STAGES = ["Order placed", "Preparing", "Out for delivery", "Delivered"];
/** Orders move one stage every 3 seconds, so tests can wait for text. */
export const stageAt = (o: Order, now: number) => Math.min(STAGES.length - 1, Math.floor((now - o.placedAt) / 3000));
export const newFoodId = () => `FD${Math.floor(100000 + Math.random() * 900000)}`;
