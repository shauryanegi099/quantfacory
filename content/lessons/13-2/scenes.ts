import type { Ink, Plot } from "@/lib/engine/draw";
import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { BASE, D, densities, H, legs, mirrorWeight, out, plain, runs, STEPS, touch, type Runs } from "./maths";

const PATHS = 1500;
const MONTHS = range(0, 12, STEPS);
const stepAt = (t: number) => Math.round(t * STEPS);
const row = (x: Float64Array, p: number) => x.subarray(p * (STEPS + 1), (p + 1) * (STEPS + 1));

interface Killed extends Runs {
  price: Float64Array;
  hits: Int32Array;
  alive: number;
  dead: number;
}
const LOW = 55;
const BOX = 7.5;
const BOXES = 18;

const killed = scene<{ barrier: number; seed: number }, Killed>({
  title: "Killed on the way",
  description:
    "Fifteen hundred futures of a share that starts at 100, with a barrier below it. On the left are sixty of them over a year. As soon as a path touches the barrier it turns grey, because its call is dead. On the right the current prices of all paths are piled up beside the same price axis, orange for the living and grey for the dead. At the end more than half of the paths are grey, but about seven in ten of them lie below the strike, where a call pays nothing.",
  initial: { barrier: H, seed: 9 },
  seconds: 11,
  controls: [{ slider: "barrier", label: "Barrier", min: 75, max: 99, step: 1, text: (v) => num(v, 0) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A one-year call with strike 100 costs **10.45**. A second contract is the same call, but it dies as soon as the share touches 90. That happens on **55 of 100** paths. What does the second contract cost?",
        min: 0,
        max: 10.45,
        step: 0.05,
        start: 4.7,
        truth: 8.67,
        format: (v) => num(v, 2),
        why: "A path that falls to 90 mostly ends below 100, and there the call pays nothing anyway. Only 16 of 100 paths touch 90 and still end above 100, and they do not end far above it.",
      },
      caption: "Grey paths are dead. The call loses its life on more than half of the paths and only a sixth of its price.",
    },
    { from: 0.5, to: 1, caption: "Watch the pile on the right. Above the strike it is mostly orange. The barrier kills the **poor** paths, and the money is made by the others." },
    {
      from: 0,
      to: 1,
      params: { barrier: 98 },
      predict: {
        question: "Now the barrier stands at 98, and nine of ten paths touch it. The call that dies there costs 2.61. What does the call cost that begins to live there?",
        options: ["7.84", "10.45", "That needs another simulation"],
        answer: 0,
        reveal: "Each path pays in exactly one of the two contracts. Together they are the ordinary call, so 10.45 − 2.61 = 7.84.",
      },
      caption: "Every path is in one of two groups: touched, or not touched. The two contracts share the ordinary call between them, without a rest.",
    },
  ],
  time: { name: "Months", text: (t) => `${num(12 * t, 1)} months` },
  world: ({ barrier, seed }) => {
    const w = runs(seed, PATHS, Math.log(barrier / BASE.S), BASE.r);
    const price = w.x.map((x) => BASE.S * Math.exp(x));
    const hits = new Int32Array(STEPS + 2);
    let [alive, dead] = [0, 0];
    for (let p = 0; p < PATHS; p++) {
      hits[w.hit[p]]++;
      const pays = (D(1) * Math.max(price[p * (STEPS + 1) + STEPS] - BASE.K, 0)) / PATHS;
      if (w.hit[p] > STEPS) alive += pays;
      else dead += pays;
    }
    for (let k = 1; k <= STEPS; k++) hits[k] += hits[k - 1];
    return { ...w, price, hits, alive, dead };
  },
  panels: ({ price, hit }, { barrier }) => {
    const y = { min: LOW, max: LOW + BOX * BOXES };
    const levels = (p: Plot, ink: Ink) => {
      p.rule("y", BASE.K, { color: ink.ink3, width: 1.25 });
      p.rule("y", barrier, { color: ink.theory, width: 2, dash: [] });
    };
    return [
      chart({
        id: "paths",
        label: "Share price on sixty paths, grey after the touch of the barrier",
        height: 340,
        span: 7,
        scrub: true,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months" },
        y: { ...y, label: "Share price" },
        draw: (p, t, ink) => {
          const count = stepAt(t) + 1;
          for (let i = 0; i < 60; i++) {
            const line = row(price, i);
            const end = Math.min(hit[i], STEPS);
            if (hit[i] < count) p.line(MONTHS.subarray(end), line.subarray(end), { color: ink.ink3, width: 1, alpha: 0.4, count: count - end });
            p.line(MONTHS, line, { color: ink.random, width: 1.4, alpha: 0.75, count: Math.min(count, end + 1) });
          }
          levels(p, ink);
        },
        over: (p, _, ink) => {
          p.note("strike", 0, BASE.K, { dx: 4, dy: -6, color: ink.ink2 });
          p.note("barrier", 0, barrier, { dx: 4, dy: 15, color: ink.theory });
        },
      }),
      chart({
        id: "pile",
        label: "Where all paths are now, living and dead",
        height: 340,
        span: 5,
        x: { min: 0, max: 0.3, ticks: [0, 0.1, 0.2, 0.3], format: (v) => pct(v, 0), label: "Share of the paths" },
        y: { ...y, label: "Share price" },
        draw: (p, t, ink) => {
          const k = Math.max(stepAt(t), 8);
          const living = new Float64Array(BOXES);
          const gone = new Float64Array(BOXES);
          for (let i = 0; i < PATHS; i++) {
            const box = Math.floor((price[i * (STEPS + 1) + k] - LOW) / BOX);
            if (box >= 0 && box < BOXES) (hit[i] > k ? living : gone)[box] += 1 / PATHS;
          }
          for (let b = 0; b < BOXES; b++) {
            const [low, high] = [LOW + b * BOX + 0.4, LOW + (b + 1) * BOX - 0.4];
            if (living[b]) p.band([0, living[b]], [low, low], [high, high], ink.random, 0.85);
            if (gone[b]) p.band([living[b], living[b] + gone[b]], [low, low], [high, high], ink.ink3, 0.55);
          }
          levels(p, ink);
        },
      }),
    ];
  },
  readouts: ({ hits, alive, dead }, { barrier }, t) => [
    { label: "Paths that have touched", value: pct(hits[stepAt(t)] / PATHS, 1), theory: t > 0 ? pct(touch(barrier, { ...BASE, T: t }).all, 1) : "0.0%", ink: "random" },
    { label: "Price of the call that dies", value: t < 1 ? "not yet" : num(alive, 2), ...(t < 1 ? {} : { theory: num(out(barrier), 2) }), ink: "random" },
    { label: "Price of the call that begins", value: t < 1 ? "not yet" : num(dead, 2), ...(t < 1 ? {} : { theory: num(plain() - out(barrier), 2) }) },
  ],
  legend: [
    { mark: "line", ink: "random", label: "Alive: has not touched" },
    { mark: "line", ink: "ink3", label: "Dead: has touched" },
    { mark: "line", ink: "theory", label: "Barrier" },
    { mark: "dash", ink: "ink3", label: "Strike" },
  ],
});

const M = Math.log(H / BASE.S);
const [LEFT, RIGHT] = [Math.log(0.6), Math.log(1.75)];
const BINS = 46;
const asPrice = (x: number) => int(BASE.S * Math.exp(x));
const PRICE_TICKS = [60, 70, 81, 90, 100, 120, 150].map((v) => Math.log(v / BASE.S));

const twin = scene<{ rate: number; weight: string; seed: number }, Runs & { shown: number[] }>({
  title: "The twin behind the barrier",
  description:
    "Left: paths that start at 100 and touch 90, each with a twin that starts at 81, the mirror image of 100. On a logarithmic price axis the twin is an exact reflection until the touch. From then on both are the same path. Right: the density of all prices at one moment is a bell around 100. A second, smaller bell comes from the twins around 81. The difference of the two is zero at the barrier and fits the histogram of the paths that have never touched it. With a trend, the second bell needs a weight, or the difference no longer fits.",
  initial: { rate: BASE.r, weight: "right", seed: 5 },
  seconds: 10,
  controls: [
    { slider: "rate", label: "Interest rate", min: 0, max: 0.15, step: 0.01, text: (v) => pct(v, 0) },
    { choice: "weight", label: "Each twin counts", options: [{ value: "right", label: "with its weight" }, { value: "one", label: "as one, as without a trend" }] },
    { seed: true },
  ],
  steps: [
    { from: 0, to: 1, caption: "On the left, each orange path from 100 has a blue twin from $81 = 90^2/100$. They meet at the barrier and go on together. So the ends of the touched paths are the ends of the twins." },
    {
      from: 0.1,
      to: 1,
      predict: {
        question: "Look at the right side. The bars will show the paths that have never touched 90. How high can the bars be directly beside the barrier?",
        options: ["Highest of all, because paths are held up there", "Half as high as without a barrier", "Almost zero"],
        answer: 2,
        reveal: "A path that stands directly above 90 will touch it within moments. So hardly any survivor is there. The two bells agree in this: at the barrier they are equally high, and their difference is zero.",
      },
      caption: "Bell from 100, less the smaller bell from 81, is the thick line. The bars of the survivors follow it, down to zero at the barrier.",
    },
    { from: 0.1, to: 1, params: { rate: 0.12, weight: "one" }, caption: "Now the share has a stronger trend upwards, and each twin still counts as one. The difference is negative at the barrier, and the line runs below the bars. **The mirror alone is wrong as soon as there is a trend.**" },
    { from: 0.1, to: 1, params: { rate: 0.12 }, caption: "The same trend, and each twin counts as 0.59. The line fits again. The weight is $(H/S)^{2\\nu/\\sigma^2}$, one number for all twins, whatever the time." },
  ],
  time: { name: "Months", text: (t) => `${num(12 * t, 1)} months` },
  world: ({ rate, seed }) => {
    const w = runs(seed, 2000, M, rate);
    const shown: number[] = [];
    for (let i = 0; shown.length < 4 && i < 2000; i++) if (w.hit[i] > 20 && w.hit[i] < 110 && Math.abs(row(w.x, i)[STEPS] - M) > 0.06) shown.push(i);
    return { ...w, shown };
  },
  panels: ({ x, hit, shown }, { rate, weight }) => {
    const nu = rate - BASE.sigma ** 2 / 2;
    const own = weight === "one" ? 1 : undefined;
    return [
      chart({
        id: "twins",
        label: "Four paths that touch the barrier, and their twins",
        height: 340,
        span: 6,
        scrub: true,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months" },
        y: { min: LEFT, max: Math.log(1.5), ticks: PRICE_TICKS, format: asPrice, label: "Price, even steps are equal percentages" },
        draw: (p, t, ink) => {
          const count = stepAt(t) + 1;
          shown.forEach((i, j) => {
            const line = row(x, i);
            const alpha = j ? 0.3 : 1;
            const mirrored = line.slice(0, hit[i] + 1).map((v) => 2 * M - v);
            // Between two steps the path was at the barrier. Both lines are led through it.
            mirrored[hit[i]] = M;
            const real = line.slice();
            real[hit[i]] = M;
            p.line(MONTHS, mirrored, { color: ink.drift, width: j ? 1.25 : 2.25, alpha, count: Math.min(count, hit[i] + 1) });
            p.line(MONTHS, real, { color: ink.random, width: j ? 1.25 : 2.5, alpha, count });
          });
          p.rule("y", M, { color: ink.theory, width: 2, dash: [] });
        },
      }),
      chart({
        id: "bells",
        label: "Density of the price now: all paths, twins, and survivors",
        height: 340,
        span: 6,
        x: { min: LEFT, max: RIGHT, ticks: PRICE_TICKS, format: asPrice, label: "Share price" },
        y: { min: -0.9, max: 5, ticks: [0, 2, 4], label: "Density of the log price" },
        draw: (p, t, ink) => {
          const k = Math.max(stepAt(t), 10);
          const now: number[] = [];
          for (let i = 0; i < hit.length; i++) if (hit[i] > k) now.push(x[i * (STEPS + 1) + k]);
          const bars = histogram(now, M, M + ((RIGHT - M) / BINS) * BINS, BINS);
          p.bars(bars.left, bars.width, bars.density.map((v) => (v * now.length) / hit.length), ink.random, { alpha: 0.45 });
          const at = (v: number) => densities(v, k / STEPS, M, nu, BASE.sigma, own);
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          p.curve((v) => at(v).all, { color: ink.drift, width: 1.75 });
          p.curve((v) => at(v).mirror, { color: ink.drift, width: 1.75, dash: [6, 4] });
          p.curve((v) => at(v).alive, { color: ink.theory, width: 3, from: M });
          p.rule("x", M, { color: ink.theory, width: 1.5, dash: [] });
        },
      }),
    ];
  },
  readouts: ({ hit }, { rate, weight }, t) => {
    const now = stepAt(t);
    let gone = 0;
    for (const k of hit) if (k <= now) gone++;
    const chance = now ? touch(H, { ...BASE, r: rate, T: now / STEPS }).all : 0;
    return [
      { label: "Paths that have touched", value: pct(gone / hit.length, 1), theory: pct(chance, 1), ink: "random" },
      { label: "Weight of a twin", value: num(weight === "one" ? 1 : mirrorWeight(BASE.S, H, rate), 3), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Paths from 100, and the survivors as bars" },
    { mark: "line", ink: "drift", label: "Twins from 81, and the bell of all paths" },
    { mark: "dash", ink: "drift", label: "Bell of the twins" },
    { mark: "line", ink: "theory", label: "Barrier, and the difference of the bells" },
  ],
});

/** Futures paths for the hedge: one that touches, one that never does. The price has no trend under Q. */
const CHOSEN: Record<string, number> = { touches: 22, stays: 25 };

interface Hedge {
  F: Float64Array;
  /** step of the touch, or STEPS + 1 */
  end: number;
  call: Float64Array;
  puts: Float64Array;
}

const twoLegs = scene<{ path: string; skew: number }, Hedge>({
  title: "Two legs that meet at the barrier",
  description:
    "A futures price starts at 100 and moves for a year, with a barrier at 90. The position holds one call with strike 100 and has sold 1.11 puts with strike 81. On the right are the values of the two legs and their difference. While the price is above the barrier the call is worth more. When the price reaches 90, the two values are the same, and the position can be closed for nothing. If the puts have a higher volatility than the call, a gap remains at the touch, and closing costs money.",
  initial: { path: "touches", skew: 0 },
  seconds: 10,
  controls: [
    { choice: "path", label: "The futures price", options: [{ value: "touches", label: "touches 90" }, { value: "stays", label: "stays above 90" }] },
    { slider: "skew", label: "Extra volatility of the puts, points", min: 0, max: 6, step: 1, text: (v) => num(v, 0) },
  ],
  steps: [
    {
      from: 0,
      to: 0.6,
      predict: {
        question: "You own a call with strike 100 and have sold 1.11 puts with strike 81. The futures price falls to 90. Which leg is worth more at that moment?",
        options: ["The puts, because the price is falling", "The call", "Neither, they are worth the same"],
        answer: 2,
        reveal: "On a logarithmic scale 100 and 81 are equally far from 90. The factor 1.11 = 100/90 makes up for the sizes. It is the mirror again, this time with contracts.",
      },
      caption: "At the touch the two lines meet. Sell the call, buy back the puts, and nothing is left to pay. That is what a dead option is worth.",
    },
    { from: 0, to: 1, params: { path: "stays" }, caption: "No touch, on a path picked for that. The puts fade, because 81 stays out of reach, and the call pays at the end. The position has paid what the call with the barrier pays, and nobody had to trade on the way." },
    { from: 0, to: 0.6, params: { skew: 3 }, caption: "The puts trade at 23%, the call at 20%, as on a falling smile. At the touch the puts are dearer, and closing the position **costs** money. The hedge is only as good as the smile is flat." },
  ],
  time: { name: "Months", text: (t) => `${num(12 * t, 1)} months` },
  world: ({ path, skew }) => {
    // No trend: the rate that makes the log price fall by half the variance is zero.
    const w = runs(CHOSEN[path], 1, M, 0);
    const F = w.x.map((v) => BASE.S * Math.exp(v));
    const end = w.hit[0];
    if (end <= STEPS) F[end] = H;
    const call = new Float64Array(STEPS + 1);
    const puts = new Float64Array(STEPS + 1);
    for (let k = 0; k <= STEPS; k++) ({ call: call[k], puts: puts[k] } = legs(F[k], 1 - k / STEPS, skew / 100));
    return { F, end, call, puts };
  },
  panels: ({ F, end, call, puts }) => {
    const last = (t: number) => Math.min(stepAt(t), end);
    return [
      chart({
        id: "future",
        label: "The futures price during the year",
        height: 330,
        span: 6,
        scrub: true,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months" },
        y: { min: 74, max: Math.max(126, Math.max(...F) + 4), label: "Futures price" },
        draw: (p, t, ink) => {
          p.rule("y", 100, { color: ink.drift, width: 1.25 });
          p.rule("y", 81, { color: ink.random, width: 1.25 });
          p.rule("y", H, { color: ink.theory, width: 2, dash: [] });
          p.line(MONTHS, F, { color: ink.ink, width: 2.25, count: last(t) + 1 });
        },
        over: (p, t, ink) => {
          p.note("strike of the call", 12, 100, { dx: -4, dy: -6, align: "right", color: ink.drift });
          p.note("strike of the puts", 12, 81, { dx: -4, dy: 15, align: "right", color: ink.random });
          p.note("barrier", 12, H, { dx: -4, dy: -6, align: "right", color: ink.theory });
          p.dot(MONTHS[last(t)], F[last(t)], ink.ink, 5);
        },
      }),
      chart({
        id: "legs",
        label: "Value of the call, of the puts, and of the whole position",
        height: 330,
        span: 6,
        scrub: true,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months" },
        y: { min: -2.5, max: Math.max(12, Math.max(...call.subarray(0, Math.min(end, STEPS) + 1)) + 2), label: "Value" },
        draw: (p, t, ink) => {
          const count = last(t) + 1;
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          p.line(MONTHS, call, { color: ink.drift, width: 2, count });
          p.line(MONTHS, puts, { color: ink.random, width: 2, count });
          p.line(MONTHS, call.map((v, k) => v - puts[k]), { color: ink.theory, width: 3, count });
        },
        over: (p, t, ink) => p.dot(MONTHS[last(t)], call[last(t)] - puts[last(t)], ink.theory, 5),
      }),
    ];
  },
  readouts: ({ F, end, call, puts }, _, t) => {
    const k = Math.min(stepAt(t), end);
    return [
      { label: "Futures price", value: num(F[k], 1) },
      { label: "Call, and puts", value: `${num(call[k], 2)} and ${num(puts[k], 2)}`, ink: "drift" },
      { label: k === end ? "Left at the touch" : "The position", value: num(call[k] - puts[k], 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "ink", label: "Futures price" },
    { mark: "line", ink: "drift", label: "One call, strike 100" },
    { mark: "line", ink: "random", label: "1.11 puts, strike 81" },
    { mark: "line", ink: "theory", label: "Barrier, and call minus puts" },
  ],
});

export const scenes = { "killed-on-the-way": killed, "twin-behind-the-barrier": twin, "two-legs-meet": twoLegs };
