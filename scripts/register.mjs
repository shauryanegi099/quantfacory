/**
 * Finds the lesson folders and writes the lists the site reads: content/generated/ and the
 * status lines in PROGRESS.md. Runs before dev, build and every check. Never edit its output by hand.
 */
import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "..");
const lessons = path.join(root, "content/lessons");
const out = path.join(root, "content/generated");
const exists = (f) => stat(f).then(() => true, () => false);

const found = [];
for (const slug of await readdir(lessons)) {
  const file = path.join(lessons, slug, "meta.ts");
  if (!/^\d+-\d+$/.test(slug) || !(await exists(file))) continue;
  const { mtimeMs } = await stat(file);
  const { meta } = await import(`${pathToFileURL(file)}?${mtimeMs}`);
  found.push({ slug, id: slug.replace("-", "."), key: `l${slug.replace("-", "_")}`, meta });
}
found.sort((a, b) => a.slug.split("-")[0] - b.slug.split("-")[0] || a.slug.split("-")[1] - b.slug.split("-")[1]);

const list = (what) => JSON.stringify(found.flatMap(({ id, meta }) => meta[what].map((x) => ({ ...x, lesson: id }))), null, 1);
const files = {
  "lists.ts": `import type { Formula } from "@/content/formulas";
import type { Term } from "@/content/glossary";
import type { Status } from "@/content/curriculum";

export const WRITTEN: Record<string, Status> = ${JSON.stringify(Object.fromEntries(found.map((f) => [f.id, f.meta.status])), null, 1)};
export const NEW_SCENES: { slug: string; title: string; line: string; lesson: string }[] = ${list("scenes")};
export const NEW_TERMS: Term[] = ${list("terms")};
export const NEW_FORMULAS: Formula[] = ${list("formulas")};
`,
  "data.ts": `import type { LessonData } from "@/lib/lesson-types";
${found.map((f) => `import { data as ${f.key} } from "@/content/lessons/${f.slug}/data";`).join("\n")}

/** Quizzes, cards, models and Python of every written lesson. */
export const WRITTEN_LESSONS: Record<string, LessonData> = {
${found.map((f) => `  "${f.id}": ${f.key},`).join("\n")}
};
`,
  "study.ts": `import type { LessonData } from "@/lib/lesson-types";

/** The same, one lesson at a time, for pages that run in the browser. */
export const STUDY: Record<string, () => Promise<{ data: LessonData }>> = {
${found.map((f) => `  "${f.id}": () => import("@/content/lessons/${f.slug}/data"),`).join("\n")}
};
`,
  "scene-files.ts": `import type { AnyScene } from "@/lib/engine/scene";

type File = () => Promise<{ scenes: Record<string, AnyScene> }>;
/** The file that holds each animation, loaded when it is shown. */
export const SCENE_FILES: Record<string, File> = {
${found.flatMap((f) => f.meta.scenes.map((s) => `  "${s.slug}": () => import("@/content/lessons/${f.slug}/scenes"),`)).join("\n")}
};
`,
};
await mkdir(out, { recursive: true });
const write = async (file, text) => (await readFile(file, "utf8").catch(() => "")) === text || writeFile(file, text);
for (const [name, text] of Object.entries(files)) await write(path.join(out, name), `// Written by scripts/register.mjs. Do not edit.\n${text}`);

const status = Object.fromEntries(found.map((f) => [f.id, f.meta.status]));
const progress = path.join(root, "PROGRESS.md");
await write(progress, (await readFile(progress, "utf8")).replace(/^- (\d+\.\d+) (.*): (planned|draft|ready)$/gm, (_, id, title) => `- ${id} ${title}: ${status[id] ?? "planned"}`));
