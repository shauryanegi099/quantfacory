import { chart, range, scene } from "@/lib/engine/scene";
import { num } from "@/lib/format";
import { beyond, clockDays, clockVol, heavy, jumps, jumpsAbove, smallShare, type Days, type Jump } from "./maths";

const N = 1000;
const SIZES = range(0.5, 6, 45);
const shown = (t: number) => Math.max(1, Math.round(t * N));

const uneven = scene<{ nu: number; seed: number }, { days: Days; law: Float64Array; plain: Float64Array }>({
  title: "A clock that runs unevenly",
  description:
    "A thousand daily returns with a spread of 1 percent. The price wanders like a Brownian motion, but the clock that drives it runs far on some days and hardly at all on others. On average it runs one day per day. Moves above 4 percent then come on 35 days in 10,000. On an ordinary clock they come on 0.6 days in 10,000. The right panel shows how the number of days falls with the size of the move.",
  initial: { nu: 1, seed: 4 },
  seconds: 8,
  controls: [{ slider: "nu", label: "Variance of the clock, a day", min: 0, max: 3, step: 0.25, text: (v) => (v === 0 ? "0, ordinary clock" : num(v, 2)) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.5,
      guess: {
        question: "A price moves with a spread of 1% a day. On an ordinary clock a move above 4% comes on 0.6 days in 10,000. Now the clock runs unevenly. The spread is still 1%. On how many days in 10,000 does the price move more than 4%?",
        min: 0,
        max: 100,
        step: 0.1,
        start: 0.6,
        truth: 34.9,
        format: (v) => num(v, 1),
        why: "On most days the clock hardly runs, and on a few it runs four or five times as far. The large moves come from these few days.",
      },
      caption: "The spread is the same, and large moves are 55 times as frequent. Between them the days are *calmer* than on an ordinary clock.",
    },
    { from: 0.5, to: 1, caption: "On the right, the normal curve falls off a cliff. **The random clock gives a straight line on this scale.** From 4% to 5% a move becomes four times as rare here, and a hundred times as rare on the normal curve." },
    { from: 0, to: 1, params: { nu: 0 }, caption: "The same spread on an ordinary clock. A move above 4% now comes about once in 63 years." },
  ],
  time: { name: "Day", text: (t) => num(shown(t), 0) },
  world: ({ nu, seed }) => ({ days: clockDays(N, nu, seed), law: SIZES.map((x) => beyond(x, nu)), plain: SIZES.map((x) => beyond(x, 0)) }),
  panels: ({ days, law, plain }) => {
    const x = range(1, N, N - 1);
    const low = (v: number) => Math.max(-2.5, Math.log10(1e4 * v));
    return [
      chart({
        id: "returns",
        label: "Daily returns",
        height: 340,
        span: 7,
        x: { min: 0, max: N, ticks: [0, 250, 500, 750, 1000], label: "Day" },
        y: { min: -7, max: 7, ticks: [-4, 0, 4], format: (v) => `${num(v, 0)}%`, label: "Return" },
        still: (p, ink) => {
          p.rule("y", 4, { color: ink.random, width: 1.5, dash: [6, 4] });
          p.rule("y", -4, { color: ink.random, width: 1.5, dash: [6, 4] });
        },
        draw: (p, t, ink) => p.bars(x.slice(0, shown(t)), 1, days.moves.slice(0, shown(t)), ink.drift, { base: 0 }),
        over: (p, t, ink) => {
          for (let i = 0; i < shown(t); i++) if (Math.abs(days.moves[i]) > 4) p.dot(i + 1, days.moves[i], ink.random, 4);
        },
      }),
      chart({
        id: "tail",
        label: "How often a move is larger than x",
        height: 340,
        span: 5,
        x: { min: 0.5, max: 6, ticks: [1, 2, 3, 4, 5, 6], format: (v) => `${num(v, 0)}%`, label: "Size of the move" },
        y: { min: -2, max: 4, ticks: [-2, -1, 0, 1, 2, 3, 4], format: (v) => (v < 0 ? num(10 ** v, -v) : num(10 ** v, 0)), label: "Days in 10,000" },
        still: (p, ink) => {
          p.line(SIZES, plain.map(low), { color: ink.ink3, width: 2, dash: [6, 4] });
          p.line(SIZES, law.map(low), { color: ink.theory, width: 3 });
        },
        over: (p, t, ink) => {
          const n = shown(t);
          for (let s = 1; s <= 5; s += 0.5) {
            let c = 0;
            for (let i = 0; i < n; i++) if (Math.abs(days.moves[i]) > s) c++;
            if (c > 0) p.dot(s, Math.log10((1e4 * c) / n), ink.drift, 4);
          }
        },
      }),
    ];
  },
  readouts: ({ days }, { nu }, t) => [
    { label: "Days above 4% so far", value: num(days.moves.slice(0, shown(t)).filter((m) => Math.abs(m) > 4).length, 0), ink: "random" },
    { label: "Expected in 10,000 days", value: num(1e4 * beyond(4, nu), 1), ink: "theory" },
    { label: "Normal curve", value: num(1e4 * beyond(4, 0), 1) },
  ],
  legend: [
    { mark: "bar", ink: "drift", label: "Simulated" },
    { mark: "line", ink: "theory", label: "Formula" },
    { mark: "dash", ink: "ink3", label: "Normal curve" },
    { mark: "dot", ink: "random", label: "Beyond 4%" },
  ],
});

const DAYS = 10;
const TOP = Math.log10(5);
const cut = (t: number) => 10 ** (TOP - t * (TOP + 4));

/** The path made of the first k jumps, as a staircase. */
function stairs(all: Jump[], k: number): [Float64Array, Float64Array] {
  const part = all.slice(0, k).sort((a, b) => a.time - b.time);
  const x = [0];
  const y = [0];
  for (const j of part) {
    const last = y[y.length - 1];
    x.push(j.time, j.time);
    y.push(last, last + j.size);
  }
  x.push(DAYS);
  y.push(y[y.length - 1]);
  return [Float64Array.from(x), Float64Array.from(y)];
}
const size = (v: number) => `${v >= 0.995 ? num(v, 1) : v >= 0.0995 ? num(v, 2) : v >= 0.00995 ? num(v, 3) : num(v, 4)}%`;

const only = scene<{ nu: number; seed: number }, { all: Jump[]; whole: [Float64Array, Float64Array] }>({
  title: "A path of jumps",
  description:
    "Ten days of a price that moves only by jumps. The jumps are put in one after another, the largest first. With the jumps above 1 percent the path is a rough staircase. With all jumps above 0.1 percent it can hardly be told from the full path: the smaller ones carry only 0.9 percent of the variance. But their number has no end. Each time the limit becomes ten times smaller, about 46 more jumps appear.",
  initial: { nu: 1, seed: 11 },
  seconds: 9,
  controls: [{ slider: "nu", label: "Variance of the clock, a day", min: 0.5, max: 5, step: 0.5, text: (v) => num(v, 1) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.36,
      predict: {
        question: "This price never glides. It moves only by jumps, large and small. How many jumps does it make in ten days?",
        options: ["About ten, one a day", "A few hundred", "Infinitely many"],
        answer: 2,
        reveal: "There is no smallest jump. But most of them are so small that all together they hardly move the price.",
      },
      caption: "Here are the jumps above 0.1%, about 30 of them. **The path is nearly complete.** All smaller jumps together carry 0.9% of the variance.",
    },
    { from: 0.36, to: 1, caption: "Go on, and the picture hardly changes. The number does: **each step to jumps ten times smaller adds about 46 more,** without end. So a computer may leave out the small ones." },
    { from: 0, to: 0.6, params: { nu: 4 }, caption: "A clock that runs more unevenly. The variance is the same, but now fewer and larger jumps carry it." },
  ],
  time: { name: "Jumps larger than", text: (t) => size(cut(t)) },
  world: ({ nu, seed }) => {
    const all = jumps(DAYS, nu, 1e-4, seed);
    return { all, whole: stairs(all, all.length) };
  },
  panels: ({ all, whole }, { nu }) => {
    const top = Math.max(4, ...whole[1].map(Math.abs)) * 1.15;
    const logs = range(-4, TOP, 160);
    const counts = logs.map((v) => DAYS * jumpsAbove(10 ** v, nu));
    return [
      chart({
        id: "path",
        label: "Log price, in percent",
        height: 340,
        span: 7,
        x: { min: 0, max: DAYS, ticks: [0, 2, 4, 6, 8, 10], label: "Day" },
        y: { min: -top, max: top, format: (v) => `${num(v, 0)}%`, label: "Price since the start" },
        still: (p, ink) => p.line(whole[0], whole[1], { color: ink.ink3, width: 1.5 }),
        draw: (p, t, ink) => {
          const [x, y] = stairs(all, all.filter((j) => Math.abs(j.size) > cut(t)).length);
          p.line(x, y, { color: ink.drift, width: 3 });
        },
      }),
      chart({
        id: "count",
        label: "How many jumps are larger than x",
        height: 340,
        span: 5,
        x: { min: -4, max: TOP, ticks: [-4, -2, 0], format: (v) => `${num(10 ** v, -v)}%`, label: "Size of the jump" },
        y: { min: 0, max: 1.15 * Math.max(counts[0], all.length), label: "Jumps in ten days" },
        still: (p, ink) => p.line(logs, counts, { color: ink.theory, width: 2.5, dash: [6, 4] }),
        draw: (p, t, ink) => {
          const n = 80;
          const x = range(Math.log10(cut(t)), TOP, n);
          p.line(x, x.map((v) => all.filter((j) => Math.abs(j.size) > 10 ** v).length), { color: ink.drift, width: 3 });
        },
        over: (p, t, ink) => p.dot(Math.log10(cut(t)), all.filter((j) => Math.abs(j.size) > cut(t)).length, ink.drift),
      }),
    ];
  },
  readouts: ({ all }, { nu }, t) => [
    { label: "Jumps put in", value: num(all.filter((j) => Math.abs(j.size) > cut(t)).length, 0), ink: "drift" },
    { label: "Expected", value: num(DAYS * jumpsAbove(cut(t), nu), 1), ink: "theory" },
    { label: "Variance still missing", value: `${num(100 * smallShare(cut(t), nu), 1)}%` },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "Jumps put in" },
    { mark: "line", ink: "ink3", label: "Full path" },
    { mark: "dash", ink: "theory", label: "Expected number" },
  ],
});

const STRIKES = range(82, 118, 36);
const TIMES = Array.from({ length: 31 }, (_, i) => (5 / 252) * 100.8 ** (i / 30));
const at = (t: number) => Math.min(30, Math.round(30 * t));
const span = (T: number) => (T < 0.08 ? `${num(252 * T, 0)} days` : T < 0.95 ? `${num(12 * T, 1)} months` : `${num(T, 1)} years`);

const fade = scene<{ nu: number; theta: number }, Float64Array[]>({
  title: "Heavy tails that fade",
  description:
    "Implied volatility by strike, for a price on a random clock whose variance is 50 days. For one week the curve is a deep smile: 10 percent in the middle and about 50 percent at the sides. After one year it is nearly flat at 19.5 percent. The right panel shows why: the excess kurtosis falls like one over the time. If the clock leans downwards, the smile turns into a slope that falls to the right. A clock with a variance of one day, which fits daily returns, has almost no smile left after one month.",
  initial: { nu: 50, theta: 0 },
  seconds: 8,
  controls: [
    { slider: "nu", label: "Variance of the clock, a day", min: 1, max: 60, step: 1, text: (v) => num(v, 0) },
    { slider: "theta", label: "Lean of the clock, a year", min: -0.2, max: 0.2, step: 0.02, text: (v) => `${num(100 * v, 0)}%` },
  ],
  steps: [
    {
      from: 0,
      to: 0.62,
      predict: {
        question: "The model has heavy tails, and all days follow the same rule, independently. What happens to the smile when options run longer?",
        options: ["It becomes deeper, because more can happen", "It stays the same", "It becomes flat"],
        answer: 2,
        reveal: "Many independent moves are added up, and the sum comes close to the normal curve. The excess kurtosis falls like one over the time.",
      },
      caption: "For one week the curve is a deep smile. After four months it is shallow. **Independent days forget their heavy tails.**",
    },
    { from: 0.62, to: 1, caption: "After two years the curve is flat at 20%. Real smiles become flatter with time too, but more slowly than this." },
    { from: 0, to: 0.31, params: { theta: -0.14 }, caption: "Now the price leans down whenever the clock runs far. Large moves are mostly falls, and the smile becomes a slope, as in share indices." },
    { from: 0, to: 0.31, params: { nu: 1 }, caption: "A clock with a variance of 1 day. It has the heavy tails that daily returns show. **But after one month its smile is almost gone.** No single clock can do both." },
  ],
  time: { name: "Time to run", text: (t) => span(TIMES[at(t)]) },
  world: ({ nu, theta }) => TIMES.map((T) => STRIKES.map((K) => clockVol(K, T, nu / 252, theta))),
  panels: (all, { nu, theta }) => {
    const logT = TIMES.map(Math.log10);
    const k = TIMES.map((T) => Math.log10(heavy(T, nu / 252, theta)));
    return [
      chart({
        id: "smile",
        label: "Implied volatility by strike",
        height: 340,
        span: 7,
        x: { min: 82, max: 118, ticks: [85, 90, 95, 100, 105, 110, 115], label: "Strike, price now is 100" },
        y: { min: 0, max: 60, ticks: [0, 20, 40, 60], format: (v) => `${num(v, 0)}%`, label: "Implied volatility" },
        still: (p, ink) => p.rule("y", 20, { color: ink.theory, width: 2, dash: [6, 4] }),
        draw: (p, t, ink) => {
          const good = Array.from(all[at(t)]).map((v, i) => [STRIKES[i], v]).filter(([, v]) => Number.isFinite(v));
          p.line(good.map((g) => g[0]), good.map((g) => g[1]), { color: ink.drift, width: 3 });
        },
      }),
      chart({
        id: "kurtosis",
        label: "Excess kurtosis by time",
        height: 340,
        span: 5,
        x: { min: logT[0], max: logT[30], ticks: [5 / 252, 1 / 12, 0.5, 2].map(Math.log10), format: (v) => (v < -1.5 ? "1 week" : v < -1 ? "1 month" : v < 0 ? "6 months" : "2 years"), label: "Time to run" },
        y: { min: -2, max: 2, ticks: [-2, -1, 0, 1, 2], format: (v) => (v < 0 ? num(10 ** v, -v) : num(10 ** v, 0)), label: "Excess kurtosis" },
        still: (p, ink) => p.line(logT, k, { color: ink.random, width: 2.5 }),
        over: (p, t, ink) => p.dot(logT[at(t)], k[at(t)], ink.random),
      }),
    ];
  },
  readouts: (all, { nu, theta }, t) => [
    { label: "Volatility at 100", value: `${num(all[at(t)][18], 1)}%`, ink: "drift" },
    { label: "At 90 and at 110", value: `${num(all[at(t)][8], 1)}%, ${num(all[at(t)][28], 1)}%`, ink: "drift" },
    { label: "Excess kurtosis", value: num(heavy(TIMES[at(t)], nu / 252, theta), 2), ink: "random" },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "Implied volatility" },
    { mark: "dash", ink: "theory", label: "Ordinary clock, 20%" },
    { mark: "line", ink: "random", label: "Excess kurtosis" },
  ],
});

export const scenes = { "a-clock-that-runs-unevenly": uneven, "a-path-of-jumps": only, "heavy-tails-that-fade": fade };
