import { chart, range, scene } from "@/lib/engine/scene";
import { num } from "@/lib/format";
import { copy, derivatives, path, pushed, weights, type Claim, type Copy, type Derivatives, type Path, type Weights } from "./maths";

const N = 252;
const at = (t: number) => Math.min(N, Math.round(t * N));

const push = scene<{ size: number; seed: number }, { p: Path; d: Derivatives }>({
  title: "A push at one moment",
  description:
    "A share price over one year. At one moment the Brownian motion gets an extra push, and all later prices are higher by the same factor. The right panel shows how much three quantities change per unit of push, depending on when it comes. The last price changes by 22 whenever the push comes. The average changes by 23.5 for a push at the start, by 11.9 after half a year, and by nothing at the end. The largest price changes by 27 before the peak is reached, and not at all afterwards.",
  initial: { size: 0.5, seed: 9 },
  seconds: 9,
  controls: [{ slider: "size", label: "Size of the push", min: -1, max: 1, step: 0.1, text: (v) => num(v, 1) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.3,
      predict: {
        question: "At one moment the path gets a small extra push up, and all later prices keep it. For which quantity does it not matter when the push comes?",
        options: ["The average price", "The last price", "The largest price"],
        answer: 1,
        reveal: "Every push is still there at the end, whenever it came. The average keeps only the part of the year that comes after the push.",
      },
      caption: "The later the push, the fewer prices it lifts, and the less the average gains. On the right, its line falls from 23.5 towards 0.",
    },
    { from: 0.3, to: 0.6, caption: "Now the push passes the highest point of the year. **Before the peak a push lifts the largest price, and after it a small push does nothing.** The line drops from 27 to 0." },
    { from: 0.6, to: 1, caption: "For every quantity there is such a curve: the effect of a push, for each moment of the path. **This curve is the Malliavin derivative.**" },
  ],
  time: { name: "Day of the push", text: (t) => num(at(t), 0) },
  world: ({ seed }) => {
    const p = path(N, seed);
    return { p, d: derivatives(p) };
  },
  panels: ({ p, d }, { size }) => {
    const f = Math.exp(0.2 * Math.abs(size));
    const [low, high] = [Math.min(...p.price) / (size < 0 ? f : 1), Math.max(...p.price) * (size > 0 ? f : 1)];
    const most = 1.12 * Math.max(d.average[0], d.largest[0], d.last[0]);
    return [
      chart({
        id: "path",
        label: "Share price, with and without the push",
        height: 340,
        span: 7,
        x: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Year" },
        y: { min: low * 0.97, max: high * 1.03, label: "Price" },
        draw: (p2, t, ink) => {
          p2.rule("x", p.time[at(t)], { color: ink.ink3, width: 1.5, dash: [4, 4] });
          p2.line(p.time, pushed(p, at(t), size), { color: ink.drift, width: 3 });
          p2.line(p.time, p.price, { color: ink.ink3, width: 2 });
        },
        over: (p2, t, ink) => p2.dot(p.time[at(t)], p.price[at(t)], ink.drift),
      }),
      chart({
        id: "effect",
        label: "Change per unit of push",
        height: 340,
        span: 5,
        x: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Moment of the push" },
        y: { min: 0, max: most, label: "Change" },
        still: (p2, ink) => {
          p2.line(p.time, d.largest, { color: ink.random, width: 2.5 });
          p2.line(p.time, d.average, { color: ink.theory, width: 2.5 });
          p2.line(p.time, d.last, { color: ink.drift, width: 2.5 });
        },
        over: (p2, t, ink) => {
          const i = at(t);
          p2.dot(p.time[i], d.largest[i], ink.random);
          p2.dot(p.time[i], d.average[i], ink.theory);
          p2.dot(p.time[i], d.last[i], ink.drift);
        },
      }),
    ];
  },
  readouts: ({ d }, _, t) => [
    { label: "Last price", value: num(d.last[at(t)], 1), ink: "drift" },
    { label: "Average price", value: num(d.average[at(t)], 1), ink: "theory" },
    { label: "Largest price", value: num(d.largest[at(t)], 1), ink: "random" },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "With the push; last price" },
    { mark: "line", ink: "theory", label: "Average price" },
    { mark: "line", ink: "random", label: "Largest price" },
  ],
});

const STEPS = Array.from({ length: 21 }, (_, i) => Math.round(5 * 80 ** (i / 20)));
const stage = (t: number) => Math.min(20, Math.round(20 * t));
const BIN = 10;
const LEFT = range(-200, 190, 39);

function shares(x: Float64Array): Float64Array {
  const h = new Float64Array(LEFT.length);
  for (const v of x) {
    const i = Math.floor((v + 200) / BIN);
    if (i >= 0 && i < h.length) h[i] += 1 / x.length;
  }
  return h;
}

const explode = scene<{ seed: number }, Weights[]>({
  title: "A weight from the whole path",
  description:
    "Two ways to find the delta of a bet on the average price of a year, both by weights. The first weight uses only the first step of the path. With more steps in the year this step becomes shorter, and its weights spread out further and further. With 25 steps the error of the delta is 0.08, with 400 steps it is 0.34. The second weight uses the whole path. Its spread does not depend on the number of steps, and its error stays at 0.03.",
  initial: { seed: 1 },
  seconds: 8,
  controls: [{ seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A bet pays 100 if the average price of a year ends above the start. Its delta is found by weights from the first step of each path. With 25 steps a year the error is 0.08. With 400 steps, and the same number of paths, what is the error?",
        min: 0,
        max: 0.6,
        step: 0.01,
        start: 0.08,
        truth: 0.34,
        format: (v) => num(v, 2),
        why: "The weight divides by the spread of the first step. With 16 times as many steps this spread is four times as small, and the error is four times as large.",
      },
      caption: "A finer grid should be better, and here it makes the answer worse. **A weight that knows only the first step has no limit when the steps become small.**",
    },
    { from: 1, to: 0, caption: "Go back, and watch the green bars. They hardly move. **The weight from the whole path does not care how fine the grid is.** With five steps the two methods are nearly the same." },
    { from: 0, to: 0.62, caption: "At 69 steps the old error is already almost five times the new one. So it needs about 22 times as many paths for the same answer." },
  ],
  time: { name: "Steps in the year", text: (t) => num(STEPS[stage(t)], 0) },
  world: ({ seed }) => STEPS.map((m) => weights(m, 2500, seed)),
  panels: (all) => {
    const x = STEPS.map(Math.log10);
    const bars = all.map((w) => [shares(w.first), shares(w.whole)]);
    return [
      chart({
        id: "weights",
        label: "Weights of the paths",
        height: 340,
        span: 7,
        x: { min: -200, max: 200, ticks: [-200, -100, 0, 100, 200], label: "Weight, for a path that pays 100" },
        y: { min: 0, max: 0.5, format: (v) => `${num(100 * v, 0)}%`, label: "Share of the paths" },
        draw: (p, t, ink) => {
          p.bars(LEFT, BIN, bars[stage(t)][1], ink.theory, { alpha: 0.55, gap: 1 });
          p.bars(LEFT, BIN, bars[stage(t)][0], ink.random, { alpha: 0.65, gap: 1 });
        },
      }),
      chart({
        id: "error",
        label: "Error of the delta",
        height: 340,
        span: 5,
        x: { min: x[0], max: x[20], ticks: [5, 25, 100, 400].map(Math.log10), format: (v) => num(10 ** v, 0), label: "Steps in the year" },
        y: { min: 0, max: 0.4, ticks: [0, 0.1, 0.2, 0.3, 0.4], label: "Error with 40,000 paths" },
        still: (p, ink) => {
          p.line(x, all.map((w) => w.errorFirst), { color: ink.random, width: 2.5 });
          p.line(x, all.map((w) => w.errorWhole), { color: ink.theory, width: 2.5 });
        },
        over: (p, t, ink) => {
          p.dot(x[stage(t)], all[stage(t)].errorFirst, ink.random);
          p.dot(x[stage(t)], all[stage(t)].errorWhole, ink.theory);
        },
      }),
    ];
  },
  readouts: (all, _, t) => {
    const w = all[stage(t)];
    return [
      { label: "Error, first step", value: num(w.errorFirst, 2), ink: "random" },
      { label: "Error, whole path", value: num(w.errorWhole, 2), ink: "theory" },
      { label: "Paths needed, compared", value: `${num((w.errorFirst / w.errorWhole) ** 2, 0)} times` },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Weight from the first step" },
    { mark: "bar", ink: "theory", label: "Weight from the whole path" },
  ],
});

const follow = scene<{ claim: string; every: number; seed: number }, Copy>({
  title: "The expected derivative is the hedge",
  description:
    "A contract pays the average price of the year. The copy starts with 100 and holds one share at first, and then sells a little every day, until it holds nothing at the end. The value of the copy ends at 99.4, exactly the average. A second contract pays the square of the last price divided by 100. Its copy holds about two shares and buys more when the price rises. With a trade every day it ends within 1 of the right value, and with one every 21 days it misses it by 3.",
  initial: { claim: "average", every: 1, seed: 3 },
  seconds: 9,
  controls: [
    { choice: "claim", label: "The contract pays", options: [{ value: "average", label: "the average price" }, { value: "square", label: "the last price squared, over 100" }] },
    { slider: "every", label: "A new holding every", min: 1, max: 63, step: 1, text: (v) => (v === 1 ? "day" : `${num(v, 0)} days`) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.5,
      predict: {
        question: "You sold a contract that pays the average price of the year, and you want to copy it with shares. How many shares do you hold?",
        options: ["Half a share all year", "One share at first, and then less every day", "None at first, and then more every day"],
        answer: 1,
        reveal: "A price move lifts only the part of the average that is still to come. After half of the year that is one half.",
      },
      caption: "The price moves, and the holding does not react to it at all. It only counts the days that are left. The value of the copy becomes calmer and calmer.",
    },
    { from: 0.5, to: 1, caption: "At the end nothing is held, and the copy has exactly the average, 99.4. **The rule: hold what you expect of the Malliavin derivative, given today.**" },
    { from: 0, to: 1, params: { claim: "square" }, caption: "The square of the last price. A push is worth more when the price is high, so the copy buys when the price rises. With daily trades it ends very close." },
    { from: 0, to: 1, params: { claim: "square", every: 21 }, caption: "The same with a new holding only every 21 days. The rule is right for trading without pause, and now the copy misses by 3." },
  ],
  time: { name: "Day", text: (t) => num(at(t), 0) },
  world: ({ claim, every, seed }) => copy(claim as Claim, every, seed),
  panels: (c) => {
    const n = c.price.length - 1;
    const all = [...c.price, ...c.value, c.pays];
    const count = (t: number) => Math.max(1, Math.round(t * n)) + 1;
    return [
      chart({
        id: "copy",
        label: "Share price and value of the copy",
        height: 340,
        span: 7,
        x: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Year" },
        y: { min: 0.97 * Math.min(...all), max: 1.03 * Math.max(...all), label: "Value" },
        still: (p, ink) => p.rule("y", c.pays, { color: ink.theory, width: 2, dash: [6, 4] }),
        draw: (p, t, ink) => {
          p.line(c.time, c.price, { color: ink.ink3, width: 2, count: count(t) });
          p.line(c.time, c.value, { color: ink.drift, width: 3, count: count(t) });
        },
        over: (p, t, ink) => p.dot(c.time[count(t) - 1], c.value[count(t) - 1], ink.drift),
      }),
      chart({
        id: "shares",
        label: "Shares held",
        height: 340,
        span: 5,
        x: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Year" },
        y: { min: 0, max: Math.max(1.1, 1.1 * Math.max(...c.shares)), label: "Shares" },
        draw: (p, t, ink) => p.line(c.time, c.shares, { color: ink.random, width: 3, count: count(t) }),
        over: (p, t, ink) => p.dot(c.time[count(t) - 1], c.shares[count(t) - 1], ink.random),
      }),
    ];
  },
  readouts: (c, _, t) => {
    const i = Math.max(1, Math.round(t * (c.price.length - 1)));
    return [
      { label: "Value of the copy", value: num(c.value[i], 1), ink: "drift" },
      { label: "Shares held", value: num(c.shares[i], 2), ink: "random" },
      { label: "The contract will pay", value: num(c.pays, 1), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "ink3", label: "Share price" },
    { mark: "line", ink: "drift", label: "Value of the copy" },
    { mark: "line", ink: "random", label: "Shares held" },
    { mark: "dash", ink: "theory", label: "What the contract pays" },
  ],
});

export const scenes = { "a-push-at-one-moment": push, "a-weight-from-the-whole-path": explode, "the-expected-derivative-is-the-hedge": follow };
