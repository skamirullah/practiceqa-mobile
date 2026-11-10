/** The practice screens, as listed on the home screen. `id` is also the route and the testID stem. */
export const screens = [
  { id: "login", emoji: "🔐", title: "Login", what: "Validation, show password, remember me, lockout after 3 wrong tries" },
  { id: "forms", emoji: "📝", title: "Forms", what: "Text, email, number and multiline inputs, switch, checkbox, radio, slider, date picker, dropdown" },
  { id: "lists", emoji: "📜", title: "Lists", what: "200 rows loaded 20 at a time, pull to refresh, search, swipe to delete" },
  { id: "gestures", emoji: "👆", title: "Gestures", what: "Tap, double tap, long press, drag and drop, swipe carousel" },
  { id: "waits", emoji: "⏳", title: "Waits", what: "Delayed elements, spinners, a toast that disappears, a progress bar" },
  { id: "dialogs", emoji: "💬", title: "Dialogs", what: "Native alerts, confirm, modal, bottom sheet" },
  { id: "webview", emoji: "🌐", title: "Webview", what: "A web form inside the app: switch contexts to automate it" },
  { id: "system", emoji: "📱", title: "System", what: "Permission prompts, a notification to tap, biometrics, deep links, background and resume, clipboard, share sheet" },
  { id: "traps", emoji: "🪤", title: "Locator traps", what: "Changing IDs, no IDs, duplicate text, an element far below the fold" },
] as const;

export type ScreenId = (typeof screens)[number]["id"];

/** Full app flows, mirroring the website's apps with the same test data. `href` is where each starts. */
export const apps = [
  { id: "shop", href: "/shop", emoji: "🛍️", title: "Nova Shop", what: "Login users, categories and sorting, product options, cart, coupons, checkout with a declined card" },
  { id: "bank", href: "/bank", emoji: "🏦", title: "TrustBank", what: "Two-step login with lockout, balances, transfers with limits and modes, OTP, approval for large amounts" },
  { id: "food", href: "/food", emoji: "🍕", title: "FoodDash", what: "Filters, menus, pizza sizes and toppings, one-restaurant cart, promo code, tips, live order tracking" },
  { id: "flights", href: "/flights", emoji: "✈️", title: "SkyWays", what: "Airport pickers, date strip, travellers, sort and filter results, fares, a seat map, payment and PNR" },
] as const;
