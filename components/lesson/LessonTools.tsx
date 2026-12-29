"use client";
import Link from "next/link";
import { useEffect } from "react";
import { hrefOf } from "@/content/curriculum";
import { completes, lessonAfter, type Door } from "@/lib/route";
import { setEntry, update, useSaved } from "@/lib/storage";
import { newCard } from "@/lib/review";
import { download, notebook } from "@/lib/python/notebook";
import type { Cell } from "@/lib/python/types";

/** Remembers the lesson as the place to come back to. */
export function Remember({ id }: { id: string }) {
  useEffect(() => update(() => ({ last: id })), [id]);
  return null;
}

/** The end of a lesson. Finishing puts its cards into the review deck and offers what comes next. */
export function FinishLesson({ id, cardIds, projects }: { id: string; cardIds: string[]; projects: Door[] }) {
  const saved = useSaved();
  const done = saved.done[id] !== undefined;
  const next = lessonAfter(saved, id);
  const now = completes(saved.done, id, projects);
  function toggle() {
    const at = new Date();
    update((s) => {
      const doneNext = { ...s.done };
      if (done) delete doneNext[id];
      else doneNext[id] = at.toISOString();
      const cards = { ...s.cards };
      if (!done) for (const c of cardIds) cards[c] ??= newCard(at);
      return { done: doneNext, cards };
    });
  }
  return (
    <div className="glass my-10 rounded-2xl px-6 py-6 font-sans text-[1.02rem] leading-relaxed sm:px-7" role="status">
      {done ? (
        <>
          <p className="!my-0 text-ink-2">Lesson finished. {cardIds.length} cards are in your deck.</p>
          <p className="!mb-5 !mt-1 font-title text-[1.6rem] font-semibold leading-tight tracking-tight [font-stretch:114%]">{next ? <>Next: {next.title}</> : "That was the last lesson written so far."}</p>
          <div className="flex flex-wrap items-center gap-3">
            {next && (
              <Link href={hrefOf(next.id)} className="btn btn-main min-h-12 px-6 text-[1.02rem]">
                Start the next lesson
              </Link>
            )}
            <Link href="/review/" className={`btn min-h-12 px-5 ${next ? "" : "btn-main"}`}>
              Review the cards
            </Link>
            <Link href="/" className="btn min-h-12 px-5">
              Back to today
            </Link>
          </div>
          {(now.module || now.projects.length > 0) && (
            <ul className="!mb-0 !mt-6 !list-none border-t border-line !pl-0 !pt-4">
              {now.module && (
                <li>
                  Module {now.module.id} is complete. <Link href={`/exam/#module-${now.module.id}`}>Take its exam</Link>
                </li>
              )}
              {now.projects.map((p) => (
                <li key={p.slug}>
                  You have everything this project needs: <Link href={`/projects/${p.slug}/`}>{p.title}</Link>
                </li>
              ))}
            </ul>
          )}
          <button type="button" className="mt-4 text-[0.94rem] text-ink-2 underline underline-offset-4" onClick={toggle}>
            Mark as not finished
          </button>
        </>
      ) : (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="button" className="btn btn-main min-h-12 px-6 text-[1.02rem]" onClick={toggle}>
            Finish this lesson
          </button>
          <p className="!my-0 text-ink-2">This adds {cardIds.length} cards to your review deck.</p>
        </div>
      )}
    </div>
  );
}

export function SaveModel({ id }: { id: string }) {
  const kept = useSaved().models[id] !== undefined;
  return (
    <p className="font-sans text-[1rem]">
      <button type="button" className="btn mr-4" onClick={() => setEntry("models", id, kept ? undefined : new Date().toISOString())}>
        {kept ? "Remove from my models" : "Add to my models"}
      </button>
      {kept && <Link href="/models/">See your model cards</Link>}
    </p>
  );
}

export function DownloadNotebook({ title, file, cells }: { title: string; file: string; cells: Cell[] }) {
  const saved = useSaved();
  return (
    <button type="button" className="btn" onClick={() => download(`${file}.ipynb`, notebook(title, cells.map((c) => ({ ...c, code: saved.code[c.id] ?? c.code }))))}>
      Download as a notebook
    </button>
  );
}
