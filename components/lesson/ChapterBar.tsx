"use client";
/** The lesson as a timeline along the bottom of the window. It also remembers where you stopped. */
import { useEffect, useRef, useState } from "react";
import { FocusTimer } from "@/components/site/FocusTimer";
import { setEntry } from "@/lib/storage";
import { useScreen } from "./Split";

interface Chapter {
  id: string;
  title: string;
  from: number;
  to: number;
}

export function ChapterBar({ id, chapters }: { id: string; chapters: { id: string; title: string }[] }) {
  const screen = useScreen();
  const [marks, setMarks] = useState<Chapter[]>(() => chapters.map((c, i) => ({ ...c, from: i / chapters.length, to: (i + 1) / chapters.length })));
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const saved = useRef("");

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = scrollY + innerHeight * 0.4;
      const boxes = chapters.map((c) => {
        const r = document.getElementById(c.id)?.getBoundingClientRect();
        return { top: (r?.top ?? 0) + scrollY, bottom: (r?.bottom ?? 0) + scrollY };
      });
      const start = boxes[0].top;
      const all = boxes[boxes.length - 1].bottom - start || 1;
      const share = Math.min(Math.max((line - start) / all, 0), 1);
      const next = chapters.map((c, i) => ({ ...c, from: (boxes[i].top - start) / all, to: ((boxes[i + 1]?.top ?? boxes[i].bottom) - start) / all }));
      setMarks((old) => (old.every((m, i) => Math.abs(m.from - next[i].from) < 0.001) ? old : next));
      setAt(share);
      const here = next.findLast((c) => c.from <= share) ?? next[0];
      if (share > 0.02 && saved.current !== here.id) {
        saved.current = here.id;
        setEntry("place", id, { part: here.id, title: here.title, share: here.from });
      }
    };
    const soon = () => (frame ||= requestAnimationFrame(read));
    soon();
    addEventListener("scroll", soon, { passive: true });
    addEventListener("resize", soon);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", soon);
      removeEventListener("resize", soon);
    };
  }, [chapters, id]);

  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !menu.current?.contains(e.target as Node)) setOpen(false);
    };
    addEventListener("pointerdown", away);
    addEventListener("keydown", away);
    return () => {
      removeEventListener("pointerdown", away);
      removeEventListener("keydown", away);
    };
  }, [open]);

  const here = Math.max(marks.findLastIndex((c) => c.from <= at + 1e-6), 0);

  function notes() {
    if (screen?.wide) screen.hold(screen.held === "notebook" ? undefined : "notebook");
    else document.getElementById("notes")?.scrollIntoView({ block: "center" });
  }

  return (
    <>
      <div aria-hidden className="bar-fade" />
      <div data-chapters className="glass-over fixed inset-x-3 bottom-3 z-30 h-[3.5rem] rounded-2xl sm:inset-x-4">
        <nav aria-label="Chapters" className="absolute inset-x-5 -top-[2px] flex h-[13px] gap-[3px]">
          {marks.map((c, i) => (
            <a key={c.id} href={`#${c.id}`} aria-label={c.title} aria-current={i === here ? "location" : undefined} title={c.title} style={{ flexGrow: Math.max(c.to - c.from, 0.012), flexBasis: 0 }} className="group flex items-center">
              <span className="block h-[3px] w-full bg-line transition-[height] group-hover:h-[9px] group-focus-visible:h-[9px]">
                <i className="block h-full bg-link" style={{ width: `${100 * Math.min(Math.max((at - c.from) / (c.to - c.from || 1), 0), 1)}%` }} />
              </span>
            </a>
          ))}
        </nav>
        <div className="flex h-full items-center gap-2 pl-4 pr-2.5 pt-1 sm:pl-5">
          <div ref={menu} className="relative mr-auto min-w-0">
            <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex max-w-full items-center gap-2.5 rounded-md py-1.5 pr-2 text-left text-[0.95rem]">
              <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
                <path d="M4 7h16M4 12h16M4 17h10" />
              </svg>
              <span className="sr-only">All chapters. Now in: </span>
              <span className="truncate font-semibold">{marks[here].title}</span>
              <span className="shrink-0 tabular-nums text-ink-2 max-sm:hidden">
                {here + 1} of {marks.length}
              </span>
            </button>
            {open && (
              <ol className="absolute bottom-full left-0 mb-3 max-h-[70dvh] w-[min(24rem,90vw)] overflow-y-auto glass-over rounded-xl py-2">
                {marks.map((c, i) => (
                  <li key={c.id}>
                    <a href={`#${c.id}`} onClick={() => setOpen(false)} className={`block px-5 py-2 leading-snug no-underline hover:bg-wash ${i === here ? "font-semibold text-link" : "text-ink"}`}>
                      {c.title}
                    </a>
                  </li>
                ))}
              </ol>
            )}
          </div>
          <button type="button" className="btn" aria-pressed={screen?.held === "notebook"} onClick={notes}>
            Notes
          </button>
          <FocusTimer />
        </div>
      </div>
    </>
  );
}
