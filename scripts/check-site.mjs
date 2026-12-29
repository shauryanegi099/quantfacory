/** Reads the built site in out/ and fails on broken links, formulas that did not render, or unnamed pages. */
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../out");
const files = (await readdir(root, { recursive: true })).filter((f) => f.endsWith(".html") && !f.startsWith("pyodide"));
const pages = new Map(await Promise.all(files.map(async (f) => [f, await readFile(path.join(root, f), "utf8")])));
const problems = [];
let links = 0;

const idsOf = new Map();
const ids = (file) => {
  if (!idsOf.has(file)) idsOf.set(file, new Set([...pages.get(file).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return idsOf.get(file);
};

for (const [file, html] of pages) {
  if (html.includes("katex-error")) problems.push(`${file}: a formula did not render`);
  if (!/<title>[^<]+<\/title>/.test(html)) problems.push(`${file}: no title`);
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) problems.push(`${file}: needs exactly one h1`);
  for (const [, href] of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
    if (/^(https?:|mailto:)/.test(href)) continue;
    links++;
    const url = new URL(href.replaceAll("&amp;", "&"), `http://x/${file.replace(/index\.html$/, "")}`);
    const target = path.join(decodeURIComponent(url.pathname).slice(1), url.pathname.endsWith("/") ? "index.html" : "");
    if (!pages.has(target)) {
      if (!(await stat(path.join(root, target)).catch(() => null))?.isFile()) problems.push(`${file}: broken link ${href}`);
    } else if (url.hash && !ids(target).has(decodeURIComponent(url.hash.slice(1)))) problems.push(`${file}: no such place ${href}`);
  }
}

if (problems.length) {
  console.error([...new Set(problems)].slice(0, 40).join("\n"));
  process.exit(1);
}
console.log(`${pages.size} pages, ${links} internal links, all fine`);
