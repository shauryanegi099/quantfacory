"use client";
import { useMemo, useState } from "react";
import { Choice, NewPaths, Slider, Toggle } from "@/components/engine/Controls";
import { Stage, type PanelSpec, type StoryStep } from "@/components/engine/Stage";
import { Plot, type Painter } from "@/lib/engine/draw";
import { ITO_FUNCTIONS, itoTerms } from "@/lib/engine/sims";
import { int, num } from "@/lib/format";

interface Params {
  fn: string;
  /** log2 of the number of steps */
  level: number;
  second: boolean;
  seed: number;
}

const INITIAL: Params = { fn: "square", level: 5, second: true, seed: 12 };
const LEFT = 44;
const RIGHT = 14;
const LABELS: Record<string, { f: string; first: string; second: string; missing: string }> = {
  square: { f: "B²", first: "2B ΔB", second: "(ΔB)²", missing: "t" },
  exp: { f: "e^B", first: "e^B ΔB", second: "½e^B (ΔB)²", missing: "½∫e^B dt" },
  sin: { f: "sin B", first: "cos B ΔB", second: "−½ sin B (ΔB)²", missing: "−½∫sin B dt" },
};

const STEPS: StoryStep<Params>[] = [
  {
    from: 0,
    to: 1,
    guess: {
      question: "Each small change in B² has a tiny piece, (ΔB)². Add up all those tiny pieces from time 0 to time 1. What is the total, roughly?",
      min: 0,
      max: 5,
      step: 0.1,
      start: 0,
      truth: 1,
      format: (v) => num(v, 1),
      why: "Tiny pieces, but many of them and all positive. On this path, with 32 steps, they come to 0.92.",
    },
    caption: "A Brownian path B moves, and we follow its square, B². Each small change in B² is two pieces: 2B ΔB in orange and (ΔB)² in blue. Added together, the dashed line rebuilds B² exactly.",
  },
  {
    from: 0,
    to: 1,
    params: { second: false, level: 8 },
    predict: {
      question: "Ordinary calculus drops (ΔB)², because the square of a tiny number is tinier still. With 256 tiny steps, does the rebuilt line still follow B²?",
      options: ["Yes, the error is too small to see", "No, it falls steadily behind"],
      answer: 1,
      reveal: "Each square is tiny, but there are many of them and every one is positive.",
    },
    caption: "The shaded gap is everything the first-order term misses. It does not wobble around zero. It climbs.",
  },
  { from: 0, to: 1, params: { second: false, level: 12 }, caption: "Taking smaller steps does not close the gap. It makes it cleaner: with 4,096 steps the missing amount hugs the straight line t. So d(B²) = 2B dB + dt. That dt is Itô's extra term." },
  { from: 0, to: 1, params: { fn: "exp", second: false, level: 12 }, caption: "Try another function, e^B. The missing amount is now ½∫e^B dt: half the curvature, added up over time. That is Itô's lemma for any smooth f." },
];

export function ItoLemma() {
  const [params, setParams] = useState(INITIAL);
  const { fn: fnId, level, second, seed } = params;
  const steps = 2 ** level;
  const label = LABELS[fnId];

  const terms = useMemo(() => itoTerms(ITO_FUNCTIONS.find((f) => f.id === fnId) ?? ITO_FUNCTIONS[0], steps, 1, seed), [fnId, steps, seed]);

  const view = useMemo(() => {
    const start = terms.actual[0];
    const times = Float64Array.from(terms.path, (_, i) => i / steps);
    const rebuilt = terms.first.map((v, i) => start + v + (second ? terms.second[i] : 0));
    const range = (...arrays: Float64Array[]): [number, number] => {
      let lo = 0;
      let hi = 0;
      for (const a of arrays) for (const v of a) [lo, hi] = [Math.min(lo, v), Math.max(hi, v)];
      const pad = 0.08 * (hi - lo);
      return [lo - pad, hi + pad];
    };
    return { times, rebuilt, top: range(terms.actual, terms.first.map((v) => v + start), rebuilt), parts: range(terms.first, terms.second, terms.limit) };
  }, [terms, second, steps]);

  const at = (t: number) => Math.min(Math.floor(t * steps + 1e-9), steps);

  const panels = useMemo<PanelSpec[]>(() => {
    const index = (t: number) => Math.min(Math.floor(t * steps + 1e-9), steps);
    const x = { min: 0, max: 1, label: "Time" };
    const main = (p: Painter, t: number) => {
      const plot = new Plot(p, x, { min: view.top[0], max: view.top[1], label: `${label.f}, and the line rebuilt from its pieces` }, { left: LEFT, right: RIGHT });
      plot.axes();
      const i = index(t);
      const cut = view.times.subarray(0, i + 1);
      if (!second) plot.band(cut, view.rebuilt.subarray(0, i + 1), terms.actual.subarray(0, i + 1), p.ink.drift, 0.22);
      plot.line(view.times, terms.actual, { color: p.ink.ink, width: 2, count: i + 1 });
      plot.line(view.times, view.rebuilt, { color: p.ink.random, width: 2.25, dash: [7, 4], count: i + 1 });
      plot.dot(view.times[i], terms.actual[i], p.ink.ink);
      plot.dot(view.times[i], view.rebuilt[i], p.ink.random);
      const gap = terms.actual[i] - view.rebuilt[i];
      if (!second && i > steps * 0.25) {
        const y = (plot.y(terms.actual[i]) + plot.y(view.rebuilt[i])) / 2;
        plot.text(`missing ${num(gap)}`, plot.x(view.times[i]) - 10, y + 4, { align: "right" });
      }
    };
    const parts = (p: Painter, t: number) => {
      const plot = new Plot(p, x, { min: view.parts[0], max: view.parts[1], label: "The pieces, added up so far" }, { left: LEFT, right: RIGHT });
      plot.axes();
      const count = index(t) + 1;
      plot.line(view.times, terms.first, { color: p.ink.random, count });
      plot.line(view.times, terms.second, { color: p.ink.drift, count, alpha: second ? 1 : 0.55 });
      plot.line(view.times, terms.limit, { color: p.ink.theory, dash: [6, 4], width: 1.75, count });
      plot.dot(view.times[count - 1], terms.first[count - 1], p.ink.random);
      plot.dot(view.times[count - 1], terms.second[count - 1], p.ink.drift);
    };
    const scrub = { left: LEFT, right: RIGHT };
    return [
      { id: "main", span: 7, height: 360, label: "The function of the path and its reconstruction", draw: main, scrub },
      { id: "parts", span: 5, height: 360, label: "Running totals of the first- and second-order pieces", draw: parts, scrub },
    ];
  }, [terms, view, label, second, steps]);

  return (
    <Stage
      name="Itô's lemma, term by term"
      description="The square of a random path is rebuilt from two kinds of small piece. With both pieces the rebuilt line lies on top of the true one. With the squared piece switched off, the rebuilt line falls steadily behind, and the gap is almost exactly the time elapsed, however small the steps are."
      initial={INITIAL}
      params={params}
      onParams={setParams}
      steps={STEPS}
      panels={panels}
      seconds={9}
      timeName="Time"
      timeText={(t) => `time ${num(t)}`}
      readouts={(t) => {
        const i = at(t);
        const missing = terms.actual[i] - terms.actual[0] - terms.first[i];
        return [
          { label: "First-order pieces", value: num(terms.first[i], 3), ink: "random" },
          { label: `Second-order pieces: what the first order misses`, value: num(missing, 3), theory: `${label.missing} = ${num(terms.limit[i], 3)}`, ink: "drift" },
          { label: "Rebuilt minus true", value: num(view.rebuilt[i] - terms.actual[i], 3), theory: second ? "0 in the limit" : undefined },
        ];
      }}
      legend={[
        { mark: "line", ink: "ink", label: `True ${label.f}` },
        { mark: "dash", ink: "random", label: second ? "Rebuilt from both pieces" : "Rebuilt from the first-order piece only" },
        { mark: "line", ink: "random", label: `Sum of ${label.first}` },
        { mark: "line", ink: "drift", label: `Sum of ${label.second}` },
        { mark: "dash", ink: "theory", label: `Its limit, ${label.missing}` },
      ]}
      controls={
        <>
          <Choice label="Function f(B)" value={fnId} options={ITO_FUNCTIONS.map((f) => ({ value: f.id, label: LABELS[f.id].f }))} onChange={(v) => setParams({ ...params, fn: v })} />
          <Slider label="Number of steps" value={level} min={3} max={12} text={int(steps)} onChange={(v) => setParams({ ...params, level: v })} />
          <Toggle label="Include the second-order piece" checked={second} onChange={(v) => setParams({ ...params, second: v })} />
          <NewPaths seed={seed} onSeed={(s) => setParams({ ...params, seed: s })} />
        </>
      }
    />
  );
}
