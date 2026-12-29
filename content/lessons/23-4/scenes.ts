import { chart, range, scene } from "@/lib/engine/scene";
import { num } from "@/lib/format";
import { clumping, counts, family, familySize, hawkes, independent, rate, type Event } from "./maths";

const END = 60;
const AT = range(0, END, 1800);

const chain = scene<{ n: number; seed: number }, { events: Event[]; rate: Float64Array }>({
  title: "Events that cause events",
  description:
    "An hour of orders. One order a minute comes by itself, and each order calls 0.8 further ones on average. The curve shows the rate at which orders come: it jumps up at each order and falls back within a minute or two. The orders come in bursts, with quiet spells between them. In total there are about five orders a minute, and only one in five came by itself. Without any calls, five orders a minute come evenly, at a constant rate.",
  initial: { n: 0.8, seed: 10 },
  seconds: 10,
  controls: [{ slider: "n", label: "Children per order (always 5 a minute on average)", min: 0, max: 0.95, step: 0.05, text: (v) => num(v, 2) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.5,
      guess: {
        question: "One order a minute comes by itself. Each order, whatever its origin, calls 0.8 further orders on average. How many orders come per minute in all?",
        min: 1,
        max: 10,
        step: 0.1,
        start: 1.8,
        truth: 5,
        format: (v) => num(v, 1),
        why: "The called orders call orders too: 1 + 0.8 + 0.64 + 0.51 and so on. The sum is 1/(1 − 0.8) = 5.",
      },
      caption: "Each order lifts the rate, and the lift dies out with a half-life of 20 seconds. **Orders come in bursts,** and then nothing happens for a while.",
    },
    { from: 0.5, to: 1, caption: "The lower row of dots shows the called orders, the upper row those that came by themselves. **Four of five orders are echoes.** From the times alone nobody can tell which." },
    { from: 0, to: 1, params: { n: 0 }, caption: "The same average with no echo. The rate is a flat line at 5, and the orders come as in a Poisson process." },
    { from: 0, to: 1, params: { n: 0.95 }, caption: "And with 0.95 children per order. The average is still 5 over many hours, but one hour can be nearly empty and the next one overrun." },
  ],
  time: { name: "Minute", text: (t) => num(END * t, 0) },
  world: ({ n, seed }) => {
    const events = hawkes(5 * (1 - n), n, END, seed).sort((a, b) => a.time - b.time);
    return { events, rate: rate(AT, events.map((e) => e.time), 5 * (1 - n), n) };
  },
  panels: ({ events, rate: r }) => {
    const top = Math.max(20, 1.1 * Math.max(...r));
    return [
      chart({
        id: "rate",
        label: "Rate of orders, and the orders themselves",
        height: 360,
        span: 12,
        x: { min: 0, max: END, ticks: [0, 10, 20, 30, 40, 50, 60], label: "Minute" },
        y: { min: -0.24 * top, max: top, ticks: [0, 5, 10, 15, 20, 30, 40, 50].filter((v) => v <= top), label: "Orders a minute" },
        still: (p, ink) => p.rule("y", 5, { color: ink.theory, width: 1.5, dash: [6, 4] }),
        draw: (p, t, ink) => {
          p.line(AT, r, { color: ink.ink3, width: 2, count: Math.max(2, Math.round(t * AT.length)) });
          for (const e of events) {
            if (e.time > END * t) break;
            if (e.generation === 0) p.dot(e.time, -0.08 * top, ink.random, 3);
            else p.dot(e.time, -0.17 * top, ink.drift, 2.5);
          }
        },
      }),
    ];
  },
  readouts: ({ events }, _, t) => {
    const now = events.filter((e) => e.time <= END * t);
    const alone = now.filter((e) => e.generation === 0).length;
    return [
      { label: "Orders a minute so far", value: num(now.length / Math.max(END * t, 1), 1) },
      { label: "Came by themselves", value: num(alone, 0), ink: "random" },
      { label: "Called by others", value: num(now.length - alone, 0), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "ink3", label: "Rate now" },
    { mark: "dash", ink: "theory", label: "Average" },
    { mark: "dot", ink: "random", label: "Came by itself" },
    { mark: "dot", ink: "drift", label: "Called by another" },
  ],
});

const KIDS = range(1, 20, 19);
const kin = scene<{ n: number; seed: number }, { all: Event[]; last: number }>({
  title: "A family of orders",
  description:
    "One order and everything that follows from it, drawn as a tree. Time runs to the right, and each row is one generation. This family has 17 members in 7 generations and dies out after almost four minutes. The right panel shows how large families are when each order has 0.8 children on average: 45 percent consist of a single order, the average is 5, and about 5 percent have more than 20 members.",
  initial: { n: 0.8, seed: 9 },
  seconds: 8,
  controls: [{ slider: "n", label: "Children per order", min: 0.1, max: 0.95, step: 0.05, text: (v) => num(v, 2) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.5,
      predict: {
        question: "Each order has 0.8 children on average, and the average family has 5 members. What is the most frequent size of a family?",
        options: ["5 members", "2 or 3 members", "1 member"],
        answer: 2,
        reveal: "45% of all orders have no child at all. A few very large families bring the average up to 5.",
      },
      caption: "This one is among the larger families. It started with one order at time 0, and nobody could have known then what would follow.",
    },
    { from: 0.5, to: 1, caption: "After the seventh generation it dies out. **Every family does, as long as an order has fewer than one child on average.** This one had 17 members." },
    { from: 0, to: 1, params: { n: 0.4 }, caption: "With 0.4 children per order nearly all families are small. The average size is 1/(1 − 0.4) = 1.7." },
  ],
  time: { name: "Part shown", text: (t) => `${num(100 * t, 0)}%` },
  world: ({ n, seed }) => {
    const all = family(n, seed).slice(0, 600);
    return { all, last: Math.max(1, ...all.map((e) => e.time)) };
  },
  panels: ({ all, last }, { n }) => {
    const deep = Math.max(3, ...all.map((e) => e.generation));
    return [
      chart({
        id: "tree",
        label: "Who called whom",
        height: 340,
        span: 7,
        x: { min: -0.03 * last, max: 1.05 * last, label: "Minutes since the first order" },
        y: { min: -0.5, max: deep + 0.5, ticks: Array.from({ length: Math.min(deep, 8) + 1 }, (_, i) => Math.round((i * deep) / Math.min(deep, 8))), format: (v) => num(v, 0), label: "Generation" },
        draw: (p, t, ink) => {
          for (const e of all) {
            if (e.parent < 0 || e.time > last * t + 1e-9) continue;
            const q = all[e.parent];
            p.line([q.time, e.time], [q.generation, e.generation], { color: ink.ink3, width: 1.5 });
          }
          for (const e of all) if (e.time <= last * t + 1e-9) p.dot(e.time, e.generation, e.generation ? ink.drift : ink.random, 5);
        },
      }),
      chart({
        id: "sizes",
        label: "Sizes of families",
        height: 340,
        span: 5,
        x: { min: 0.4, max: 20.6, ticks: [1, 5, 10, 15, 20], format: (v) => num(v, 0), label: "Members" },
        y: { min: 0, max: Math.max(0.5, 1.1 * familySize(1, n)), format: (v) => `${num(100 * v, 0)}%`, label: "Share of all families" },
        still: (p, ink) => {
          p.bars(KIDS.map((k) => k - 0.4), 0.8, KIDS.map((k) => familySize(k, n)), ink.drift, { alpha: 0.7 });
          p.rule("x", 1 / (1 - n), { color: ink.theory, width: 2, dash: [6, 4] });
        },
        over: (p, t, ink) => p.dot(Math.min(all.filter((e) => e.time <= last * t + 1e-9).length, 20.4), 0, ink.random),
      }),
    ];
  },
  readouts: ({ all, last }, { n }, t) => [
    { label: "Members so far", value: num(all.filter((e) => e.time <= last * t + 1e-9).length, 0), ink: "random" },
    { label: "Average size", value: num(1 / (1 - n), 1), ink: "theory" },
    { label: "Families with one member", value: `${num(100 * familySize(1, n), 0)}%`, ink: "drift" },
  ],
  legend: [
    { mark: "dot", ink: "random", label: "First order" },
    { mark: "dot", ink: "drift", label: "Its descendants" },
    { mark: "dash", ink: "theory", label: "Average size" },
  ],
});

const LEVELS = range(0, 0.95, 19);
const level = (t: number) => Math.min(19, Math.round(19 * t));
const LEFT = range(0, 295, 59);
const DOTS = range(0, 300, 300);

const edge = scene<{ seed: number }, { bars: Float64Array; spread: number; most: number }[]>({
  title: "Closer to one child",
  description:
    "How many orders come in ten minutes, over a thousand such periods. The average is always 50. If no order calls another, the count stays between about 30 and 73, with a spread of 7. With 0.5 children per order the spread is 14, with 0.8 it is 31, and with 0.95 it is 86: many periods are nearly empty, and some have several hundred orders.",
  initial: { seed: 8 },
  seconds: 8,
  controls: [{ seed: true }],
  steps: [
    {
      from: 0,
      to: 10 / 19,
      predict: {
        question: "The average stays at 50 orders in ten minutes. But now each order calls 0.5 others on average, instead of none. What happens to the spread of the count?",
        options: ["It stays at 7, since the average is the same", "It doubles", "It becomes ten times as large"],
        answer: 1,
        reveal: "Orders come in families of two on average, of very different sizes. For long periods the spread is 1/(1 − 0.5) = 2 times as large.",
      },
      caption: "The dashed curve is the count of independent orders. The bars are twice as wide, and the average is the same.",
    },
    { from: 10 / 19, to: 16 / 19, caption: "At 0.8 children the spread is 31 and not 7. **An average of 50 says little about the next ten minutes.**" },
    { from: 16 / 19, to: 1, caption: "Close to 1 every small step counts. From 0.90 to 0.95 the average family grows from 10 to 20 members. At 1 there would be no average any more." },
  ],
  time: { name: "Children per order", text: (t) => num(LEVELS[level(t)], 2) },
  world: ({ seed }) =>
    Array.from(LEVELS, (n, i) => {
      const c = counts(hawkes(5 * (1 - n), n, 10_500, 100 * seed + i).map((e) => e.time), 10, 10_500).slice(50);
      const mean = c.reduce((a, b) => a + b, 0) / c.length;
      const bars = new Float64Array(LEFT.length);
      for (const v of c) bars[Math.min(LEFT.length - 1, Math.floor(v / 5))] += 1 / c.length;
      return { bars, spread: Math.sqrt(c.reduce((a, b) => a + (b - mean) ** 2, 0) / c.length), most: Math.max(...c) };
    }),
  panels: (all) => [
    chart({
      id: "counts",
      label: "Orders in ten minutes",
      height: 340,
      span: 7,
      x: { min: 0, max: 300, ticks: [0, 50, 100, 150, 200, 250, 300], format: (v) => (v === 300 ? "300+" : num(v, 0)), label: "Orders in ten minutes" },
      y: { min: 0, max: 0.3, format: (v) => `${num(100 * v, 0)}%`, label: "Share of all periods" },
      still: (p, ink) => p.line(DOTS, DOTS.map((k) => 5 * independent(k, 50)), { color: ink.theory, width: 2, dash: [6, 4] }),
      draw: (p, t, ink) => p.bars(LEFT, 5, all[level(t)].bars, ink.drift, { alpha: 0.65, gap: 1 }),
      over: (p, t, ink) => p.dot(50, 0, ink.random),
    }),
    chart({
      id: "spread",
      label: "Spread of the count",
      height: 340,
      span: 5,
      x: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Children per order" },
      y: { min: 0, max: 110, ticks: [0, 25, 50, 75, 100], label: "Spread" },
      still: (p, ink) => p.line(LEVELS, LEVELS.map((n) => Math.sqrt(50 * clumping(10, n))), { color: ink.theory, width: 2.5 }),
      over: (p, t, ink) => {
        for (let i = 0; i <= level(t); i++) p.dot(LEVELS[i], Math.min(110, all[i].spread), ink.drift, i === level(t) ? 6 : 3.5);
      },
    }),
  ],
  readouts: (all, _, t) => [
    { label: "Spread, simulated", value: num(all[level(t)].spread, 0), ink: "drift" },
    { label: "By the formula", value: num(Math.sqrt(50 * clumping(10, LEVELS[level(t)])), 0), ink: "theory" },
    { label: "Most orders in ten minutes", value: num(all[level(t)].most, 0) },
  ],
  legend: [
    { mark: "bar", ink: "drift", label: "Simulated" },
    { mark: "dash", ink: "theory", label: "Independent orders, and formula" },
    { mark: "dot", ink: "random", label: "Average" },
  ],
});

export const scenes = { "events-that-cause-events": chain, "a-family-of-orders": kin, "closer-to-one-child": edge };
