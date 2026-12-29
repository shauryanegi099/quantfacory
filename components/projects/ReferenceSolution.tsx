"use client";
import { useState, type ReactNode } from "react";
import type { Cell } from "@/lib/python/types";
import { setEntry } from "@/lib/storage";

/** Hidden until asked for, and asked twice, because looking too early is the one way to learn nothing here. */
export function ReferenceSolution({ cell, children }: { cell: Cell; children: ReactNode }) {
  const [state, setState] = useState<"hidden" | "sure" | "open">("hidden");
  const [used, setUsed] = useState(false);
  if (state === "hidden")
    return (
      <button type="button" className="btn" onClick={() => setState("sure")}>
        Show the reference solution
      </button>
    );
  if (state === "sure")
    return (
      <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Show the reference solution?">
        <span>Have you written your own version, even a wrong one?</span>
        <button type="button" className="btn btn-main" onClick={() => setState("open")}>
          Yes, show it
        </button>
        <button type="button" className="btn" onClick={() => setState("hidden")}>
          Not yet
        </button>
      </div>
    );
  return (
    <div role="region" aria-label={`Reference solution: ${cell.title}`} className="glass overflow-hidden rounded-2xl">
      <div className="flex flex-wrap items-center gap-2 border-b border-line py-2 pl-4 pr-2">
        <span className="mr-auto font-semibold">Reference solution</span>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setEntry("code", cell.id, cell.solution);
            setUsed(true);
          }}
        >
          Put it in the editor
        </button>
        <button type="button" className="btn" onClick={() => setState("hidden")}>
          Hide
        </button>
      </div>
      <pre className="overflow-x-auto px-4 py-3 font-mono text-[0.9rem] leading-relaxed">{cell.solution}</pre>
      <div className="border-t border-line px-4 py-4 leading-relaxed">
        {children}
        {used && (
          <p className="mt-3 text-ink-2" role="status">
            It is in the editor now. Reset brings back the empty start.
          </p>
        )}
      </div>
    </div>
  );
}
