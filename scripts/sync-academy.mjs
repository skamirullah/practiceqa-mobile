#!/usr/bin/env node
/**
 * Copies the website's Academy lessons and its public interview question bank into the app, so
 * they work offline and the app never calls the website's API for them.
 *
 *   node scripts/sync-academy.mjs            # website repo next to this one
 *   PQA_WEB=/path/to/practice-automation-app node scripts/sync-academy.mjs
 *   PQA_NO_LESSONS=1 node scripts/sync-academy.mjs   # an empty lesson set, for a build anyone can download
 *
 * Left out on purpose — these are marked on the website's server and must not ship in an app
 * anyone can unpack: final-assessment questions, Interview Mode answer keys, lab checks and
 * starter code, and the locator sandboxes (locator challenges open on the website instead).
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = resolve(here, "..");
const web = resolve(process.env.PQA_WEB ?? join(app, "..", "practice-automation-app"));
const out = join(app, "src", "content");
mkdirSync(out, { recursive: true });

// Builds for a public release leave the lessons out: they are signed-in content on the website.
if (process.env.PQA_NO_LESSONS === "1") {
  writeFileSync(join(out, "academy.json"), JSON.stringify({ tracks: [] }));
  console.warn("sync-academy: PQA_NO_LESSONS=1, wrote an empty lesson set.");
  process.exit(0);
}

// Without the website repo (a clone of the public app repo), keep any lessons already here, or
// write an empty set so the app still builds: the Academy then says its lessons aren't included.
if (!existsSync(join(web, "src/lib/academy/content.json"))) {
  const dest = join(out, "academy.json");
  const had = existsSync(dest);
  if (!had) writeFileSync(dest, JSON.stringify({ tracks: [] }));
  console.warn(`sync-academy: no website repo at ${web}; ${had ? "kept the lessons already in src/content" : "wrote an empty lesson set"}.`);
  process.exit(0);
}

// ---- Academy lessons ----
const content = JSON.parse(readFileSync(join(web, "src/lib/academy/content.json"), "utf8"));
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));

const tracks = content.tracks.map((t) => ({
  ...pick(t, ["slug", "title", "tool", "description", "topics", "languages", "soon", "glossary", "outline"]),
  modules: t.modules.map((m) => ({
    ...pick(m, ["slug", "n", "title", "summary", "topics", "languages", "practice", "lessons"]),
    lab: m.lab ? { title: m.lab.title, appName: m.lab.appName } : null,
    ...(m.variants
      ? { variants: Object.fromEntries(Object.entries(m.variants).map(([lang, v]) => [lang, pick(v, ["title", "summary", "topics", "practice"])])) }
      : {}),
  })),
}));

// A guard, so a later change to the content format can't quietly ship answers.
const text = JSON.stringify(tracks);
for (const banned of ['"assessment"', '"sharedAssessment"', '"interview"', '"expect"', '"starter"']) {
  if (text.includes(banned)) throw new Error(`sync-academy: ${banned} would ship in the app`);
}
writeFileSync(join(out, "academy.json"), JSON.stringify({ tracks }));

// The website's code that turns a lesson into one language's version, copied as-is.
for (const f of ["types.ts", "variants.ts"]) {
  const dest = join(app, "src/lib/academy", f);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(join(web, "src/lib/academy", f), dest);
  const body = readFileSync(dest, "utf8");
  writeFileSync(dest, `// Copied from the website by scripts/sync-academy.mjs. Edit it there, then sync again.\n${body}`);
}

// ---- Interview question bank (public on the website, with model answers) ----
const tmp = mkdtempSync(join(tmpdir(), "pqa-sync-"));
try {
  const entry = join(tmp, "entry.ts");
  writeFileSync(entry, `export { questions, tracks, levels, kinds } from "@/lib/interview/questions";\n`);
  const bundle = join(tmp, "bank.mjs");
  execFileSync(join(web, "node_modules/.bin/esbuild"), [entry, "--bundle", "--format=esm", "--platform=node", `--alias:@=${join(web, "src")}`, `--outfile=${bundle}`, "--log-level=warning"], { stdio: "inherit" });
  const bank = await import(pathToFileURL(bundle).href);
  const questions = bank.questions.map((q) => pick(q, ["id", "track", "kind", "level", "q", "a", "code", "learn", "practice"]));
  writeFileSync(join(out, "interview.json"), JSON.stringify({ tracks: bank.tracks, levels: bank.levels, kinds: bank.kinds, questions }));
  console.log(`Synced ${tracks.length} tracks, ${tracks.reduce((n, t) => n + t.modules.reduce((k, m) => k + m.lessons.length, 0), 0)} lessons and ${questions.length} interview questions from ${web}`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
