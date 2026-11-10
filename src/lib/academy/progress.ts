import type { Lang } from "@/lib/academy/types";
import { createStore } from "@/lib/store";

/**
 * Lesson progress, kept on this device. It uses the website's numbers (40 XP a lesson, the same
 * levels), but it isn't joined to a website account yet: that is Phase 4 of the mobile plan.
 */
export const XP_LESSON = 40;
export const levels = [
  { name: "Trainee", at: 0 },
  { name: "SDET I", at: 200 },
  { name: "SDET II", at: 800 },
  { name: "SDET III", at: 1800 },
  { name: "Senior SDET", at: 3200 },
];

export const academy = createStore("academy", {
  /** Lesson id → the day it was finished (YYYY-MM-DD, local time). */
  lessons: {} as Record<string, string>,
  /** The language chosen per track. */
  langs: {} as Record<string, Lang>,
  /** Interview questions marked as "I know this". */
  known: {} as Record<string, true>,
});

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const finishLesson = (id: string) => academy.set((s) => (id in s.lessons ? {} : { lessons: { ...s.lessons, [id]: dayKey() } }));

export const xpOf = (lessons: Record<string, string>) => Object.keys(lessons).length * XP_LESSON;

export function levelOf(xp: number) {
  const index = levels.reduce((best, l, i) => (xp >= l.at ? i : best), 0);
  const next = levels[index + 1] ?? null;
  return { name: levels[index].name, next, toNext: next ? next.at - xp : 0, percent: next ? Math.round(((xp - levels[index].at) / (next.at - levels[index].at)) * 100) : 100 };
}

/** Days in a row with at least one lesson, ending today (or yesterday, so today isn't lost yet). */
export function streakOf(lessons: Record<string, string>, today = new Date()) {
  const days = new Set(Object.values(lessons));
  const d = new Date(today);
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
