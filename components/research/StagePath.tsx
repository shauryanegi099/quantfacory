"use client";
import Link from "next/link";
import { STAGES } from "@/content/research";
import { useSaved } from "@/lib/storage";

/** The eight stages with their gates. The first unfinished one is where you are. */
export function StagePath() {
  const done = useSaved().research;
  const left = (s: (typeof STAGES)[number]) => s.tasks.filter((t) => !done[t.id]).length;
  const here = STAGES.findIndex((s) => left(s) > 0);
  return (
    <ol className="relative ml-3 border-l-2 border-line">
      {STAGES.map((s, i) => {
        const count = s.tasks.length - left(s);
        return (
          <li key={s.slug} className="relative pb-9 pl-8 last:pb-0">
            <span aria-hidden className={`absolute -left-[0.72rem] top-1 size-5 rounded-full border-2 ${left(s) === 0 ? "border-link bg-link" : i === here ? "border-link bg-sheet" : "border-line bg-sheet"}`} />
            <p className="text-[0.95rem] text-ink-2">
              {s.weeks}. {s.papers.length === 2 ? "Both papers" : `Paper ${s.papers[0]}`}
              {i === here && <strong className="text-ink">. You are here</strong>}
            </p>
            <h3 className="mt-0.5 text-[1.4rem]">
              <Link href={`/research/${s.slug}/`}>{s.title}</Link>
            </h3>
            <p className="mt-1 max-w-[40rem] text-[1.05rem] leading-relaxed">{s.settles}</p>
            <p className="mt-1 text-[0.95rem] text-ink-2">
              {count} of {s.tasks.length} steps done. Ends at {s.gate}.
            </p>
          </li>
        );
      })}
    </ol>
  );
}
