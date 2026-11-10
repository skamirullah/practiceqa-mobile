// Copied from the website by scripts/sync-academy.mjs. Edit it there, then sync again.
/**
 * The shape of the Academy's course content. The content itself lives in content/academy as
 * JSON and Markdown files and is bundled into content.json by scripts/build-academy.mjs.
 */
export type LocatorMode = "xpath" | "css" | "playwright";

/** A programming language a track can be learned in. */
export type Lang = "java" | "python" | "csharp" | "javascript" | "typescript";
export const langNames: Record<Lang, string> = { java: "Java", python: "Python", csharp: "C#", javascript: "JavaScript", typescript: "TypeScript" };

/** Text the learner's locator must (or must not) contain, with the reason shown when it fails. */
export type LocatorRule = { text: string; why: string };

export type LocatorChallenge = {
  type: "locator";
  /** A page in content/academy/sandboxes. */
  sandbox: string;
  task: string;
  /** The value of data-pqa-target on the element(s) the locator must match — all of them and nothing else. */
  target: string;
  /** Which locator styles the learner may answer in. All three when left out. */
  modes?: LocatorMode[];
  require?: LocatorRule[];
  forbid?: LocatorRule[];
  hints: string[];
};

/** One right answer out of several. With `code`, the question is "what does this print or do?". */
export type ChoiceChallenge = {
  type: "mcq" | "predict";
  question: string;
  code?: { lang: string; text: string };
  options: string[];
  answer: number;
  why: string;
};

export type OrderChallenge = {
  type: "order";
  prompt: string;
  /** The steps in the correct order; the page shuffles them. */
  steps: string[];
  /** The steps are lines of code, shown in a monospace font. */
  code?: boolean;
  why: string;
};

export type Challenge = LocatorChallenge | ChoiceChallenge | OrderChallenge;

/** What a lesson changes for one language. A whole-lesson file (NN-slug.<lang>.md) sets all of it; a "variants" entry in the lesson's header usually sets only the challenge. */
export type LessonVariant = { title?: string; minutes?: number; body?: string; challenge?: Partial<Challenge> };

export type Lesson = {
  slug: string;
  title: string;
  minutes: number;
  /**
   * Markdown: the concept, its code and an interview tip (a blockquote). Code blocks for several
   * languages sit one after another (```java then ```python …); the page shows the learner's.
   */
  body: string;
  challenge: Challenge;
  variants?: Partial<Record<Lang, LessonVariant>>;
};

/** A check on one field of what the practice app reports when the learner's script finishes. */
export type Expectation = { eq?: string | number | boolean; in?: (string | number)[]; regex?: string; gte?: number; hint: string };
export type Evidence = Record<string, string | number | boolean>;

export type Lab = {
  title: string;
  brief: string;
  /** Which practice app reports the result (see LabBridge). */
  app: "hotel" | "bank" | "flights" | "shop";
  /** Where the learner's script starts. */
  entry: string;
  appName: string;
  steps: string[];
  /** Three letters that start the completion code. */
  prefix: string;
  expect: Record<string, Expectation>;
  /** The starter file per language. */
  starter: Partial<Record<Lang, { file: string; code: string }>>;
};

/** A multiple-choice question written for the Academy, in the same shape as the quiz bank's. */
export type AcademyMcq = { id: string; q: string; options: [string, string, string, string]; answer: 0 | 1 | 2 | 3; why: string };

export type Module = {
  slug: string;
  /** Position in the full curriculum (1–19), which has gaps while later modules are being written. */
  n: number;
  title: string;
  summary: string;
  topics: string[];
  /** The languages this module is for, when it is not for all of the track's (TestNG is Java's test framework). */
  languages?: Lang[];
  /** Pages on the site where the module's topics can be tried with a real tool. */
  practice?: { label: string; href: string }[];
  lessons: Lesson[];
  lab?: Lab;
  interview: { mcqs: string[]; scenarios: string[]; extra: AcademyMcq[] };
  /** Questions used only by the final assessment, never shown in lessons or Interview Mode. */
  assessment?: AcademyMcq[];
  /** The module as other languages take it, where it differs: pytest in place of TestNG, with its own interview set. */
  variants?: Partial<Record<Lang, ModuleVariant>>;
  /** The assessment questions for learners who take the module through one of its variants. */
  sharedAssessment?: AcademyMcq[];
};

export type ModuleVariant = Pick<Module, "title" | "summary" | "topics" | "interview"> & { practice?: Module["practice"] };

export type Track = {
  slug: string;
  title: string;
  /** The tool this track teaches, which picks the Se / Pw / Cy badge. */
  tool: "selenium" | "playwright" | "cypress";
  description: string;
  topics: string[];
  skills: string[];
  /** Skills that depend on the language, added to the certificate: { java: ["Java", "TestNG"] }. */
  langSkills?: Partial<Record<Lang, string[]>>;
  /** False while a track is not ready to certify: certificates are not issued yet. */
  certificates?: boolean;
  /** The languages the track can be learned in today, the default first. */
  languages: Lang[];
  /** Languages that are planned but not written yet. */
  soon: Lang[];
  /** How the default language's API names read in the others, applied to inline code in lesson text: { "findElement": { "python": "find_element" } }. */
  glossary: Record<string, Partial<Record<Lang, string>>>;
  /** The whole curriculum, including modules that are not written yet. */
  outline: { n: number; title: string }[];
  modules: Module[];
};

export type Content = { tracks: Track[]; sandboxes: Record<string, string> };
