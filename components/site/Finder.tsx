"use client";
/** Search over lessons, terms, formulas, animations and pages. Opens with ⌘K, Ctrl K or /. */
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Found } from "@/lib/finder";

type Find = (query: string) => Found[];

export function Finder() {
  const router = useRouter();
  const box = useRef<HTMLDialogElement>(null);
  const [find, setFind] = useState<Find>();
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const found = find?.(query) ?? [];

  function open() {
    box.current?.showModal();
    if (!find) import("@/lib/finder").then((m) => setFind(() => m.find));
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest?.("input, textarea, select, [contenteditable=true]");
      if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey)) {
        if (document.querySelector("[data-exam]")) return;
        e.preventDefault();
        open();
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });

  function go(f: Found | undefined) {
    if (!f) return;
    box.current?.close();
    setQuery("");
    setAt(0);
    router.push(f.href);
  }

  return (
    <>
      <button type="button" onClick={open} className="btn gap-2.5" aria-label="Search">
        <svg viewBox="0 0 24 24" className="size-[1.1rem]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4.5 4.5" />
        </svg>
        <span className="text-ink-2 max-lg:hidden">Search</span>
        <kbd className="rounded-md border border-line px-1.5 font-sans text-[0.78rem] text-ink-2 max-lg:hidden">⌘K</kbd>
      </button>
      <dialog ref={box} aria-label="Search" onClick={(e) => e.target === box.current && box.current.close()} className="finder glass-over m-auto mt-[12dvh] w-[min(40rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl p-0 text-ink">
        <input
          type="search"
          role="combobox"
          aria-expanded={found.length > 0}
          aria-controls="found"
          aria-activedescendant={found.length ? `found-${at}` : undefined}
          aria-label="Search lessons, terms and formulas"
          autoFocus
          value={query}
          placeholder="A lesson, a term, a formula"
          onChange={(e) => {
            setQuery(e.target.value);
            setAt(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              setAt((a) => (found.length ? (a + (e.key === "ArrowDown" ? 1 : found.length - 1)) % found.length : 0));
            } else if (e.key === "Escape") {
              // A search field would use the first Escape to empty itself.
              e.preventDefault();
              box.current?.close();
            } else if (e.key === "Enter") {
              e.preventDefault();
              go(found[at]);
            }
          }}
          className="block w-full bg-transparent px-6 py-5 text-[1.25rem] outline-none"
        />
        {query.trim() && (
          <ul id="found" role="listbox" aria-label="Results" className="max-h-[55dvh] overflow-y-auto border-t border-line p-2">
            {found.map((f, i) => (
              <li key={`${f.kind}-${f.title}`} id={`found-${i}`} role="option" aria-selected={i === at} ref={i === at ? (el) => el?.scrollIntoView({ block: "nearest" }) : undefined} onPointerMove={() => setAt(i)} onClick={() => go(f)} className={`flex cursor-pointer items-baseline gap-4 rounded-lg px-4 py-2.5 ${i === at ? "bg-wash" : ""}`}>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold leading-snug">{f.title}</span>
                  <span className="line-clamp-1 text-[0.93rem] text-ink-2">{f.note}</span>
                </span>
                <span className="shrink-0 text-[0.88rem] text-ink-2">{f.kind}</span>
              </li>
            ))}
            {find && !found.length && <li className="px-4 py-3 text-ink-2">Nothing has all of those words. Try fewer, or a shorter one.</li>}
          </ul>
        )}
      </dialog>
    </>
  );
}
