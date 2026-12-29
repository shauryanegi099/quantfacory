"use client";
import type { Criterion } from "@/content/projects/types";
import { setEntry, useSaved } from "@/lib/storage";

const LEVELS = [
  { share: 0, name: "Missing" },
  { share: 0.5, name: "Half" },
  { share: 1, name: "Full" },
];

/** The marking guide, filled in by the reader. */
export function Marking({ slug, criteria }: { slug: string; criteria: Criterion[] }) {
  const { marks } = useSaved();
  const key = (i: number) => `${slug}/${i}`;
  const given = criteria.filter((_, i) => marks[key(i)] !== undefined).length;
  const total = criteria.reduce((s, c, i) => s + c.points * (marks[key(i)] ?? 0), 0);
  return (
    <div className="glass rounded-2xl px-4 py-2 sm:px-6">
      <ul>
        {criteria.map((c, i) => (
          <li key={c.name} className="grid gap-x-8 gap-y-3 border-b border-line py-4 last:border-b-0 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
            <div className="leading-relaxed">
              <p className="font-semibold">
                {c.name} <span className="font-normal text-ink-2">{c.points} points</span>
              </p>
              <p className="mt-1">
                <span className="text-ink-2">Full:</span> {c.full}
              </p>
              <p className="mt-0.5">
                <span className="text-ink-2">Half:</span> {c.half}
              </p>
            </div>
            <div className="flex gap-1" role="group" aria-label={`Your mark for ${c.name}`}>
              {LEVELS.map((l) => {
                const on = marks[key(i)] === l.share;
                return (
                  <button key={l.name} type="button" aria-pressed={on} className={`btn ${on ? "btn-main" : ""}`} onClick={() => setEntry("marks", key(i), on ? undefined : l.share)}>
                    {l.name}
                  </button>
                );
              })}
            </div>
          </li>
        ))}
      </ul>
      <p className="border-t border-line py-4 text-[1.1rem]" aria-live="polite">
        {given < criteria.length ? (
          <span className="text-ink-2">
            Marked {given} of {criteria.length}. Mark the rest to see your total.
          </span>
        ) : (
          <>
            <strong className="tabular-nums">{total} of 100.</strong> <span className="text-ink-2">Read the parts you marked half once more tomorrow, with fresh eyes.</span>
          </>
        )}
      </p>
    </div>
  );
}
