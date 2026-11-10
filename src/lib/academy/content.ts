import raw from "@/content/academy.json";
import type { Lang, Lesson, Module, Track } from "@/lib/academy/types";
import { lessonFor } from "@/lib/academy/variants";

/**
 * The Academy lessons, synced from the website by scripts/sync-academy.mjs and bundled, so they
 * read offline. Assessments, Interview Mode and labs stay on the website (see that script).
 */
type AppModule = Omit<Module, "interview" | "assessment" | "sharedAssessment" | "lab" | "variants"> & {
  lab: { title: string; appName: string } | null;
  variants?: Partial<Record<Lang, { title: string; summary: string; topics: string[] }>>;
};
export type AppTrack = Omit<Track, "modules" | "skills" | "langSkills" | "certificates"> & { modules: AppModule[] };

export const tracks = (raw as unknown as { tracks: AppTrack[] }).tracks;
export const WEBSITE = "https://www.practiceqaautomation.com";

export const getTrack = (slug: string) => tracks.find((t) => t.slug === slug);
export const getModule = (t: AppTrack, slug: string) => t.modules.find((m) => m.slug === slug);
export const lessonId = (track: string, module: string, lesson: string) => `${track}/${module}/${lesson}`;

/** The modules a learner sees in a language: a module can be for some languages only (TestNG is Java's). */
export const modulesFor = (t: AppTrack, lang: Lang) => t.modules.filter((m) => !m.languages || m.languages.includes(lang));
export const moduleTitle = (m: AppModule, lang: Lang) => m.variants?.[lang]?.title ?? m.title;

export const viewLesson = (t: AppTrack, l: Lesson, lang: Lang) => lessonFor(l, lang, t.languages[0], t.glossary);

/** The first lesson not done yet, in module order. */
export function nextLessonOf(t: AppTrack, lang: Lang, done: Record<string, string>) {
  for (const m of modulesFor(t, lang)) {
    for (const l of m.lessons) if (!(lessonId(t.slug, m.slug, l.slug) in done)) return { module: m, lesson: l };
  }
  return null;
}

export const lessonCount = (t: AppTrack, lang: Lang) => modulesFor(t, lang).reduce((n, m) => n + m.lessons.length, 0);
