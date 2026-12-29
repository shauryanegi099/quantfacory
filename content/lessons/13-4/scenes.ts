import { chart, phase, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { BASE, futures, HIGH, hindsight, later, piece, today, unit } from "./maths";

const STEPS = 120;
const PATHS = 1200;
const MONTHS = range(0, 12, STEPS);
const stepAt = (t: number) => Math.round(t * STEPS);

interface Hindsight {
  price: Float64Array;
  low: Float64Array;
  /** average discounted payoff if everything ended at step k */
  look: Float64Array;
  call: Float64Array;
  known: Float64Array;
}

const best = scene<{ looks: string; seed: number }, Hindsight>({
  title: "The best price in hindsight",
  description:
    "On the left is one path of a share that starts at 100, with a line for its lowest price so far. That line only goes down. The shaded gap between the two is what the right to buy at the lowest price pays. On the right is the average payoff of this right over 1,200 paths, for each length of life, beside that of an ordinary call with strike 100. At one year the averages are about 17.2 and 10.5. If the lowest price is taken only from the twelve month ends, the right is worth less, about 14.7.",
  initial: { looks: "all", seed: 3 },
  seconds: 10,
  controls: [
    { choice: "looks", label: "The lowest price of", options: [{ value: "all", label: "every moment" }, { value: "months", label: "today and 12 month ends" }] },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A one-year call with strike 100 costs **10.45**. Another contract lets you buy the share after a year at the **lowest price of the whole year**. What does it cost?",
        min: 10,
        max: 30,
        step: 0.1,
        start: 14,
        truth: 17.2,
        format: (v) => num(v, 1),
        why: "The strike is as good as it can be, but on the paths that only rise it stays at 100. Hindsight helps where the price has first fallen.",
      },
      caption: "The lowest price can only fall. Each new low improves your strike, and you never lose it again.",
    },
    {
      from: 0,
      to: 1,
      params: { looks: "months" },
      predict: {
        question: "Now only today's price and the twelve month ends count for the lowest price. What happens to the value?",
        options: ["It stays almost the same, twelve prices are enough", "It falls by more than two", "It rises, because the contract is simpler"],
        answer: 1,
        reveal: "From 17.2 to 14.7. The true low nearly always lies between two month ends, and then the contract does not see it.",
      },
      caption: "The teal line sits above many of the dips. A contract that looks rarely misses the best moments.",
    },
    { from: 0, to: 1, params: { seed: 9 }, caption: "Another year, picked because the price hardly falls below 100. So hindsight pays hardly more than the ordinary call. It is worth most in a year that falls first and rises later." },
  ],
  time: { name: "Months", text: (t) => `${num(12 * t, 1)} months` },
  world: ({ looks, seed }) => {
    const rng = createRng(seed);
    const [price, low] = [new Float64Array(STEPS + 1).fill(BASE.S), new Float64Array(STEPS + 1).fill(BASE.S)];
    const [look, call] = [new Float64Array(STEPS + 1), new Float64Array(STEPS + 1)];
    const known = Float64Array.from(range(0, 1, STEPS), (T) => (T ? hindsight({ ...BASE, T }, 200) : 0));
    const [drift, step] = [(BASE.r - BASE.sigma ** 2 / 2) / STEPS, BASE.sigma / Math.sqrt(STEPS)];
    for (let p = 0; p < PATHS; p++) {
      let [x, m] = [0, 0];
      for (let k = 1; k <= STEPS; k++) {
        const y = x + drift + step * rng.normal();
        const u = rng.uniform();
        // Lowest point between two ends (lesson 6.7)
        if (looks === "all") m = Math.min(m, (x + y - Math.sqrt((y - x) ** 2 - 2 * step ** 2 * Math.log(Math.max(u, 1e-12)))) / 2);
        else if (k % 10 === 0) m = Math.min(m, y);
        x = y;
        const s = BASE.S * Math.exp(x);
        const l = BASE.S * Math.exp(m);
        if (p === 0) [price[k], low[k]] = [s, l];
        const D = Math.exp((-BASE.r * k) / STEPS) / PATHS;
        look[k] += D * Math.max(s - l, 0);
        call[k] += D * Math.max(s - BASE.S, 0);
      }
    }
    return { price, low, look, call, known };
  },
  panels: ({ price, low, look, call, known }, { looks }) => [
    chart({
      id: "path",
      label: "One path and its lowest price so far",
      height: 330,
      span: 6,
      scrub: true,
      x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months" },
      y: { min: Math.min(...low) - 5, max: Math.max(...price) + 5, label: "Share price" },
      draw: (p, t, ink) => {
        const n = stepAt(t) + 1;
        if (n > 1) p.band(MONTHS.subarray(0, n), low.map((v, i) => Math.min(v, price[i])).subarray(0, n), price.subarray(0, n), ink.theory, 0.14);
        p.rule("y", BASE.S, { color: ink.ink3, width: 1.25 });
        p.line(MONTHS, price, { color: ink.random, width: 2, count: n });
        p.line(MONTHS, low, { color: ink.theory, width: 2.5, count: n });
      },
      over: (p, _, ink) => p.note("strike of the ordinary call", 12, BASE.S, { align: "right", dx: -4, dy: -6, color: ink.ink2 }),
    }),
    chart({
      id: "values",
      label: "Average payoff over all paths, for each length of life",
      height: 330,
      span: 6,
      scrub: true,
      x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Life in months" },
      y: { min: 0, max: 20, ticks: [0, 5, 10, 15, 20], label: "Price today" },
      draw: (p, t, ink) => {
        const count = stepAt(t) + 1;
        p.line(MONTHS, known, { color: ink.ink3, width: 1.5, dash: [6, 4], count });
        p.line(MONTHS, call, { color: ink.drift, width: 2, count });
        p.line(MONTHS, look, { color: ink.theory, width: 3, count });
      },
      over: (p, t, ink) => {
        if (looks === "months" && t > 0.99) p.note("a look at every moment", 12, known[STEPS], { align: "right", dx: -4, dy: -8, color: ink.ink2 });
      },
    }),
  ],
  readouts: ({ price, low, look, call }, { looks }, t) => {
    const k = stepAt(t);
    return [
      { label: "Price, and lowest price", value: `${num(price[k], 1)}, ${num(low[k], 1)}`, ink: "random" },
      { label: "Hindsight, average over all paths", value: num(look[k], 2), ...(looks === "all" && k === STEPS ? { theory: num(hindsight(), 2) } : {}), ink: "theory" },
      { label: "Ordinary call", value: num(call[k], 2), ...(k ? { theory: num(100 * unit(1, BASE.sigma, k / STEPS), 2) } : {}), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Share price" },
    { mark: "line", ink: "theory", label: "Lowest price so far, and the right to buy at it" },
    { mark: "line", ink: "drift", label: "Ordinary call" },
    { mark: "dash", ink: "ink3", label: "Exact value with a look at every moment" },
  ],
});

const STRIKES = range(60, 160, 50);
const VOLS = range(0, 0.35, 35);

const twoWorlds = scene<{ high: number; k: number }, { one: number[][]; two: number[][] }>({
  title: "Same today, different tomorrow",
  description:
    "Two made-up worlds. In both, the volatility of the first year is either high or low. In the first world the second year repeats the first. In the second world the total of both years is drawn on its own, so the second year can be much wilder or much calmer. On the left are the prices of all calls that trade today, with one and with two years to run. The curves of the two worlds lie exactly on top of each other. On the right are the possible volatilities of the second year. They differ, and so does the price of a call that starts after one year.",
  initial: { high: HIGH, k: 1 },
  seconds: 9,
  controls: [
    { slider: "high", label: "High volatility", min: 0.19, max: 0.25, step: 0.01, text: (v) => pct(v, 0) },
    { slider: "k", label: "Strike, as a share of the later price", min: 0.8, max: 1.3, step: 0.05, text: (v) => pct(v, 0) },
  ],
  steps: [
    { from: 0, to: 0.45, caption: "Blue is the first world, orange the second. For every strike and for both expiries they give the same price. Nobody who looks at these options can tell them apart." },
    {
      from: 0.45,
      to: 1,
      predict: {
        question: "A call starts in a year. Its strike is the share price of that day, and it runs for one year. Do the two worlds agree on its price?",
        options: ["Yes, because they agree on all these options", "No"],
        answer: 1,
        reveal: "11.02 in the first world and 10.42 in the second. This call lives only in the second year, and the worlds differ about that year.",
      },
      caption: "The second world has a very calm and a very wild second year as well. The average price over its four futures is lower.",
    },
    { from: 0.45, to: 1, params: { k: 1.3 }, caption: "With a strike of 130% of the later price the order turns round: 2.11 and 2.26. A far strike is worth something mainly in the wild year, and only the second world has one." },
  ],
  time: { name: "Stage", text: (t) => (t <= 0.45 ? "options of today" : "the second year") },
  world: ({ high }) => {
    const of = (w: "same" | "other") => [1, 2].map((y) => Array.from(STRIKES, (K) => today(w, K, y as 1 | 2, high)));
    return { one: of("same"), two: of("other") };
  },
  panels: ({ one, two }, { high }) => [
    chart({
      id: "today",
      label: "Prices today of ordinary calls, one year and two years, in both worlds",
      height: 320,
      span: 6,
      x: { min: 60, max: 160, ticks: [60, 80, 100, 120, 140, 160], label: "Strike" },
      y: { min: 0, max: 48, ticks: [0, 10, 20, 30, 40], label: "Price today" },
      draw: (p, t, ink) => {
        const n = (from: number, to: number) => Math.round(phase(t, from, to) * 50) + 1;
        for (const y of [0, 1]) {
          p.line(STRIKES, one[y], { color: ink.drift, width: 5, alpha: 0.5, count: n(0, 0.2) });
          p.line(STRIKES, two[y], { color: ink.random, width: 1.75, dash: [6, 5], count: n(0.2, 0.42) });
        }
      },
      over: (p, _, ink) => {
        p.note("two years", STRIKES[25], one[1][25], { dx: 8, dy: -8, color: ink.ink2 });
        p.note("one year", STRIKES[15], one[0][15], { dx: -8, dy: 16, align: "right", color: ink.ink2 });
      },
    }),
    chart({
      id: "second",
      label: "Volatility of the second year: how likely is each value?",
      height: 320,
      span: 6,
      x: { min: 0, max: 0.35, ticks: [0, 0.1, 0.2, 0.3], format: (v) => pct(v, 0), label: "Volatility of the second year" },
      y: { min: 0, max: 0.6, ticks: [0, 0.25, 0.5], format: (v) => pct(v, 0), label: "Chance" },
      draw: (p, t, ink) => {
        const grown = phase(t, 0.45, 0.9);
        const w = VOLS[1] - VOLS[0];
        for (const [world, side, color] of [["same", -1, ink.drift], ["other", 1, ink.random]] as const) {
          const all = futures(world, high);
          for (const [, v] of all) {
            const x = Math.sqrt(v) + side * w * 0.45;
            p.band([x - w * 0.4, x + w * 0.4], [0, 0], [grown / all.length, grown / all.length], color, 0.85);
          }
        }
      },
    }),
  ],
  readouts: (_, { high, k }, t) => {
    const shown = t >= 0.7;
    return [
      { label: "One-year call today, strike 100", value: `${num(today("same", 100, 1, high), 2)} and ${num(today("other", 100, 1, high), 2)}` },
      { label: "Later call, first world", value: shown ? num(later("same", k, high), 2) : "not yet", ink: "drift" },
      { label: "Later call, second world", value: shown ? num(later("other", k, high), 2) : "not yet", ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "First world: the second year repeats the first" },
    { mark: "dash", ink: "random", label: "Second world: the total is drawn on its own" },
  ],
});

const [LEAST, MOST] = [0.08, 0.4];
const volAt = (t: number) => LEAST + (MOST - LEAST) * t;
const RETURNS = range(-0.6, 0.8, 140);
const SWEEP = range(LEAST, MOST, 60);
interface Curves {
  open: Float64Array;
  capped: Float64Array;
  tilted: Float64Array;
}

const capped = scene<{ cap: number; slope: number }, Curves>({
  title: "A cap hides the volatility",
  description:
    "Left: the payoff of one year of a ratchet, the rise of the year but never below zero and never above the cap of 8 percent, drawn over the density of the yearly return. As the volatility rises from 8 to 40 percent the density becomes wide. Right: the price of this year against the volatility. Without a cap it rises steeply. With the cap it falls slightly. If the option at the cap has a lower volatility than the option at the start, the price with the cap is clearly higher.",
  initial: { cap: 0.08, slope: 0 },
  seconds: 9,
  controls: [
    { slider: "cap", label: "Cap on the yearly rise", min: 0.03, max: 0.3, step: 0.01, text: (v) => pct(v, 0) },
    { slider: "slope", label: "Volatility at the cap is lower by, points", min: 0, max: 4, step: 1, text: (v) => num(v, 0) },
  ],
  steps: [
    {
      from: 0.375,
      to: 1,
      predict: {
        question: "One year of a ratchet pays the rise of the year, at least 0 and at most 8%. The volatility goes up from 20%. What happens to its price?",
        options: ["It rises steeply, as for every option", "It falls a little", "It falls to zero"],
        answer: 1,
        reveal: "At 20% it costs 3.67, at 40% 3.28. A wilder year is more often below zero, and the big rises do not pay more than 8.",
      },
      caption: "Orange is the same contract without the cap. Its price goes from 10.45 to 18.02. The blue one hardly moves. **The cap has taken away the volatility.**",
    },
    { from: 0, to: 0.375, params: { slope: 2 }, caption: "Now the smile falls: at the cap the volatility is two points lower than at the start. At 20% the price is 4.47 in place of 3.67. Two points of slope weigh more than twenty points of volatility." },
    { from: 0, to: 1, params: { cap: 0.3 }, caption: "With a cap of 30% the contract is an ordinary option again for low volatilities. Only when a rise of 30% becomes likely does the curve bend." },
  ],
  time: { name: "Volatility", text: (t) => pct(volAt(t), 0) },
  world: ({ cap, slope }) => ({
    open: SWEEP.map((v) => 100 * unit(1, v)),
    capped: SWEEP.map((v) => piece(cap, v)),
    tilted: SWEEP.map((v) => piece(cap, v, v - slope / 100)),
  }),
  panels: ({ open, capped: flat, tilted }, { cap, slope }) => [
    chart({
      id: "payoff",
      label: "Payoff of one year, and the density of the yearly return",
      height: 320,
      span: 6,
      x: { min: -0.6, max: 0.8, ticks: [-0.5, 0, 0.5], format: (v) => pct(v, 0), label: "Return of the year" },
      y: { min: 0, max: 0.4, ticks: [0, 0.1, 0.2, 0.3], format: (v) => pct(v, 0), label: "Paid at the end" },
      draw: (p, t, ink) => {
        const s = volAt(t);
        const density = RETURNS.map((R) => normPdf((Math.log(1 + R) - (BASE.r - (s * s) / 2)) / s) / s / (1 + R));
        const top = 5.2;
        p.band(RETURNS, RETURNS.map(() => 0), density.map((d) => (0.36 * d) / top), ink.random, 0.25);
        p.line(RETURNS, RETURNS.map((R) => Math.max(R, 0)), { color: ink.random, width: 1.5, dash: [6, 4] });
        p.line(RETURNS, RETURNS.map((R) => Math.min(Math.max(R, 0), cap)), { color: ink.drift, width: 3 });
      },
    }),
    chart({
      id: "price",
      label: "Price of this year against the volatility",
      height: 320,
      span: 6,
      x: { min: LEAST, max: MOST, ticks: [0.1, 0.2, 0.3, 0.4], format: (v) => pct(v, 0), label: "Volatility at the start" },
      y: { min: 0, max: 19, ticks: [0, 5, 10, 15], label: "Price per 100" },
      draw: (p, t, ink) => {
        p.line(SWEEP, open, { color: ink.random, width: 1.75, dash: [6, 4] });
        p.line(SWEEP, flat, { color: ink.drift, width: 2.75 });
        if (slope) p.line(SWEEP, tilted, { color: ink.theory, width: 2.75 });
        const v = volAt(t);
        p.rule("x", v, { color: ink.ink3, width: 1.25 });
        p.dot(v, piece(cap, v), ink.drift, 5);
        if (slope) p.dot(v, piece(cap, v, v - slope / 100), ink.theory, 5);
      },
    }),
  ],
  readouts: (_, { cap, slope }, t) => {
    const v = volAt(t);
    return [
      { label: "Without a cap", value: num(100 * unit(1, v), 2), ink: "random" },
      { label: "With the cap, one volatility", value: num(piece(cap, v), 2), ink: "drift" },
      { label: "With the cap, falling smile", value: slope ? num(piece(cap, v, v - slope / 100), 2) : "no slope set", ink: "theory" },
    ];
  },
  legend: [
    { mark: "dash", ink: "random", label: "Without a cap" },
    { mark: "line", ink: "drift", label: "With the cap, one volatility" },
    { mark: "line", ink: "theory", label: "With the cap, lower volatility at the cap" },
    { mark: "band", ink: "random", label: "Density of the yearly return" },
  ],
});

export const scenes = { "best-price-in-hindsight": best, "same-today-different-tomorrow": twoWorlds, "cap-hides-the-volatility": capped };
