"use client";
import Link from "next/link";
import { useEffect, useId, useMemo, useState } from "react";
import { hrefOf, LESSONS, lesson, MODULES, PARTS } from "@/content/curriculum";
import { papersFor, type Paper } from "@/content/research";
import { nextLesson } from "@/lib/route";
import { useSaved } from "@/lib/storage";

/** Where each module sits. Columns are how many modules deep it is. Rows were searched so that no line runs behind an unrelated box. */
// prettier-ignore
const PLACE: Record<number, [column: number, row: number]> = {
  0: [0, 5], 1: [1, 5], 2: [1, 7], 3: [2, 1], 4: [2, 7], 5: [3, 6], 6: [3, 8], 7: [4, 6], 8: [5, 5], 9: [1, 3], 10: [3, 4], 11: [6, 4], 12: [7, 7], 13: [8, 8], 14: [8, 6], 15: [9, 1], 16: [7, 5], 17: [8, 0], 18: [6, 2], 19: [7, 3], 20: [8, 4], 21: [10, 1], 22: [9, 6], 23: [10, 4],
};
const [W, H] = [1242, 448];
const NODE = { w: 98, h: 60 };
const spot = (id: number) => ({ x: 2 + PLACE[id][0] * 114, y: 14 + PLACE[id][1] * 45 });

/** Module links, leaving out any that are implied by a longer chain. */
const EDGES = (() => {
  const direct = new Map<number, Set<number>>(MODULES.map((m) => [m.id, new Set()]));
  for (const l of LESSONS) for (const p of l.prereqs) if (lesson(p).module !== l.module) direct.get(l.module)?.add(lesson(p).module);
  const reaches = (from: number, to: number): boolean => [...(direct.get(from) ?? [])].some((d) => d === to || reaches(d, to));
  return [...direct].flatMap(([to, froms]) => [...froms].filter((f) => ![...froms].some((o) => o !== f && reaches(o, f))).map((from) => ({ from, to })));
})();

type Filter = "all" | "written" | "paper-1" | "paper-2";
const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Every lesson" },
  { value: "written", label: "Written so far" },
  { value: "paper-1", label: "Needed for Paper 1" },
  { value: "paper-2", label: "Needed for Paper 2" },
];

export function CourseMap() {
  const saved = useSaved();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [focus, setFocus] = useState<number>();
  const [changed, setChanged] = useState<Record<number, boolean>>({});
  const id = useId();
  const next = nextLesson(saved);
  const narrowed = filter !== "all" || query.trim() !== "";
  // The module of the next lesson is open to begin with. The rest wait for a click, or for a link to them.
  const opened = new Set(MODULES.filter((m) => changed[m.id] ?? m.id === next?.module).map((m) => m.id));
  const toggle = (m: number) => setChanged({ ...changed, [m]: !opened.has(m) });

  useEffect(() => {
    const follow = () => {
      const m = /^#module-(\d+)$/.exec(location.hash)?.[1];
      if (!m) return;
      setChanged((c) => ({ ...c, [Number(m)]: true }));
      requestAnimationFrame(() => document.getElementById(`module-${m}`)?.scrollIntoView());
    };
    const first = setTimeout(follow);
    addEventListener("hashchange", follow);
    return () => {
      clearTimeout(first);
      removeEventListener("hashchange", follow);
    };
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return new Set(
      LESSONS.filter((l) => {
        if (filter === "written" && l.status === "planned") return false;
        if (filter.startsWith("paper") && !papersFor(l.id).includes(Number(filter.at(-1)) as Paper)) return false;
        return !q || `${l.id} ${l.title} ${MODULES[l.module].title}`.toLowerCase().includes(q);
      }).map((l) => l.id),
    );
  }, [filter, query]);

  return (
    <>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
        <div className="min-w-60 flex-1 sm:max-w-sm">
          <label htmlFor={`${id}-q`} className="mb-1.5 block font-semibold">
            Find a lesson
          </label>
          <input id={`${id}-q`} type="search" className="field w-full" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div>
          <label htmlFor={`${id}-f`} className="mb-1.5 block font-semibold">
            Show
          </label>
          <select id={`${id}-f`} className="field" value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
            {FILTERS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
        <p role="status" className="pb-2 text-ink-2">
          {shown.size ? `${shown.size} of ${LESSONS.length} lessons` : "No lesson matches. Try a shorter word."}
        </p>
      </div>

      <div className="glass mt-8 hidden rounded-[20px] p-6 lg:block">
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="group" aria-label="Modules, with lines from each to the ones that build on it">
          {EDGES.map(({ from, to }) => {
            const [a, b] = [spot(from), spot(to)];
            const [x1, y1, x2, y2] = [a.x + NODE.w, a.y + NODE.h / 2, b.x, b.y + NODE.h / 2];
            const bend = Math.max((x2 - x1) / 2, 9);
            const lit = focus === from || focus === to;
            return <path key={`${from}-${to}`} d={`M${x1} ${y1}C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`} fill="none" stroke={lit ? "var(--link)" : "var(--ink-3)"} strokeOpacity={lit ? 1 : 0.45} strokeWidth={lit ? 2.5 : 1.25} />;
          })}
          {MODULES.map((m) => {
            const { x, y } = spot(m.id);
            const count = m.lessons.filter((l) => shown.has(l.id)).length;
            const done = m.lessons.filter((l) => saved.done[l.id]).length;
            return (
              <a key={m.id} href={`#module-${m.id}`} onMouseEnter={() => setFocus(m.id)} onMouseLeave={() => setFocus(undefined)} onFocus={() => setFocus(m.id)} onBlur={() => setFocus(undefined)} aria-label={`Module ${m.id}, ${m.title}. ${count} lessons shown, ${done} done.`}>
                <g opacity={count ? 1 : 0.3}>
                  <rect x={x} y={y} width={NODE.w} height={NODE.h} rx={7} fill="var(--sheet)" stroke={focus === m.id ? "var(--link)" : "var(--ink-3)"} strokeWidth={focus === m.id ? 2 : 1} />
                  {done > 0 && <rect x={x + 6} y={y + NODE.h - 7} width={((NODE.w - 12) * done) / m.lessons.length} height={3} rx={1.5} fill="var(--link)" />}
                  <foreignObject x={x} y={y} width={NODE.w} height={NODE.h}>
                    <div className="flex h-full items-center px-1.5 text-[12.5px] font-[550] leading-[1.18] text-ink">{m.title}</div>
                  </foreignObject>
                </g>
              </a>
            );
          })}
        </svg>
      </div>

      {PARTS.map((name, i) => {
        const modules = MODULES.filter((m) => m.part === i + 1 && m.lessons.some((l) => shown.has(l.id)));
        if (!modules.length) return null;
        return (
          <section key={name} id={`part-${i + 1}`} className="mt-12 grid gap-x-10 gap-y-4 lg:grid-cols-[15rem_minmax(0,1fr)]">
            <h2 className="text-[1.5rem] leading-tight lg:pt-4">
              <span className="block font-sans text-[0.95rem] font-normal tracking-normal text-ink-2">Part {i + 1}</span>
              {name}
            </h2>
            <div className="glass overflow-hidden rounded-[20px]">
              {modules.map((m) => {
                const done = m.lessons.filter((l) => saved.done[l.id]).length;
                const lessons = m.lessons.filter((l) => shown.has(l.id));
                return (
                  <details key={m.id} id={`module-${m.id}`} open={narrowed || opened.has(m.id)} className="group border-b border-line last:border-b-0">
                    <summary
                      className="flex items-center gap-4 px-5 py-4 hover:bg-wash sm:px-6"
                      onClick={(e) => {
                        e.preventDefault();
                        if (!narrowed) toggle(m.id);
                      }}
                    >
                      <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-ink-2 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="m9 5 7 7-7 7" />
                      </svg>
                      <h3 className="mr-auto text-[1.12rem] leading-snug">{m.title}</h3>
                      <span className="shrink-0 text-[0.95rem] tabular-nums text-ink-2">
                        {done} of {m.lessons.length}
                      </span>
                    </summary>
                    <ul className="pb-3">
                      {lessons.map((l) => (
                        <li key={l.id}>
                          <Link href={hrefOf(l.id)} className="flex items-baseline gap-x-4 px-5 py-2 text-[1.04rem] leading-snug text-ink no-underline hover:bg-wash sm:px-6">
                            <span className="w-10 shrink-0 tabular-nums text-ink-2">{l.id}</span>
                            <span className={`mr-auto ${l.status === "planned" ? "text-ink-2" : ""}`}>{l.title}</span>
                            <span className={`shrink-0 text-[0.92rem] ${saved.done[l.id] ? "text-good" : l.id === next?.id ? "font-semibold text-link" : "text-ink-2"}`}>
                              {saved.done[l.id] ? "Done" : l.id === next?.id ? "Next for you" : l.status === "planned" ? "Planned" : l.status === "draft" ? "Draft" : `${l.minutes} min`}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </details>
                );
              })}
            </div>
          </section>
        );
      })}
    </>
  );
}
