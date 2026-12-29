"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Choice, NewPaths, Slider } from "@/components/engine/Controls";
import { Stage, type PanelSpec, type StoryStep } from "@/components/engine/Stage";
import { Plot, type Painter } from "@/lib/engine/draw";
import type { Averages, AveragesSpec } from "@/lib/engine/sims";
import { int, num, pct } from "@/lib/format";
import { DISTRIBUTIONS, distribution } from "@/lib/quant/distributions";
import { quantile, std } from "@/lib/quant/stats";

/** Vertical window for each distribution, wide enough to see the paths arrive. */
const VIEW: Record<string, [number, number]> = { insurance: [0, 10_000], die: [1, 6], normal: [-2, 2], exponential: [0, 3], cauchy: [-10, 10] };
const LEFT = 52;
const RIGHT = 14;

/** Runs the simulation in a worker and keeps the last picture until the next is ready. */
function useAverages(spec: AveragesSpec) {
  const worker = useRef<Worker>(null);
  const request = useRef(0);
  const [result, setResult] = useState<{ spec: AveragesSpec; data: Averages }>();
  useEffect(() => {
    const w = new Worker(new URL("../../lib/engine/sim.worker.ts", import.meta.url), { type: "module" });
    worker.current = w;
    return () => w.terminate();
  }, []);
  const { dist, paths, n, seed } = spec;
  useEffect(() => {
    const w = worker.current;
    if (!w) return;
    const id = ++request.current;
    const asked = { dist, paths, n, seed };
    w.onmessage = (e: MessageEvent<{ id: number; result: Averages }>) => {
      if (e.data.id === request.current) setResult({ spec: asked, data: e.data.result });
    };
    w.postMessage({ id, spec: asked });
  }, [dist, paths, n, seed]);
  const shown = result?.spec;
  const busy = !shown || shown.dist !== dist || shown.paths !== paths || shown.n !== n || shown.seed !== seed;
  return { result, busy };
}

const INITIAL: AveragesSpec = { dist: "insurance", paths: 40, n: 10_000, seed: 7 };

const STEPS: StoryStep<AveragesSpec>[] = [
  {
    from: 0,
    to: 0.5,
    guess: {
      question: "Forty insurers each average their first 100 policies. The expected cost is 2,000. How many of the forty are still more than 500 away from it?",
      min: 0,
      max: 40,
      start: 5,
      truth: 20,
      format: int,
      why: "That is the number to expect. With 100 policies the typical error is 872, so missing by 500 is ordinary.",
    },
    caption: "Each orange line is one insurer adding up its policies, one at a time, and dividing by how many it has. With a handful of policies the average is wild: one crash moves it by thousands.",
  },
  {
    from: 0.5,
    to: 1,
    predict: {
      question: "At 100 policies the typical error is about 872. How many policies would bring it down to about 87, ten times smaller?",
      options: ["1,000", "10,000", "1,000,000"],
      answer: 1,
      reveal: "The error shrinks with the square root of n, so ten times less error needs a hundred times more policies.",
    },
    caption: "Watch the lines close in on 2,000, the expected cost. Nobody told them where to go.",
  },
  {
    from: 0,
    to: 1,
    params: { paths: 500 },
    caption: "Now 500 insurers. The green funnel is ±1.96σ/√n around the true mean. From about 1,000 policies onward, close to 95% of the lines sit inside it, as the central limit theorem predicts.",
  },
  {
    from: 0,
    to: 1,
    params: { dist: "cauchy", paths: 60 },
    predict: {
      question: "These draws come from the Cauchy distribution, which has no mean. Will their averages settle down too?",
      options: ["Yes, only more slowly", "No, never"],
      answer: 1,
      reveal: "One enormous draw can undo thousands of ordinary ones.",
    },
    caption: "The averages keep jumping however long you wait. The middle half of them is just as spread out after 10,000 draws as after one. The law of large numbers needs a finite mean.",
  },
];

export function RunningAverages() {
  const [params, setParams] = useState(INITIAL);
  const { result, busy } = useAverages(params);
  const set = (change: Partial<AveragesSpec>) => setParams({ ...params, ...change });

  const view = useMemo(() => {
    if (!result) return undefined;
    const { spec, data } = result;
    const d = distribution(spec.dist);
    const [min, max] = VIEW[d.id];
    const hasFunnel = Number.isFinite(d.sd);
    const sizeAt = (t: number) => {
      const m = spec.n ** t;
      let i = data.sizes.length - 1;
      while (i > 0 && data.sizes[i] > m * 1.0001) i--;
      return i;
    };
    const column = (i: number) => Float64Array.from({ length: data.paths }, (_, p) => data.values[p * data.sizes.length + i]);
    const width = hasFunnel ? Float64Array.from(data.sizes, (m) => (1.96 * d.sd) / Math.sqrt(m)) : undefined;
    return { spec, data, d, min, max, sizeAt, column, width };
  }, [result]);

  const panels = useMemo<PanelSpec[]>(() => {
    const paths = (p: Painter, t: number) => {
      if (!view) return;
      const { data, spec, d, min, max, width } = view;
      const plot = new Plot(p, { min: 1, max: spec.n, log: true, label: "Number of draws averaged (log scale)", format: int }, { min, max, label: "Running average" }, { left: LEFT, right: RIGHT });
      plot.axes();
      const now = plot.x(spec.n ** t);
      if (width)
        plot.clip(() => {
          plot.band(data.sizes, width.map((v) => d.mean - v), width.map((v) => d.mean + v), p.ink.theory, 0.16);
        });
      const alpha = Math.max(0.2, Math.min(0.75, 24 / data.paths));
      p.layer(
        "paths",
        (ctx) => {
          ctx.beginPath();
          ctx.rect(plot.box.left, plot.box.top, plot.box.right - plot.box.left, plot.box.bottom - plot.box.top);
          ctx.clip();
          const m = data.sizes.length;
          for (let i = 0; i < data.paths; i++) plot.line(data.sizes, data.values.subarray(i * m, (i + 1) * m), { color: p.ink.random, width: 1.2, alpha }, ctx);
        },
        now,
      );
      plot.clip(() => {
        if (width) {
          for (const sign of [-1, 1]) plot.line(data.sizes, width.map((v) => d.mean + sign * v), { color: p.ink.theory, width: 1.75 });
          plot.line([1, spec.n], [d.mean, d.mean], { color: p.ink.theory, width: 1.75, dash: [6, 4] });
        }
      });
      p.ctx.fillStyle = p.ink.ink3;
      p.ctx.fillRect(now, plot.box.top, 1, plot.box.bottom - plot.box.top);
      if (width) plot.text(`true mean ${d.format(d.mean)}`, plot.box.right, plot.y(d.mean) - 7, { align: "right" });
    };

    const histogram = (p: Painter, t: number) => {
      if (!view) return;
      const { d, min, max, sizeAt, column, data } = view;
      const bins = 40;
      const counts = new Float64Array(bins);
      for (const v of column(sizeAt(t))) {
        const b = Math.floor(((v - min) / (max - min)) * bins);
        if (b >= 0 && b < bins) counts[b]++;
      }
      const share = counts.map((c) => c / data.paths);
      const top = Math.max(0.2, ...share);
      const plot = new Plot(p, { min: 0, max: top, label: "Share of the lines", format: (v) => pct(v, 0) }, { min, max, label: "Where they are now" }, { left: 12, right: 14 });
      plot.axes({ yTicks: false });
      const h = (plot.box.bottom - plot.box.top) / bins;
      p.ctx.fillStyle = p.ink.random;
      share.forEach((s, i) => {
        if (s > 0) p.ctx.fillRect(plot.box.left, plot.box.bottom - (i + 1) * h + 1, plot.x(s) - plot.box.left, Math.max(h - 2, 1));
      });
      if (Number.isFinite(d.mean)) {
        const y = plot.y(d.mean);
        plot.line([0, top], [d.mean, d.mean], { color: p.ink.theory, width: 1.75, dash: [6, 4] });
        if (y > plot.box.top) plot.text("true mean", plot.box.right, y - 7, { align: "right" });
      }
    };

    return [
      { id: "paths", span: 8, height: 380, label: "Running averages against the number of draws", draw: paths, scrub: { left: LEFT, right: RIGHT } },
      { id: "histogram", span: 4, height: 380, label: "How the averages are spread out at the chosen number of draws", draw: histogram },
    ];
  }, [view]);

  const readouts = (t: number) => {
    if (!view) return [{ label: "Simulation", value: "Drawing paths" }];
    const { d, sizeAt, column, data } = view;
    const i = sizeAt(t);
    const m = data.sizes[i];
    const now = column(i);
    if (!Number.isFinite(d.sd)) {
      const spread = quantile(now, 0.75) - quantile(now, 0.25);
      return [
        { label: "Draws averaged", value: int(m) },
        { label: "Width of the middle half", value: num(spread), theory: "2.00 at every n", ink: "random" as const },
        { label: "Largest average on screen or off", value: num(Math.max(...now.map(Math.abs)), 0), ink: "random" as const },
      ];
    }
    const se = d.sd / Math.sqrt(m);
    const inside = now.reduce((c, v) => c + (Math.abs(v - d.mean) <= 1.96 * se ? 1 : 0), 0) / now.length;
    return [
      { label: "Draws averaged", value: int(m) },
      { label: "Spread of the averages", value: d.format(std(now)), theory: `σ/√n = ${d.format(se)}`, ink: "random" as const },
      { label: "Inside the funnel", value: pct(inside, 0), theory: "95% once n is large", ink: "theory" as const },
    ];
  };

  const cauchy = params.dist === "cauchy";
  return (
    <Stage
      name="Running averages"
      description="Many lines start on the left, scattered widely. Each is the running average of random draws. As the number of draws grows to the right, the lines squeeze towards the true mean inside a narrowing funnel whose width is 1.96 times sigma over the square root of n. For the Cauchy distribution there is no mean and no funnel, and the lines keep jumping for ever."
      initial={INITIAL}
      params={params}
      onParams={setParams}
      steps={STEPS}
      panels={panels}
      readouts={readouts}
      busy={busy}
      seconds={9}
      timeName="Number of draws"
      timeText={(t) => `n = ${int(view ? view.data.sizes[view.sizeAt(t)] : params.n ** t)}`}
      legend={[
        { mark: "line", ink: "random", label: "One running average" },
        ...(cauchy ? [] : ([{ mark: "band", ink: "theory", label: "±1.96σ/√n around the mean" }, { mark: "dash", ink: "theory", label: "True mean" }] as const)),
      ]}
      controls={
        <>
          <Choice label="Each draw is" value={params.dist} options={DISTRIBUTIONS.map((d) => ({ value: d.id, label: d.name }))} onChange={(dist) => set({ dist })} />
          <Slider label="Number of lines" value={params.paths} min={10} max={500} step={10} onChange={(paths) => set({ paths })} />
          <Slider label="Largest sample" value={Math.log10(params.n)} min={2} max={4} step={0.25} text={int(params.n)} onChange={(v) => set({ n: Math.round(10 ** v) })} />
          <NewPaths seed={params.seed} onSeed={(seed) => set({ seed })} />
          <p className="self-end text-[0.92rem] leading-snug text-ink-2 sm:col-span-2">{distribution(params.dist).draw}.</p>
        </>
      }
    />
  );
}
