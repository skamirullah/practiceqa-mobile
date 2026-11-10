import { createStore } from "@/lib/store";

/**
 * TrustBank: the same customer, security answer, OTP, limits and transfer rules as the website's
 * /apps/bank, so the same test data works on the web and on the phone.
 */
export const BANK_USER = { customerId: "100200300", password: "Bank@123", name: "Amir Khan", answer: "greenwood" };
export const SECURITY_QUESTION = "What was the name of your first school?";
export const TRANSFER_OTP = "246810";
export const DAILY_LIMIT = 50000;
export const RTGS_MIN = 200000;
/** Transfers of this much or more wait for the branch manager before any money moves. */
export const APPROVAL_THRESHOLD = 25000;

export type AccountId = "savings" | "current";
export const accountMeta: Record<AccountId, { label: string; number: string }> = {
  savings: { label: "Savings account", number: "XXXX XXXX 4821" },
  current: { label: "Current account", number: "XXXX XXXX 7710" },
};
export const OPENING_BALANCES: Record<AccountId, number> = { savings: 125430.5, current: 480000 };

export type Payee = { id: string; name: string; account: string; bank: string };
export const PAYEES: Payee[] = [
  { id: "p1", name: "Priya Nair", account: "501100223344", bank: "HDFC Bank" },
  { id: "p2", name: "City Electricity Board", account: "900012345678", bank: "State Bank" },
];

export type Mode = "imps" | "neft" | "rtgs";
export const MODES: { id: Mode; label: string; sub: string }[] = [
  { id: "imps", label: "IMPS", sub: "Instant, any time" },
  { id: "neft", label: "NEFT", sub: "Within 2 hours" },
  { id: "rtgs", label: "RTGS", sub: `Large amounts, from ₹${RTGS_MIN.toLocaleString("en-IN")}` },
];

export type Txn = { id: string; date: string; account: AccountId; description: string; type: "credit" | "debit"; amount: number; ref: string; status?: "Pending approval" };

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
export const today = () => new Date().toISOString().slice(0, 10);

const seed: Txn[] = [
  { id: "s5", date: "2026-11-08", account: "savings", description: "Interest credit", type: "credit", amount: 412, ref: "INT0811" },
  { id: "s4", date: "2026-11-06", account: "current", description: "NEFT / Priya Nair", type: "debit", amount: 5000, ref: "NEF7731" },
  { id: "s3", date: "2026-11-05", account: "savings", description: "Card / Amazon", type: "debit", amount: 2399, ref: "CRD5521" },
  { id: "s2", date: "2026-11-03", account: "savings", description: "UPI / Swiggy", type: "debit", amount: 640, ref: "UPI8842" },
  { id: "s1", date: "2026-11-01", account: "savings", description: "Salary credit — ACME Corp", type: "credit", amount: 85000, ref: "SAL1101" },
];

export const bank = createStore("bank", {
  stage: "out" as "out" | "security" | "in",
  failed: 0,
  balances: OPENING_BALANCES,
  txns: seed,
  used: { day: "", amount: 0 },
});

/** How much has gone out today, against the daily limit. */
export const usedToday = (used: { day: string; amount: number }) => (used.day === today() ? used.amount : 0);

/** The website's transfer rules, with the same messages. */
export function transferErrors(t: { from: AccountId | null; payee: string | null; amount: number; mode: Mode | null; balance: number; used: number }) {
  const errs: Record<string, string> = {};
  if (!t.from) errs.from = "Choose an account";
  if (!t.payee) errs.payee = "Choose a payee";
  if (!(t.amount > 0)) errs.amount = "Enter an amount";
  else if (t.from && t.amount > t.balance) errs.amount = "Amount exceeds available balance";
  else if (t.used + t.amount > DAILY_LIMIT) errs.amount = `Daily transfer limit is ${rupees(DAILY_LIMIT)}`;
  if (!t.mode) errs.mode = "Choose a transfer mode";
  else if (t.mode === "rtgs" && t.amount < RTGS_MIN) errs.mode = `RTGS needs at least ${rupees(RTGS_MIN)}`;
  return errs;
}

export const needsApproval = (amount: number) => amount >= APPROVAL_THRESHOLD;
export const newRef = () => `TB${Math.floor(100000000 + Math.random() * 900000000)}`;
