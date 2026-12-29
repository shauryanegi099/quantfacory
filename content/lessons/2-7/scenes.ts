import { chart, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { pareto, tDensity, unitTail } from "./maths";

const EVENTS = 100;

/** One event that makes up a visible part of the total, or does not. */
const oneEvent = scene<{ kind: string; alpha: number; seed: number }, { size: Float64Array; total: Float64Array; record: Int32Array; mean: number }>({
  title: "How much does the largest one matter?",
  description:
    "On the left, a hundred events arrive one after another, drawn as bars. The largest so far is bright. On the right, the running total climbs. For the weights of people the total is almost a straight line and the largest person hardly matters. For floods the total is a staircase, and one step can be a tenth of the whole height or much more.",
  initial: { kind: "floods", alpha: 1.5, seed: 19 },
  seconds: 9,
  controls: [
    {
      choice: "kind",
      label: "What is measured",
      options: [
        { value: "floods", label: "Damage of floods (Pareto)" },
        { value: "people", label: "Weight of people (normal)" },
      ],
    },
    { slider: "alpha", label: "Tail exponent, α", min: 1.05, max: 4, step: 0.05, text: (v) => num(v, 2), when: ({ kind }) => kind === "floods" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A hundred floods hit a town over the years. An average one does 1% of the total damage. Which percentage does the largest one do, in a typical run?",
        min: 0,
        max: 40,
        step: 0.5,
        start: 2,
        truth: 10,
        format: (v) => `${num(v, v % 1 ? 1 : 0)}%`,
        why: "A few floods are not just larger, they are of another size altogether. One event does the work of ten.",
      },
      caption: "The total is a **staircase**. Long flat stretches, then a step. Until the step comes, the damage looks smaller than it is on average.",
    },
    { from: 0, to: 1, params: { kind: "people" }, caption: "Now a hundred people step on a scale, one after another. The total climbs in a straight line. The heaviest of them makes up about 1.4% of it. Leave anyone out and nothing changes." },
    { from: 0, to: 1, params: { alpha: 1.1 }, caption: "Floods again, with the same luck and a heavier tail. Small floods are as before, and the large ones are far larger. The average is now 11, and most runs of a hundred floods stay below it." },
    { from: 0, to: 1, params: { alpha: 4 }, caption: "With an exponent of 4 the staircase is nearly a line again. The exponent decides everything: the **smaller** it is, the heavier the tail." },
  ],
  time: { name: "Events so far", text: (t) => (t * EVENTS < 1.5 ? "1 event" : `${int(t * EVENTS)} events`) },
  world: ({ kind, alpha, seed }) => {
    const rng = createRng(seed);
    const people = kind === "people";
    const size = Float64Array.from({ length: EVENTS }, () => (people ? 70 + 12 * rng.normal() : pareto(rng.uniform(), alpha)));
    const total = new Float64Array(EVENTS + 1);
    const record = new Int32Array(EVENTS + 1);
    for (let i = 0; i < EVENTS; i++) {
      total[i + 1] = total[i] + size[i];
      record[i + 1] = size[i] > size[record[i]] ? i : record[i];
    }
    return { size, total, record, mean: people ? 70 : alpha / (alpha - 1) };
  },
  panels: ({ size, total, record, mean }, { kind }) => {
    const people = kind === "people";
    const unit = people ? "kg" : "millions";
    const x = { min: 0, max: EVENTS, label: "Number of events" };
    const upTo = (t: number) => Math.max(1, Math.round(t * EVENTS));
    return [
      chart({
        id: "sizes",
        label: "Size of each event",
        height: 320,
        span: 6,
        scrub: true,
        x,
        y: { min: 0, max: Math.max(...size) * 1.12, label: people ? "Weight, kg" : "Damage, millions" },
        draw: (p, t, ink) => {
          const n = upTo(t);
          const all = Float64Array.from({ length: n }, (_, i) => i);
          p.bars(all, 1, size.subarray(0, n), ink.random, { alpha: 0.45, gap: 0.5 });
          p.bars([record[n]], 1, [size[record[n]]], ink.random, { gap: -1 });
        },
        over: (p, t, ink) => {
          const at = record[upTo(t)];
          const right = at > EVENTS * 0.6;
          p.note(`largest ${num(size[at], people ? 0 : 1)}`, at + (right ? 0 : 1), size[at], { dx: right ? -5 : 5, dy: 4, align: right ? "right" : "left", color: ink.random });
        },
      }),
      chart({
        id: "total",
        label: "Running total",
        height: 320,
        span: 6,
        scrub: true,
        x,
        y: { min: 0, max: Math.max(total[EVENTS], mean * EVENTS) * 1.08, label: `Total so far, ${unit}` },
        draw: (p, t, ink) => {
          const n = upTo(t);
          p.line([0, EVENTS], [0, EVENTS * mean], { color: ink.drift, dash: [6, 4], width: 2 });
          const xs: number[] = [0];
          const ys: number[] = [0];
          for (let i = 0; i < n; i++) {
            xs.push(i + 1, i + 1);
            ys.push(total[i], total[i + 1]);
          }
          p.line(xs, ys, { color: ink.random, width: 2 });
          const at = record[n];
          p.line([at + 1, at + 1], [total[at], total[at + 1]], { color: ink.random, width: 6 });
        },
        over: (p, t, ink) => {
          const n = upTo(t);
          p.dot(n, total[n], ink.random);
        },
      }),
    ];
  },
  readouts: ({ size, total, record, mean }, { kind }, t) => {
    const n = Math.max(1, Math.round(t * EVENTS));
    const digits = kind === "people" ? 0 : 1;
    return [
      { label: "Share of the largest", value: pct(size[record[n]] / total[n]), ink: "random" },
      { label: "Total so far", value: num(total[n], digits), theory: num(mean * n, digits), ink: "random" },
      { label: "Largest so far", value: num(size[record[n]], digits), ink: "random" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Events, the largest is bright" },
    { mark: "dash", ink: "drift", label: "Total to expect on average" },
  ],
});

const YEARS = 20;
const DAYS = 252 * YEARS;
const span = (p: number) => {
  const years = 1 / (252 * p);
  return years > 1e6 ? "over a million years" : years >= 100 ? `${int(years)} years` : years >= 1 ? `${num(years, 1)} years` : `${int(252 * years)} days`;
};

/** Twenty years of days under two models with the same volatility. */
const crashDays = scene<{ nu: number; limit: number; seed: number }, { calm: Float64Array; heavy: Float64Array }>({
  title: "The same volatility, two kinds of crash",
  description:
    "Two charts show twenty years of daily moves, one from a normal distribution and one from a Student t. Both have the same standard deviation. The normal days fill an even band and none leaves it. The Student t days are quieter most of the time, with sudden spikes that reach five, seven or ten standard deviations. Falls beyond a chosen limit are counted, and marked with dots when they are rare.",
  initial: { nu: 4, limit: 5, seed: 38 },
  seconds: 11,
  controls: [
    { slider: "nu", label: "Degrees of freedom, ν", min: 3, max: 30, step: 1 },
    { slider: "limit", label: "Count falls beyond", min: 1, max: 8, step: 0.5, text: (v) => `${num(v, 1)} sd` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A normal model says: a one-day fall of 5 standard deviations comes once in 13,843 years. A Student t with 4 degrees of freedom has the same volatility. How often does it expect such a fall? Once in how many years?",
        min: 0.1,
        max: 20000,
        log: true,
        start: 5000,
        truth: 3.8,
        format: (v) => (v >= 100 ? int(v) : num(v, v % 1 ? 1 : 0)),
        why: "The bulk of the two distributions is alike. The tails are not: one shrinks like e^(−x²/2), the other like a power of x.",
      },
      caption: "Both charts have the same standard deviation. Look at the ordinary days first: on the right they are **calmer**. The spread that is missing there sits in the spikes. Dots mark falls beyond 5 standard deviations.",
    },
    { from: 0, to: 1, params: { limit: 4 }, caption: "Now falls beyond 4 standard deviations. In twenty years the normal model expects 0.16 of them. The Student t expects 12." },
    {
      from: 0,
      to: 1,
      params: { limit: 1.5 },
      predict: {
        question: "Now count the falls beyond only 1.5 standard deviations. Which model has more of them?",
        options: ["The Student t, by far", "The normal, by about a third", "They have the same number"],
        answer: 1,
        reveal: "The normal expects 337 of them in twenty years and the Student t only 255.",
      },
      caption: "Heavy tails are **not** the same as more volatility. The Student t has more tiny days and more huge ones, and fewer in between. If you watch only ordinary days, it looks like the safer model.",
    },
    { from: 0, to: 1, params: { nu: 30, limit: 4 }, caption: "With 30 degrees of freedom the Student t is nearly normal again. The number ν is the tail exponent: the smaller, the heavier." },
  ],
  time: { name: "Years", text: (t) => `${num(t * YEARS, 1)} years` },
  world: ({ nu, seed }) => {
    const rng = createRng(seed);
    const calm = new Float64Array(DAYS);
    const heavy = new Float64Array(DAYS);
    const scale = Math.sqrt((nu - 2) / nu);
    for (let i = 0; i < DAYS; i++) {
      calm[i] = rng.normal();
      let v = 0;
      for (let k = 0; k < nu; k++) v += rng.normal() ** 2;
      heavy[i] = (calm[i] / Math.sqrt(v / nu)) * scale;
    }
    return { calm, heavy };
  },
  panels: ({ calm, heavy }, { nu, limit }) =>
    ([
      ["normal", calm, "Normal: daily moves, in sd"],
      ["student", heavy, `Student t, ν = ${nu}: daily moves, in sd`],
    ] as const).map(([id, moves, label]) =>
      chart({
        id,
        label,
        height: 320,
        span: 6,
        scrub: true,
        x: { min: 0, max: YEARS, label: "Years" },
        y: { min: -12, max: 12, ticks: [-10, -5, 0, 5, 10], label },
        margin: { left: 36 },
        reveal: true,
        still: (p, ink) => p.bars(Float64Array.from({ length: DAYS }, (_, i) => i / 252), 1 / 252, moves, ink.random, { gap: 0, alpha: 0.85 }),
        draw: (p, t, ink) => p.rule("y", -limit, { color: ink.ink, width: 1.25 }),
        over: (p, t, ink) => {
          const last = Math.round(t * DAYS);
          if (limit >= 3) moves.forEach((m, i) => i < last && m < -limit && p.dot(i / 252, Math.max(m, -11.8), ink.ink, 4));
        },
      }),
    ),
  readouts: ({ calm, heavy }, { nu, limit }, t) => {
    const last = Math.round(t * DAYS);
    const count = (moves: Float64Array) => moves.subarray(0, last).reduce((n, m) => n + (m < -limit ? 1 : 0), 0);
    const [pn, pt] = [normCdf(-limit), unitTail(limit, nu)];
    const expected = (p: number) => num(p * last, p * last < 10 ? 2 : 0);
    return [
      { label: `Falls beyond ${num(limit, 1)} sd, normal`, value: int(count(calm)), theory: expected(pn), ink: "random" },
      { label: "The same, Student t", value: int(count(heavy)), theory: expected(pt), ink: "random" },
      { label: "One such fall every", value: span(pt), theory: `${span(pn)} if normal` },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "One day's move" },
    { mark: "dash", ink: "ink", label: "The limit for a large fall" },
  ],
});

const [FROM, TO, GRID] = [0.1, 10_000, 1200];
const START = 1e-4;

/** An average as an area, counted up to a cutoff that moves outwards. */
const movingCutoff = scene<{ power: string; nu: number }, { x: Float64Array; part: Float64Array; sum: Float64Array; limit: number; k: number }>({
  title: "Does the area ever end?",
  description:
    "The average of a power of a Student t variable is an area. On the left, a curve shows how much each size of move adds to it, on a log scale, and a cutoff moves outwards and fills the area behind it. On the right, the area so far is drawn against the cutoff. When the power is below the degrees of freedom the area settles at a value. When it is equal, every factor of ten adds the same amount for ever. When it is larger, each step adds more than the one before.",
  initial: { power: "2", nu: 4 },
  seconds: 8,
  controls: [
    { choice: "power", label: "Average of", options: [{ value: "1", label: "the size, |T|" }, { value: "2", label: "the square, T²" }, { value: "4", label: "the fourth power, T⁴" }] },
    { slider: "nu", label: "Degrees of freedom, ν", min: 1, max: 9, step: 0.5, text: (v) => num(v, v % 1 ? 1 : 0) },
  ],
  steps: [
    { from: 0, to: 1, caption: "The average square of a Student t with 4 degrees of freedom. Moves between 1 and 10 do most of the work. After that the area hardly grows: the variance exists, and it is 2." },
    {
      from: 0,
      to: 1,
      params: { power: "4" },
      predict: {
        question: "Now the average fourth power, with the same 4 degrees of freedom. What happens as we count larger and larger moves?",
        options: ["It settles, a little higher", "It grows by the same amount with every factor of ten", "It falls back to zero"],
        answer: 1,
        reveal: "The chance shrinks like 1/x⁴ and the fourth power grows like x⁴. The two cancel exactly.",
      },
      caption: "The curve on the left has become a **plateau**. Moves of 1,000 are rare, but they matter as much as moves of 10. There is no last word, so there is no average.",
    },
    { from: 0, to: 1, params: { power: "4", nu: 3 }, caption: "With 3 degrees of freedom it is worse. Every step outwards adds more than all the steps before. The average depends only on where you stop counting." },
    { from: 0, to: 1, params: { power: "4", nu: 8 }, caption: "With 8 degrees of freedom the fourth power has an average again: 8. The rule: **the average of the k-th power exists when k is below ν**, and only then." },
  ],
  time: { name: "Counting moves up to", text: (t) => `up to ${size(cutoff(t))}` },
  world: ({ power, nu }) => {
    const k = Number(power);
    const ratio = TO / START;
    const x = Float64Array.from({ length: GRID + 1 }, (_, i) => START * ratio ** (i / GRID));
    const whole = tDensity(0, nu);
    const f = (v: number) => whole * (1 + (v * v) / nu) ** (-(nu + 1) / 2);
    // On a log axis, the area that belongs to a size x is x times the usual height.
    const part = x.map((v) => 2 * v ** (k + 1) * f(v));
    const sum = new Float64Array(GRID + 1);
    const h = Math.log(ratio) / GRID;
    for (let i = 1; i <= GRID; i++) sum[i] = sum[i - 1] + ((part[i] + part[i - 1]) / 2) * h;
    const exact = k === 1 ? (2 * whole * nu) / (nu - 1) : k === 2 ? nu / (nu - 2) : (3 * nu * nu) / ((nu - 2) * (nu - 4));
    return { x, part, sum, limit: k < nu ? exact : NaN, k };
  },
  panels: ({ x, part, sum, limit, k }) => {
    const axis = { min: FROM, max: TO, log: true, label: "Size of the move, log scale" };
    const first = x.findIndex((v) => v >= FROM);
    const at = (t: number) => Math.max(first + 1, x.findLastIndex((v) => v <= cutoff(t) * 1.0001));
    const name = k === 1 ? "|T|" : k === 2 ? "T²" : "T⁴";
    const top = Math.max(...part) * 1.15;
    return [
      chart({
        id: "part",
        label: `What each size of move adds to the average of ${name}`,
        height: 320,
        span: 6,
        x: axis,
        y: { min: 0, max: top, ticks: [], label: `What each size adds to the average of ${name}` },
        margin: { left: 16 },
        scrub: true,
        draw: (p, t, ink) => {
          const n = at(t) + 1;
          p.area(x.subarray(first, n), part.subarray(first, n), ink.drift, 0.35);
          p.line(x.subarray(first), part.subarray(first), { color: ink.drift, width: 1.5, alpha: 0.5 });
          p.line(x.subarray(first, n), part.subarray(first, n), { color: ink.drift, width: 2.5 });
          p.rule("x", cutoff(t), { color: ink.ink, width: 1.5 });
        },
      }),
      chart({
        id: "sum",
        label: `Average of ${name}, counting moves up to the cutoff`,
        height: 320,
        span: 6,
        scrub: true,
        x: axis,
        y: { min: 0, max: sum[GRID] * 1.15, label: `Average of ${name} so far` },
        draw: (p, t, ink) => {
          if (Number.isFinite(limit)) p.rule("y", limit, { color: ink.theory });
          const n = at(t) + 1;
          p.line(x.subarray(first, n), sum.subarray(first, n), { color: ink.drift, width: 2.75 });
        },
        over: (p, t, ink) => {
          p.dot(x[at(t)], sum[at(t)], ink.drift);
          if (Number.isFinite(limit)) p.note(`exact ${num(limit, 2)}`, FROM, limit, { dx: 6, dy: -7, color: ink.theory });
        },
      }),
    ];
  },
  readouts: ({ x, sum, limit }, _, t) => {
    const i = Math.max(1, x.findLastIndex((v) => v <= cutoff(t) * 1.0001));
    const back = Math.max(0, x.findLastIndex((v) => v <= cutoff(t) / 10));
    return [
      { label: "Counting moves up to", value: size(cutoff(t)) },
      { label: "Average so far", value: num(sum[i], sum[i] < 100 ? 2 : 0), theory: Number.isFinite(limit) ? num(limit, 2) : "it has none", ink: "drift" },
      { label: "Added by the last factor of ten", value: num(sum[i] - sum[back], sum[i] < 100 ? 2 : 0), ink: "drift" },
    ];
  },
  legend: [
    { mark: "band", ink: "drift", label: "Area counted so far" },
    { mark: "dash", ink: "theory", label: "The exact average, if there is one" },
  ],
});

const cutoff = (t: number) => FROM * (TO / FROM) ** t;
const size = (v: number) => num(v, v < 1 ? 2 : v < 100 ? 1 : 0);

export const scenes = { "one-event": oneEvent, "crash-days": crashDays, "moving-cutoff": movingCutoff };
