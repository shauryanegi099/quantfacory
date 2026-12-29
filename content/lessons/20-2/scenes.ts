import type { Painter } from "@/lib/engine/draw";
import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { DAYS, keep, lassoScore, oppositeSigns, pair, RHO, ridgeScore, score, SIGNALS, slopes, soft, STRENGTH, taken, TWIN, TWIN_ERROR, twinDistance } from "./maths";

const THINGS = [
  { name: "books", wish: 5 },
  { name: "shoes", wish: 3 },
  { name: "umbrella", wish: 0.8 },
  { name: "charger", wish: 0.3 },
];
const TOP_FEE = 3;
const feeAt = (t: number) => t * TOP_FEE;
const load = (wish: number, kind: string, fee: number) => taken(wish, kind === "square" ? 0 : fee, kind === "kilo" ? 0 : fee);

/** Four things you want to take along, and a fee that grows. */
const suitcase = scene<{ kind: string }, null>({
  title: "Two fees for one suitcase",
  description:
    "Four bars show what you would like to take on a trip: 5 kilos of books, 3 of shoes, 0.8 for an umbrella and 0.3 for a charger. A fee grows from zero to three, and the filled part of each bar shows how much you take. With a fee per kilo every thing loses the same weight, so the charger and the umbrella soon stay at home. With a fee on the square every thing keeps the same share of its weight, and nothing stays at home. With both fees the small things are dropped and the large ones shrink further. A chart beside it draws the weight of each thing against the fee.",
  initial: { kind: "kilo" },
  seconds: 8,
  controls: [
    {
      choice: "kind",
      label: "The fee",
      options: [
        { value: "kilo", label: "per kilo" },
        { value: "square", label: "on half the square of the weight" },
        { value: "both", label: "both together" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 1 / 3,
      guess: {
        question: "You want 5 kg of books, 3 kg of shoes, a 0.8 kg umbrella and a 0.3 kg charger, 9.1 kg in all. Your regret for each thing is half the square of what is missing. Now every kilo costs a fee of 1. How much do you take?",
        min: 0,
        max: 9.1,
        step: 0.1,
        start: 8.1,
        truth: 6,
        format: (v) => `${num(v, 1)} kg`,
        why: "Each thing loses a whole kilo, or all it has. Books 4, shoes 2, umbrella 0, charger 0. The last kilo of a thing causes little regret, so it is not worth its fee.",
      },
      caption: "Every bar loses the same length. **Small things reach zero and stay there.**",
    },
    {
      from: 0,
      to: 1,
      params: { kind: "square" },
      predict: { question: "Now the fee is charged on half the square of the weight, so light things are nearly free. It grows to 3. How many of the four things stay at home?", options: ["None", "Two, umbrella and charger", "Three, all but the books"], answer: 0, reveal: "The first grams of anything cost almost nothing under this fee. So you take a little of everything." },
      caption: "Every bar keeps the same share, a quarter at a fee of 3. **Everything gets smaller and nothing is dropped.** A quarter of an umbrella is of little use, but slopes can be cut in this way.",
    },
    { from: 0, to: 1 / 3, params: { kind: "both" }, caption: "Both fees at 1. First each thing loses a kilo, then the rest is halved: 2 kg of books, 1 kg of shoes. **The first fee chooses and the second one shrinks.**" },
  ],
  time: { name: "Fee", text: (t) => num(feeAt(t), 2) },
  world: () => null,
  panels: (_, { kind }) => {
    return [
      {
        id: "bars",
        label: "How much of each thing you take, beside what you wanted",
        height: 300,
        span: 6,
        draw: (p: Painter, t: number) => {
          const { ctx, w, h, ink } = p;
          const left = 74;
          const right = w - 46;
          const row = h / THINGS.length;
          ctx.textBaseline = "middle";
          THINGS.forEach((thing, i) => {
            const y = row * i + row * 0.2;
            const high = row * 0.6;
            const full = ((right - left) * thing.wish) / 5;
            const now = load(thing.wish, kind, feeAt(t));
            ctx.font = "500 13px system-ui, sans-serif";
            ctx.fillStyle = ink.ink;
            ctx.textAlign = "right";
            ctx.fillText(thing.name, left - 10, y + high / 2);
            ctx.globalAlpha = 0.16;
            ctx.fillStyle = ink.ink3;
            ctx.fillRect(left, y, full, high);
            ctx.globalAlpha = 1;
            ctx.setLineDash([4, 3]);
            ctx.strokeStyle = ink.ink3;
            ctx.lineWidth = 1.25;
            ctx.strokeRect(left, y, full, high);
            ctx.setLineDash([]);
            ctx.fillStyle = ink.drift;
            ctx.fillRect(left, y, (full * now) / thing.wish, high);
            ctx.textAlign = "left";
            ctx.fillStyle = now ? ink.ink2 : ink.random;
            ctx.fillText(now ? `${num(now, 1)} kg` : "at home", left + full + 7, y + high / 2);
          });
        },
      },
      chart({
        id: "path",
        label: "Weight of each thing against the fee",
        height: 300,
        span: 6,
        scrub: true,
        x: { min: 0, max: TOP_FEE, ticks: [0, 1, 2, 3], label: "Fee" },
        y: { min: 0, max: 5.3, label: "Weight taken, kg" },
        draw: (p, t, ink) => {
          for (const { wish } of THINGS) {
            const part = range(0, feeAt(t), 40);
            p.line(part, part.map((f) => load(wish, kind, f)), { color: ink.drift, width: 2.75 });
          }
        },
        over: (p, t, ink) => THINGS.forEach(({ wish }) => p.dot(feeAt(t), load(wish, kind, feeAt(t)), load(wish, kind, feeAt(t)) ? ink.drift : ink.random)),
      }),
    ];
  },
  readouts: (_, { kind }, t) => {
    const now = THINGS.map(({ wish }) => load(wish, kind, feeAt(t)));
    return [
      { label: "Total weight", value: `${num(now.reduce((s, v) => s + v, 0), 1)} kg`, ink: "drift" },
      { label: "Left at home", value: `${now.filter((v) => v === 0).length} of 4`, ink: "random" },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Taken" },
    { mark: "bar", ink: "ink3", label: "Wanted" },
    { mark: "dot", ink: "random", label: "Stays at home" },
  ],
});

const WORLDS = 40;
const GRID = 100;
const MOST_DAYS = 16000;
const MOST_CUT = 3.5;

/** Twenty slopes under a growing penalty, and what they score on new days. */
const zeroDays = scene<{ fee: string; truth: string; seed: number }, { first: Float64Array; beta: Float64Array; lines: Float64Array[]; exact: Float64Array; at: Float64Array; best: number }>({
  title: "Days that say zero",
  description:
    "On the left, twenty fitted slopes stand as orange dots beside their true values. A penalty grows, and the dots move towards zero. On the right, a line shows how much the forecasts explain on new days, for forty samples of ten years and for the exact average. Without a penalty the average lies at minus 0.29 percent. It rises above zero, reaches its top at 0.19 percent when the penalty is 3,980 days, and then falls slowly to zero. With the lasso, slopes stop at exactly zero one after the other. Its top depends on how the strength is spread over the signals.",
  initial: { fee: "ridge", truth: "equal", seed: 8 },
  seconds: 9,
  controls: [
    {
      choice: "fee",
      label: "Penalty",
      options: [
        { value: "ridge", label: "on the squares (ridge)" },
        { value: "lasso", label: "on the sizes (lasso)" },
      ],
    },
    {
      choice: "truth",
      label: "The true signals, 0.5% together",
      options: [
        { value: "equal", label: "20 of equal strength" },
        { value: "fading", label: "each 80% of the one before" },
        { value: "three", label: "3 strong ones, 17 useless" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.55,
      guess: {
        question: "Twenty true signals explain 0.5% in all, and you have 2,520 days. You may mix in made-up days on which the signals are as usual and the return is exactly zero. How many of them give the best forecasts?",
        min: 0,
        max: 16000,
        step: 20,
        start: 0,
        truth: 3980,
        format: (v) => `${int(v)} days`,
        why: "More made-up days than real ones. The best number is $20 \\times 0.995/0.005$, the break-even record of lesson 20.1. The weaker the signals, the more zeros they need.",
      },
      caption: "The slopes slide towards zero together, and the score climbs from −0.29% to **+0.19%. The same signals, the same ten years.**",
    },
    {
      from: 0,
      to: 0.6,
      params: { fee: "lasso" },
      predict: { question: "Now the lasso takes a fixed amount from each slope, so that some become exactly zero. All 20 signals are equally strong. What is its best score?", options: ["Better than ridge, it removes the noise", "The same 0.19%", "Clearly lower"], answer: 2, reveal: "It drops the signals that had bad luck, and keeps those that had good luck. All of them were equally good." },
      caption: "The best cut gives 0.08%. **Choosing helps only if there is something to choose.**",
    },
    { from: 0, to: 0.6, params: { fee: "lasso", truth: "three" }, caption: "The same total strength in 3 signals, and 17 useless ones. Now the lasso reaches 0.21%, a little more than ridge. **Which penalty wins depends on a truth that you do not see.** Ridge scores the same 0.19% in each of the three worlds." },
  ],
  time: { name: "Penalty", text: (t, _, p) => (p.fee === "ridge" ? `${int(t * MOST_DAYS)} days` : `${num(t * MOST_CUT, 2)} standard errors`) },
  world: ({ fee, truth, seed }) => {
    const rng = createRng(seed);
    const beta = slopes(truth);
    const ridge = fee === "ridge";
    const at = range(0, ridge ? MOST_DAYS : MOST_CUT, GRID);
    let first = new Float64Array(SIGNALS);
    const lines = Array.from({ length: WORLDS }, (_, w) => {
      const fitted = beta.map((b) => b + rng.normal() / Math.sqrt(DAYS));
      if (!w) first = fitted;
      return at.map((v) => {
        let distance = 0;
        for (let j = 0; j < SIGNALS; j++) distance += ((ridge ? fitted[j] * keep(v) : soft(fitted[j], v / Math.sqrt(DAYS))) - beta[j]) ** 2;
        return score(distance);
      });
    });
    const exact = at.map((v) => (ridge ? ridgeScore(v) : lassoScore(v, beta)));
    return { first, beta, lines, exact, at, best: exact.indexOf(Math.max(...exact)) };
  },
  panels: ({ first, beta, lines, exact, at, best }, { fee }) => {
    const ridge = fee === "ridge";
    const names = Float64Array.from({ length: SIGNALS }, (_, j) => j + 1);
    const now = (j: number, t: number) => (ridge ? first[j] * keep(t * MOST_DAYS) : soft(first[j], (t * MOST_CUT) / Math.sqrt(DAYS)));
    return [
      chart({
        id: "slopes",
        label: "Twenty slopes under the penalty, and their true values",
        height: 340,
        span: 5,
        x: { min: 0.2, max: SIGNALS + 0.8, ticks: [1, 5, 10, 15, 20], label: "Signal" },
        y: { min: -0.04, max: 0.075, label: "Slope", ticks: [-0.04, 0, 0.04], format: (v) => num(v, 2) },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1.25 });
          names.forEach((x, j) => {
            p.line([x - 0.4, x + 0.4], [beta[j], beta[j]], { color: ink.theory, width: 2.5 });
            p.line([x, x], [first[j], now(j, t)], { color: ink.random, width: 1.25, alpha: 0.35 });
          });
        },
        over: (p, t, ink) => names.forEach((x, j) => p.dot(x, now(j, t), now(j, t) ? ink.random : ink.ink3, 3.5)),
      }),
      chart({
        id: "score",
        label: "Share explained on new days against the penalty",
        height: 340,
        span: 7,
        scrub: true,
        x: { min: 0, max: at[GRID], ticks: ridge ? [0, 4000, 8000, 12000, 16000] : [0, 1, 2, 3], format: ridge ? int : (v) => num(v, 0), label: ridge ? "Penalty, in days that say zero" : "Cut, in standard errors" },
        y: { min: -0.008, max: 0.006, label: "Share explained on new days", ticks: [-0.008, -0.004, 0, 0.004], format: (v) => pct(v, 1) },
        draw: (p, t, ink) => {
          const count = Math.max(2, Math.round(t * GRID) + 1);
          p.rule("y", 0, { color: ink.ink, dash: [], width: 1.25 });
          for (const line of lines) p.line(at, line, { color: ink.random, width: 1, alpha: 0.35, count });
          p.line(at, exact, { color: ink.theory, width: 3, count });
          if (count > best) p.dot(at[best], exact[best], ink.theory, 6);
        },
        over: (p, _, ink) => p.note("always zero", at[GRID], 0, { dx: -4, dy: 15, align: "right", color: ink.ink2 }),
      }),
    ];
  },
  readouts: ({ first, lines, exact }, { fee }, t) => {
    const i = Math.round(t * GRID);
    const alive = fee === "ridge" ? SIGNALS : first.filter((b) => soft(b, (t * MOST_CUT) / Math.sqrt(DAYS)) !== 0).length;
    return [
      { label: "Average on new days", value: pct(lines.reduce((s, l) => s + l[i], 0) / WORLDS, 2), theory: pct(exact[i], 2), ink: "random" },
      { label: "Samples better than zero", value: `${lines.filter((l) => l[i] > 0).length} of ${WORLDS}`, ink: "random" },
      { label: "Slopes that are not zero", value: `${alive} of ${SIGNALS}`, ink: "random" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Fitted slopes, and the score of 40 samples" },
    { mark: "line", ink: "theory", label: "True slopes, and the exact average" },
  ],
});

const PAIRS = 160;
const STEPS = 50;
const penalties = (method: string, t: number): [number, number] =>
  method === "ridge" ? [0, (t * 2000) / DAYS] : method === "lasso" ? [(t * 1.5) / Math.sqrt(DAYS), 0] : [(t * 0.5) / Math.sqrt(DAYS), (t * 2000) / DAYS];
const KINDS = ["opposite signs", "one dropped", "same sign", "both dropped"];

/** Two slopes that belong to nearly the same signal, in 160 samples. */
const twins = scene<{ method: string; seed: number }, { path: Float64Array[][]; share: Float64Array[]; score: Float64Array }>({
  title: "Two signals that are nearly one",
  description:
    "Each dot is one sample of ten years. Its place shows the two slopes that were fitted to a pair of signals with a correlation of 0.98 and equal true slopes. Without a penalty the dots lie on a long falling diagonal: in 72 percent of the samples one slope is positive and the other negative. As the ridge penalty grows, the dots pull together at the point where both slopes are equal. With the lasso they move onto the two axes, so that in most samples one signal is dropped, sometimes the first and sometimes the second. With the elastic net both stay. Bars beside it count the cases.",
  initial: { method: "ridge", seed: 3 },
  seconds: 9,
  controls: [
    {
      choice: "method",
      label: "Penalty",
      options: [
        { value: "ridge", label: "ridge" },
        { value: "lasso", label: "lasso" },
        { value: "net", label: "elastic net" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0,
      guess: {
        question: "Two momentum signals have a correlation of 0.98 and equal, positive true slopes. Together they explain 0.5%. You fit both by least squares on ten years of days. In what share of such samples does one of the two get a negative slope?",
        min: 0,
        max: 100,
        start: 10,
        truth: 72,
        format: (v) => `${num(v, 0)}%`,
        why: "The data fix the sum of the two slopes well and their difference hardly at all. If one is too high by luck, the other one is too low. Then you buy one twin and sell the other.",
      },
      caption: "The dots lie along a falling diagonal. Along it the sum is the same, **and so are the forecasts, nearly**.",
    },
    { from: 0, to: 1, caption: "The ridge penalty makes a large plus and a large minus expensive. The dots pull together where **both twins have the same slope**. In this example, that is also the truth." },
    {
      from: 0,
      to: 1,
      params: { method: "lasso" },
      predict: { question: "And with the lasso, which penalises the absolute sizes?", options: ["Both slopes stay equal", "In most samples one twin gets exactly zero", "Both go to zero together"], answer: 1, reveal: "For the lasso, 0.04 + 0.03 costs as much as 0.07 + 0. So the last bit of luck decides who stays." },
      caption: "Most dots end on an axis: about half of them on each one. **A dropped signal is not a useless signal.** In the next sample it may be the other twin that goes.",
    },
    { from: 0, to: 1, params: { method: "net" }, caption: "The elastic net has a little of both. The twins stay together here, and a truly weak signal could still be dropped." },
  ],
  time: { name: "Penalty", text: (t, _, p) => (p.method === "ridge" ? `${int(t * 2000)} days` : p.method === "lasso" ? `cut ${num(1.5 * t, 2)} errors` : `${int(t * 2000)} days, cut ${num(0.5 * t, 2)}`) },
  world: ({ method, seed }) => {
    const rng = createRng(seed);
    const path: Float64Array[][] = [];
    const share = Array.from({ length: STEPS + 1 }, () => new Float64Array(4));
    const points = new Float64Array(STEPS + 1);
    for (let w = 0; w < PAIRS; w++) {
      const [u, v] = [rng.normal(), rng.normal()];
      const x = TWIN + TWIN_ERROR * u;
      const y = TWIN + TWIN_ERROR * (-RHO * u + Math.sqrt(1 - RHO * RHO) * v);
      const links: [number, number] = [x + RHO * y, y + RHO * x];
      const [a, b] = [new Float64Array(STEPS + 1), new Float64Array(STEPS + 1)];
      let now: [number, number] = [x, y];
      for (let s = 0; s <= STEPS; s++) {
        const [cut, square] = penalties(method, s / STEPS);
        now = s ? pair(links, cut, square, now) : [x, y];
        [a[s], b[s]] = now;
        const kind = !now[0] && !now[1] ? 3 : !now[0] || !now[1] ? 1 : now[0] * now[1] < 0 ? 0 : 2;
        share[s][kind] += 1 / PAIRS;
        points[s] += score(twinDistance(now[0], now[1])) / PAIRS;
      }
      path.push([a, b]);
    }
    return { path, share, score: points };
  },
  panels: ({ path, share }) => [
    chart({
      id: "cloud",
      label: "The two fitted slopes, one dot for each sample",
      height: 340,
      span: 7,
      x: { min: -0.26, max: 0.33, ticks: [-0.2, 0, 0.2], format: (v) => num(v, 1), label: "Slope of the first twin" },
      y: { min: -0.26, max: 0.33, ticks: [-0.2, 0, 0.2], format: (v) => num(v, 1), label: "Slope of the second twin" },
      draw: (p, t, ink) => {
        const s = Math.round(t * STEPS);
        p.rule("y", 0, { color: ink.ink3, dash: [], width: 1.25 });
        p.rule("x", 0, { color: ink.ink3, dash: [], width: 1.25 });
        for (const [a, b] of path) p.dot(a[s], b[s], ink.random, 3);
      },
      over: (p, _, ink) => {
        p.dot(TWIN, TWIN, ink.theory, 6);
        p.note("truth", TWIN, TWIN, { dx: 9, dy: -8, color: ink.theory });
      },
    }),
    chart({
      id: "cases",
      label: "Share of the samples in each case",
      height: 340,
      span: 5,
      x: { min: 0, max: 4, ticks: [], label: " " },
      y: { min: 0, max: 1.08, label: "Share of the samples", ticks: [0, 0.5, 1], format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        const s = Math.round(t * STEPS);
        KINDS.forEach((_, k) => p.bars([k + 0.12], 0.76, [share[s][k]], k === 2 ? ink.drift : ink.random, { alpha: k === 3 ? 0.4 : 0.85 }));
      },
      over: (p, t, ink) => {
        const s = Math.round(t * STEPS);
        KINDS.forEach((name, k) => {
          const [a, b] = name.split(" ");
          p.note(a, k + 0.5, 0, { dy: 13, align: "center", color: ink.ink2 });
          p.note(b, k + 0.5, 0, { dy: 26, align: "center", color: ink.ink2 });
          p.note(pct(share[s][k], 0), k + 0.5, share[s][k], { dy: -7, align: "center", color: ink.ink });
        });
      },
    }),
  ],
  readouts: ({ share, score: points }, { method }, t) => {
    const s = Math.round(t * STEPS);
    return [
      { label: "One plus, one minus", value: pct(share[s][0], 0), theory: s === 0 ? pct(oppositeSigns(), 0) : undefined, ink: "random" },
      { label: "One dropped", value: pct(share[s][1], 0), ink: "random" },
      { label: "Average score on new days", value: pct(points[s], 2), theory: method === "ridge" ? pct(twinRidge(t), 2) : undefined, ink: "drift" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "One sample of ten years" },
    { mark: "dot", ink: "theory", label: "True slopes" },
  ],
});

/** Exact average score of ridge for the pair: one factor for the sum and one for the difference. */
function twinRidge(t: number) {
  const square = penalties("ridge", t)[1];
  const together = (1 + RHO) / (1 + RHO + square);
  const apart = (1 - RHO) / (1 - RHO + square);
  return score((1 - together) ** 2 * STRENGTH + (together ** 2 + apart ** 2) / DAYS);
}

export const scenes = { "suitcase-fees": suitcase, "days-that-say-zero": zeroDays, "signal-twins": twins };
