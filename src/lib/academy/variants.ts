// Copied from the website by scripts/sync-academy.mjs. Edit it there, then sync again.
/**
 * Turns a lesson into the version for one language. Lessons are written once: code blocks for
 * several languages sit one after another, API names in the text are translated by the track's
 * glossary, and a lesson can carry a different challenge — or be rewritten whole — per language.
 */
import type { Challenge, Lang, Lesson, Module } from "@/lib/academy/types";

const LANGS: readonly string[] = ["java", "python", "csharp", "javascript", "typescript"];
const HIGHLIGHT: Record<string, string> = { javascript: "js", typescript: "ts" };
/**
 * A language that reads another's code where it has none of its own: Selenium's JavaScript is
 * valid TypeScript, so a TypeScript learner gets the JavaScript version unless a lesson has typed code.
 */
const BORROWS: Partial<Record<Lang, Lang>> = { typescript: "javascript" };
/** A fence line: ```java, ```xml java (highlight as xml, for Java learners), or a plain ``` */
const FENCE = /^```(\S*)(?:[ \t]+(\S+))?[ \t]*$/;

type Block = { info: string; source: string; lang: string | null; lines: string[] };

/**
 * The Markdown for one language. Of each run of code blocks written for different languages only
 * the learner's is kept — or the fallback language's when theirs is not written yet. Inline code in
 * the text is swapped by the glossary; code blocks are never touched by it.
 */
export function bodyFor(body: string, lang: Lang, fallback: Lang, glossary: Record<string, Partial<Record<Lang, string>>> = {}) {
  const out: string[] = [];
  let run: Block[] = [];
  let gap: string[] = [];
  const flush = () => {
    if (!run.length) return;
    const own = run.find((b) => b.lang === lang);
    const borrowed = own ? undefined : run.find((b) => b.lang === BORROWS[lang]);
    const pick = own ?? borrowed ?? run.find((b) => b.lang === fallback) ?? run[0];
    // Borrowed code is shown under the learner's own language, when the block is plain code in it.
    const info = borrowed && LANGS.includes(pick.source) ? HIGHLIGHT[lang] ?? lang : pick.info;
    out.push("```" + info, ...pick.lines, "```");
    run = [];
  };
  const word = (code: string) => glossary[code]?.[lang] ?? (BORROWS[lang] ? glossary[code]?.[BORROWS[lang]] : undefined);
  const swap = (line: string) => line.replace(/`([^`]+)`/g, (whole, code: string) => (word(code) ? "`" + word(code) + "`" : whole));

  const lines = body.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const open = FENCE.exec(lines[i]);
    if (!open) {
      if (run.length && lines[i].trim() === "") { gap.push(lines[i]); continue; }
      flush();
      out.push(...gap, swap(lines[i]));
      gap = [];
      continue;
    }
    const block: Block = { info: HIGHLIGHT[open[1]] ?? open[1], source: open[1], lang: open[2] ?? (LANGS.includes(open[1]) ? open[1] : null), lines: [] };
    for (i++; i < lines.length && !/^```\s*$/.test(lines[i]); i++) block.lines.push(lines[i]);
    if (block.lang && run.length && !run.some((b) => b.lang === block.lang)) { run.push(block); gap = []; continue; }
    // A block for no language, or a second block for a language already in the run, starts afresh.
    flush();
    out.push(...gap);
    gap = [];
    if (block.lang) run = [block];
    else out.push("```" + block.info, ...block.lines, "```");
  }
  flush();
  out.push(...gap);
  return out.join("\n");
}

export type LessonView = { title: string; minutes: number; body: string; challenge: Challenge };

/** The language whose version a learner gets where their own is not written: TypeScript reads JavaScript. */
export const borrowsFrom = (lang: Lang): Lang | undefined => BORROWS[lang];

/** A lesson as one learner sees it. `fallback` is the track's default language. */
export function lessonFor(lesson: Lesson, lang: Lang, fallback: Lang, glossary: Record<string, Partial<Record<Lang, string>>> = {}): LessonView {
  const variant = lesson.variants?.[lang] ?? (BORROWS[lang] ? lesson.variants?.[BORROWS[lang]] : undefined);
  // A lesson rewritten whole for this language is already in its own words: no glossary.
  const body = variant?.body ? bodyFor(variant.body, lang, fallback) : bodyFor(lesson.body, lang, fallback, glossary);
  return {
    title: variant?.title ?? lesson.title,
    minutes: variant?.minutes ?? lesson.minutes,
    body,
    // A variant can adjust the lesson's challenge (new hints, say) or bring a different kind of challenge altogether.
    challenge: !variant?.challenge ? lesson.challenge
      : variant.challenge.type && variant.challenge.type !== lesson.challenge.type ? (variant.challenge as Challenge)
      : ({ ...lesson.challenge, ...variant.challenge } as Challenge),
  };
}

/** A module as one learner sees it: its own title, summary, topics, interview set and assessment questions where their language has them. */
export function moduleFor(module: Module, lang: Lang) {
  const variant = module.variants?.[lang] ?? (BORROWS[lang] ? module.variants?.[BORROWS[lang]] : undefined);
  return {
    title: variant?.title ?? module.title,
    summary: variant?.summary ?? module.summary,
    topics: variant?.topics ?? module.topics,
    practice: variant?.practice ?? module.practice ?? [],
    interview: variant?.interview ?? module.interview,
    assessment: (variant ? module.sharedAssessment : undefined) ?? module.assessment ?? [],
    own: !!variant,
  };
}
