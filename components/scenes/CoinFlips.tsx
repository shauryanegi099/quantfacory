"use client";
import { useMemo, useState } from "react";
import { NewPaths, Slider } from "@/components/engine/Controls";
import { Stage, type PanelSpec, type StoryStep } from "@/components/engine/Stage";
import { Plot, type Painter } from "@/lib/engine/draw";
import { CoinWalks } from "@/lib/engine/sims";
import { int, num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { mean, variance } from "@/lib/quant/stats";

interface Params {
  flips: number;
  shown: number;
  seed: number;
}

const WALKS = 3000;
const Y = 3.4;
const LEFT = 40;
const RIGHT = 12;
const INITIAL: Params = { flips: 10, shown: 60, seed: 2 };

const STEPS: StoryStep<Params>[] = [
  {
    from: 0,
    to: 1,
    guess: {
      question: "Heads is one step up, tails is one step down. After 100 flips, how many steps from the start are you, on average?",
      min: 0,
      max: 100,
      start: 25,
      truth: 8,
      format: int,
      why: "Most steps cancel. The distance grows only like √n, and that is why the picture divides by √n.",
    },
    caption: "Heads goes up, tails goes down. Ten flips squeezed into one unit of time, each step 1/√10 high. You can see every single flip, and only eleven end points are possible.",
  },
  {
    from: 0,
    to: 1,
    params: { flips: 100 },
    predict: {
      question: "Now 100 flips in the same time, with each step shrunk to 1/√100. What happens to the spread of the end points?",
      options: ["It gets wider", "It stays the same", "It gets narrower"],
      answer: 1,
      reveal: "Ten times more steps, each with ten times less variance, gives the same total variance: 1.",
    },
    caption: "The shape of the end points fills in, but its width does not move. That is what dividing by √n does.",
  },
  { from: 0, to: 1, params: { flips: 10_000 }, caption: "With 10,000 flips you can no longer see the coin. The path looks like Brownian motion, and the end points follow the normal curve. Any fair game with small independent steps leads to the same place." },
  { from: 0.05, to: 1, params: { flips: 10_000, shown: 200 }, caption: "Watch the histogram as time passes. At time t its variance is t, so the cloud widens like √t: fast at first, then slowly." },
];

/** Histogram bins that line up with the end points a walk of k flips can reach. */
function lattice(k: number, n: number) {
  const gap = 2 / Math.sqrt(n);
  const per = Math.max(1, Math.round(0.2 / gap));
  const width = gap * per;
  const parity = (k % 2) / Math.sqrt(n);
  const start = parity - gap / 2 - Math.ceil((Y + 1) / width) * width;
  return { width, start, bins: Math.ceil((2 * (Y + 1)) / width) + 1 };
}

export function CoinFlips() {
  const [params, setParams] = useState(INITIAL);
  const { flips, shown, seed } = params;
  const coins = useMemo(() => new CoinWalks(WALKS, 10_000, seed), [seed]);

  const endpoints = useMemo(
    () => (t: number) => {
      const k = Math.round(flips * t);
      return { k, at: k / flips, values: Float64Array.from({ length: WALKS }, (_, w) => coins.position(w, k) / Math.sqrt(flips)) };
    },
    [coins, flips],
  );

  const panels = useMemo<PanelSpec[]>(() => {
    const paths = (p: Painter, t: number) => {
      const plot = new Plot(p, { min: 0, max: 1, label: "Time" }, { min: -Y, max: Y, ticks: [-3, -2, -1, 0, 1, 2, 3], label: "Position" }, { left: LEFT, right: RIGHT });
      plot.axes();
      const points = Math.min(flips, 600);
      const times = Float64Array.from({ length: points + 1 }, (_, i) => i / points);
      p.layer(
        "paths",
        (ctx) => {
          for (let w = 1; w < shown; w++) plot.line(times, times.map((s) => coins.scaled(w, flips, s)), { color: p.ink.random, width: 1, alpha: Math.max(0.14, 12 / shown) }, ctx);
          plot.line(times, times.map((s) => coins.scaled(0, flips, s)), { color: p.ink.random, width: 2 }, ctx);
        },
        plot.x(t),
      );
      const s = Float64Array.from({ length: 60 }, (_, i) => ((i / 59) * t) ** 1);
      if (t > 0) for (const sign of [-1, 1]) plot.line(s, s.map((v) => sign * 1.96 * Math.sqrt(v)), { color: p.ink.theory, width: 1.75 });
      plot.dot(t, coins.scaled(0, flips, t), p.ink.random);
    };

    const histogram = (p: Painter, t: number) => {
      const { k, at, values } = endpoints(t);
      const { width, start, bins } = lattice(k, flips);
      const counts = new Float64Array(bins);
      for (const v of values) counts[Math.floor((v - start) / width)]++;
      const density = counts.map((c) => c / WALKS / width);
      const top = Math.max(0.55, Math.min(Math.max(...density) * 1.08, 1.6));
      const plot = new Plot(p, { min: 0, max: top, label: "Density", format: (v) => num(v, 1) }, { min: -Y, max: Y, label: `${int(WALKS)} walks now` }, { left: 12, right: 14 });
      plot.axes({ yTicks: false });
      plot.clip(() => {
        p.ctx.fillStyle = p.ink.random;
        density.forEach((f, i) => {
          if (!f) return;
          const y1 = plot.y(start + (i + 1) * width);
          const y0 = plot.y(start + i * width);
          p.ctx.fillRect(plot.box.left, y1 + 1, plot.x(f) - plot.box.left, Math.max(y0 - y1 - 2, 1));
        });
        if (at > 0) {
          const ys = Float64Array.from({ length: 140 }, (_, i) => -Y + (2 * Y * i) / 139);
          plot.line(ys.map((y) => normPdf(y / Math.sqrt(at)) / Math.sqrt(at)), ys, { color: p.ink.theory, width: 2 });
        }
      });
    };
    return [
      { id: "paths", span: 8, height: 380, label: "Rescaled coin-flip walks against time", draw: paths, scrub: { left: LEFT, right: RIGHT } },
      { id: "histogram", span: 4, height: 380, label: "Histogram of where the walks are, with the normal curve", draw: histogram },
    ];
  }, [coins, endpoints, flips, shown]);

  return (
    <Stage
      name="Coin flips become Brownian motion"
      description="Many zig-zag paths start at zero and spread out to the right. Each is a walk made of coin flips, with steps shrunk so that the total variance at time one is one. As the number of flips rises from ten to ten thousand, the zig-zags become too fine to see and the histogram of end points fills in to a bell curve."
      initial={INITIAL}
      params={params}
      onParams={setParams}
      steps={STEPS}
      panels={panels}
      seconds={7}
      timeName="Time"
      timeText={(t) => `time ${num(t)}`}
      readouts={(t) => {
        const { at, values } = endpoints(t);
        return [
          { label: "Variance of the walks now", value: num(variance(values), 3), theory: `t = ${num(at, 3)}`, ink: "random" },
          { label: "Average position", value: num(mean(values), 3), theory: "0", ink: "random" },
          { label: "Within ±1.96√t", value: at > 0 ? pct(values.filter((v) => Math.abs(v) <= 1.96 * Math.sqrt(at)).length / WALKS, 1) : "–", theory: "95% as n grows", ink: "theory" },
        ];
      }}
      legend={[
        { mark: "line", ink: "random", label: "Rescaled walks" },
        { mark: "line", ink: "theory", label: "±1.96√t, and the normal curve" },
      ]}
      controls={
        <>
          <Slider label="Coin flips per unit of time" value={Math.log10(flips)} min={1} max={4} step={0.05} text={int(flips)} onChange={(v) => setParams({ ...params, flips: Math.round(10 ** v) })} />
          <Slider label="Walks drawn" value={shown} min={1} max={300} onChange={(v) => setParams({ ...params, shown: v })} />
          <NewPaths seed={seed} onSeed={(s) => setParams({ ...params, seed: s })} />
        </>
      }
    />
  );
}
