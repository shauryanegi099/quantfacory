import { chart, ease, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { bound, bridgeSd, days, FINE, freeSd, HOURS, levy, LEVELS, touch, walks } from "./maths";

const STEPS = 160;
const CATS = 400;
const metres = (v: number) => `${num(v, 0)} m`;
const clock = (h: number) => {
  const m = Math.round(h * 60);
  return `${14 + Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
};

const cat = scene<{ known: boolean; end: number; seed: number }, { paths: Float64Array[]; hours: Float64Array; spread: Float64Array }>({
  title: "Home by six",
  description:
    "Four hundred possible walks of a cat along a street are drawn from two o'clock to six o'clock. If it is only known where the cat was at two, the walks spread out more and more. If it is also known where it was at six, they spread out and come together again in the shape of a lens, widest in the middle. On the right, the typical distance from the average place is an arch that starts and ends at zero.",
  initial: { known: true, end: 0, seed: 20 },
  seconds: 10,
  controls: [
    { toggle: "known", label: "The cat is seen again at six" },
    { slider: "end", label: "Where it is seen at six", min: -400, max: 400, step: 50, text: metres, when: (p) => p.known },
    { seed: true, label: "New walks" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A cat wanders up and down a street without any plan. After four hours it is typically 200 metres from where it started. Today it sat at the door at two o'clock, and it sits there again at six. How far from the door was it at four o'clock, typically?",
        min: 0,
        max: 300,
        step: 5,
        start: 200,
        truth: 100,
        format: metres,
        why: "After two hours without any other news it would be 141 metres. Being home at six rules out the long trips, and 100 metres are left.",
      },
      caption: "The possible places form a lens: **widest in the middle, and closed at both ends**. What you know about six o'clock also tells you something about four.",
    },
    { from: 0, to: 1, params: { known: false }, caption: "The same cat without the sighting at six. Now the uncertainty only grows, and at four o'clock it is 141 metres. The lens was what is left of this fan when you know the end." },
    {
      from: 0,
      to: 1,
      params: { end: 300 },
      predict: {
        question: "Now the cat is seen at six o'clock 300 metres up the street, an unusually long way. What happens to the width of the lens at four o'clock?",
        options: ["It is wider, because the cat must have moved a lot", "It is narrower, because the cat had to hurry", "It is the same as before"],
        answer: 2,
        reveal: "The lens is tilted, so its middle lies at 150 metres. But its width depends only on the times.",
      },
      caption: "Every walk has been tilted by a straight line, and nothing else has happened to it. **Where the ends are moves the average and not the uncertainty.**",
    },
  ],
  time: { name: "Time", text: (t) => clock(t * HOURS) },
  world: ({ known, end, seed }) => {
    const paths = walks(CATS, STEPS, known ? end : null, seed);
    const hours = range(0, HOURS, STEPS);
    const spread = hours.map((h, i) => {
      const middle = known ? (end * h) / HOURS : 0;
      let s = 0;
      for (const p of paths) s += (p[i] - middle) ** 2;
      return Math.sqrt(s / CATS);
    });
    return { paths, hours, spread };
  },
  panels: ({ paths, hours, spread }, { known, end }) => {
    const sd = (h: number) => (known ? bridgeSd(h) : freeSd(h));
    const middle = (h: number) => (known ? (end * h) / HOURS : 0);
    const x = { min: 0, max: HOURS, ticks: [0, 1, 2, 3, 4], label: "Time of day", format: clock };
    return [
      chart({
        id: "street",
        label: "Possible walks of the cat between two and six o'clock",
        height: 340,
        span: 8,
        scrub: true,
        x,
        y: { min: -480, max: 480, ticks: [-400, -200, 0, 200, 400], label: "Metres from the door, up the street" },
        reveal: true,
        still: (p, ink) => {
          for (let i = 0; i < 90; i++) p.line(hours, paths[i], { color: ink.random, width: 1, alpha: 0.32 });
          p.line(hours, paths[1], { color: ink.random, width: 2.25 });
          p.line(hours, hours.map((h) => middle(h) + 1.96 * sd(h)), { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(hours, hours.map((h) => middle(h) - 1.96 * sd(h)), { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(hours, hours.map(middle), { color: ink.drift, width: 2 });
        },
        over: (p, t, ink) => {
          const i = Math.round(t * STEPS);
          p.dot(0, 0, ink.ink, 4.5);
          if (known) p.dot(HOURS, end, ink.ink, 4.5);
          p.dot(hours[i], paths[1][i], ink.random, 4.5);
        },
      }),
      chart({
        id: "spread",
        label: "Typical distance from the average place",
        height: 340,
        span: 4,
        x: { ...x, ticks: [0, 2, 4] },
        y: { min: 0, max: 220, ticks: [0, 50, 100, 150, 200], label: "Typical distance, metres" },
        draw: (p, t, ink) => {
          const n = Math.round(t * STEPS) + 1;
          p.line(hours, hours.map(sd), { color: ink.theory, width: 2.25, count: n });
          p.line(hours, spread, { color: ink.random, width: 2, count: n });
        },
        over: (p, t, ink) => {
          const i = Math.round(t * STEPS);
          p.dot(hours[i], spread[i], ink.random);
        },
      }),
    ];
  },
  readouts: ({ spread }, { known, end }, t) => {
    const h = t * HOURS;
    return [
      { label: "Average place", value: metres(known ? (end * h) / HOURS : 0), ink: "drift" },
      { label: "Typical distance from it, 400 walks", value: metres(spread[Math.round(t * STEPS)]), theory: metres(known ? bridgeSd(h) : freeSd(h)), ink: "random" },
      { label: "At four o'clock, exact", value: metres(known ? bridgeSd(2) : freeSd(2)), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Possible walks" },
    { mark: "line", ink: "drift", label: "Average" },
    { mark: "line", ink: "theory", label: "Exact, and 95% limits" },
  ],
});

const halving = scene<{ seed: number }, { paths: Float64Array[]; largest: number[] }>({
  title: "A path by halving",
  description:
    "A straight line from zero to a random end point is turned into a Brownian path. In each round every straight piece gets a new point in its middle, moved up or down by a random amount. After ten rounds the line has 1,024 pieces and looks like a Brownian path. On the right, bars show the largest change of each round. They shrink and stay below a line that adds up to a finite number.",
  initial: { seed: 33 },
  seconds: 14,
  controls: [{ seed: true, label: "New path" }],
  steps: [
    { from: 0, to: 0.3, caption: "First only the end point is drawn. Then the middle of each straight piece is moved by a random amount. **Points that have been set never move again.** Each round only adds new ones." },
    {
      from: 0.3,
      to: 0.6,
      predict: {
        question: "Each round draws twice as many random numbers as the round before. What happens to the largest change in a round?",
        options: ["It gets larger, because there are more draws", "It shrinks", "It stays about the same"],
        answer: 1,
        reveal: "The pieces are half as long, so each draw is smaller by a factor of 0.71. The largest of twice as many draws is only a little larger than before. The first effect wins.",
      },
      caption: "The path becomes rough, and its shape no longer changes much.",
    },
    { from: 0.6, to: 1, caption: "From round 7 to round 10 you can hardly see a difference on this scale. **All changes still to come have a finite sum, and it shrinks with every round.** So the lines settle on one path, and it has no gaps." },
  ],
  time: { name: "Round", text: (t) => int(Math.min(LEVELS, Math.floor(t * LEVELS + 1e-9))) },
  world: ({ seed }) => levy(seed),
  panels: ({ paths, largest }) => {
    const last = paths[LEVELS];
    const low = Math.min(0, ...last);
    const high = Math.max(0, ...last);
    const pad = 0.12 * (high - low) + 0.1;
    const state = (t: number) => {
      const n = Math.min(LEVELS, Math.floor(t * LEVELS + 1e-9));
      return { n, f: n === LEVELS ? 0 : ease(Math.min(1, (t * LEVELS - n) / 0.8)) };
    };
    return [
      chart({
        id: "path",
        label: "The path after each round",
        height: 340,
        span: 8,
        x: { min: 0, max: 1, label: "Time" },
        y: { min: low - pad, max: high + pad, label: "Height" },
        draw: (p, t, ink) => {
          const { n, f } = state(t);
          const old = paths[n];
          const xs = (k: number) => range(0, 1, 2 ** k);
          if (f > 0) {
            const next = paths[n + 1];
            const now = next.map((v, i) => (i % 2 ? (old[(i - 1) / 2] + old[(i + 1) / 2]) / 2 + f * (v - (old[(i - 1) / 2] + old[(i + 1) / 2]) / 2) : v));
            p.line(xs(n), old, { color: ink.ink3, width: 1.25, dash: [4, 4] });
            p.line(xs(n + 1), now, { color: ink.drift, width: n > 6 ? 1.5 : 2.25 });
            if (n < 6) now.forEach((v, i) => p.dot(i / 2 ** (n + 1), v, i % 2 ? ink.random : ink.drift, i % 2 ? 4 : 3));
          } else {
            p.line(xs(n), old, { color: ink.drift, width: n > 6 ? 1.5 : 2.25 });
            if (n <= 6) old.forEach((v, i) => p.dot(i / 2 ** n, v, ink.drift, 3));
          }
        },
      }),
      chart({
        id: "largest",
        label: "Largest change in each round",
        height: 340,
        span: 4,
        x: { min: 0.4, max: LEVELS + 0.6, ticks: [2, 4, 6, 8, 10], label: "Round" },
        y: { min: 0, max: 1.1, label: "Largest change" },
        draw: (p, t, ink) => {
          const { n, f } = state(t);
          const heights = Array.from({ length: LEVELS }, (_, i) => (i + 1 <= n ? Math.min(largest[i + 1], 1.1) : i === n ? f * Math.min(largest[i + 1], 1.1) : 0));
          p.bars(heights.map((_, i) => i + 0.65), 0.7, heights, ink.random);
          p.curve(bound, { from: 1, to: LEVELS, color: ink.theory, width: 2, dash: [6, 4] });
        },
      }),
    ];
  },
  readouts: ({ largest }, _, t) => {
    const n = Math.min(LEVELS, Math.floor(t * LEVELS + 1e-9));
    return [
      { label: "Straight pieces", value: int(2 ** n), ink: "drift" },
      { label: "Largest change in this round", value: n ? num(largest[n], 2) : "not yet", ink: "random" },
      { label: "Typical size of one change", value: n ? num(2 ** (-(n + 1) / 2), 3) : "not yet", ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Path so far" },
    { mark: "dot", ink: "random", label: "New points, and the largest change" },
    { mark: "line", ink: "theory", label: "Limit used in the proof" },
  ],
});

const DAYS = 400;
const percent = (v: number) => `${num(v, 1)}%`;

const between = scene<{ a: number; b: number; vol: number; seed: number }, { list: { path: Float64Array; hit: boolean }[]; share: Float64Array; count: Float64Array; hours: Float64Array }>({
  title: "Between two closing prices",
  description:
    "Four hundred possible paths of a price between two closing prices are drawn one after the other. Both closing prices are above a barrier. Paths that touch the barrier on the way have another colour. On the right, the share of touching paths settles on the value of the exact formula. With both closes two percent above the barrier and a volatility of two percent a day it is 13.5 percent.",
  initial: { a: 2, b: 2, vol: 2, seed: 30 },
  seconds: 10,
  controls: [
    { slider: "a", label: "First close above the barrier by", min: 0.5, max: 5, step: 0.5, text: percent },
    { slider: "b", label: "Second close above it by", min: 0.5, max: 5, step: 0.5, text: percent },
    { slider: "vol", label: "Volatility for one day", min: 0.5, max: 4, step: 0.5, text: percent },
    { seed: true, label: "New paths" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Yesterday and today a share closed 2% above a barrier. It moves by about 2% in a day. You have only the two closing prices. How likely is it that the share touched the barrier in between?",
        min: 0,
        max: 100,
        step: 0.5,
        start: 3,
        truth: 13.5,
        format: percent,
        why: "Two closing prices say nothing about the way between them. With distances of 2% and 2% and a daily move of 2%, the formula gives e to the power of −2.",
      },
      caption: "About one path in seven went down to the barrier and came back. **In a list of closing prices, none of them can be seen.**",
    },
    {
      from: 0,
      to: 1,
      params: { a: 4, b: 1 },
      predict: {
        question: "Now the first close is 4% above the barrier, and the second one only 1%. What happens to the chance?",
        options: ["It is the same", "It is higher, because the second close is so near", "It is lower, because the first close is so far away"],
        answer: 0,
        reveal: "Only the product of the two distances counts, and 4 × 1 is 2 × 2.",
      },
      caption: "Another picture, the same 13.5%. A path that starts far away has little time near the barrier, and one that ends close to it has much.",
    },
    { from: 0, to: 1, params: { vol: 1 }, caption: "Half the volatility. The chance does not halve. It falls to 0.03%, because the volatility is squared and stands in an exponent. **For this question the volatility matters more than anything else.**" },
  ],
  time: { name: "Paths", text: (t) => int(Math.max(1, Math.round(t * DAYS))) },
  world: ({ a, b, vol, seed }) => {
    const list = days(DAYS, a, b, vol, seed);
    let hits = 0;
    return { list, share: Float64Array.from(list, (d, i) => (hits += d.hit ? 1 : 0) / (i + 1)), count: range(1, DAYS, DAYS - 1), hours: range(0, 1, FINE) };
  },
  panels: ({ list, share, count, hours }, { a, b, vol }) => {
    const top = Math.max(a, b) + 2.6 * vol * 0.6;
    const exact = touch(a, b, vol);
    const shown = (t: number) => Math.max(1, Math.round(t * DAYS));
    return [
      chart({
        id: "paths",
        label: "Possible paths between the two closing prices",
        height: 340,
        span: 7,
        x: { min: 0, max: 1, ticks: [0, 1], label: "", format: (v) => (v ? "second close" : "first close") },
        y: { min: -0.45 * top, max: top, label: "Percent above the barrier", format: (v) => `${num(v, 0)}%` },
        margin: { right: 30 },
        draw: (p, t, ink) => {
          const n = shown(t);
          for (let i = Math.max(0, n - 90); i < n; i++) if (!list[i].hit) p.line(hours, list[i].path, { color: ink.drift, width: 1, alpha: 0.3 });
          for (let i = Math.max(0, n - 90); i < n; i++) if (list[i].hit) p.line(hours, list[i].path, { color: ink.random, width: 1.25, alpha: 0.75 });
          p.rule("y", 0, { color: ink.ink, width: 2, dash: [] });
        },
        over: (p, t, ink) => {
          p.dot(0, a, ink.ink, 4.5);
          p.dot(1, b, ink.ink, 4.5);
          p.note("barrier", 0, 0, { dx: 6, dy: 14 });
        },
      }),
      chart({
        id: "share",
        label: "Share of paths that touched the barrier",
        height: 340,
        span: 5,
        x: { min: 0, max: DAYS, ticks: [0, 100, 200, 300, 400], label: "Paths so far" },
        y: { min: 0, max: Math.max(0.05, Math.min(1, exact * 2.2)), label: "Share that touched the barrier", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          p.rule("y", exact, { color: ink.theory, width: 2 });
          p.line(count, share, { color: ink.random, width: 2.25, count: shown(t) });
        },
      }),
    ];
  },
  readouts: ({ list, share }, { a, b, vol }, t) => {
    const n = Math.max(1, Math.round(t * DAYS));
    return [
      { label: "Touched the barrier", value: `${list.slice(0, n).filter((d) => d.hit).length} of ${int(n)}`, ink: "random" },
      { label: "Share", value: n < 20 ? "not yet" : pct(share[n - 1], 1), theory: pct(touch(a, b, vol), touch(a, b, vol) < 0.01 ? 2 : 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Stayed above" },
    { mark: "line", ink: "random", label: "Touched the barrier" },
    { mark: "line", ink: "theory", label: "Exact chance" },
  ],
});

export const scenes = { "home-by-six": cat, "path-by-halving": halving, "between-two-closes": between };
