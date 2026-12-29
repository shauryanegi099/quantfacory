"use client";
import { useId, useState, type ReactNode } from "react";

/** A glossary word that explains itself on hover, focus or tap. */
export function TermNote({ definition, children }: { definition: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      {/* A span and not a button, so that long terms wrap and a full stop stays with its word. */}
      <span role="button" tabIndex={0} className="term-key" aria-expanded={open} aria-describedby={open ? id : undefined} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onClick={() => setOpen(true)} onKeyDown={(e) => setOpen(e.key === "Escape" ? false : e.key === "Enter" ? true : open)}>
        {children}
      </span>
      {open && (
        <span id={id} role="tooltip" className="absolute left-0 top-full z-20 block w-[min(20rem,75vw)] glass-over rounded-xl px-4 py-3 font-sans text-[0.95rem] font-normal not-italic leading-snug text-ink">
          {definition}
        </span>
      )}
    </span>
  );
}
