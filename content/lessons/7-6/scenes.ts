import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { eulerAverage, gapInPercent, heunAverage, middleStake, pondAverage } from "./maths";

const RUNS = 4000;
const WEEKS = 24;
const FINE = 6; // points per week
const LINES = 40;

const pond = scene<{ swing: number; show: string; seed: number }, { ponds: Float64Array[]; stakes: Float64Array[]; pondMean: Float64Array; stakeMean: Float64Array }>({
  title: "The pond and the stakes",
  description:
    "Forty lines show the area of duckweed on forty lakes over 24 weeks. In each week the growth rate is plus or minus a fixed swing, with equal chances. The scale is a ratio scale, on which doubling and halving are equally long. The lines spread evenly around the start, but the thick average line rises. In the second chart the same good and bad weeks decide about stakes that win or lose the same share in rounds. There the average line stays level, and most lines sink.",
  initial: { swing: 0.2, show: "pond", seed: 15 },
  seconds: 8,
  controls: [
    { slider: "swing", label: "Swing of the weekly rate", min: 0.05, max: 0.3, step: 0.05, text: (v) => pct(v, 0) },
    {
      choice: "show",
      label: "Show",
      options: [
        { value: "pond", label: "the duckweed" },
        { value: "both", label: "duckweed and stakes" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Duckweed covers 100 m² of a large lake. In each week it grows or shrinks all the time, at a rate of +20% or −20% a week. Both are equally likely, so the average rate is 0. How many m² are covered after 24 weeks, on average?",
        min: 0,
        max: 300,
        start: 100,
        truth: pondAverage(0.2, WEEKS),
        format: (v) => int(v),
        why: "A good week multiplies by $e^{0.2} = 1.221$, a bad one by $e^{-0.2} = 0.819$. The average of the two is not 1 but **1.020**. During a good week the plants that are already new grow too.",
      },
      caption: "The middle lake ends where it began, at 100. The average climbs by 2% a week, half the squared swing.",
    },
    {
      from: 0,
      to: 1,
      params: { show: "both" },
      predict: {
        question: "Now stakes in place of plants. Each week you stake all you have. A good week adds 20% of the stake, a bad one takes 20%. The weeks are the same as on the lakes. Where does the average of the stakes end, if it starts at 100?",
        options: ["Higher than 100, like the duckweed", "At 100", "Below 100"],
        answer: 1,
        reveal: "The stake is fixed before the week begins. So $\\frac12(1.2 + 0.8) = 1$, and the game is fair.",
      },
      caption: "The same weeks, and the average stays at 100. The middle stake falls to 61. **When the size is fixed, before the move or along with it, decides where the average goes.**",
    },
    { from: 0, to: 1, params: { show: "both", swing: 0.1 }, caption: "Half the swing. Now the average lake ends at 113 and not at 161, and the middle stake at 89. The gap goes with the **square** of the swing." },
  ],
  time: { name: "Weeks", text: (t) => `week ${int(t * WEEKS)}` },
  world: ({ swing, seed }) => {
    const rng = createRng(seed);
    const n = WEEKS * FINE;
    const ponds: Float64Array[] = [];
    const stakes: Float64Array[] = [];
    const pondMean = new Float64Array(n + 1);
    const stakeMean = new Float64Array(WEEKS + 1);
    for (let j = 0; j < RUNS / 2; j++) {
      const signs = Array.from({ length: WEEKS }, () => (rng.uniform() < 0.5 ? -1 : 1));
      for (const side of [1, -1]) {
        const a = new Float64Array(n + 1).fill(100);
        const s = new Float64Array(WEEKS + 1).fill(100);
        for (let i = 1; i <= n; i++) a[i] = a[i - 1] * Math.exp((side * signs[Math.floor((i - 1) / FINE)] * swing) / FINE);
        for (let i = 1; i <= WEEKS; i++) s[i] = s[i - 1] * (1 + side * signs[i - 1] * swing);
        a.forEach((v, i) => (pondMean[i] += v / RUNS));
        s.forEach((v, i) => (stakeMean[i] += v / RUNS));
        if (ponds.length < LINES) {
          ponds.push(a);
          stakes.push(s);
        }
      }
    }
    return { ponds, stakes, pondMean, stakeMean };
  },
  panels: ({ ponds, stakes, pondMean, stakeMean }, { show }) => {
    const both = show === "both";
    const fine = range(0, WEEKS, WEEKS * FINE);
    const weeks = range(0, WEEKS, WEEKS);
    const log = (v: Float64Array) => v.map((x) => Math.log(x));
    const make = (id: string, label: string, lines: Float64Array[], mean: Float64Array, steps: boolean) => {
      const logs = lines.map(log);
      const m = log(mean);
      const xs = steps ? weeks : fine;
      return chart({
        id,
        label,
        height: 330,
        span: both ? 6 : 12,
        scrub: true,
        x: { min: 0, max: WEEKS, ticks: [0, 6, 12, 18, 24], label: "Week" },
        y: { min: Math.log(10), max: Math.log(1000), ticks: [10, 30, 100, 300, 1000].map(Math.log), format: (v) => int(Math.exp(v)), label },
        draw: (p, t, ink) => {
          const count = steps ? Math.floor(t * WEEKS + 1e-9) + 1 : Math.floor(t * WEEKS * FINE + 1e-9) + 1;
          p.rule("y", Math.log(100), { color: ink.theory });
          for (const l of logs) p.line(xs, l, { color: ink.random, width: 1.1, alpha: 0.4, count });
          p.line(xs, m, { color: ink.drift, width: 4, count });
        },
      });
    };
    const lakes = make("pond", "Duckweed on 40 lakes, m²", ponds, pondMean, false);
    return both ? [lakes, make("stakes", "40 stakes in the same weeks", stakes, stakeMean, true)] : [lakes];
  },
  readouts: ({ pondMean, stakeMean }, { swing, show }, t) => {
    const w = Math.floor(t * WEEKS + 1e-9);
    const out = [{ label: "Average lake", value: num(pondMean[w * FINE], 1), theory: t > 0 ? num(pondAverage(swing, w), 1) : undefined, ink: "drift" as const }];
    if (show === "both") out.push({ label: "Average stake", value: num(stakeMean[w], 1), theory: t > 0 ? "100.0" : undefined, ink: "drift" as const });
    return [...out, ...(show === "both" ? [{ label: "Middle stake, week 24", value: t > 0.99 ? num(middleStake(swing, WEEKS), 1) : "not yet" }] : [{ label: "Middle lake, week 24", value: t > 0.99 ? "100.0" : "not yet" }])];
  },
  legend: [
    { mark: "line", ink: "random", label: "Single lakes and stakes" },
    { mark: "line", ink: "drift", label: "Average of 4,000" },
    { mark: "dash", ink: "theory", label: "The start, 100" },
  ],
});

const DEEP = 9; // up to 2^9 pieces
const MANY = 2 ** DEEP;
type Kind = "growth" | "root" | "constant";
const noiseSize: Record<Kind, (x: number) => number> = { growth: (x) => x, root: (x) => Math.sqrt(Math.max(x, 0)), constant: () => 1 };
/** The solution of dx = sigma b(x) dw for a smooth path w, from 1. */
const solve: Record<Kind, (sw: number) => number> = { growth: (v) => Math.exp(v), root: (v) => Math.max(0, 1 + v / 2) ** 2, constant: (v) => 1 + v };

const smooth = scene<{ sigma: number; kind: string; seed: number }, { B: Float64Array }>({
  title: "Noise that is smooth but very fast",
  description:
    "The left chart shows a rough random path in grey, and a blue line that joins a number of its points. The number of points doubles again and again. The right chart shows two solutions of the same equation. The blue one follows the joined line, which has a speed everywhere. The orange one takes steps, and reads its own size at the start of each step. Both become finer at the same pace. If the noise size grows with the value, the two settle on different curves. If the noise size is constant, they end at the same point.",
  initial: { sigma: 0.8, kind: "growth", seed: 13 },
  seconds: 10,
  controls: [
    {
      choice: "kind",
      label: "The noise size",
      options: [
        { value: "growth", label: "grows with X" },
        { value: "root", label: "grows with the root of X" },
        { value: "constant", label: "is constant" },
      ],
    },
    { slider: "sigma", label: "Strength of the noise σ", min: 0.2, max: 1, step: 0.1, text: (v) => num(v, 1) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Two computers solve $dX = 0.8\\,X\\,dB$ from $X = 1$ with the same noise. One fixes $X$ at the start of each small step. The other joins the points of the noise by lines and solves the smooth equation exactly. Both take ever smaller pieces. By how many per cent does the second end above the first?",
        min: 0,
        max: 100,
        start: 0,
        truth: gapInPercent(0.8),
        format: (v) => `${int(v)}%`,
        why: "The gap does not close. It tends to $e^{\\sigma^2/2} - 1$ on **every** path. The smooth version follows the midpoint reading, the steps follow Itô's.",
      },
      caption: "Both curves settle down as the pieces get smaller, and they settle on two different answers. Neither computer has made a mistake.",
    },
    {
      from: 0,
      to: 1,
      params: { kind: "constant" },
      predict: {
        question: "Now the noise has the same size whatever $X$ is: $dX = 0.8\\,dB$. What happens to the gap at the end?",
        options: ["It stays about the same", "It shrinks, but does not vanish", "There is none"],
        answer: 2,
        reveal: "If the size does not depend on $X$, it makes no difference when it is read.",
      },
      caption: "Both end at the same point. **The two readings differ only if the noise size moves along with the noise.**",
    },
    { from: 0, to: 1, params: { kind: "root" }, caption: "In between: the noise size is the root of $X$. There is a gap again. It differs from path to path, and it is $\\frac14\\sigma^2 = 0.16$ on average. Rates and variances are often modelled like this." },
  ],
  time: { name: "Pieces", text: (t) => (t * DEEP < 1 ? "1 piece" : `${int(2 ** Math.floor(t * DEEP + 1e-9))} pieces`) },
  world: ({ seed }) => {
    const rng = createRng(seed);
    const B = new Float64Array(MANY + 1);
    for (let i = 1; i <= MANY; i++) B[i] = B[i - 1] + rng.normal() / Math.sqrt(MANY);
    return { B };
  },
  panels: ({ B }, { sigma, kind }) => {
    const times = range(0, 1, MANY);
    const b = noiseSize[kind as Kind];
    const g = solve[kind as Kind];
    const levels = Array.from({ length: DEEP + 1 }, (_, k) => {
      const n = 2 ** k;
      const jump = MANY / n;
      const joined = B.map((_v, i) => {
        const left = Math.min(Math.floor(i / jump), n - 1) * jump;
        return B[left] + ((B[left + jump] - B[left]) * (i - left)) / jump;
      });
      const xs = Float64Array.from({ length: n + 1 }, (_, i) => i / n);
      const steps = new Float64Array(n + 1).fill(1);
      for (let i = 1; i <= n; i++) steps[i] = steps[i - 1] + sigma * b(steps[i - 1]) * (B[i * jump] - B[(i - 1) * jump]);
      return { joined, xs, steps, smooth: joined.map((v) => g(sigma * v)) };
    });
    const all = levels.slice(2).flatMap((l) => [...l.steps, ...l.smooth]);
    const [low, high] = [Math.min(...all), Math.max(...all)];
    const at = (t: number) => levels[Math.floor(t * DEEP + 1e-9)];
    return [
      chart({
        id: "noise",
        label: "The noise, and its points joined by lines",
        height: 330,
        span: 5,
        x: { min: 0, max: 1, ticks: [0, 0.5, 1], label: "Time" },
        y: { min: Math.min(...B) - 0.1, max: Math.max(...B) + 0.1, label: "Noise" },
        draw: (p, t, ink) => {
          p.line(times, B, { color: ink.ink3, width: 1.1, alpha: 0.6 });
          p.line(times, at(t).joined, { color: ink.drift, width: 2.4 });
        },
      }),
      chart({
        id: "solutions",
        label: "Two solutions of the same equation",
        height: 330,
        span: 7,
        x: { min: 0, max: 1, ticks: [0, 0.5, 1], label: "Time" },
        y: { min: low - 0.08 * (high - low), max: high + 0.08 * (high - low), label: "X" },
        draw: (p, t, ink) => {
          if (t <= 0) return;
          const l = at(t);
          p.line(l.xs, l.steps, { color: ink.random, width: 5.5 });
          p.line(times, l.smooth, { color: ink.drift, width: 2.2 });
          p.dot(1, l.steps[l.steps.length - 1], ink.random, 9);
          p.dot(1, l.smooth[MANY], ink.drift, 5);
        },
      }),
    ];
  },
  readouts: ({ B }, { sigma, kind }, t) => {
    const n = 2 ** Math.floor(t * DEEP + 1e-9);
    const jump = MANY / n;
    let x = 1;
    for (let i = 0; i < n; i++) x += sigma * noiseSize[kind as Kind](x) * (B[(i + 1) * jump] - B[i * jump]);
    const y = solve[kind as Kind](sigma * B[MANY]);
    const growth = kind === "growth";
    const limit = growth ? pct(gapInPercent(sigma) / 100, 0) : kind === "root" ? undefined : "0.00";
    if (t <= 0) return [{ label: "Smooth noise ends at", value: "not yet", ink: "drift" }, { label: "Steps end at", value: "not yet", ink: "random" }, { label: "Gap", value: "not yet" }];
    return [
      { label: "Smooth noise ends at", value: num(y), ink: "drift" },
      { label: "Steps end at", value: num(x), ink: "random" },
      { label: growth ? "Smooth above steps" : kind === "root" ? `Gap, on average ${num(sigma ** 2 / 4)}` : "Gap", value: growth ? pct(y / x - 1, 0) : num(y - x), theory: limit },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Follows the joined points" },
    { mark: "line", ink: "random", label: "Takes steps, size read at the start" },
    { mark: "line", ink: "ink", label: "The noise itself" },
  ],
});

const STEPS: Record<string, string> = { "12": "12, once a month", "52": "52, once a week", "252": "252, once a day" };
const PRICES = 1600; // in mirrored pairs
const MU = 0.03;

const schemes = scene<{ steps: string; sigma: number; repaired: boolean; seed: number }, { euler: Float64Array; heun: Float64Array }>({
  title: "The better scheme is further off",
  description:
    "Two lines show the average of many simulated prices over one year. The orange line, from the Euler scheme, stays on the exact dashed line, which grows by 3% a year. The blue line, from the Heun scheme, climbs away from it. On the right the final error of both schemes is shown for 12 steps, and for 52 and 252 steps once these are chosen. The orange dots lie at zero, and the blue dots stay at the same height however many steps are taken. With the corrected drift the blue dots fall to zero as well.",
  initial: { steps: "12", sigma: 0.4, repaired: false, seed: 8 },
  seconds: 8,
  controls: [
    { choice: "steps", label: "Steps in the year", options: Object.entries(STEPS).map(([value, label]) => ({ value, label })) },
    { slider: "sigma", label: "Volatility", min: 0.1, max: 0.5, step: 0.05, text: (v) => pct(v, 0) },
    { toggle: "repaired", label: "Take ½σ² out of the drift for Heun" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A price starts at 100, grows by 3% a year on average, and has a volatility of 40%. So its average after a year is 103.0. A colleague simulates it with Heun's scheme, which is much more precise than Euler's for smooth equations. How far above 103.0 is the average in the simulation?",
        min: 0,
        max: 20,
        step: 0.1,
        start: 0,
        truth: heunAverage(MU, 0.4, 12) - 100 * Math.exp(MU),
        format: (v) => num(v, 1),
        why: "The scheme averages the start and the end of each step. That is the midpoint reading, and it adds $\\frac12\\sigma^2 = 8\\%$ a year to the drift.",
      },
      caption: "The orange average stays on the exact line. The blue one climbs away from it, and ends near 111.6.",
    },
    {
      from: 0,
      to: 1,
      params: { steps: "252" },
      predict: {
        question: "The colleague takes 252 steps in place of 12. What happens to the error of Heun's scheme?",
        options: ["It becomes about 21 times smaller", "It becomes about 4 to 5 times smaller, as the root of 21", "It stays"],
        answer: 2,
        reveal: "The scheme converges. It converges to a different process.",
      },
      caption: "The blue dots lie at the same height for every number of steps. **More steps bring you closer to the wrong answer.**",
    },
    { from: 0, to: 1, params: { steps: "252", repaired: true }, caption: "The repair is one line. Take $\\frac12\\sigma^2S$ out of the drift before you hand the equation to Heun's scheme. Then both describe the same price." },
  ],
  time: { name: "Months", text: (t) => `month ${num(12 * t, 1)}` },
  world: ({ steps, sigma, repaired, seed }) => {
    const n = Number(steps);
    const h = 1 / n;
    const rng = createRng(seed);
    const euler = new Float64Array(n + 1);
    const heun = new Float64Array(n + 1);
    const mid = repaired ? MU - (sigma * sigma) / 2 : MU;
    for (let j = 0; j < PRICES / 2; j++) {
      const s = [100, 100, 100, 100];
      euler[0] += 200;
      heun[0] += 200;
      for (let i = 1; i <= n; i++) {
        const d = sigma * Math.sqrt(h) * rng.normal();
        for (const [k, z] of [d, -d].entries()) {
          s[k] *= 1 + MU * h + z;
          const y = mid * h + z;
          s[k + 2] *= 1 + y + (y * y) / 2; // the average of the start and the trial end
        }
        euler[i] += s[0] + s[1];
        heun[i] += s[2] + s[3];
      }
    }
    return { euler: euler.map((v) => v / PRICES), heun: heun.map((v) => v / PRICES) };
  },
  panels: ({ euler, heun }, { steps, sigma, repaired }) => {
    const n = Number(steps);
    const times = range(0, 12, n);
    const top = 100 * Math.exp(MU + 0.5 * 0.5 ** 2) + 2;
    const counts = [12, 52, 252];
    const exact = 100 * Math.exp(MU);
    const mid = repaired ? MU - (sigma * sigma) / 2 : MU;
    const high = Math.max(2, (heunAverage(MU, sigma, 252) - exact) * 1.25);
    return [
      chart({
        id: "average",
        label: `Average of ${int(PRICES)} simulated prices`,
        height: 330,
        span: 7,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Month" },
        y: { min: 97, max: Math.min(top, 105 + 60 * sigma * sigma), label: "Average price" },
        draw: (p, t, ink) => {
          const count = Math.floor(t * n + 1e-9) + 1;
          p.line([0, 12], [100, exact], { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(times, euler, { color: ink.random, width: 3, count });
          p.line(times, heun, { color: ink.drift, width: 3, count });
        },
      }),
      chart({
        id: "error",
        label: "Exact error of the average after a year",
        height: 330,
        span: 5,
        x: { min: -0.5, max: 2.5, ticks: [0, 1, 2], format: (k) => int(counts[Math.round(k)] ?? 0), label: "Steps in the year" },
        y: { min: -0.12 * high, max: high, label: "Error after a year" },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.theory });
          if (t < 0.99) return;
          counts.forEach((c, k) => {
            if (c > n) return;
            const on = c === n;
            p.dot(k - 0.08, eulerAverage(MU, c) - exact, ink.random, on ? 8 : 5);
            p.dot(k + 0.08, heunAverage(mid, sigma, c) - exact, ink.drift, on ? 8 : 5);
          });
        },
      }),
    ];
  },
  readouts: ({ euler, heun }, { steps }, t) => {
    const n = Number(steps);
    const i = Math.floor(t * n + 1e-9);
    return [
      { label: "Exact average", value: num(100 * Math.exp((MU * i) / n), 1) },
      { label: "Euler scheme", value: num(euler[i], 1), ink: "random" },
      { label: "Heun scheme", value: num(heun[i], 1), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Euler: size read at the start" },
    { mark: "line", ink: "drift", label: "Heun: average of start and trial end" },
    { mark: "dash", ink: "theory", label: "Exact average, and error 0" },
  ],
});

export const scenes = { "pond-and-stakes": pond, "smooth-noise": smooth, "better-scheme": schemes };
