"use client";
import { useMemo, useState } from "react";
import { Choice, NewPaths } from "@/components/engine/Controls";
import { Stage, type PanelSpec, type StoryStep } from "@/components/engine/Stage";
import { Plot, type Painter } from "@/lib/engine/draw";
import { brownianPath, partition, variation } from "@/lib/engine/sims";
import { int, num } from "@/lib/format";

interface Params {
  T: "0.5" | "1" | "2";
  seed: number;
}

const MAX = 14;
const POINTS = 2 ** MAX;
const FIRST = 1;
const INITIAL: Params = { T: "1", seed: 4 };
const LEFT = 46;
const RIGHT = 14;
const levelAt = (t: number) => FIRST + (MAX - FIRST) * t;

const STEPS: StoryStep<Params>[] = [
  {
    from: 0,
    to: 0.3,
    guess: {
      question: "Cut one second of a Brownian path into thousands of tiny moves. Square every move and add the squares. What do you get?",
      min: 0,
      max: 5,
      step: 0.1,
      start: 0.1,
      truth: 1,
      format: (v) => num(v, 1),
      why: "The squares add up to the time that passed. The next step shows the total settling there.",
    },
    caption: "Two curves over the same second. For each we cut time into pieces, measure every move, square it, and stack the squares into a bar. The pieces keep halving.",
  },
  {
    from: 0.3,
    to: 1,
    predict: {
      question: "Keep cutting into finer pieces. Every squared move gets smaller. What happens to the two stacks of squares?",
      options: ["Both shrink to zero", "The random one settles at 1, the smooth one shrinks to zero", "Both keep growing"],
      answer: 1,
      reveal: "A Brownian move over a short time h is about √h, so its square is about h, and all the h's add up to the total time.",
    },
    caption: "The smooth curve's squares vanish. The random path's squares settle at the elapsed time, 1. That leftover is quadratic variation, and it is why Itô calculus has an extra term.",
  },
  { from: 0, to: 1, caption: "Now look at total distance travelled, bottom right. The smooth curve's length settles. The random path's grows without limit, like √n: the closer you look, the more road there is." },
];

export function QuadraticVariation() {
  const [params, setParams] = useState(INITIAL);
  const T = Number(params.T);

  const world = useMemo(() => {
    const random = brownianPath(POINTS, T, params.seed);
    const smooth = Float64Array.from({ length: POINTS + 1 }, (_, i) => 0.9 * Math.sin((2 * Math.PI * i) / POINTS));
    const levels = Array.from({ length: (MAX - FIRST) * 8 + 1 }, (_, i) => FIRST + i / 8);
    const history = levels.map((level) => {
      const cuts = partition(level, MAX);
      return { pieces: cuts.length - 1, random: variation(random, cuts), smooth: variation(smooth, cuts) };
    });
    return { random, smooth, history };
  }, [T, params.seed]);

  const panels = useMemo<PanelSpec[]>(() => {
    const curve = (path: Float64Array, ink: "random" | "drift", label: string) => (p: Painter, t: number) => {
      const color = p.ink[ink];
      const barSpace = 92;
      const cuts = partition(levelAt(t), MAX);
      const reach = Math.max(1.2, ...path.map(Math.abs)) * 1.08;
      const plot = new Plot(p, { min: 0, max: T, label: "Time", format: (v) => num(v, v % 1 ? 1 : 0) }, { min: -reach, max: reach, label }, { left: 40, right: barSpace + 24 });
      plot.axes();
      const stride = 16;
      p.layer("curve", (ctx) => {
        const xs = Float64Array.from({ length: POINTS / stride + 1 }, (_, i) => (i * stride * T) / POINTS);
        plot.line(xs, xs.map((_, i) => path[i * stride]), { color, width: 1, alpha: 0.4 }, ctx);
      });
      const xs = cuts.map((c) => (c * T) / POINTS);
      plot.line(xs, cuts.map((c) => path[c]), { color, width: cuts.length > 600 ? 1 : 1.75 });
      if (cuts.length <= 40) cuts.forEach((c, i) => plot.dot(xs[i], path[c], color, 3));

      // The squared moves, stacked. Neighbours are separated by a hairline until they are too thin.
      const top = 1.6 * T;
      const bar = new Plot(p, { min: 0, max: 1, ticks: [] }, { min: 0, max: top, label: undefined }, { left: p.w - barSpace, right: 40, top: 28, bottom: 42 });
      const { ctx } = p;
      ctx.fillStyle = p.ink.wash;
      ctx.fillRect(bar.box.left, bar.box.top, bar.box.right - bar.box.left, bar.box.bottom - bar.box.top);
      let sum = 0;
      ctx.fillStyle = color;
      for (let i = 1; i < cuts.length; i++) {
        const square = (path[cuts[i]] - path[cuts[i - 1]]) ** 2;
        const y0 = bar.y(Math.min(sum, top));
        sum += square;
        const y1 = bar.y(Math.min(sum, top));
        const gap = y0 - y1 > 3 ? 1 : 0;
        ctx.fillRect(bar.box.left, y1, bar.box.right - bar.box.left, Math.max(y0 - y1 - gap, 0));
      }
      const target = Math.round(bar.y(T));
      ctx.strokeStyle = p.ink.theory;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(bar.box.left - 6, target);
      ctx.lineTo(bar.box.right + 4, target);
      ctx.stroke();
      ctx.setLineDash([]);
      bar.text(`t = ${num(T, T % 1 ? 1 : 0)}`, bar.box.right + 7, target + 4);
      bar.text("Squares", bar.box.left - 2, 13, { weight: 500, color: p.ink.ink2 });
    };

    const trend = (kind: "squared" | "absolute") => (p: Painter, t: number) => {
      const { history } = world;
      const xs = history.map((h) => h.pieces);
      const logY = kind === "absolute";
      const plot = new Plot(
        p,
        { min: 2, max: POINTS, log: true, ticks: [2, 16, 128, 1024, 16384], format: int, label: "Number of pieces (log scale)" },
        logY ? { min: 1, max: 300, log: true, label: "Total distance travelled (log scale)" } : { min: 0, max: 2.4 * T, label: "Sum of squared moves" },
        { left: LEFT, right: RIGHT },
      );
      plot.axes();
      const now = plot.x(2 ** levelAt(t));
      if (!logY) {
        const spread = xs.map((n) => 1.96 * T * Math.sqrt(2 / n));
        plot.clip(() => {
          plot.band(xs, spread.map((s) => T - s), spread.map((s) => T + s), p.ink.theory, 0.16);
          plot.line([2, POINTS], [T, T], { color: p.ink.theory, width: 1.75, dash: [6, 4] });
        });
      } else {
        plot.clip(() => plot.line(xs, xs.map((n) => Math.sqrt((2 * n * T) / Math.PI)), { color: p.ink.theory, width: 1.75, dash: [6, 4] }));
      }
      plot.clip(() => {
        plot.line(xs, history.map((h) => h.smooth[kind]), { color: p.ink.drift });
        plot.line(xs, history.map((h) => h.random[kind]), { color: p.ink.random });
      }, now);
      const cuts = partition(levelAt(t), MAX);
      const n = cuts.length - 1;
      const [r, s] = [variation(world.random, cuts)[kind], variation(world.smooth, cuts)[kind]];
      if (r <= plot.ys.max) plot.dot(n, r, p.ink.random);
      if (s <= plot.ys.max && s >= plot.ys.min) plot.dot(n, s, p.ink.drift);
    };

    return [
      { id: "random", span: 6, height: 300, label: "A Brownian path cut into pieces, with its squared moves stacked in a bar", draw: curve(world.random, "random", "Random path") },
      { id: "smooth", span: 6, height: 300, label: "A smooth curve cut into the same pieces, with its squared moves stacked in a bar", draw: curve(world.smooth, "drift", "Smooth curve") },
      { id: "squares", span: 6, height: 280, label: "Sum of squared moves against the number of pieces", draw: trend("squared"), scrub: { left: LEFT, right: RIGHT } },
      { id: "length", span: 6, height: 280, label: "Total distance travelled against the number of pieces", draw: trend("absolute"), scrub: { left: LEFT, right: RIGHT } },
    ];
  }, [world, T]);

  return (
    <Stage
      name="Quadratic variation"
      description="Two curves are cut into finer and finer pieces. The squared moves of the random path stack up to the elapsed time and stay there, while its total length grows without limit. The smooth curve does the opposite: its squared moves shrink to nothing and its length settles."
      initial={INITIAL}
      params={params}
      onParams={setParams}
      steps={STEPS}
      panels={panels}
      seconds={14}
      timeName="Number of pieces"
      timeText={(t) => `${int(partition(levelAt(t), MAX).length - 1)} pieces`}
      readouts={(t) => {
        const cuts = partition(levelAt(t), MAX);
        const n = cuts.length - 1;
        const r = variation(world.random, cuts);
        const s = variation(world.smooth, cuts);
        return [
          { label: "Random path, sum of squares", value: num(r.squared, 3), theory: `${num(T, 1)} ± ${num(T * Math.sqrt(2 / n), 3)}`, ink: "random" },
          { label: "Random path, distance", value: num(r.absolute, 1), theory: `about ${num(Math.sqrt((2 * n * T) / Math.PI), 1)}`, ink: "random" },
          { label: "Smooth curve, sum of squares", value: num(s.squared, 3), theory: "0 in the limit", ink: "drift" },
        ];
      }}
      legend={[
        { mark: "line", ink: "random", label: "Random (Brownian) path" },
        { mark: "line", ink: "drift", label: "Smooth curve" },
        { mark: "dash", ink: "theory", label: "What theory predicts for the random path" },
      ]}
      controls={
        <>
          <Choice label="Total time" value={params.T} options={[{ value: "0.5", label: "0.5" }, { value: "1", label: "1" }, { value: "2", label: "2" }]} onChange={(v) => setParams({ ...params, T: v })} />
          <NewPaths seed={params.seed} onSeed={(seed) => setParams({ ...params, seed })} />
          <p className="self-end text-[0.92rem] leading-snug text-ink-2">Use the timeline below to halve the pieces. The bar should land on the dashed line whichever path you draw.</p>
        </>
      }
    />
  );
}
