import { Plot, type Painter } from "@/lib/engine/draw";
import { chart, range, scene } from "@/lib/engine/scene";
import { brownianPath, partition } from "@/lib/engine/sims";
import { int, num, pct } from "@/lib/format";
import { mixSeed } from "@/lib/quant/rng";
import { mean } from "@/lib/quant/stats";
import { DAILY, DAY, HALF, measured, realised, SIGMA, tape, type Tape } from "./maths";

const HIKERS = 20;
const MINUTES = 64;
const FINEST = 12;
const READINGS = 2 ** FINEST;
const levelAt = (t: number) => 2 + (FINEST - 2) * t;

/** Running totals of the squares and of the plain sizes of the moves between the cuts. */
function totals(path: Float64Array, cuts: number[]) {
  const squares = new Float64Array(cuts.length);
  const sizes = new Float64Array(cuts.length);
  for (let i = 1; i < cuts.length; i++) {
    const d = path[cuts[i]] - path[cuts[i - 1]];
    squares[i] = squares[i - 1] + d * d;
    sizes[i] = sizes[i - 1] + Math.abs(d);
  }
  return { squares, sizes };
}

/** Twenty different walks, and one number that all of them agree on. */
const hikes = scene<{ seed: number; metres: boolean }, { paths: Float64Array[] }>({
  title: "Twenty hikes, one clock",
  description:
    "Twenty hikers walk for 64 minutes over hilly ground. The first chart shows their altitudes, twenty lines that end at very different heights. The second chart adds up the squares of the changes in altitude. With few readings the twenty totals lie far apart. With more and more readings they close up onto one straight line: the time that has passed. The third chart adds up the plain sizes of the changes. These totals grow without limit as readings are added.",
  initial: { seed: 3, metres: true },
  seconds: 13,
  controls: [{ toggle: "metres", label: "Add up the metres too" }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.8,
      params: { metres: false },
      guess: {
        question: "Twenty hikers walk for 64 minutes. In a typical minute the altitude changes by 1 m, up or down. Each reads it 1,024 times and adds up the *squares* of the changes. The average total is 64 m². How far from 64 is a typical hiker's total?",
        min: 0,
        max: 60,
        step: 0.5,
        start: 25,
        truth: 2.8,
        format: (v) => `${num(v, 1)} m²`,
        why: "The error is $64\\sqrt{2/1024} = 2.8$. The twenty walks have nothing in common, and yet their squares add up to nearly the same number.",
      },
      caption: "Left, twenty different walks. On the right, the squares of their changes add up. The more readings, the closer all totals lie to one line: the **time**.",
    },
    {
      from: 0.2,
      to: 1,
      predict: {
        question: "A third chart: the metres up and down, added up without squaring. What happens as the readings get finer?",
        options: ["The totals settle, like the squares", "The totals grow without end", "The totals shrink to zero"],
        answer: 1,
        reveal: "Four times as many readings find twice as many metres. There is always more up and down between two readings.",
      },
      caption: "The same walks, the same readings. The squares settle on 64. The metres run away, like $\\sqrt n$. \"How many metres did you climb?\" has no answer without \"measured how often?\".",
    },
    { from: 0.5, to: 1, caption: "Look at the middle once more. The hikers could read the *time* from their altitudes, without a watch. The limit of this total is called **quadratic variation**, and it is not random." },
  ],
  time: { name: "Readings", text: (t) => `${int(partition(levelAt(t), FINEST).length - 1)} readings` },
  world: ({ seed }) => ({ paths: Array.from({ length: HIKERS }, (_, i) => brownianPath(READINGS, MINUTES, mixSeed(seed, i))) }),
  panels: ({ paths }, { metres }) => {
    const x = { min: 0, max: MINUTES, ticks: [0, 16, 32, 48, 64], label: "Minutes" };
    const clock = range(0, MINUTES, READINGS);
    const coarse = range(0, MINUTES, READINGS / 16);
    const thin = paths.map((path) => coarse.map((_, i) => path[16 * i]));
    /** Lines through at most about 300 of the cuts. */
    const lines = (kind: "squares" | "sizes") => (p: Parameters<NonNullable<Parameters<typeof chart>[0]["draw"]>>[0], t: number, ink: { random: string; theory: string }) => {
      const cuts = partition(levelAt(t), FINEST);
      const every = Math.max(1, Math.floor(cuts.length / 300));
      const kept = cuts.map((_, i) => i).filter((i) => i % every === 0 || i === cuts.length - 1);
      const xs = kept.map((i) => clock[cuts[i]]);
      if (kind === "squares") {
        let v = 0;
        const spread = cuts.map((c, i) => (i ? 1.96 * Math.sqrt((v += 2 * (clock[c] - clock[cuts[i - 1]]) ** 2)) : 0));
        p.band(xs, kept.map((i) => clock[cuts[i]] - spread[i]), kept.map((i) => clock[cuts[i]] + spread[i]), ink.theory, 0.18);
      }
      for (let h = HIKERS - 1; h >= 0; h--) {
        const total = totals(paths[h], cuts)[kind];
        p.line(xs, kept.map((i) => total[i]), { color: ink.random, width: h ? 1.1 : 2.5, alpha: h ? 0.6 : 1 });
      }
      if (kind === "squares") p.line([0, MINUTES], [0, MINUTES], { color: ink.theory, width: 2.25, dash: [6, 4] });
    };
    return [
      chart({
        id: "altitude",
        label: "Altitude of twenty hikers over 64 minutes",
        height: 320,
        span: metres ? 4 : 6,
        x,
        y: { min: -22, max: 22, ticks: [-20, -10, 0, 10, 20], label: "Altitude above the start, m" },
        still: (p, ink) => {
          for (let h = 1; h < HIKERS; h++) p.line(coarse, thin[h], { color: ink.random, width: 1, alpha: 0.4 });
        },
        draw: (p, t, ink) => {
          const cuts = partition(levelAt(t), FINEST);
          p.line(cuts.map((c) => clock[c]), cuts.map((c) => paths[0][c]), { color: ink.random, width: 2 });
          if (cuts.length < 40) cuts.forEach((c) => p.dot(clock[c], paths[0][c], ink.random, 3));
        },
      }),
      chart({ id: "squares", label: "Running total of the squared changes for each hiker", height: 320, span: metres ? 4 : 6, x, y: { min: 0, max: 130, ticks: [0, 32, 64, 96, 128], label: "Sum of squares, m²" }, draw: lines("squares") }),
      ...(metres ? [chart({ id: "metres", label: "Running total of the metres up and down for each hiker", height: 320, span: 4, x, y: { min: 0, max: 440, ticks: [0, 100, 200, 300, 400], label: "Metres up and down" }, draw: lines("sizes") })] : []),
    ];
  },
  readouts: ({ paths }, { metres: shown }, t) => {
    const cuts = partition(levelAt(t), FINEST);
    const all = paths.map((path) => totals(path, cuts));
    const ends = all.map((a) => a.squares[a.squares.length - 1]);
    const metres = all.map((a) => a.sizes[a.sizes.length - 1]);
    const pieces = cuts.slice(1).map((c, i) => ((c - cuts[i]) * MINUTES) / READINGS);
    return [
      { label: "Sum of squares, average hiker", value: `${num(mean(ends), 1)} m²`, theory: "64", ink: "random" },
      { label: "Typical distance from 64", value: `${num(Math.sqrt(mean(ends.map((e) => (e - MINUTES) ** 2))), 1)} m²`, theory: num(Math.sqrt(pieces.reduce((s, d) => s + 2 * d * d, 0)), 1), ink: "random" },
      ...(shown ? [{ label: "Metres up and down", value: `${num(mean(metres), 0)} m`, theory: num(pieces.reduce((s, d) => s + Math.sqrt((2 * d) / Math.PI), 0), 0), ink: "random" as const }] : []),
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "One line for each hiker" },
    { mark: "dash", ink: "theory", label: "Time that has passed" },
    { mark: "band", ink: "theory", label: "Where 95% of the totals lie" },
  ],
});

const DAYS = 10;
const SLOWEST = 1800;
/** Whole seconds between two prices, from half an hour down to one second. */
const everyAt = (t: number) => Math.max(1, Math.round(SLOWEST ** (1 - t)));
const GRID = [...new Set(Array.from({ length: 90 }, (_, i) => everyAt(i / 89)))];
const gap = (s: number) => (s >= 60 ? `${num(s / 60, s >= 600 || s % 60 === 0 ? 0 : 1)} min` : `${int(s)} s`);

/** Volatility measured from prices that are too close together. */
const tooClose = scene<{ half: number; seed: number }, { market: Tape; found: number[] }>({
  title: "Too close to see",
  description:
    "The left chart shows a fair price that wanders like a Brownian path, and the trades, which jump back and forth between a slightly higher and a slightly lower value. Dots mark the prices that are used, first one every half hour, then one every second, and the chart zooms in with them. In the end the bounce is much larger than the movement of the fair price. The right chart shows the volatility that comes out. With few prices it is uncertain, and it lies around the true 20 percent. With very many prices it climbs far above it, because each trade adds the bounce.",
  initial: { half: 2, seed: 5 },
  seconds: 12,
  controls: [{ slider: "half", label: "Bounce around the fair price", min: 0, max: 4, step: 0.5, text: (v) => `± ${num(v / 100, 3)}%` }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A price has a true volatility of 20% a year. Trades take place 0.02% above or below the fair price, by chance. You measure volatility from one price per *second*, 216,000 prices in ten days. What comes out?",
        min: 0,
        max: 100,
        start: 20,
        truth: 69,
        format: (v) => pct(v / 100, 0),
        why: "Within a second the fair price hardly moves. The bounce is as large as ever. Its squares are added 21,600 times a day and drown everything else.",
      },
      caption: "Each dot is a price that you use, and the left chart zooms in with them. On the right is the volatility that comes out. More prices help at first. Then the bounce takes over.",
    },
    { from: 0, to: 0.31, caption: "Few prices, one every few minutes. The bounce hardly matters, but the band is wide: the measured value may be off by chance. More prices make it narrower." },
    { from: 0.31, to: 1, params: { half: 0 }, caption: "The same market without a bounce. Now the measured value settles on 20%, and more prices are always better. This is the theorem in its pure form." },
  ],
  time: { name: "One price every", text: (t) => gap(everyAt(t)) },
  world: ({ half, seed }) => {
    const market = tape(DAYS, seed, half * (HALF / 2));
    return { market, found: GRID.map((every) => realised(market.seen, DAYS, every)) };
  },
  panels: ({ market, found }, { half }) => {
    const { fair, seen } = market;
    const eta = half * (HALF / 2);
    return [
      {
        id: "tape",
        label: "The prices that are used, and the fair price behind them. The window gets shorter as the prices move closer together.",
        height: 330,
        span: 6,
        draw(p: Painter, t: number) {
          const every = everyAt(t);
          // About forty used prices are in view, and never more than two hours.
          const width = Math.min(40 * SLOWEST ** (1 - t), 7200);
          const last = Math.min(Math.ceil(width) + every, DAY);
          const at = (path: Float64Array, i: number) => 100 * (path[i] - fair[0]);
          const count = Math.ceil(width) + 1;
          let middle = 0;
          for (let i = 0; i < count; i++) middle += at(fair, i) / count;
          const reach = 100 * (2 * DAILY * Math.sqrt(width / DAY) + 3 * HALF);
          const unit = width > 300 ? 60 : 1;
          const plot = new Plot(p, { min: 0, max: width / unit, label: unit > 1 ? "Minutes" : "Seconds" }, { min: middle - reach, max: middle + reach, format: (v) => num(v, 2), label: "Price, % from the start" });
          plot.axes();
          const stride = Math.max(1, Math.floor(width / 1200));
          const all = Array.from({ length: Math.floor(last / stride) + 1 }, (_, i) => i * stride);
          const used = Array.from({ length: Math.floor(last / every) + 1 }, (_, i) => i * every);
          plot.clip(() => {
            plot.line(all.map((i) => i / unit), all.map((i) => at(fair, i)), { color: p.ink.drift, width: 1.75 });
            plot.line(used.map((i) => i / unit), used.map((i) => at(seen, i)), { color: p.ink.random, width: 1.75 });
            used.forEach((i) => plot.dot(i / unit, at(seen, i), p.ink.random, 3.5));
          });
        },
      },
      chart({
        id: "found",
        label: "Measured volatility against the time between two prices",
        height: 330,
        span: 6,
        scrub: true,
        x: { min: SLOWEST, max: 1, log: true, ticks: [1800, 300, 60, 10, 1], format: gap, label: "Time between two prices" },
        y: { min: 0, max: 0.8, ticks: [0, 0.2, 0.4, 0.6, 0.8], format: (v) => pct(v, 0), label: "Measured volatility" },
        draw: (p, t, ink) => {
          const middle = GRID.map((s) => measured(s, eta));
          const error = GRID.map((s, i) => 1.96 * middle[i] * Math.sqrt(s / (2 * DAYS * DAY)));
          p.band(GRID, middle.map((m, i) => m - error[i]), middle.map((m, i) => m + error[i]), ink.theory, 0.2);
          p.line(GRID, middle, { color: ink.theory, width: 2, dash: [6, 4] });
          p.rule("y", SIGMA, { color: ink.drift, width: 1.75, dash: [] });
          const count = Math.max(1, GRID.filter((s) => s >= everyAt(t)).length);
          p.line(GRID, found, { color: ink.random, width: 2.75, count });
        },
        over: (p, t, ink) => p.dot(everyAt(t), realised(seen, DAYS, everyAt(t)), ink.random, 5),
      }),
    ];
  },
  readouts: ({ market }, { half }, t) => {
    const every = everyAt(t);
    return [
      { label: "Prices used in ten days", value: int(Math.floor((DAYS * DAY) / every)), ink: "random" },
      { label: "Measured volatility", value: pct(realised(market.seen, DAYS, every), 1), theory: `${pct(measured(every, half * (HALF / 2)), 1)} on average`, ink: "random" },
      { label: "True volatility", value: pct(SIGMA, 1), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Fair price, true volatility" },
    { mark: "line", ink: "random", label: "Prices used, volatility measured" },
    { mark: "band", ink: "theory", label: "What theory predicts" },
  ],
});

export const scenes = { "twenty-hikes-one-clock": hikes, "too-close-to-see": tooClose };
