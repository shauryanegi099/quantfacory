import { chart, ease, histogram, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normInv, normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { mean } from "@/lib/quant/stats";
import { densityOfBest, densityOfKth, hurdle, meanOfBest, meanOfKth } from "./maths";

const DOTS = 600;
const FLY = 0.16;

interface Bend {
  name: string;
  g: (u: number) => number;
  density: (y: number) => number;
  low: number;
  high: number;
  top: number;
  line: number;
  below: number;
}
const BENDS: Record<string, Bend> = {
  square: { name: "Area of a square, u²", g: (u) => u * u, density: (y) => (y > 0 ? 0.5 / Math.sqrt(y) : 99), low: 0, high: 1, top: 4, line: 0.1, below: Math.sqrt(0.1) },
  wait: { name: "Waiting time, −log(1 − u)", g: (u) => -Math.log(1 - u), density: (y) => Math.exp(-y), low: 0, high: 5, top: 1.1, line: 1, below: 1 - Math.exp(-1) },
  normal: { name: "Normal quantile", g: normInv, density: normPdf, low: -3.2, high: 3.2, top: 0.5, line: 0, below: 0.5 },
  fold: { name: "Two for one, 4u(1 − u)", g: (u) => 4 * u * (1 - u), density: (y) => (y < 1 ? 0.5 / Math.sqrt(1 - y) : 99), low: 0, high: 1, top: 4, line: 0.1, below: 1 - Math.sqrt(0.9) },
};

/** Where the strip lands, and the average density there. */
function landing(bend: string, strip: number): { lo: number; hi: number; density: number } {
  const [a, b] = [BENDS[bend].g(strip), BENDS[bend].g(strip + 0.1)];
  const lo = Math.min(a, b);
  const turns = bend === "fold" && strip < 0.5 && strip + 0.1 > 0.5; // the strip holds the turning point
  const hi = turns ? 1 : Math.max(a, b);
  // with two inputs for each result, the other side brings its dots too
  const share = bend === "fold" ? Math.sqrt(1 - lo) - Math.sqrt(1 - hi) : 0.1;
  return { lo, hi, density: share / (hi - lo) };
}

/** Evenly spread draws go up to a curve and out to the side. */
const stretchTheAxis = scene<{ bend: string; strip: number; seed: number }, { u: Float64Array; y: Float64Array }>({
  title: "Bend the axis, move the heap",
  description: "Dots start evenly spread along the bottom axis and leave a small mark there. Each one rises to a curve, turns, and slides to the axis on the left. Where the curve is flat, many dots arrive close together. Where it is steep, they are pulled apart. The histogram beside it collects the arrivals and fills up under the exact density.",
  initial: { bend: "square", strip: 0.1, seed: 4 },
  seconds: 10,
  controls: [
    { choice: "bend", label: "Curve", options: Object.entries(BENDS).map(([value, b]) => ({ value, label: b.name })) },
    { slider: "strip", label: "Follow the strip that starts at", min: 0.02, max: 0.88, step: 0.02, text: (v) => num(v, 2) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A machine cuts square tiles. The side is any length between 0 and 1 metre, all equally likely. What share of the tiles has an area below 0.1 square metres?",
        min: 0,
        max: 100,
        start: 10,
        truth: 31.6,
        step: 0.1,
        format: (v) => `${num(v, 1)}%`,
        why: "An area below 0.1 means a side below √0.1 = 0.316 metres. Evenly spread sides do not give evenly spread areas.",
      },
      caption: "Every dot is one tile. It starts at its side length, rises to the curve and reads off its area on the left. The curve is flat near zero, so many different sides give almost the same small area.",
    },
    { from: 1, to: 1, params: { strip: 0.8 }, caption: "Follow the blue strip. Its tenth of all tiles, with sides from 0.80 to 0.90, is stretched over areas from 0.64 to 0.81. The same dots over 1.7 times the length: the density drops to $1/1.7 = 0.59$. **Dots are never lost, only moved.**" },
    {
      from: 0,
      to: 1,
      params: { bend: "wait", strip: 0.86 },
      predict: { question: "Now we want waiting times: most of them short, a few very long. What must the curve look like?", options: ["Flat at first, and very steep at the end", "Steep at first, flat at the end", "A straight line"], answer: 0, reveal: "Flat makes a heap at short times. Steep pulls the last few dots far apart." },
      caption: "This curve is the quantile function of the waiting time. Its last tenth of the axis is stretched over everything beyond 2.3. A computer makes waiting times in exactly this way.",
    },
    { from: 0, to: 1, params: { bend: "normal", strip: 0.46 }, caption: "And this curve makes a bell: steep at both ends, flat in the middle. Any distribution can be made from evenly spread numbers, if you know its quantile function." },
  ],
  time: { name: "Dots sent", text: (t) => `${int(DOTS * Math.min(1, t / (1 - FLY)))} dots` },
  world: ({ bend, seed }) => {
    const rng = createRng(seed);
    const u = Float64Array.from({ length: DOTS }, () => Math.min(Math.max(rng.uniform(), 1e-6), 1 - 1e-6));
    return { u, y: u.map(BENDS[bend].g) };
  },
  panels: ({ u, y }, { bend, strip }) => {
    const b = BENDS[bend];
    const lines = range(0.0005, 0.9995, 300);
    const landed = (t: number) => (t >= 1 ? DOTS : Math.max(0, Math.floor(((t - FLY) / (1 - FLY)) * DOTS)));
    const { lo, hi } = landing(bend, strip);
    const bins = 40;
    return [
      chart({
        id: "curve",
        label: "Evenly spread dots rise to the curve and slide to the left axis",
        height: 380,
        span: 6,
        x: { min: 0, max: 1, label: "Evenly spread number u", ticks: [0, 0.25, 0.5, 0.75, 1] },
        y: { min: b.low, max: b.high, label: "Result y" },
        draw: (p, t, ink) => {
          p.band([strip, strip + 0.1], [b.low, b.low], [b.high, b.high], ink.drift, 0.1);
          p.band([0, 1], [lo, lo], [hi, hi], ink.drift, 0.14);
          p.line(lines, lines.map(b.g), { color: ink.ink2, width: 2 });
          const { ctx } = p.p;
          const done = landed(t);
          for (let i = 0; i < DOTS; i++) {
            const f = i < done ? 1 : (t - (i / DOTS) * (1 - FLY)) / FLY;
            if (f < 0) break;
            const inside = u[i] >= strip && u[i] < strip + 0.1;
            const up = ease(phase(f, 0, 0.55));
            const side = ease(phase(f, 0.5, 1));
            ctx.globalAlpha = f >= 1 ? (inside ? 0.8 : 0.35) : 0.95;
            ctx.fillStyle = inside ? ink.drift : ink.random;
            ctx.beginPath();
            ctx.arc(p.x(u[i] * (1 - side)) + (f >= 1 ? 2 + ((i * 7) % 9) : 0), p.y(b.low + (Math.min(y[i], b.high) - b.low) * up), f >= 1 ? 2 : 3, 0, 7);
            ctx.fill();
          }
          // where the dots came from
          ctx.globalAlpha = 0.5;
          for (let i = 0; i < DOTS && (i / DOTS) * (1 - FLY) <= t; i++) {
            ctx.fillStyle = u[i] >= strip && u[i] < strip + 0.1 ? ink.drift : ink.random;
            ctx.fillRect(p.x(u[i]) - 0.6, p.box.bottom - 7, 1.2, 7);
          }
          ctx.globalAlpha = 1;
        },
      }),
      chart({
        id: "heap",
        label: "Histogram of the results, and their exact density",
        height: 380,
        span: 6,
        x: { min: b.low, max: b.high, label: "Result y" },
        y: { min: 0, max: b.top, label: "Density of the results" },
        draw: (p, t, ink) => {
          p.band([lo, hi], [0, 0], [b.top, b.top], ink.drift, 0.14);
          const n = landed(t);
          const h = histogram(y.subarray(0, n), b.low, b.high, bins);
          p.bars(h.left, h.width, h.density.map((v) => Math.min(v, b.top)), ink.random, { alpha: 0.6 });
          p.curve((v) => Math.min(b.density(v), b.top * 1.02), { color: ink.theory, width: 2.25, points: 400 });
          p.rule("x", b.line, { color: ink.ink3 });
        },
      }),
    ];
  },
  readouts: ({ y }, { bend, strip }, t) => {
    const b = BENDS[bend];
    const n = t >= 1 ? DOTS : Math.max(0, Math.floor(((t - FLY) / (1 - FLY)) * DOTS));
    const { lo, hi, density } = landing(bend, strip);
    let below = 0;
    for (let i = 0; i < n; i++) if (y[i] < b.line) below++;
    return [
      { label: `Results below ${num(b.line, b.line === 0.1 ? 1 : 0)}`, value: pct(n ? below / n : 0, 1), theory: pct(b.below, 1), ink: "random" },
      { label: "The strip of 0.10 becomes", value: num(hi - lo, 2), ink: "drift" },
      { label: "Density there", value: num(density, 2), ink: "drift" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Random draws" },
    { mark: "bar", ink: "drift", label: "One strip, before and after" },
    { mark: "line", ink: "theory", label: "Exact density" },
  ],
});

const EVENINGS = 400;
const ROWS = 14;
const LATE = 10;

/** Groups of friends, evening after evening, and the one we watch. */
const lastToArrive = scene<{ friends: number; who: string; seed: number }, { all: Float64Array; watched: Float64Array; total: Float64Array; k: number }>({
  title: "Waiting for the last one",
  description: "Each row is one evening. Dots on the row are the moments at which the friends arrive, and the marked dot is the one the group waits for. New evenings push in from the bottom. Beside it, the waiting times of all evenings so far form a histogram that settles on an exact curve, far to the right of the average delay of a single friend.",
  initial: { friends: 10, who: "last", seed: 3 },
  seconds: 11,
  controls: [
    { slider: "friends", label: "Friends", min: 1, max: 50, step: 1 },
    { choice: "who", label: "Watch", options: [{ value: "last", label: "The last to arrive" }, { value: "middle", label: "The middle one" }, { value: "first", label: "The first to arrive" }] },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Ten friends meet for dinner. Each is late by 10 minutes on average: often less, sometimes much more. They sit down when all ten are there. How long is the average wait, in minutes?",
        min: 0,
        max: 100,
        start: 10,
        step: 0.1,
        truth: 29.3,
        format: (v) => `${num(v, 1)} min`,
        why: "The group is as slow as its slowest member, and with ten people somebody has a bad evening almost every time.",
      },
      caption: "Read one row from left to right. Most friends come early. The marked dot, the last one, is nearly always far out. No friend is worse than before. You only look at the worst of ten.",
    },
    { from: 0.4, to: 1, params: { who: "first" }, caption: "The first to arrive is 1 minute late on average: 10 minutes divided by 10 friends. The largest and the smallest of a sample say as much about the **size of the sample** as about the people in it." },
    {
      from: 0,
      to: 1,
      params: { friends: 50 },
      predict: { question: "Fifty friends instead of ten. The average wait for the last one was 29 minutes. What is it now?", options: ["About 146 minutes", "About 90 minutes", "About 45 minutes"], answer: 2, reveal: "Forty more people add only 16 minutes. The maximum grows, but very slowly." },
      caption: "The wait grows like the logarithm of the number of friends. This is typical for a maximum, as long as the tails are not too heavy.",
    },
    { from: 0.3, to: 1, params: { friends: 50, who: "middle" }, caption: "The middle one of fifty is another story. The histogram is narrow (look at the axis), and hardly moves with the size of the group. Middle places are stable. Extreme places are not." },
  ],
  time: { name: "Evening", text: (t) => `evening ${Math.max(1, Math.round(t * EVENINGS))}` },
  world: ({ friends, who, seed }) => {
    const rng = createRng(seed);
    const k = who === "last" ? friends : who === "first" ? 1 : Math.ceil(friends / 2);
    const all = new Float64Array(EVENINGS * friends);
    const watched = new Float64Array(EVENINGS);
    const total = new Float64Array(EVENINGS + 1);
    for (let e = 0; e < EVENINGS; e++) {
      const row = all.subarray(e * friends, (e + 1) * friends);
      for (let i = 0; i < friends; i++) row[i] = -LATE * Math.log(1 - rng.uniform());
      row.sort();
      watched[e] = row[k - 1];
      total[e + 1] = total[e] + watched[e];
    }
    return { all, watched, total, k };
  },
  panels: ({ all, watched, total, k }, { friends }) => {
    const now = (t: number) => Math.max(1, Math.round(t * EVENINGS));
    const right = 80;
    const far = friends < 3 || k === friends ? right : k === 1 ? 12 : 30; // the histogram looks closer
    const exact = range(0, far, 240);
    const curve = exact.map((x) => densityOfKth(x, friends, k, LATE));
    const top = Math.max(...curve) * 1.25;
    return [
      chart({
        id: "evenings",
        label: "Arrival times, one row for each evening",
        height: 340,
        span: 6,
        x: { min: 0, max: right, label: "Minutes late" },
        y: { min: 0, max: ROWS + 0.6, label: "The latest evenings", ticks: [] },
        margin: { left: 16 },
        draw: (p, t, ink) => {
          const at = Math.max(1, t * EVENINGS);
          const last = now(t);
          for (let r = 0; r <= ROWS; r++) {
            const e = last - 1 - r;
            if (e < 0) break;
            const y = r + 0.6 + Math.min(Math.max(at - last, -0.5), 0.5) * 0.6;
            if (y > ROWS + 0.4) continue;
            const when = watched[e];
            p.line([0, Math.min(when, right)], [y, y], { color: ink.ink3, width: 1 });
            for (let i = 0; i < friends; i++) if (i !== k - 1) p.dot(all[e * friends + i], y, ink.drift, 2.6);
            if (when <= right) p.dot(when, y, ink.random, 5);
          }
          p.rule("x", meanOfKth(friends, k, LATE), { color: ink.theory });
        },
      }),
      chart({
        id: "waits",
        label: "All waits so far, and the exact density",
        height: 340,
        span: 6,
        x: { min: 0, max: far, label: "Minutes late" },
        y: { min: 0, max: top, label: "Density of the wait", format: (v) => num(v, top < 0.1 ? 3 : 2) },
        draw: (p, t, ink) => {
          const h = histogram(watched.subarray(0, now(t)), 0, far, 32);
          p.bars(h.left, h.width, h.density.map((v) => Math.min(v, top)), ink.random, { alpha: 0.6 });
          p.line(exact, curve, { color: ink.theory, width: 2.25 });
          p.rule("x", total[now(t)] / now(t), { color: ink.random });
          p.rule("x", LATE, { color: ink.drift });
        },
        over: (p, _, ink) => p.note("one friend", LATE, top, { dx: 6, dy: 12, color: ink.drift }),
      }),
    ];
  },
  readouts: ({ watched, total, k }, { friends }, t) => {
    const n = Math.max(1, Math.round(t * EVENINGS));
    let early = 0;
    for (let e = 0; e < n; e++) if (watched[e] <= 15) early++;
    const F = 1 - Math.exp(-1.5);
    let chance = 0;
    for (let j = k, c = 1; j <= friends; j++) {
      c = 1;
      for (let i = 0; i < j; i++) c *= (friends - i) / (i + 1);
      chance += c * F ** j * (1 - F) ** (friends - j);
    }
    return [
      { label: "Average wait so far", value: `${num(total[n] / n, 1)} min`, theory: num(meanOfKth(friends, k, LATE), 1), ink: "random" },
      { label: "Average for one friend", value: `${LATE} min`, ink: "drift" },
      { label: "Here within 15 minutes", value: pct(early / n, 1), theory: pct(chance, 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "The one you watch" },
    { mark: "bar", ink: "drift", label: "The others" },
    { mark: "line", ink: "theory", label: "Exact" },
  ],
});

/** Strategies without skill, tried one after another. */
const bestBacktest = scene<{ tries: number; years: string; seed: number }, { ratio: Float64Array; best: Float64Array; ns: number[]; expected: number[]; bar: number[] }>({
  title: "The best of 200 useless strategies",
  description: "Dots appear from left to right, one for each trading strategy that is tried on past data. None has any skill, so the dots scatter evenly around a Sharpe ratio of zero. A line follows the best result so far. It climbs in steps, quickly at first and then ever more slowly, close to an exact curve. Beside it, the distribution of the best result moves away from the distribution of a single one.",
  initial: { tries: 200, years: "5", seed: 9 },
  seconds: 10,
  controls: [
    { slider: "tries", label: "Strategies tried", min: 10, max: 2000, step: 10, text: (v) => int(v) },
    { choice: "years", label: "Years of data", options: ["1", "3", "5", "10"].map((value) => ({ value, label: value })) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You test 200 trading strategies on 5 years of data. None of them has any skill: their true average gain is zero. What Sharpe ratio does the best one show, on average?",
        min: 0,
        max: 4,
        step: 0.01,
        start: 0,
        truth: 1.23,
        format: (v) => num(v, 2),
        why: "One strategy without skill has a typical error of 1/√5 = 0.45. The best of 200 is about 2.75 of these errors above zero.",
      },
      caption: "Each dot is a strategy that is pure luck. After 200 of them the best one looks like something you could sell to an investor.",
    },
    { from: 0, to: 1, params: { years: "1" }, caption: "With one year of data the best useless strategy shows about 2.75 on average. The shorter the history, the better the luckiest idea looks." },
    {
      from: 0,
      to: 1,
      params: { tries: 2000 },
      predict: { question: "Back to 5 years, but 2,000 strategies instead of 200. How much better does the best one look?", options: ["About a quarter better", "About twice as good", "Ten times as good"], answer: 0, reveal: "From 1.23 to 1.54 on average. A maximum of normal draws grows very slowly." },
      caption: "The first 20 tries alone lift the best one from 0 to 0.84. The other 1,980 add only 0.70. **The first few tries do most of the damage**, and they are the ones people forget to mention.",
    },
  ],
  time: { name: "Strategies tried", text: (t, { ratio }) => `${int(Math.max(1, Math.round(t * ratio.length)))} tried` },
  world: ({ tries, years, seed }) => {
    const rng = createRng(seed);
    const scale = 1 / Math.sqrt(Number(years));
    const ratio = Float64Array.from({ length: tries }, () => rng.normal() * scale);
    const best = new Float64Array(tries);
    ratio.forEach((v, i) => (best[i] = i ? Math.max(best[i - 1], v) : v));
    const ns = [...new Set(Array.from({ length: 50 }, (_, i) => Math.round(tries ** (i / 49))))];
    return { ratio, best, ns, expected: ns.map((n) => meanOfBest(n) * scale), bar: ns.map((n) => hurdle(n) * scale) };
  },
  panels: ({ ratio, best, ns, expected, bar }, { tries, years }) => {
    const scale = 1 / Math.sqrt(Number(years));
    const count = (t: number) => Math.max(1, Math.round(t * tries));
    const y = { min: -3.2 * scale, max: 4.6 * scale };
    const top = 1.75;
    const xs = range(y.min, y.max, 160);
    return [
      chart({
        id: "tries",
        label: "Sharpe ratio of every strategy, and the best so far",
        height: 350,
        span: 7,
        scrub: true,
        x: { min: 0, max: tries, label: "Strategies tried" },
        y: { ...y, label: "Sharpe ratio in the backtest" },
        draw: (p, t, ink) => {
          const n = count(t);
          p.rule("y", 0, { color: ink.drift, dash: [] });
          const { ctx } = p.p;
          ctx.fillStyle = ink.random;
          ctx.globalAlpha = tries > 500 ? 0.35 : 0.55;
          for (let i = 0; i < n; i++) {
            ctx.beginPath();
            ctx.arc(p.x(i + 1), p.y(ratio[i]), tries > 500 ? 1.8 : 2.6, 0, 7);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
          p.line(ns, bar, { color: ink.ink2, dash: [3, 4], width: 1.75 });
          p.line(ns, expected, { color: ink.theory, width: 2.25 });
          p.line(range(1, tries, tries - 1), best, { color: ink.random, width: 2.75, count: n });
        },
        over: (p, t, ink) => p.dot(count(t), best[count(t) - 1], ink.random, 5.5),
      }),
      chart({
        id: "best",
        label: "Distribution of one Sharpe ratio, and of the best one",
        height: 350,
        span: 5,
        x: { ...y, label: "Sharpe ratio in the backtest" },
        y: { min: 0, max: top, label: "Density, for scores in standard errors" },
        draw: (p, t, ink) => {
          const n = count(t);
          p.area(xs, xs.map((v) => normPdf(v / scale)), ink.drift, 0.18);
          p.curve((v) => normPdf(v / scale), { color: ink.drift, width: 1.75 });
          p.curve((v) => densityOfBest(v / scale, n), { color: ink.theory, width: 2.5, points: 300 });
          p.rule("x", best[n - 1], { color: ink.random, width: 2, dash: [] });
        },
        over: (p, t, ink) => p.note(`best of ${int(count(t))}`, y.min, top, { dx: 8, dy: 14, color: ink.theory }),
      }),
    ];
  },
  readouts: ({ ratio, best }, { tries, years }, t) => {
    const n = Math.max(1, Math.round(t * tries));
    const scale = 1 / Math.sqrt(Number(years));
    return [
      { label: "Best so far", value: num(best[n - 1], 2), theory: num(meanOfBest(n) * scale, 2), ink: "random" },
      { label: "Average of all", value: num(mean(ratio.subarray(0, n)), 2), theory: "0.00", ink: "drift" },
      { label: "Luck passes this 1 time in 20", value: num(hurdle(n) * scale, 2) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Best so far" },
    { mark: "line", ink: "theory", label: "Best on average, exact" },
    { mark: "line", ink: "drift", label: "One strategy" },
    { mark: "dash", ink: "ink", label: "Passed 1 time in 20" },
  ],
});

export const scenes = { "stretch-the-axis": stretchTheAxis, "last-to-arrive": lastToArrive, "best-backtest": bestBacktest };
