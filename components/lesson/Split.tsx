"use client";
/**
 * The split screen. Text scrolls on the left and one tool stays in view on the right.
 *
 * Tools are written into the lesson where they belong. On a wide window each one is moved,
 * as a live piece of the page, onto the screen at the right, and a cue is left in the text.
 * Moving instead of re-creating keeps animations, Python output and typing alive.
 * On a narrow window nothing moves and the lesson is one column.
 */
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useMedia, WIDE } from "@/lib/wide";
import { Divider } from "./Divider";

interface Cue {
  tool: string;
  value?: string;
  index: number;
}

interface Screen {
  wide: boolean;
  pane: HTMLElement | null;
  /** the tool on screen */
  shown?: string;
  cue?: Cue;
  held?: string;
  hold: (tool: string | undefined) => void;
}

const ScreenContext = createContext<Screen | null>(null);
export const useScreen = () => useContext(ScreenContext);

/** A cue takes over the screen once it is this far up the window. */
const LINE = 0.58;

export function SplitLesson({ children }: { children: ReactNode }) {
  const wide = useMedia(WIDE);
  const [pane, setPane] = useState<HTMLElement | null>(null);
  const [cue, setCue] = useState<Cue>();
  const [held, setHeld] = useState<string>();
  const [filled, setFilled] = useState(false);
  const article = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!wide) return;
    let frame = 0;
    const look = () => {
      frame = 0;
      const cues = [...(article.current?.querySelectorAll<HTMLElement>("[data-cue]") ?? [])];
      if (!cues.length) return;
      let index = 0;
      cues.forEach((el, i) => {
        if (el.getBoundingClientRect().top < innerHeight * LINE) index = i;
      });
      const { cue: tool = "", value } = cues[index].dataset;
      setCue((old) => (old?.index === index && old.tool === tool ? old : { tool, value, index }));
    };
    const soon = () => (frame ||= requestAnimationFrame(look));
    soon();
    addEventListener("scroll", soon, { passive: true });
    addEventListener("resize", soon);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", soon);
      removeEventListener("resize", soon);
    };
  }, [wide]);

  const shown = held ?? cue?.tool;

  // Mark the cue in the text, and tell the tool which part of its story the text has reached.
  useEffect(() => {
    if (!wide || !cue) return;
    const cues = article.current?.querySelectorAll<HTMLElement>("[data-cue]") ?? [];
    cues.forEach((el, i) => el.toggleAttribute("data-active", i === cue.index));
    if (cue.value === undefined) return;
    const holder = pane?.querySelector<HTMLElement>(`[data-holder="${cue.tool}"]`);
    if (!holder) return;
    holder.dataset.value = cue.value;
    holder.dispatchEvent(new CustomEvent("cue", { detail: cue.value }));
  }, [cue, pane, wide]);

  useEffect(() => {
    if (!filled) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setFilled(false);
    document.documentElement.style.overflow = "hidden";
    addEventListener("keydown", close);
    return () => {
      document.documentElement.style.overflow = "";
      removeEventListener("keydown", close);
    };
  }, [filled]);

  const hold = useCallback((tool: string | undefined) => setHeld(tool), []);
  const screen = useMemo<Screen>(() => ({ wide, pane, shown, cue, held, hold }), [wide, pane, shown, cue, held, hold]);

  return (
    <ScreenContext value={screen}>
      <div data-split className="split:mr-4">
        <div ref={article} className="min-w-0 px-4 pb-32 sm:px-6 split:px-[clamp(1rem,7%,2.5rem)]">
          {children}
        </div>
        <div className="hidden split:block">
          <div className="sticky top-3 h-[calc(100dvh-5.75rem)]">
            <Divider of="text" />
          </div>
        </div>
        <div className="hidden min-w-0 split:block">
          <aside ref={setPane} data-pane aria-label="Screen" className={`glass overflow-hidden rounded-[20px] ${filled ? "fixed inset-3 z-50 !bg-screen" : "sticky top-3 h-[calc(100dvh-5.75rem)]"}`}>
            <div className="absolute right-3 top-2 z-10 flex gap-1.5">
              <ScreenButton label={held ? "Let the screen follow the text again" : "Hold this on screen while you read on"} pressed={held !== undefined} onClick={() => setHeld(held ? undefined : shown)}>
                <path d="M9 3h6l-1 6 3.5 3.5H6.5L10 9 9 3ZM12 12.5V21" />
              </ScreenButton>
              <ScreenButton label={filled ? "Back to the split screen" : "Fill the window"} pressed={filled} onClick={() => setFilled(!filled)}>
                {filled ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
              </ScreenButton>
            </div>
          </aside>
        </div>
      </div>
    </ScreenContext>
  );
}

function ScreenButton({ label, pressed, onClick, children }: { label: string; pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" title={label} aria-label={label} aria-pressed={pressed} onClick={onClick} className={`grid size-9 place-items-center rounded-[10px] border ${pressed ? "border-link bg-link text-link-ink" : "border-line bg-wash text-ink-2 hover:text-ink"}`}>
      <svg viewBox="0 0 24 24" className="size-[1.15rem]" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" aria-hidden>
        {children}
      </svg>
    </button>
  );
}

/** Puts a tool on the screen when the text reaches this point. */
export function OnScreen({ id, name, children }: { id: string; name: string; children: ReactNode }) {
  const screen = useScreen();
  const slot = useRef<HTMLDivElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const cue = useRef<HTMLButtonElement>(null);
  const pane = screen?.wide ? screen.pane : null;
  const on = screen?.shown === id;

  useLayoutEffect(() => {
    const [tool, home] = [holder.current, slot.current];
    if (!pane || !tool || !home) return;
    pane.append(tool);
    return () => home.append(tool);
  }, [pane]);

  function show(e: React.MouseEvent) {
    screen?.hold(undefined);
    // Just past the line, so that a cue close below cannot take the screen instead.
    scrollBy({ top: (cue.current?.getBoundingClientRect().top ?? 0) - innerHeight * (LINE - 0.1), behavior: "smooth" });
    // From the keyboard, go to the tool as well.
    if (e.detail === 0) setTimeout(() => holder.current?.focus({ preventScroll: true }), 500);
  }

  return (
    <div ref={slot} data-slot className="wide">
      {screen && (
        <button ref={cue} type="button" data-cue={id} onClick={show} className="cue">
          <i aria-hidden />
          <span className="sr-only">Show on screen: </span>
          {name}
        </button>
      )}
      <div ref={holder} data-holder={id} data-on={on || undefined} tabIndex={-1} className="outline-none">
        {children}
        {screen?.wide && (
          <button type="button" className="btn sr-only focus:not-sr-only focus:absolute focus:bottom-3 focus:right-3" onClick={() => cue.current?.focus()}>
            Back to the text
          </button>
        )}
      </div>
    </div>
  );
}

/** A stretch of text that brings back a tool, and may move it to one step of its story. */
export function Look({ at, step, children }: { at: string; step?: number; children?: ReactNode }) {
  return (
    <div data-cue={at} data-value={step} className={children ? "look" : "!m-0"}>
      {children}
    </div>
  );
}
