"use client";
import Link from "next/link";
import { hrefOf } from "@/content/curriculum";
import { nextLesson } from "@/lib/route";
import { useSaved } from "@/lib/storage";

/** Begins the lesson, or goes back to the chapter where the reader stopped. */
export function StartButton({ id, first, quiz }: { id: string; first: string; quiz?: string }) {
  const place = useSaved().place[id];
  const back = place && place.part !== first ? place : undefined;
  return (
    <p className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
      <a href={`#${back ? back.part : first}`} className="btn btn-main min-h-12 px-7 text-[1.05rem]">
        {back ? "Carry on" : "Start"}
      </a>
      {back ? (
        <span className="text-ink-2">
          You stopped at “{back.title}”. <a href={`#${first}`}>Start from the top</a>
        </span>
      ) : (
        quiz && (
          <span className="text-ink-2">
            Know this already? <a href={`#${quiz}`}>Try the quiz first</a>
          </span>
        )
      )}
    </p>
  );
}

/** On a page with nothing to read yet: the way back to something that can be read. */
export function OpenLesson() {
  const next = nextLesson(useSaved());
  return (
    <p className="mt-12 flex flex-wrap gap-3">
      {next && (
        <Link href={hrefOf(next.id)} className="btn btn-main min-h-12 px-6 text-[1.02rem]">
          Go to {next.id} {next.title}
        </Link>
      )}
      <Link href="/map/" className="btn min-h-12 px-5">
        All lessons
      </Link>
    </p>
  );
}
