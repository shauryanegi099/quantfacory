"use client";
/**
 * The player every animation shares. A scene supplies panels that draw themselves
 * for a given time t in [0, 1]; this supplies time, story, controls and still frames.
 */
import { useCallback, useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { readInk, type Painter } from "@/lib/engine/draw";
import type { Guess } from "@/lib/guess";
import { setEntry } from "@/lib/storage";
import { useTheme } from "@/lib/theme";
import { useMedia, WIDE } from "@/lib/wide";
import { Rich } from "@/components/lesson/Rich";
import { GuessCard, GuessResult } from "./GuessCard";

export interface PanelSpec {
  id: string;
  /** what the panel shows, for screen readers */
  label: string;
  height: number;
  /** columns out of 12 on a wide screen */
  span?: number;
  draw: (p: Painter, t: number) => void;
  /** plot edges in pixels, when dragging across the panel should move time */
  scrub?: { left: number; right: number };
}

export interface Readout {
  label: string;
  value: string;
  theory?: string;
  /** colour key of the quantity */
  ink?: "drift" | "random" | "theory";
}

export interface StoryStep<P> {
  caption: ReactNode;
  params?: Partial<P>;
  from: number;
  to: number;
  /** a number to guess before this step plays. The answer comes when it ends */
  guess?: Guess;
  predict?: { question: string; options: string[]; answer: number; reveal: string };
}

export interface LegendItem {
  mark: "line" | "cross" | "dash" | "band" | "bar" | "dot";
  ink: "drift" | "random" | "theory" | "ink" | "ink3";
  label: string;
}

interface StageProps<P> {
  name: string;
  description: string;
  initial: P;
  params: P;
  onParams: (p: P) => void;
  steps: StoryStep<P>[];
  panels: PanelSpec[];
  readouts: (t: number) => Readout[];
  legend: LegendItem[];
  controls: ReactNode;
  /** seconds for t to run from 0 to 1 */
  seconds?: number;
  timeName: string;
  timeText: (t: number) => string;
  busy?: boolean;
}

const reducedQuery = "(prefers-reduced-motion: reduce)";
const GAP = 8;
const PAD = 16;

/** Height of the panels as designed, in rows of twelve columns or stacked. */
function naturalHeight(panels: PanelSpec[], sideBySide: boolean): { height: number; rows: number } {
  const rows: number[] = [];
  let used = 12;
  for (const p of panels) {
    const span = sideBySide ? (p.span ?? 12) : 12;
    if (used + span > 12) {
      rows.push(p.height);
      used = span;
    } else {
      rows[rows.length - 1] = Math.max(rows[rows.length - 1], p.height);
      used += span;
    }
  }
  return { height: rows.reduce((t, h) => t + h, 0), rows: rows.length };
}

export function Stage<P extends object>(props: StageProps<P>) {
  const { name, description, initial, onParams, steps, panels, readouts, legend, controls, seconds = 9, timeName, timeText, busy } = props;
  const root = useRef<HTMLElement>(null);
  const id = useId();
  const [mode, setMode] = useState<"story" | "explore">("story");
  const [step, setStep] = useState(0);
  const [t, setT] = useState(steps[0].from);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [choice, setChoice] = useState<number>();
  const [visible, setVisible] = useState(false);
  // undefined: not asked yet. null: skipped.
  const [guessed, setGuessed] = useState<number | null>();
  const [scale, setScale] = useState(1);
  const picture = useRef<HTMLDivElement>(null);
  const reduced = useMedia(reducedQuery);

  const current = steps[step];
  const guessing = mode === "story" && current.guess !== undefined && guessed === undefined;
  const waiting = guessing || (mode === "story" && current.predict !== undefined && choice === undefined);
  const end = mode === "story" ? current.to : 1;

  // Run only while on screen. The first step starts by itself the first time it is seen.
  const started = useRef(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          if (matchMedia(reducedQuery).matches) {
            if (!steps[0].guess && !steps[0].predict) setT(steps[0].to);
          } else setPlaying(true);
        }
      },
      { threshold: 0.35 },
    );
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, [steps]);

  const running = playing && visible && !waiting && !busy;
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      setT((old) => Math.min(old + (dt * speed) / seconds, end));
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [running, speed, seconds, end]);

  const finished = t >= end;

  // On the screen of a split lesson the pictures grow to fill the space they are given.
  const fit = useEffectEvent(() => {
    const box = picture.current;
    if (!box?.closest("[data-pane]") || !matchMedia(WIDE).matches) return setScale(1);
    const { height, rows } = naturalHeight(panels, box.clientWidth >= 576);
    setScale(Math.min(Math.max((box.clientHeight - PAD - GAP * (rows - 1)) / height, 0.4), 2.6));
  });
  useEffect(() => {
    const observer = new ResizeObserver(() => fit());
    if (picture.current) observer.observe(picture.current);
    return () => observer.disconnect();
  }, []);

  function openStep(i: number) {
    setStep(i);
    setChoice(undefined);
    setGuessed(undefined);
    const asks = steps[i].predict !== undefined || steps[i].guess !== undefined;
    onParams({ ...initial, ...steps[i].params });
    setT(reduced && !asks ? steps[i].to : steps[i].from);
    setPlaying(!reduced && !asks);
  }

  // The text of a lesson can move the story on.
  const onCue = useEffectEvent((value: string | undefined) => {
    const i = Number(value);
    if (value === undefined || !steps[i] || (i === step && mode === "story")) return;
    setMode("story");
    openStep(i);
  });
  useEffect(() => {
    const holder = root.current?.closest<HTMLElement>("[data-holder]");
    if (!holder) return;
    const listen = (e: Event) => onCue((e as CustomEvent<string>).detail);
    const frame = requestAnimationFrame(() => onCue(holder.dataset.value));
    holder.addEventListener("cue", listen);
    return () => {
      cancelAnimationFrame(frame);
      holder.removeEventListener("cue", listen);
    };
  }, []);

  function lock(value: number | null) {
    setGuessed(value);
    if (value !== null && current.guess) setEntry("guesses", `${name}/${step + 1}`, { guess: value, truth: current.guess.truth });
    if (reduced) setT(current.to);
    else setPlaying(true);
  }

  function answer(i: number) {
    setChoice(i);
    if (reduced) setT(current.to);
    else setPlaying(true);
  }

  function togglePlay() {
    if (reduced) {
      // Still frames: each press moves on by a fifth of the way.
      const from = mode === "story" ? current.from : 0;
      setT(finished ? from : Math.min(t + (end - from) / 5, end));
      return;
    }
    if (finished) {
      setT(mode === "story" ? current.from : 0);
      setPlaying(true);
    } else setPlaying(!playing);
  }

  const scrubTo = useCallback((v: number) => {
    setPlaying(false);
    setT(Math.min(Math.max(v, 0), 1));
  }, []);

  function onKey(e: React.KeyboardEvent) {
    const tag = (e.target as HTMLElement).tagName;
    if (waiting || tag === "SELECT" || (tag === "BUTTON" && (e.key === " " || e.key === "Enter"))) return;
    if (e.key === " ") togglePlay();
    else if (e.key === "." || e.key === ",") scrubTo(t + (e.key === "." ? 0.01 : -0.01));
    else return;
    e.preventDefault();
  }

  const isPlaying = playing && !finished && !waiting;
  const answered = mode === "story" && current.guess && typeof guessed === "number" ? guessed : undefined;
  return (
    <figure ref={root} aria-label={name} onKeyDown={onKey} data-stage={name} data-guessing={guessing || undefined} className="wide tool @container my-10 glass rounded-2xl font-sans">
      <div className="tool-head flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-2.5 @lg:px-5">
        <figcaption className="mr-auto text-[1.02rem] font-semibold">{name}</figcaption>
        <div role="group" aria-label="Mode" className="flex glass rounded-xl p-1 text-[0.92rem]">
          {(["story", "explore"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => {
                if (m === mode) return;
                setMode(m);
                if (m === "story") openStep(step);
              }}
              className={`min-h-8 rounded-md px-3.5 ${mode === m ? "bg-sheet font-semibold text-ink" : "text-ink-2"}`}
            >
              {m === "story" ? "Story" : "Explore"}
            </button>
          ))}
        </div>
      </div>

      {mode === "story" ? (
        <div className="border-b border-line px-4 py-4 @lg:px-5" aria-live="polite" data-story>
          {guessing ? (
            <p className="text-[1.02rem] leading-relaxed text-ink-2">Make a guess first. Then the animation shows you.</p>
          ) : waiting && current.predict ? (
            <div>
              <p className="max-w-[44rem] text-[1.04rem] font-semibold leading-snug"><Rich>{current.predict.question}</Rich></p>
              <div className="mt-3 flex flex-wrap gap-2 split:justify-center">
                {current.predict.options.map((o, i) => (
                  <button key={o} type="button" className="btn" onClick={() => answer(i)}>
                    {o}
                  </button>
                ))}
              </div>
            </div>
          ) : answered !== undefined && current.guess && finished ? (
            <>
              <GuessResult guess={current.guess} value={answered} />
              <details className="mt-2 max-w-[46rem] text-[0.98rem] leading-relaxed">
                <summary className="w-fit py-1 text-link">What the picture showed</summary>
                <p className="mt-1.5 text-ink-2">{current.caption}</p>
              </details>
            </>
          ) : (
            <div className="max-w-[46rem] text-[1.04rem] leading-relaxed text-ink">
              {choice !== undefined && current.predict && (
                <p className="mb-1 font-semibold">
                  {choice === current.predict.answer ? "Yes. " : `Not this time: ${current.predict.options[current.predict.answer]}. `}
                  <span className="font-normal"><Rich>{current.predict.reveal}</Rich></span>
                </p>
              )}
              <p>{current.caption}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="grid gap-x-7 gap-y-4 border-b border-line px-4 py-4 @lg:grid-cols-2 @lg:px-5 @2xl:grid-cols-3" data-story="controls">
          {controls}
        </div>
      )}

      <div ref={picture} data-panels className={`relative grid gap-x-6 gap-y-2 px-3 pt-4 transition-opacity @lg:px-5 @xl:grid-cols-12 ${busy ? "opacity-50" : ""} ${guessing ? "min-h-[19.5rem]" : ""}`}>
        {panels.map((panel) => (
          <PanelView key={panel.id} panel={panel} scale={scale} t={t} onScrub={panel.scrub ? scrubTo : undefined} />
        ))}
        {guessing && current.guess && (
          <div className="absolute inset-0 z-10 flex justify-center overflow-y-auto bg-[color-mix(in_oklab,var(--screen)_62%,transparent)] backdrop-blur-lg px-5 py-5">
            <GuessCard key={step} guess={current.guess} onLock={lock} />
          </div>
        )}
      </div>

      {/* The picture is blurred during a guess, so its legend would only give the answer away. */}
      <ul data-legend className={`flex flex-wrap gap-x-5 gap-y-1.5 px-4 pb-1 pt-2 text-[0.88rem] text-ink-2 @lg:px-5 ${guessing ? "invisible" : ""}`}>
        {legend.map((l) => (
          <li key={l.label} className="flex items-center gap-2">
            <Mark mark={l.mark} ink={l.ink} />
            {l.label}
          </li>
        ))}
      </ul>

      <dl className={`mx-4 mt-3 grid grid-cols-1 gap-x-8 gap-y-2 border-t border-line py-3 @lg:mx-5 @lg:grid-cols-2 @2xl:grid-cols-3 ${waiting ? "invisible" : ""}`} data-readouts>
        {readouts(t).map((r) => (
          <div key={r.label} className="min-w-0">
            <dt className="flex items-center gap-2 text-[0.88rem] text-ink-2">
              {r.ink && <Mark mark="bar" ink={r.ink} />}
              {r.label}
            </dt>
            <dd className="flex flex-wrap items-baseline gap-x-2.5 text-[1.16rem] font-semibold tabular-nums">
              {r.value}
              {r.theory !== undefined && <span className="text-[0.92rem] font-normal text-ink-2">theory {r.theory}</span>}
            </dd>
          </div>
        ))}
      </dl>

      <div data-transport className="flex flex-wrap items-center gap-x-3 gap-y-3 border-t border-line px-4 py-2.5 @lg:px-5">
        <button type="button" className="btn min-w-20 justify-center" onClick={togglePlay} disabled={waiting}>
          {reduced ? (finished ? "First still" : "Next still") : isPlaying ? "Pause" : finished ? "Replay" : "Play"}
        </button>
        <label htmlFor={`${id}-time`} className="sr-only">
          {timeName}
        </label>
        <input
          id={`${id}-time`}
          data-time
          type="range"
          min={0}
          max={1}
          step={0.002}
          value={t}
          disabled={waiting}
          aria-valuetext={timeText(t)}
          onChange={(e) => scrubTo(Number(e.target.value))}
          className="h-9 min-w-24 flex-1 accent-link"
        />
        <output className="text-right text-[0.92rem] tabular-nums text-ink-2 @lg:min-w-28">{timeText(t)}</output>
        {!reduced && (
          <label className="text-[0.92rem] text-ink-2">
            <span className="sr-only">Speed</span>
            <select className="field" value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
              {[0.25, 0.5, 1, 2].map((s) => (
                <option key={s} value={s}>
                  {s}×
                </option>
              ))}
            </select>
          </label>
        )}
        {mode === "story" && steps.length > 1 && (
          <div className="ml-auto flex items-center gap-2">
            <span className="mr-1 text-[0.92rem] tabular-nums text-ink-2">
              {step + 1} of {steps.length}
            </span>
            <button type="button" className="btn" disabled={step === 0} onClick={() => openStep(step - 1)}>
              Back
            </button>
            {step < steps.length - 1 ? (
              <button type="button" className="btn btn-main" disabled={waiting} onClick={() => openStep(step + 1)}>
                Next
              </button>
            ) : (
              <button type="button" className="btn btn-main" disabled={waiting} onClick={() => setMode("explore")}>
                Explore
              </button>
            )}
          </div>
        )}
      </div>

      <details data-words className="border-t border-line px-4 py-2.5 text-[0.94rem] @lg:px-5">
        <summary className="text-ink-2">Describe this animation in words</summary>
        <p className="mt-2 max-w-[46rem] leading-relaxed">{description}</p>
        <p className="mt-2 text-ink-2">Keys: space plays and pauses, comma and full stop move one step. Drag across a time chart to move through it.</p>
      </details>
    </figure>
  );
}

const INKS = { drift: "bg-drift", random: "bg-random", theory: "bg-theory", ink: "bg-ink", ink3: "bg-ink-3" } as const;

export function Mark({ mark, ink }: { mark: LegendItem["mark"]; ink: LegendItem["ink"] }) {
  if (mark === "dash")
    return (
      <span aria-hidden className="flex w-5 gap-1">
        <i className={`h-0.5 flex-1 ${INKS[ink]}`} />
        <i className={`h-0.5 flex-1 ${INKS[ink]}`} />
      </span>
    );
  if (mark === "cross") return <span aria-hidden className="font-semibold leading-none">×</span>;
  const shape = { line: "h-0.5 w-5", band: "h-3 w-5 rounded-sm opacity-25", bar: "h-3 w-3 rounded-sm", dot: "size-2 rounded-full" }[mark];
  return <i aria-hidden className={`${shape} ${INKS[ink]} shrink-0`} />;
}

export function PanelView({ panel, t, scale = 1, onScrub }: { panel: PanelSpec; t: number; scale?: number; onScrub?: (v: number) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const layers = useRef(new Map<string, HTMLCanvasElement>());
  const [width, setWidth] = useState(0);
  const [fonts, setFonts] = useState(false);
  const theme = useTheme();
  const { draw, scrub, span = 12 } = panel;
  const height = Math.round(panel.height * scale);

  useEffect(() => {
    const el = canvas.current?.parentElement;
    if (!el) return;
    const observer = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    observer.observe(el);
    document.fonts.ready.then(() => setFonts(true));
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    layers.current.clear();
  }, [draw, theme, width, height, fonts]);

  useLayoutEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx || !width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (el.width !== width * dpr || el.height !== height * dpr) {
      el.width = width * dpr;
      el.height = height * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const layer: Painter["layer"] = (key, paint, clipRight = width) => {
      let image = layers.current.get(key);
      if (!image) {
        image = document.createElement("canvas");
        image.width = width * dpr;
        image.height = height * dpr;
        const c = image.getContext("2d");
        if (!c) return;
        c.scale(dpr, dpr);
        paint(c);
        layers.current.set(key, image);
      }
      const w = Math.round(Math.max(clipRight, 0) * dpr);
      if (w > 0) ctx.drawImage(image, 0, 0, w, image.height, 0, 0, w / dpr, height);
    };
    // What one frame sets, such as transparency or dashes, must not reach the next.
    ctx.save();
    draw({ ctx, w: width, h: height, ink: readInk(el), layer }, t);
    ctx.restore();
  }, [draw, t, width, height, theme, fonts]);

  const move = (e: React.PointerEvent) => {
    if (!onScrub || !scrub || !(e.buttons & 1)) return;
    const x = e.clientX - e.currentTarget.getBoundingClientRect().left;
    onScrub((x - scrub.left) / (width - scrub.right - scrub.left));
  };

  return (
    <div className="min-w-0 @xl:col-[span_var(--span)]" style={{ "--span": span } as React.CSSProperties}>
      <canvas
        ref={canvas}
        role="img"
        aria-label={panel.label}
        style={{ height, touchAction: onScrub ? "pan-y" : undefined }}
        className={`block w-full ${onScrub ? "cursor-ew-resize" : ""}`}
        onPointerDown={(e) => {
          if (onScrub) e.currentTarget.setPointerCapture(e.pointerId);
          move(e);
        }}
        onPointerMove={move}
      />
    </div>
  );
}
