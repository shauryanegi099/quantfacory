import Link from "next/link";
import { hrefOf, lesson, LESSONS, neededBefore } from "@/content/curriculum";
import { PAPER_LESSONS, papersFor, type Paper } from "@/content/research";

export function LessonRoute({ paper }: { paper: Paper }) {
  const core = PAPER_LESSONS[paper];
  const before = neededBefore(core.map((l) => l.id));
  return (
    <>
      <ul className="mt-3">
        {core.map((l) => (
          <li key={l.id} className="grid gap-x-6 border-t border-line py-2.5 last:border-b sm:grid-cols-2">
            <span>
              <Link href={hrefOf(l.id)}>
                {l.id} {lesson(l.id).title}
              </Link>
              {lesson(l.id).status !== "planned" && <strong> Ready</strong>}
            </span>
            <span className="text-ink-2">
              {l.why}
              {l.optional && ". Optional"}
            </span>
          </li>
        ))}
      </ul>
      <details className="mt-4">
        <summary className="w-fit py-1 text-link">The {before.length} lessons that come before these</summary>
        <ul className="mt-2 gap-x-8 sm:columns-2">
          {before.map((l) => (
            <li key={l.id} className="py-1">
              <Link href={hrefOf(l.id)}>
                {l.id} {l.title}
              </Link>
              {l.status !== "planned" && <strong> Ready</strong>}
            </li>
          ))}
        </ul>
      </details>
    </>
  );
}

export const routeSize = () => LESSONS.filter((l) => papersFor(l.id).length > 0).length;
