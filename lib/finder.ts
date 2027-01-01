/** Everything the search box can find. Loaded when the box is first opened. */
import { hrefOf, lesson, LESSONS, MODULES } from "@/content/curriculum";
import { TOOLS } from "@/content/labs";
import { PROJECTS } from "@/content/projects";
import { FORMULAS } from "@/content/formulas";
import { GLOSSARY } from "@/content/glossary";
import { PAPERS } from "@/content/papers/list";
import { STAGES } from "@/content/research";
import { SCENES } from "@/content/scenes";

export interface Found {
  kind: "Lesson" | "Page" | "Animation" | "Research" | "Term" | "Formula";
  title: string;
  note: string;
  href: string;
}

const PAGES: [string, string, string][] = [
  ["Today", "Your plan, goal and streak", "/"],
  ["Course", "Every lesson, by module", "/map/"],
  ["Research guide", "From these lessons to two papers", "/research/"],
  ["Workshop", "Write your five functions and have them checked", "/research/workshop/"],
  ["Review", "Cards that are due", "/review/"],
  ["Questions", "Practice with new numbers, checked at once", "/questions/"],
  ["Exam", "Timed questions", "/exam/"],
  ["Exam papers", "Papers from MIT OpenCourseWare to solve here", "/papers/"],
  ...PAPERS.map((p): [string, string, string] => [`${p.course}: ${p.title}`, p.about, `/papers/${p.slug}/`]),
  ["Lab", "Tools to play with", "/lab/"],
  ...TOOLS.map((t): [string, string, string] => [t.title, t.line, `/lab/${t.slug}/`]),
  ["Animations", "All of them", "/scenes/"],
  ["Projects", "Longer work, one question each", "/projects/"],
  ...PROJECTS.map((p): [string, string, string] => [p.title, p.question, `/projects/${p.slug}/`]),
  ["Models", "Your model cards", "/models/"],
  ["Formulas", "All of them", "/formulas/"],
  ["Glossary", "All terms", "/glossary/"],
  ["Books", "What to read beside each module", "/books/"],
];

const ALL: Found[] = [
  ...LESSONS.map((l): Found => ({ kind: "Lesson", title: `${l.id} ${l.title}`, note: `${MODULES[l.module].title}${l.status === "planned" ? ", not written yet" : ""}`, href: hrefOf(l.id) })),
  ...PAGES.map(([title, note, href]): Found => ({ kind: "Page", title, note, href })),
  ...STAGES.map((s, i): Found => ({ kind: "Research", title: s.title, note: `Stage ${i + 1} of the guide`, href: `/research/${s.slug}/` })),
  ...SCENES.map((s): Found => ({ kind: "Animation", title: s.title, note: s.line, href: `/scenes/${s.slug}/` })),
  ...GLOSSARY.map((g): Found => ({ kind: "Term", title: g.term, note: g.meaning, href: g.lesson ? hrefOf(g.lesson) : "/glossary/" })),
  ...FORMULAS.map((f): Found => ({ kind: "Formula", title: f.name, note: `${f.says} Lesson ${f.lesson}, ${lesson(f.lesson).title}`, href: hrefOf(f.lesson) })),
];

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[’'-]/g, " ");
/** The words of a title without a leading article, and for a lesson its number apart. */
const INDEX = ALL.map((f) => {
  const [, id = "", rest] = /^(\d+\.\d+ )?(.*)$/.exec(f.title) ?? [];
  return { f, id: id.trim(), title: plain(rest).replace(/^(the|a|an) /, ""), note: plain(f.note) };
});

/** Every word must appear. Matches at the start of the title come first, then in the title, then in the note. */
export function find(query: string, most = 12): Found[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return INDEX.flatMap(({ f, id, title, note }, order) => {
    let score = 0;
    for (const w of words) {
      if (title.startsWith(w) || (id && id.startsWith(w))) score += 0;
      else if (new RegExp(`(^|\\s|\\()${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(title)) score += 1;
      else if (title.includes(w)) score += 2;
      else if (note.includes(w)) score += 5;
      else return [];
    }
    return [{ f, score, order }];
  })
    .sort((a, b) => a.score - b.score || a.order - b.order)
    .slice(0, most)
    .map((x) => x.f);
}
