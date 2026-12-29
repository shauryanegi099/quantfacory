"use client";
/** A line between two parts of the page. Drag it, or move it with the arrow keys. A double click puts it back. */
import { useRef } from "react";
import { setShare, SHARES, useShare, type ShareName } from "@/lib/shares";

/** Neither the text nor the screen gets narrower than this, in rem. The same numbers are in globals.css. */
const NARROWEST = { text: 21, screen: 24 };

export function Divider({ of: name }: { of: ShareName }) {
  const line = useRef<HTMLDivElement>(null);
  const place = useRef<{ el: Element; top: number }>(undefined);
  const share = useShare(name);
  const { label, normal } = SHARES[name];
  const sideways = name === "text";

  /** The two parts, and how far the line may go between them. */
  function room() {
    const box = line.current?.closest<HTMLElement>(sideways ? "[data-split]" : "[data-bench]");
    if (!box) return;
    const r = box.getBoundingClientRect();
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    let { min, max }: { min: number; max: number } = SHARES[name];
    if (sideways) {
      min = Math.max(min, (100 * NARROWEST.text * rem) / r.width);
      max = Math.min(max, 100 - (100 * NARROWEST.screen * rem) / r.width);
    } else max = Math.max(min, Math.min(max, (100 * (box.firstElementChild?.scrollHeight ?? 0)) / r.height));
    return { box, r, min, max };
  }

  // Other line breaks move everything below them. Hold on to the paragraph being read.
  function holdPlace() {
    if (!sideways) return;
    const parts = room()?.box.querySelectorAll("article :is(p, li, h2, h3, table, .katex-display, .cue)") ?? [];
    const el = [...parts].find((e) => e.getBoundingClientRect().bottom > innerHeight * 0.35);
    place.current = el && { el, top: el.getBoundingClientRect().top };
    document.documentElement.dataset.resizing = "";
  }
  function letGo() {
    place.current = undefined;
    delete document.documentElement.dataset.resizing;
  }

  function move(percent: number | undefined) {
    const space = room();
    if (!space) return;
    setShare(name, percent === undefined ? undefined : Math.min(Math.max(percent, space.min), space.max));
    const { el, top } = place.current ?? {};
    if (el && top !== undefined) scrollBy({ top: el.getBoundingClientRect().top - top, behavior: "instant" });
  }

  function step(percent: number | undefined) {
    holdPlace();
    move(percent);
    requestAnimationFrame(letGo);
  }

  function onKey(e: React.KeyboardEvent) {
    const by = { ArrowLeft: -3, ArrowUp: -3, ArrowRight: 3, ArrowDown: 3 }[e.key];
    if (by) step(share + by);
    else if (e.key === "Home") step(0);
    else if (e.key === "End") step(100);
    else if (e.key === "Enter") step(undefined);
    else return;
    e.preventDefault();
  }

  return (
    <div
      ref={line}
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-orientation={sideways ? "vertical" : "horizontal"}
      aria-valuemin={SHARES[name].min}
      aria-valuemax={SHARES[name].max}
      aria-valuenow={Math.round(share)}
      aria-valuetext={`${Math.round(share)}%`}
      title={`Drag to change the size. Double-click for the normal size (${normal}%).`}
      className="divider"
      onKeyDown={onKey}
      onDoubleClick={() => step(undefined)}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        holdPlace();
      }}
      onPointerMove={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const r = room()?.r;
        if (r) move(sideways ? (100 * (e.clientX - r.left - e.currentTarget.offsetWidth / 2)) / r.width : (100 * (e.clientY - r.top)) / r.height);
      }}
      onLostPointerCapture={letGo}
    >
      <i aria-hidden />
    </div>
  );
}
