import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { brownianPath, futures } from "@/lib/engine/sims";
import { int, num, pct } from "@/lib/format";
import { normCdf, normInv, normPdf } from "@/lib/quant/normal";
import { mixSeed } from "@/lib/quant/rng";
import { mean } from "@/lib/quant/stats";

const PAST = 16;
const AHEAD = 16;
const PER_DAY = 12;
const FUTURES = 500;
const TODAY = 3;
/** The part of the animation in which the past is drawn. */
const TOLD = 0.3;

/** A Brownian path that is known to start at a and to end at b. */
function between(a: number, b: number, days: number, seed: number) {
  const n = days * PER_DAY;
  const w = brownianPath(n, days, seed);
  return w.map((v, i) => a + v + (i / n) * (b - a - w[n]));
}

interface Machine {
  past: Float64Array;
  next: Float64Array[];
  slope: number;
}

/** Two machines with different pasts that stand at the same point today. */
const pasts = scene<{ memory: number; seed: number }, { machines: Machine[] }>({
  title: "Two pasts, one present",
  description:
    "Two charts show the error of a filling machine over the last 16 days. Machine A crept up from minus 3 to plus 3 millilitres. Machine B came down from plus 9 to plus 3. From today on, many possible futures fan out from each. A third chart compares where the two machines may stand. Without memory the two histograms lie on top of each other, however different the pasts were. With memory, where part of the old trend goes on, they move apart.",
  initial: { memory: 0, seed: 11 },
  seconds: 11,
  controls: [{ slider: "memory", label: "Part of the old trend that goes on", min: 0, max: 1, step: 0.1, text: (v) => pct(v, 0) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Two filling machines give 3 ml too much today. A crept up from −3 ml over the last 16 days. B came down from +9 ml. Both wander at random, by 1 ml in a typical day. In 16 days, how many ml will A be above B, on average?",
        min: -12,
        max: 12,
        start: 6,
        truth: 0,
        format: (v) => `${int(v)} ml`,
        why: "The next moves know nothing about the last ones. Both start from +3, so both have the same futures. The past has done all it can do: it brought them here.",
      },
      caption: "Blue is what happened, orange is what may come. The pasts are opposite. The two histograms on the right lie on top of each other.",
    },
    {
      from: 0.3,
      to: 1,
      params: { memory: 0.5 },
      predict: {
        question: "Now give the machines a memory: half of the old trend goes on. What do you need to know to forecast?",
        options: ["Only where the machine stands today", "Where it stands and how it got there", "Nothing, the average is always 0"],
        answer: 1,
        reveal: "Now the direction of the past is part of the future.",
      },
      caption: "The histograms move apart. Today's value is no longer enough. A path like this is **not** a Brownian motion: its next moves depend on its old ones.",
    },
    { from: 0.3, to: 1, caption: "Back to no memory. Whoever knows the last 16 days forecasts no better than somebody who only knows today. That is the **Markov property**." },
  ],
  time: { name: "Day", text: (t) => (t < TOLD ? `${int(Math.round(PAST * (1 - t / TOLD)))} days ago` : t === TOLD ? "today" : `in ${num((AHEAD * (t - TOLD)) / (1 - TOLD), 1)} days`) },
  world: ({ memory, seed }) => {
    const n = AHEAD * PER_DAY;
    const machine = (from: number, k: number): Machine => {
      const slope = (memory * (TODAY - from)) / PAST;
      return { past: between(from, TODAY, PAST, mixSeed(seed, k)), slope, next: futures(TODAY, FUTURES, n, AHEAD, mixSeed(seed, 10 + k)).map((f) => f.map((v, i) => v + (slope * i) / PER_DAY)) };
    };
    return { machines: [machine(-3, 1), machine(9, 2)] };
  },
  panels: ({ machines }) => {
    const back = range(-PAST, 0, PAST * PER_DAY);
    const on = range(0, AHEAD, AHEAD * PER_DAY);
    const fan = (id: string, label: string, title: string, { past, next, slope }: Machine) =>
      chart({
        id,
        label,
        height: 330,
        span: 4,
        margin: { left: 34, right: 10 },
        x: { min: -PAST, max: AHEAD, ticks: [-16, 0, 16], format: (v) => (v === 0 ? "today" : v < 0 ? "−16" : "+16"), label: "Days" },
        y: { min: -11, max: 17, ticks: [-10, -5, 0, 5, 10, 15], label: title },
        draw: (p, t, ink) => {
          p.line(back, past, { color: ink.drift, width: 2.5, count: Math.round(Math.min(t / TOLD, 1) * back.length) });
          if (t <= TOLD) return;
          const count = Math.round(((t - TOLD) / (1 - TOLD)) * (on.length - 1)) + 1;
          for (let i = 0; i < 70; i++) p.line(on, next[i], { color: ink.random, width: 1, alpha: 0.35, count });
          p.line(on, on.map((d) => TODAY + slope * d), { color: ink.theory, width: 2.25, dash: [6, 4], count });
          p.rule("x", 0, { color: ink.ink3, width: 1 });
        },
        over: (p, t, ink) => {
          if (t >= TOLD) p.dot(0, TODAY, ink.ink, 5);
        },
      });
    return [
      fan("a", "Past and possible futures of machine A", "Machine A, ml too much", machines[0]),
      fan("b", "Past and possible futures of machine B", "Machine B, ml too much", machines[1]),
      chart({
        id: "both",
        label: "Where the two machines may stand",
        height: 330,
        span: 4,
        margin: { left: 14, right: 10 },
        x: { min: -11, max: 17, ticks: [-10, 0, 10], label: "ml too much" },
        y: { min: 0, max: 0.31, ticks: [], label: "A filled, B outlined" },
        draw: (p, t, ink) => {
          const day = t <= TOLD ? 0 : (AHEAD * (t - TOLD)) / (1 - TOLD);
          const k = Math.round(day * PER_DAY);
          if (k < 12) return p.rule("x", TODAY, { color: ink.random, width: 3, dash: [] });
          const [a, b] = machines.map((m) => histogram(Float64Array.from(m.next, (f) => f[k]), -11, 17, 28));
          p.bars(a.left, a.width, a.density, ink.random, { alpha: 0.55 });
          const xs: number[] = [];
          const ys: number[] = [];
          b.density.forEach((d, i) => {
            xs.push(b.left[i], b.left[i] + b.width);
            ys.push(d, d);
          });
          p.line(xs, ys, { color: ink.ink, width: 1.75 });
          const s = Math.sqrt(day);
          machines.forEach((m) => p.curve((v) => normPdf((v - TODAY - m.slope * day) / s) / s, { color: ink.theory, width: 2, dash: [6, 4] }));
        },
      }),
    ];
  },
  readouts: ({ machines }, _, t) => {
    const day = t <= TOLD ? 0 : (AHEAD * (t - TOLD)) / (1 - TOLD);
    const k = Math.round(day * PER_DAY);
    const at = (m: Machine) => mean(m.next.map((f) => f[k]));
    const spread = Math.sqrt(mean(machines[0].next.map((f) => (f[k] - at(machines[0])) ** 2)));
    return [
      { label: "Machine A, average", value: `${num(at(machines[0]), 1)} ml`, theory: num(TODAY + machines[0].slope * (k / PER_DAY), 1), ink: "random" },
      { label: "Machine B, average", value: `${num(at(machines[1]), 1)} ml`, theory: num(TODAY + machines[1].slope * (k / PER_DAY), 1), ink: "random" },
      { label: "Spread of A", value: `${num(spread, 1)} ml`, theory: num(Math.sqrt(k / PER_DAY), 1), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "What happened" },
    { mark: "line", ink: "random", label: "What may come" },
    { mark: "dash", ink: "theory", label: "What theory predicts" },
  ],
});

const NOW = 9;
const LATER = 16;
const S = 0.25;
/** Marks on the axis of the change of the average, for quantities of different size. */
const DAYS_UP = [-5, 0, 5, 10, 15, 20];
const SMALL_UP = [-0.5, 0, 0.5, 1, 1.5, 2];
type Kind = "level" | "square" | "clock" | "raw" | "exp";
const KINDS: Record<Kind, { f: (b: number, t: number) => number; later: (b: number, u: number) => number; min: number; max: number; change: number[]; name: string }> = {
  level: { f: (b) => b, later: (b) => b, min: -12, max: 16, change: DAYS_UP, name: "B" },
  square: { f: (b) => b * b, later: (b, u) => b * b + u, min: 0, max: 130, change: DAYS_UP, name: "B²" },
  clock: { f: (b, t) => b * b - t, later: (b) => b * b - NOW, min: -30, max: 100, change: DAYS_UP, name: "B² − t" },
  raw: { f: (b) => Math.exp(S * b), later: (b, u) => Math.exp(S * b + (S * S * u) / 2), min: 0, max: 12, change: SMALL_UP, name: "exp(B/4)" },
  exp: { f: (b, t) => Math.exp(S * b - (S * S * t) / 2), later: (b) => Math.exp(S * b - (S * S * NOW) / 2), min: 0, max: 9, change: SMALL_UP, name: "exp(B/4 − t/32)" },
};

/** Freeze one path, let the futures burst out, and ask which quantity stays level on average. */
const fair = scene<{ kind: Kind; seed: number }, { past: Float64Array; next: Float64Array[]; average: Float64Array; error: Float64Array }>({
  title: "Which of these is fair?",
  description:
    "One path is followed for nine days and then frozen at the value 3. Hundreds of futures burst out of that point. The left chart shows a quantity that is calculated from the path: its level, its square, its square minus the time, or an exponential. The right chart shows how the average over all futures changes. For the square it climbs by one unit a day. Once the time is subtracted it stays level. The level itself and the corrected exponential stay level too.",
  initial: { kind: "square", seed: 12 },
  seconds: 10,
  controls: [
    {
      choice: "kind",
      label: "Quantity",
      options: [
        { value: "level", label: "B" },
        { value: "square", label: "B²" },
        { value: "clock", label: "B² − t" },
        { value: "raw", label: "exp(B/4)" },
        { value: "exp", label: "exp(B/4 − t/32)" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A machine is off by 3 ml today, so its squared error is 9. It wanders by 1 ml in a typical day. What is its squared error in 16 days, on average?",
        min: 0,
        max: 60,
        start: 9,
        truth: 25,
        format: int,
        why: "Today's square plus the new variance: $9 + 16 = 25$. The error itself stays at 3 on average. Its square does not, because errors up and down both make it larger.",
      },
      caption: "The futures of the **squared** error. The thick line is their average. It climbs by 1 a day, as steadily as a clock.",
    },
    { from: 0, to: 1, params: { kind: "clock" }, caption: "The same futures, with the clock subtracted: $B_t^2 - t$. The average stays level, although only about a third of the futures end higher than today." },
    {
      from: 0,
      to: 1,
      params: { kind: "exp" },
      predict: {
        question: "Now the exponential, as in a price that grows by percentages, with its own correction. Most futures end lower than today. What does their average do?",
        options: ["It falls with most of them", "It stays level", "It rises, because the high ones are very high"],
        answer: 1,
        reveal: "A few very high futures make up for the many low ones, exactly.",
      },
      caption: "$e^{\\sigma B_t - \\sigma^2 t/2}$ is fair as well. This is the model of a stock price without growth. The correction $\\sigma^2 t/2$ is the size that keeps the average level.",
    },
  ],
  time: { name: "Day", text: (t) => (t === 0 ? "today" : `in ${num(LATER * t, 1)} days`) },
  world: ({ kind, seed }) => {
    const { f } = KINDS[kind];
    const n = LATER * PER_DAY;
    const past = between(0, TODAY, NOW, mixSeed(seed, 1)).map((b, i) => f(b, i / PER_DAY));
    const next = futures(TODAY, 1200, n, LATER, mixSeed(seed, 2)).map((b) => b.map((v, i) => f(v, NOW + i / PER_DAY)));
    const average = Float64Array.from({ length: n + 1 }, (_, i) => mean(next.map((p) => p[i])));
    const error = average.map((a, i) => 1.96 * Math.sqrt(mean(next.map((p) => (p[i] - a) ** 2)) / next.length));
    return { past, next, average, error };
  },
  panels: ({ past, next, average, error }, { kind }) => {
    const { min, max, name, later, change } = KINDS[kind];
    const back = range(-NOW, 0, NOW * PER_DAY);
    const on = range(0, LATER, LATER * PER_DAY);
    const countAt = (t: number) => Math.round(t * (on.length - 1)) + 1;
    return [
      chart({
        id: "fan",
        label: `Futures of ${name} from one frozen point`,
        height: 340,
        span: 8,
        scrub: true,
        x: { min: -NOW, max: LATER, ticks: [-8, 0, 8, 16], format: (v) => (v ? `${v > 0 ? "+" : "−"}${Math.abs(v)}` : "today"), label: "Days" },
        y: { min, max, label: name },
        draw: (p, t, ink) => {
          const count = countAt(t);
          for (let i = 0; i < 160; i++) p.line(on, next[i], { color: ink.random, width: 0.9, alpha: 0.28, count });
          p.line(back, past, { color: ink.drift, width: 2.5 });
          p.line(on, on.map((u) => later(TODAY, u)), { color: ink.theory, width: 2.25, dash: [6, 4], count });
          p.line(on, average, { color: ink.ink, width: 3.25, count });
        },
        over: (p, t, ink) => {
          p.dot(0, average[0], ink.drift, 5.5);
          p.dot(on[countAt(t) - 1], average[countAt(t) - 1], ink.ink, 5);
        },
      }),
      chart({
        id: "average",
        label: "Change of the average over all futures since today",
        height: 340,
        span: 4,
        x: { min: 0, max: LATER, ticks: [0, 8, 16], format: (v) => (v ? `+${v}` : "today"), label: "Days" },
        y: { min: 1.4 * change[0], max: 1.05 * change[5], ticks: change, label: "Change of the average" },
        draw: (p, t, ink) => {
          const upTo = on.subarray(0, countAt(t));
          p.band(upTo, upTo.map((_, i) => average[i] - average[0] - error[i]), upTo.map((_, i) => average[i] - average[0] + error[i]), ink.random, 0.25);
          p.line(on, on.map((u) => later(TODAY, u) - later(TODAY, 0)), { color: ink.theory, width: 2.25, dash: [6, 4], count: countAt(t) });
          p.line(on, average.map((a) => a - average[0]), { color: ink.ink, width: 3, count: countAt(t) });
        },
      }),
    ];
  },
  readouts: ({ next, average }, { kind }, t) => {
    const i = Math.round(t * LATER * PER_DAY);
    const digits = kind === "exp" || kind === "raw" ? 2 : 1;
    return [
      { label: "Today", value: num(average[0], digits), ink: "drift" },
      { label: "Average of the futures", value: num(average[i], digits), theory: num(KINDS[kind].later(TODAY, i / PER_DAY), digits), ink: "random" },
      { label: "Futures above today", value: pct(next.filter((p) => p[i] > average[0]).length / next.length, 0), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Possible futures" },
    { mark: "line", ink: "ink", label: "Average of 1,200 futures" },
    { mark: "dash", ink: "theory", label: "Average in theory" },
  ],
});

const LONG = 9;
const CUTS = 90;
const MANY = 3000;

/** The exponential martingale over a long time: a level average, carried by very few paths. */
const giants = scene<{ sigma: number; seed: number }, { logs: Float64Array[] }>({
  title: "Few carry the average",
  description:
    "Three thousand paths of the exponential martingale start at 1. On a logarithmic scale most of them sink, and the line of the middle path falls steadily. A few climb to enormous values. The average stays near 1. The second chart orders the paths by size and shows how much of the total the largest ones hold. At first every path holds its share. In the end the largest hundredth holds most of the total.",
  initial: { sigma: 1, seed: 6 },
  seconds: 11,
  controls: [{ slider: "sigma", label: "σ, spread of the exponent after time 1", min: 0.2, max: 1, step: 0.1, text: (v) => num(v, 1) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 4 / LONG,
      guess: {
        question: "$M_t = e^{B_t - t/2}$ starts at 1 and has the average 1 at every time. How many of 100 paths are above 1 at time 4?",
        min: 0,
        max: 100,
        start: 50,
        truth: 16,
        format: int,
        why: "$M_4 > 1$ means $B_4 > 2$, and that is one standard deviation. Only 16 of 100 paths are above their own average.",
      },
      caption: "Most paths sink, along the dashed line. A few rise so far that the average stays at 1.",
    },
    { from: 4 / LONG, to: 1, caption: "On the right, the thin line is a world of equal shares. The longer you wait, the fewer paths carry the average. At time 9 the largest hundredth should hold about three quarters of the total. Your 3,000 paths may have missed a giant, and then their average is far off." },
    { from: 0, to: 1, params: { sigma: 0.2 }, caption: "A stock with a volatility of 20%, over nine years. The paths stay close together, and the largest hundredth holds only about 4%. Here an average of 3,000 paths can be trusted." },
  ],
  time: { name: "Time", text: (t) => `time ${num(LONG * t, 1)}` },
  world: ({ sigma, seed }) => ({ logs: Array.from({ length: MANY }, (_, i) => brownianPath(CUTS, LONG, mixSeed(seed, i)).map((b, k) => sigma * b - (sigma * sigma * k * LONG) / CUTS / 2)) }),
  panels: ({ logs }, { sigma }) => {
    const times = range(0, LONG, CUTS);
    const shown = logs.slice(0, 90).map((l) => l.map(Math.exp));
    const sample = times.map((_, k) => mean(logs.map((l) => Math.exp(l[k]))));
    const kAt = (t: number) => Math.round(t * CUTS);
    const shares = range(-3, 0, 90).map((e) => 10 ** e);
    return [
      chart({
        id: "paths",
        label: "Paths of the exponential martingale on a logarithmic scale",
        height: 340,
        span: 7,
        scrub: true,
        x: { min: 0, max: LONG, ticks: [0, 1, 4, 9], label: "Time" },
        y: { min: 1e-4, max: 300, log: true, ticks: [0.0001, 0.01, 1, 100], format: (v) => ({ 0.0001: "0.0001", 0.01: "0.01" })[v] ?? int(v), label: "exp(σB − σ²t/2), log scale" },
        draw: (p, t, ink) => {
          const count = kAt(t) + 1;
          for (const path of shown) p.line(times, path, { color: ink.random, width: 1, alpha: 0.4, count });
          p.line(times, times.map((u) => Math.exp((-sigma * sigma * u) / 2)), { color: ink.theory, width: 2.25, dash: [6, 4], count });
          p.line(times, sample, { color: ink.ink, width: 3, count });
        },
        over: (p, t, ink) => p.dot(times[kAt(t)], sample[kAt(t)], ink.ink, 5),
      }),
      chart({
        id: "shares",
        label: "How much of the total the largest paths hold",
        height: 340,
        span: 5,
        x: { min: 0.001, max: 1, log: true, ticks: [0.001, 0.01, 0.1, 1], format: (v) => pct(v, v < 0.01 ? 1 : 0), label: "Largest paths, share of all" },
        y: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], format: (v) => pct(v, 0), label: "Part of the total they hold" },
        draw: (p, t, ink) => {
          const k = kAt(t);
          const { cumulative, total } = ordered(logs, k);
          p.line(shares, shares, { color: ink.ink3, width: 1.25 });
          p.line(shares, shares.map((s) => (s >= 1 ? 1 : normCdf(sigma * Math.sqrt(times[k]) + normInv(s)))), { color: ink.theory, width: 2.25, dash: [6, 4] });
          p.line(shares, shares.map((s) => cumulative[Math.round(s * MANY) - 1] / total), { color: ink.random, width: 2.75 });
          p.rule("x", 0.01, { color: ink.ink3, width: 1 });
        },
      }),
    ];
  },
  readouts: ({ logs }, { sigma }, t) => {
    const k = Math.round(t * CUTS);
    const spread = sigma * Math.sqrt((k * LONG) / CUTS);
    const { cumulative, total } = ordered(logs, k);
    return [
      { label: "Average of 3,000 paths", value: num(total / MANY, 2), theory: "1", ink: "random" },
      { label: "Paths above 1", value: pct(logs.filter((l) => l[k] > 0).length / MANY, 1), theory: pct(k ? 1 - normCdf(spread / 2) : 0, 1), ink: "random" },
      { label: "Held by the largest 1%", value: pct(cumulative[MANY / 100 - 1] / total, 0), theory: pct(normCdf(spread + normInv(0.01)), 0), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Paths, and what the largest hold" },
    { mark: "line", ink: "ink", label: "Average of 3,000 paths" },
    { mark: "dash", ink: "theory", label: "Middle path, and shares in theory" },
  ],
});

/** Running total of the values at one time, from the largest down. */
function ordered(logs: Float64Array[], k: number) {
  const values = Float64Array.from(logs, (l) => Math.exp(l[k])).sort().reverse();
  let total = 0;
  const cumulative = values.map((v) => (total += v));
  return { cumulative, total };
}

export const scenes = { "two-pasts-one-present": pasts, "which-of-these-is-fair": fair, "few-carry-the-average": giants };
