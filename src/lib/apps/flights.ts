import { createStore } from "@/lib/store";

/**
 * SkyWays: the same airports, flight generator, fares, seat map and price rules as the website's
 * /apps/flights. Flights are generated from the route and date, so results are stable.
 */
export const airports = [
  { code: "BOM", city: "Mumbai" },
  { code: "DEL", city: "Delhi" },
  { code: "BLR", city: "Bengaluru" },
  { code: "MAA", city: "Chennai" },
  { code: "CCU", city: "Kolkata" },
  { code: "GOI", city: "Goa" },
  { code: "DXB", city: "Dubai" },
  { code: "SIN", city: "Singapore" },
];
export const airportLabel = (code: string) => {
  const a = airports.find((x) => x.code === code);
  return a ? `${a.city} (${a.code})` : code;
};

export const airlines = [
  { code: "SW", name: "SkyWays" },
  { code: "IG", name: "IndiGlide" },
  { code: "AV", name: "AirVista" },
];

export type Cabin = "economy" | "premium" | "business";
export const cabins: { id: Cabin; label: string }[] = [
  { id: "economy", label: "Economy" },
  { id: "premium", label: "Premium economy" },
  { id: "business", label: "Business" },
];
export const cabinFactor: Record<Cabin, number> = { economy: 1, premium: 1.6, business: 3 };
export type Fare = "basic" | "flex";
export const FLEX_EXTRA = 1200;

export type Flight = { id: string; airline: string; number: string; from: string; to: string; date: string; dep: string; arr: string; minutes: number; stops: 0 | 1; price: number };

/** The website's seeded random number: the same input always gives the same 0–1 value. */
export function seeded(input: string) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

const DEPS = ["05:40", "07:15", "09:05", "11:30", "13:45", "16:20", "19:10", "21:55"];

export function flightsFor(from: string, to: string, date: string, cabin: Cabin): Flight[] {
  return DEPS.map((dep, i) => {
    const r = seeded(`${from}${to}${date}${i}`);
    const airline = airlines[i % 3];
    const stops: 0 | 1 = r < 0.35 ? 1 : 0;
    const minutes = 95 + Math.round(r * 90) + stops * 110;
    const [h, m] = dep.split(":").map(Number);
    const arrMin = (h * 60 + m + minutes) % (24 * 60);
    const base = 3200 + Math.round(r * 5200) - stops * 600;
    return {
      id: `${airline.code}${100 + i * 37}`,
      airline: airline.code,
      number: `${airline.code} ${100 + i * 37}`,
      from, to, date, dep,
      arr: `${String(Math.floor(arrMin / 60)).padStart(2, "0")}:${String(arrMin % 60).padStart(2, "0")}`,
      minutes, stops,
      price: Math.round((base * cabinFactor[cabin]) / 10) * 10,
    };
  });
}

export const duration = (m: number) => `${Math.floor(m / 60)}h ${m % 60}m`;
export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export type Pax = { type: "adult" | "child" | "infant"; title: string; first: string; last: string };
export type Search = { from: string; to: string; depart: string; adults: number; children: number; infants: number; cabin: Cabin };
export type Booking = { pnr: string; search: Search; flight: Flight; fare: Fare; pax: Pax[]; seats: Record<number, string>; total: number; email: string };

export const SEAT_ROWS = 20;
export const SEAT_COLS = ["A", "B", "C", "D", "E", "F"];
export const EXIT_ROWS = [12, 13];
export const seatPrice = (seat: string) => (EXIT_ROWS.includes(parseInt(seat)) ? 500 : ["A", "F"].includes(seat.slice(-1)) ? 250 : 150);
export const seatTaken = (flightId: string, seat: string) => seeded(`${flightId}-${seat}`) < 0.3;

export function fareTotal(s: Search, flight: Flight, fare: Fare, seats: Record<number, string>) {
  const payers = s.adults + s.children;
  const fares = (flight.price + (fare === "flex" ? FLEX_EXTRA : 0)) * payers + Math.round(flight.price * 0.1) * s.infants;
  const seatFees = Object.values(seats).reduce((sum, seat) => sum + seatPrice(seat), 0);
  const taxes = Math.round(fares * 0.12);
  return { fares, seatFees, taxes, total: fares + seatFees + taxes };
}

export function paxList(s: Search): Pax[] {
  return [
    ...Array.from({ length: s.adults }, () => ({ type: "adult" as const, title: "Mr", first: "", last: "" })),
    ...Array.from({ length: s.children }, () => ({ type: "child" as const, title: "Master", first: "", last: "" })),
    ...Array.from({ length: s.infants }, () => ({ type: "infant" as const, title: "Master", first: "", last: "" })),
  ];
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export const isPhone = (v: string) => /^\d{10}$/.test(v);
export const newPnr = () => Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 31)]).join("");

/** The next 14 days as YYYY-MM-DD, for the date strip. */
export function nextDays(n = 14) {
  const d = new Date();
  return Array.from({ length: n }, (_, i) => {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  });
}

export const flights = createStore("flights", {
  search: null as Search | null,
  flight: null as Flight | null,
  fare: "basic" as Fare,
  pax: [] as Pax[],
  contact: { email: "", phone: "" },
  seats: {} as Record<number, string>,
  bookings: [] as Booking[],
});
