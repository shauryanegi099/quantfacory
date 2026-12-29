import { chart, ease, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { beyond, bookLoss, breaking, CAPITAL, distance, edgeB, farLoss, fatInv, meanExcess, pareto, tenYears, type Kind, type Record as Fit } from "./maths";

const K = (v: number) => `${num(v, 0)}K`;
const levelAt = (t: number) => 1 + 7 * t;
const levels = range(0.2, 8, 80);
const around = range(0, 6, 120);

/** Move the threshold out. What is left behaves more and more like one family of curves. */
const further = scene<{ kind: string }, { mean: Float64Array }>({
  title: "Once it is bad, how much worse?",
  description:
    "On the right, a threshold moves from 10,000 to 80,000, and a curve shows how much further a loss goes on average once it has passed the threshold. For fat tails the curve climbs along a straight line. For a bell curve it falls towards zero. On the left, the losses beyond the threshold are drawn in units of that average, on a logarithmic scale. As the threshold moves out, their curve settles on the dashed curve that the theorem promises.",
  initial: { kind: "fat" },
  seconds: 8,
  controls: [
    {
      choice: "kind",
      label: "Daily losses",
      options: [
        { value: "fat", label: "fat tails" },
        { value: "bell", label: "bell curve" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 5 / 7,
      guess: {
        question: "A book with fat tails moves by about 10,000 a day. Today its loss has just passed 60,000. How much further does such a loss go, on average?",
        min: 0,
        max: 40000,
        step: 100,
        start: 5000,
        truth: 20700,
        format: int,
        why: "With fat tails the average extra loss grows with the threshold. At 10,000 it is 6,700, and at 60,000 it is three times as large.",
      },
      caption: "Right: the further out the threshold, the more is still to come. **The average extra loss climbs along a straight line,** and its slope tells how fat the tail is.",
    },
    {
      from: 0,
      to: 1,
      caption: "Now watch the left side. The solid curve shows the losses beyond the threshold, in units of their average. It moves onto the dashed curve and stays there. **Far out only one number is left: the shape.**",
    },
    {
      from: 0,
      to: 1,
      params: { kind: "bell" },
      predict: {
        question: "The same with a bell curve. What does the average extra loss do when the threshold moves out?",
        options: ["It grows, more slowly", "It shrinks", "It stays the same"],
        answer: 1,
        reveal: "At 60,000 only about 1,600 are still to come. A bell curve that has gone so far is almost finished.",
      },
      caption: "The left side settles on another dashed curve, with shape 0. On this scale it is a straight line: every further step has the same chance.",
    },
  ],
  time: { name: "Threshold", text: (t) => int(10000 * levelAt(t)) },
  world: ({ kind }) => ({ mean: levels.map((u) => 10 * meanExcess(kind as Kind, u)) }),
  panels: ({ mean }, { kind }) => {
    const xi = kind === "fat" ? 0.25 : 0;
    return [
      chart({
        id: "shape",
        label: "Losses beyond the threshold, in units of their average",
        height: 330,
        span: 6,
        x: { min: 0, max: 6, ticks: [0, 1, 2, 3, 4, 5, 6], label: "Extra loss, 1 = the average extra loss" },
        y: { min: 0.001, max: 1, log: true, ticks: [0.001, 0.01, 0.1, 1], format: (v) => pct(v, v < 0.01 ? 1 : 0), label: "Chance to go further, log scale" },
        margin: { left: 50 },
        draw: (p, t, ink) => {
          const u = levelAt(t);
          const e = meanExcess(kind as Kind, u);
          p.line(around, around.map((y) => Math.max(1e-6, beyond(kind as Kind, u + y * e) / beyond(kind as Kind, u))), { color: ink.random, width: 3.5 });
          p.line(around, around.map((y) => Math.max(1e-6, pareto(y, xi, 1 - xi))), { color: ink.theory, width: 2.25, dash: [8, 7] });
        },
      }),
      chart({
        id: "mean",
        label: "Average extra loss once the threshold is passed",
        height: 330,
        span: 6,
        x: { min: 0, max: 80, ticks: [0, 20, 40, 60, 80], format: K, label: "Threshold" },
        y: { min: 0, max: 30, ticks: [0, 10, 20, 30], format: K, label: "Average extra loss" },
        margin: { left: 44 },
        draw: (p, t, ink) => {
          const u = levelAt(t);
          p.line(levels.map((v) => 10 * v), mean, { color: ink.random, width: 2.75, count: levels.filter((v) => v <= u).length });
          p.rule("x", 10 * u, { color: ink.ink3, width: 1.25 });
          p.dot(10 * u, 10 * meanExcess(kind as Kind, u), ink.random, 5.5);
        },
      }),
    ];
  },
  readouts: (_, { kind }, t) => {
    const u = levelAt(t);
    const days = 1 / beyond(kind as Kind, u);
    return [
      { label: "Average extra loss", value: int(10000 * meanExcess(kind as Kind, u)), ink: "random" },
      { label: "Such a day comes once in", value: days < 1e7 ? `${int(days)} days` : "over 10 million days" },
      { label: "Shape of the limit", value: num(kind === "fat" ? 0.25 : 0, 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Losses beyond the threshold" },
    { mark: "dash", ink: "theory", label: "Generalised Pareto curve of the theorem" },
  ],
});

const RECORDS = 300;
const TRUE_FAR = 10 * fatInv(1e-4);
const chances = Float64Array.from({ length: 41 }, (_, i) => 10 ** (-1 - (4 * i) / 40));
const shownAt = (t: number) => Math.round(RECORDS * t ** 1.6);

/** Many honest people, one market, one method, and many answers. */
const honest = scene<{ share: string; seed: number }, { fits: Fit[]; near: Uint16Array; curves: Float64Array[]; truth: Float64Array }>({
  title: "Three hundred honest answers",
  description:
    "Three hundred people each watch the same kind of market for ten years. Each fits a tail to their own largest losses and computes the loss of one day in forty years. On the left, their fitted curves lie close together where there are data and fan out beyond the end of the record. On the right, each answer is a dot. The truth is 92,000. The dots spread from below 50,000 to above 200,000.",
  initial: { share: "0.05", seed: 1 },
  seconds: 9,
  controls: [
    {
      choice: "share",
      label: "Days that count as the tail",
      options: [
        { value: "0.2", label: "20%" },
        { value: "0.05", label: "5%" },
        { value: "0.02", label: "2%" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The loss that comes on one day in forty years is 92,000 in this market. 300 people each fit a tail to ten years of their own data. How many percent of them get within one fifth of the truth?",
        min: 0,
        max: 100,
        step: 1,
        start: 85,
        truth: 53,
        format: (v) => `${num(v, 0)}%`,
        why: "Each has 2,500 days, and still only 125 losses in the tail. The shape is uncertain by about 0.1, and far out a small error in the shape is a large error in the loss.",
      },
      caption: "Nobody made a mistake. All use the right method, and about half of them are off by more than a fifth. **Never report a far loss without its error.**",
    },
    {
      from: 0,
      to: 1,
      params: { share: "0.2" },
      predict: {
        question: "Now each uses the worst 20% of the days, so 500 losses and not 125. What happens to the answers?",
        options: ["They spread less and are right on average", "They spread more", "They spread less, and most are too small"],
        answer: 2,
        reveal: "More data make the answers agree. But the curve only fits far out, and 20% reaches into the everyday losses.",
      },
      caption: "Nine in ten are too small now. **A low threshold gives answers that agree with each other and not with the truth.**",
    },
    {
      from: 0,
      to: 1,
      params: { share: "0.02" },
      caption: "Only the worst 2%, so 50 losses. The answers are too small less often, and the fan is wider. There is no threshold without a price.",
    },
  ],
  time: { name: "People", text: (t) => int(shownAt(t)) },
  world: ({ share, seed }) => {
    const fits = tenYears(Number(share), RECORDS, seed);
    let n = 0;
    const near = new Uint16Array([0, ...fits.map((f) => (n += Math.abs((10 * f.far) / TRUE_FAR - 1) < 0.2 ? 1 : 0))]);
    const curves = fits.map((f) => chances.map((p) => (p > Number(share) ? NaN : 10 * farLoss(p, Number(share), f.u, f.xi, f.beta))));
    return { fits, near, curves, truth: chances.map((p) => 10 * fatInv(p)) };
  },
  panels: ({ fits, curves, truth }, { share }) => {
    const from = chances.findIndex((p) => p <= Number(share));
    const tail = chances.slice(from);
    return [
      chart({
        id: "fan",
        label: "Fitted tails, and the record of the newest person",
        height: 340,
        span: 6,
        x: { min: 10, max: 400, log: true, ticks: [10, 30, 100, 300], format: K, label: "Loss, log scale" },
        y: { min: 1e-5, max: 0.1, log: true, ticks: [1e-5, 1e-4, 1e-3, 1e-2, 1e-1], format: (v) => pct(v, v < 1e-3 ? (v < 5e-5 ? 3 : 2) : v < 0.01 ? 1 : 0), label: "Chance per day of a larger loss" },
        margin: { left: 56 },
        draw: (p, t, ink) => {
          const n = shownAt(t);
          for (let r = 0; r < n; r += r > 120 ? 3 : 1) p.line(curves[r].slice(from), tail, { color: ink.random, width: 1, alpha: 0.16 });
          p.line(truth, chances, { color: ink.theory, width: 2.75 });
          if (n > 0) {
            const { top } = fits[n - 1];
            for (let i = 0; i < top.length; i += i > 60 ? 9 : 1) p.dot(10 * top[i], (i + 0.5) / 2500, ink.ink3, 2.2);
            p.line(curves[n - 1].slice(from), tail, { color: ink.random, width: 2.5 });
          }
        },
      }),
      chart({
        id: "answers",
        label: "Loss of one day in forty years, one dot for each person",
        height: 340,
        span: 6,
        x: { min: 0, max: RECORDS, ticks: [0, 100, 200, 300], label: "Person" },
        y: { min: 30, max: 400, log: true, ticks: [30, 50, 100, 200, 400], format: K, label: "Their answer, log scale" },
        margin: { left: 48 },
        draw: (p, t, ink) => {
          const n = shownAt(t);
          if (n > 0) p.band([0, RECORDS], [0.8 * TRUE_FAR, 0.8 * TRUE_FAR], [1.2 * TRUE_FAR, 1.2 * TRUE_FAR], ink.theory, 0.14);
          for (let r = 0; r < n; r++) p.dot(r + 0.5, 10 * fits[r].far, ink.random, r === n - 1 ? 5.5 : 2.6);
          if (n > 0) p.rule("y", TRUE_FAR, { color: ink.theory, width: 2.5, dash: [] });
        },
      }),
    ];
  },
  readouts: ({ fits, near }, _, t) => {
    const n = shownAt(t);
    const so = fits.slice(0, n);
    return [
      { label: "Within one fifth of the truth", value: n ? pct(near[n] / n, 0) : "?", ink: "theory" },
      { label: "Too small", value: n ? pct(so.filter((f) => 10 * f.far < TRUE_FAR).length / n, 0) : "?", ink: "random" },
      { label: "Smallest and largest answer", value: n ? `${K(10 * Math.min(...so.map((f) => f.far)))} to ${K(10 * Math.max(...so.map((f) => f.far)))}` : "?", ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Truth, and one fifth to each side" },
    { mark: "line", ink: "random", label: "Fitted tails and their answers" },
    { mark: "dot", ink: "ink3", label: "Losses of the newest person" },
  ],
});

const circle = range(0, 2 * Math.PI, 120);
const across = range(-8, 8, 160);

/** The set of equally likely moves grows until it touches the loss that ends the desk. */
const breaker = scene<{ rho: number; options: boolean }, { move: { a: number; b: number; distance: number }; days: [number, number][]; far: Float64Array }>({
  title: "Which move breaks us?",
  description:
    "On the left, the moves of two shares on one day, with a cloud of ordinary days. A shaded region marks all moves that would cost the whole capital of 20,000. An ellipse of equally likely moves grows from the centre until it touches the region. The point of contact is the most likely move that breaks the desk. On the right, the same distance is drawn for every breaking move, and the contact point is the lowest place of the curve.",
  initial: { rho: 0.9, options: false },
  seconds: 7,
  controls: [
    { slider: "rho", label: "Correlation of the two shares", min: 0, max: 0.95, step: 0.05, text: (v) => num(v, 2) },
    { toggle: "options", label: "Options sold on share A" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A desk holds 1,000,000 of share A and has sold 800,000 of share B. Both move by about 1% a day, and their correlation is 0.9. A loss of 20,000 ends the desk. In the most likely move that does this, A falls by 2.8%. What does B do, in percent?",
        min: -4,
        max: 4,
        step: 0.1,
        start: 1,
        truth: -1,
        format: (v) => `${num(v, 1)}%`,
        why: "B usually goes with A. A day on which A falls by 2.8% and B rises is very rare. A day on which B falls too, but by less than it should, is more likely.",
      },
      caption: "The ellipse grows until it touches the forbidden region. **The contact point is the answer of a reverse stress test: the most likely way to lose everything.** The hedge does not turn against the desk. It falls short.",
    },
    {
      from: 0,
      to: 1,
      params: { rho: 0.5 },
      predict: {
        question: "The volatilities stay, but the correlation falls from 0.9 to 0.5. How far away is the breaking move now?",
        options: ["About half as far", "The same distance", "Farther away"],
        answer: 0,
        reveal: "The distance falls from 4.5 to 2.2 standard deviations. The book is the same, and the danger is a different one.",
      },
      caption: "No price has moved yet, and the desk is in danger. In the breaking move B now even *rises* while A falls. **A hedged book is a bet on the correlation.** So the correlation belongs into the stress test, and not only the prices.",
    },
    {
      from: 0,
      to: 1,
      params: { options: true },
      caption: "Back to 0.9, but the desk has also sold options on A. Large moves now cost money in both directions, and the forbidden region is bent. The contact point has both shares falling together, 2.6 standard deviations away.",
    },
  ],
  time: { name: "Distance", text: (t) => `${pct(ease(t), 0)} of the way` },
  world: ({ rho, options }) => {
    const rng = createRng(4);
    const days = Array.from({ length: 400 }, (): [number, number] => {
      const a = rng.normal();
      return [a, rho * a + Math.sqrt(1 - rho * rho) * rng.normal()];
    });
    return { move: breaking(rho, options), days, far: across.map((a) => distance(a, edgeB(a, options), rho)) };
  },
  panels: ({ move, days, far }, { rho, options }) => [
    chart({
      id: "moves",
      label: "Moves of the two shares on one day",
      height: 360,
      span: 6,
      x: { min: -5, max: 5, ticks: [-4, -2, 0, 2, 4], format: (v) => `${v}%`, label: "Move of share A" },
      y: { min: -5, max: 5, ticks: [-4, -2, 0, 2, 4], format: (v) => `${v}%`, label: "Move of share B" },
      margin: { left: 44 },
      still: (p, ink) => {
        const edge = across.map((a) => edgeB(a, options));
        p.band(across, edge, across.map((_, i) => Math.max(edge[i], 60)), ink.random, 0.22);
        p.line(across, edge, { color: ink.random, width: 2 });
        for (const [a, b] of days) p.dot(a, b, ink.ink3, 1.7);
      },
      draw: (p, t, ink) => {
        const r = move.distance * ease(t);
        p.line(
          circle.map((c) => r * Math.cos(c)),
          circle.map((c) => r * (rho * Math.cos(c) + Math.sqrt(1 - rho * rho) * Math.sin(c))),
          { color: ink.theory, width: 2.5 },
        );
        if (t > 0.98) p.dot(move.a, move.b, ink.drift, 6);
      },
    }),
    chart({
      id: "distance",
      label: "Distance of every breaking move",
      height: 360,
      span: 6,
      x: { min: -6, max: 6, ticks: [-6, -4, -2, 0, 2, 4, 6], format: (v) => `${v}%`, label: "Move of share A" },
      y: { min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10], label: "Standard deviations" },
      draw: (p, t, ink) => {
        const n = Math.round(across.length * Math.min(1, 1.15 * t));
        if (n > 1) p.line(across, far, { color: ink.random, width: 2.5, count: n });
        p.rule("y", move.distance * ease(t), { color: ink.theory, width: 2 });
        if (t > 0.98) p.dot(move.a, move.distance, ink.drift, 6);
      },
    }),
  ],
  readouts: ({ move }, { options }, t) => {
    const done = t > 0.98;
    return [
      { label: "Breaking move", value: done ? `A ${num(move.a, 1)}%, B ${num(move.b, 1)}%` : "?", ink: "drift" },
      { label: "Its distance", value: done ? `${num(move.distance, 1)} standard deviations` : "?", ink: "theory" },
      { label: "Its loss", value: done ? int(1000 * bookLoss(move.a, move.b, options)) : int(1000 * CAPITAL), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Moves that are equally likely" },
    { mark: "line", ink: "random", label: "A loss of 20,000, and beyond" },
    { mark: "dot", ink: "ink3", label: "Ordinary days" },
  ],
});

export const scenes = { "how-much-worse": further, "three-hundred-answers": honest, "which-move-breaks-us": breaker };
