"use client";
import { useState, type ReactNode } from "react";
import { setEntry, useSaved } from "@/lib/storage";

/** A page of your own, and the lesson's formulas beside it if you want them. */
export function NotebookView({ lesson, formulas }: { lesson: string; formulas: { name: string; formula: ReactNode }[] }) {
  const text = useSaved().notes[lesson] ?? "";
  const [open, setOpen] = useState(false);
  return (
    <div className="wide tool my-8 glass rounded-2xl font-sans">
      <div className="tool-head flex items-center gap-3 border-b border-line px-4 py-2.5 sm:px-5">
        <label htmlFor="notes" className="mr-auto text-[1.02rem] font-semibold">
          Your notes
        </label>
        <button type="button" className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "Hide the formulas" : "Show the formulas"}
        </button>
      </div>
      {open && (
        <ul className="grid gap-x-8 gap-y-3 border-b border-line px-5 py-4">
          {formulas.map((f) => (
            <li key={f.name}>
              <span className="text-[0.92rem] text-ink-2">{f.name}</span>
              {f.formula}
            </li>
          ))}
        </ul>
      )}
      <textarea id="notes" rows={9} value={text} onChange={(e) => setEntry("notes", lesson, e.target.value || undefined)} placeholder="Work through the problems here, or explain the idea in your own words. Saved in this browser as you type." className="ruled w-full flex-1 resize-y bg-transparent px-5 py-3 font-serif text-[1.08rem] outline-offset-[-3px]" />
    </div>
  );
}
