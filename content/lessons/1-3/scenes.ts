import { chart, scene } from "@/lib/engine/scene";
import { num } from "@/lib/format";
import { bestStep, blur, bumped, call, cut, DELTA, distance, EPS, GAMMA, listed, M4, measured, RULES, shown, SPEED, START, type Rule } from "./maths";

const HIGH = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** 0.0001 as 10⁻⁴ */
const power = (v: number) => {
  const k = Math.round(Math.log10(v));
  return k === 0 ? "1" : `10${k < 0 ? "⁻" : ""}${[...String(Math.abs(k))].map((d) => HIGH[Number(d)]).join("")}`;
};
/** 6.6e-9 as 6.6 × 10⁻⁹ */
const small = (v: number) => {
  if (v === 0) return "0";
  const k = Math.floor(Math.log10(Math.abs(v)) + 1e-9);
  return k >= -2 && k < 4 ? num(v, k < 0 ? 3 : 2) : `${num(v / 10 ** k, 1)} × ${power(10 ** k)}`;
};

const LONGEST = 60;

/** A speed read off a distance counter that shows only steps of a tenth of a kilometre. */
const counter = scene<{ tick: string; gain: number }, { km: number; at: (t: number) => number; error: (s: number) => number; best: number }>({
  title: "A speed from the dashboard",
  description: "A car speeds up while its distance counter climbs in steps of a tenth of a kilometre. A straight line joins the reading now with the reading some seconds later, and its slope is the measured speed. For a short wait the slope is far off, because the counter jumps. For a long wait it is too high, because the car has gone faster in the meantime. A second chart shows the error for each waiting time, with a lowest point in between.",
  initial: { tick: "0.1", gain: 2 },
  seconds: 10,
  controls: [
    {
      choice: "tick",
      label: "The counter shows steps of",
      options: [
        { value: "0.1", label: "100 metres" },
        { value: "0.01", label: "10 metres" },
        { value: "0.001", label: "1 metre" },
      ],
    },
    { slider: "gain", label: "Speed gained per second, km/h", min: 0.5, max: 4, step: 0.5, text: (v) => num(v, 1) },
  ],
  steps: [
    {
      from: 0,
      to: 0.31,
      guess: {
        question: "A car does 72 km/h now and gains 2 km/h every second. You want its speed at this moment, from a distance counter that moves in steps of 100 metres. How many seconds should you wait between two readings?",
        min: 1,
        max: 60,
        step: 1,
        start: 1,
        truth: 19,
        format: (v) => `${num(v, 0)} s`,
        why: "After 1 second the counter has moved by 0 or by 0.1 km, which reads as 0 or 360 km/h. After 60 seconds the car is much faster than it was. The error is smallest where the two troubles are equal, at √360 seconds.",
      },
      caption: "Watch the slope of the blue line. In the first seconds it jumps wildly, because one step of the counter is a large part of the distance. The longer you wait, the less a step matters.",
    },
    { from: 0.31, to: 1, caption: "Keep waiting and the jumps shrink further. But now the line cuts across the bend of the true curve. It gives the average speed of a whole minute, and that is not the speed you asked for." },
    {
      from: 0,
      to: 0.3,
      params: { tick: "0.01" },
      predict: { question: "A better counter shows steps of 10 metres, ten times finer. What happens to the best waiting time?", options: ["It stays at 19 seconds", "It falls to about 6 seconds", "It falls to about 2 seconds"], answer: 1, reveal: "The best wait goes with the square root of the step. √36 = 6." },
      caption: "Ten times better data allow a wait about three times shorter, and the error is about three times smaller. The two always come together.",
    },
  ],
  time: { name: "Wait", text: (t, w) => `${num(w.at(t), 0)} s` },
  world: ({ tick, gain }) => {
    const km = Number(tick);
    return { km, at: (t) => 1 + (LONGEST - 1) * t, error: (s) => Math.abs(measured(s, gain, km) - SPEED), best: Math.sqrt((2 * 3600 * km) / gain) };
  },
  panels: ({ km, at, error, best }, { gain }) => {
    const bound = (s: number) => (gain * s) / 2 + (3600 * km) / s;
    const top = Math.min(150, Math.max(4 * bound(best), 24));
    return [
      chart({
        id: "road",
        label: "Distance driven, true and as the counter shows it",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: LONGEST, label: "Seconds from now" },
        y: { min: 0, max: START + distance(LONGEST, gain) * 1.05, label: "Kilometres", format: (v) => num(v, 1) },
        margin: { left: 34 },
        draw: (p, t, ink) => {
          const s = at(t);
          p.curve((x) => START + distance(x, gain), { color: ink.theory, width: 2 });
          p.curve((x) => shown(START + distance(x, gain), km), { color: ink.random, width: 1.75, points: 900 });
          const from = shown(START, km);
          const slope = (shown(START + distance(s, gain), km) - from) / s;
          p.curve((x) => from + slope * x, { color: ink.drift, width: 1.5, dash: [6, 5], alpha: 0.7 });
          p.line([0, s], [from, from + slope * s], { color: ink.drift, width: 3 });
        },
        over: (p, t, ink) => {
          const s = at(t);
          p.dot(0, shown(START, km), ink.drift);
          p.dot(s, shown(START + distance(s, gain), km), ink.drift);
        },
      }),
      chart({
        id: "error",
        label: "Error of the measured speed for each waiting time",
        height: 330,
        span: 5,
        scrub: true,
        x: { min: 0, max: LONGEST, label: "Seconds between readings" },
        y: { min: 0, max: top, label: "Error, km/h" },
        margin: { left: 36 },
        draw: (p, t, ink) => {
          p.curve((s) => (gain * s) / 2, { color: ink.theory, width: 1.75, dash: [6, 5] });
          p.curve((s) => (3600 * km) / s, { color: ink.random, width: 1.75, dash: [6, 5], from: 0.5 });
          p.curve(bound, { color: ink.ink2, width: 2, from: 0.5 });
          p.curve(error, { color: ink.drift, width: 1.25, from: 0.5, to: at(t), points: 500 });
          p.rule("x", best, { color: ink.ink3, dash: [2, 4], width: 1 });
        },
        over: (p, t, ink) => {
          const s = at(t);
          if (error(s) <= top) p.dot(s, error(s), ink.drift);
          p.note(`${num(best, best < 10 ? 1 : 0)} s`, best, top, { dx: 6, dy: 13, color: ink.ink2 });
        },
      }),
    ];
  },
  readouts: ({ km, at, error }, { gain }, t) => {
    const s = at(t);
    return [
      { label: "Measured speed", value: `${num(measured(s, gain, km), 0)} km/h`, theory: `${SPEED} km/h`, ink: "drift" },
      { label: "Error", value: num(error(s), 1), theory: `at most ${num((gain * s) / 2 + (3600 * km) / s, 0)}` },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "True distance, and error from waiting" },
    { mark: "line", ink: "random", label: "The counter, and error from its steps" },
    { mark: "line", ink: "drift", label: "Measured speed" },
    { mark: "line", ink: "ink", label: "Both limits added" },
  ],
});

const E1 = Math.E;
const ETA = EPS * E1;

/** Zoom into exp(x) at 1 until the numbers of the computer become visible. */
const zoom = scene<{ rule: string }, { truth: number; hs: Float64Array; errors: Float64Array; at: (t: number) => number }>({
  title: "Zoom in until the curve breaks",
  description: "The left chart shows the curve e to the x around x = 1, enlarged so that the step h always fills the picture. While h shrinks, the curve first becomes a straight line. Then the line turns into a staircase, because the computer can only store certain numbers. The right chart shows the error of the slope for each h on scales of powers of ten. It falls along one line and rises along another.",
  initial: { rule: "forward" },
  seconds: 11,
  controls: [
    {
      choice: "rule",
      label: "Rule",
      options: [
        { value: "forward", label: "Slope, one neighbour" },
        { value: "central", label: "Slope, both neighbours" },
        { value: "second", label: "Bend, both neighbours" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 0.5,
      guess: {
        question: "A computer keeps about 16 digits of every number. You ask it for the slope of a smooth curve, as (f(x + h) − f(x)) / h. Which step h = 10⁻ᵏ gives the smallest error? Choose k.",
        min: 1,
        max: 16,
        step: 1,
        start: 16,
        truth: 8,
        format: (v) => `k = ${num(v, 0)}`,
        why: "At h = 10⁻¹⁶ the computer cannot tell x + h from x, and the slope comes out as zero. At 10⁻⁸ half of the 16 digits have been given up for the small step, and the other half is left for the answer.",
      },
      caption: "The picture on the left always shows a window as wide as the step. The curve becomes a straight line, and the error on the right falls with it, one digit for each digit of h.",
    },
    { from: 0.5, to: 0.9375, caption: "Below $10^{-8}$ the error climbs again. Near $10^{-15}$ you can see why: the curve is a **staircase**. The computer has no numbers between the steps, and the slope is measured from one step to another." },
    {
      from: 0,
      to: 0.34,
      params: { rule: "central" },
      predict: { question: "Now take one point on each side. Errors from the bend cancel. What happens to the best step?", options: ["It gets smaller, the rule is more precise", "It stays the same", "It gets larger"], answer: 2, reveal: "It is near 10⁻⁵. The rule makes a small error at much larger steps, so it never has to go where the digits run out." },
      caption: "The error now falls two digits for each digit of h. At $10^{-5}$ it is already below $10^{-10}$, about a hundred times better than anything the first rule can reach.",
    },
    { from: 0, to: 0.55, params: { rule: "second" }, caption: "The bend divides by h twice. Its best step is near $10^{-4}$, and at $10^{-8}$, the best step for the slope, the answer for the bend is worthless." },
  ],
  time: { name: "Step", text: (t, w) => `h = ${small(w.at(t))}` },
  world: ({ rule }) => {
    const slope = RULES[rule as Rule].slope;
    const hs = Float64Array.from({ length: 321 }, (_, k) => 10 ** (-k / 20));
    return { truth: E1, hs, errors: hs.map((h) => Math.max(Math.abs(slope(Math.exp, 1, h) - E1), 1e-14)), at: (t) => 10 ** (-Math.round(320 * t) / 20) };
  },
  panels: ({ hs, errors, at }, { rule }) => {
    const r = rule as Rule;
    const best = bestStep(r, E1, ETA);
    return [
      chart({
        id: "window",
        label: "The curve near 1, enlarged by 1 over h",
        height: 330,
        span: 6,
        x: { min: -1.5, max: 1.5, label: "Distance from x, in steps h", ticks: [-1, 0, 1], format: (v) => (v === 0 ? "x" : v < 0 ? "x − h" : "x + h") },
        y: { min: -5, max: 6.5, label: "Change of f, divided by h" },
        margin: { left: 34 },
        draw: (p, t, ink) => {
          const h = at(t);
          p.curve((u) => (E1 * Math.expm1(u * h)) / h, { color: ink.theory, width: 1.75, alpha: 0.8 });
          p.curve((u) => (Math.exp(1 + u * h) - E1) / h, { color: ink.random, width: 2.25, points: 700 });
          const y = (u: number) => (Math.exp(1 + u * h) - E1) / h;
          const used = RULES[r].points;
          p.line(used, used.map(y), { color: ink.drift, width: 3 });
        },
        over: (p, t, ink) => {
          const h = at(t);
          for (const u of RULES[r].points) {
            const y = (Math.exp(1 + u * h) - E1) / h;
            if (Math.abs(y) < 6) p.dot(u, y, ink.drift);
          }
        },
      }),
      chart({
        id: "errors",
        label: "Error against the step, both on scales of powers of ten",
        height: 330,
        span: 6,
        x: { min: 1e-16, max: 1, log: true, label: "Step h", ticks: [1e-16, 1e-12, 1e-8, 1e-4, 1], format: power },
        y: { min: 1e-13, max: 1e3, log: true, label: r === "second" ? "Error of the bend" : "Error of the slope", ticks: [1e-12, 1e-8, 1e-4, 1], format: power },
        margin: { left: 44 },
        draw: (p, t, ink) => {
          p.curve((h) => cut(r, h, E1), { color: ink.theory, width: 1.75, dash: [6, 5] });
          p.curve((h) => blur(r, h, ETA), { color: ink.random, width: 1.75, dash: [6, 5] });
          p.rule("x", best, { color: ink.ink3, dash: [2, 4], width: 1 });
          p.line(hs, errors, { color: ink.drift, width: 2, count: Math.round(320 * t) + 1 });
        },
        over: (p, t, ink) => p.dot(at(t), Math.min(errors[Math.round(320 * t)], 900), ink.drift),
      }),
    ];
  },
  readouts: ({ truth, errors, at }, { rule }, t) => {
    const h = at(t);
    return [
      { label: rule === "second" ? "Computed bend" : "Computed slope", value: small(RULES[rule as Rule].slope(Math.exp, 1, h)), theory: num(truth, 5), ink: "drift" },
      { label: "Error", value: small(errors[Math.round(320 * t)]), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "The curve as the computer stores it" },
    { mark: "line", ink: "drift", label: "Points used, and their error" },
    { mark: "line", ink: "theory", label: "The true curve" },
    { mark: "dash", ink: "theory", label: "Error from the bend" },
    { mark: "dash", ink: "random", label: "Error from the digits" },
  ],
});

const LOW = 0.1;
const TOP = 25;
const T_BEST = 0.829;

/** Gamma from three prices of a list that shows whole cents. */
const bump = scene<{ tick: string }, { tick: number; best: number; at: (t: number) => number; hs: Float64Array; found: Float64Array }>({
  title: "Three prices and a bump",
  description: "The left chart shows how far an option's price lies above its tangent, a shallow bowl, next to the same prices rounded to whole cents, which form a staircase. Three of the rounded prices are used to measure the bend. When they stand close together, the steps hide the bowl. When they stand further apart, the bowl is much deeper than a step. The right chart shows the bend that comes out for each distance, wild on the left and calm on the right, where it slowly sinks below the true value.",
  initial: { tick: "0.01" },
  seconds: 11,
  controls: [
    {
      choice: "tick",
      label: "Prices are listed in",
      options: [
        { value: "0.01", label: "Whole cents" },
        { value: "0.0001", label: "Hundredths of a cent" },
        { value: "0", label: "All digits" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: T_BEST,
      guess: {
        question: "A list shows the price of an option for every share price, in whole cents. You want its gamma at 100, the bend of the curve, from three prices at 100 − h, 100 and 100 + h. How large should h be?",
        min: 0.1,
        max: 20,
        step: 0.1,
        start: 0.1,
        truth: 9.7,
        format: (v) => num(v, 1),
        why: "With h = 0.1 the bend lifts the price by a hundredth of a cent, and the list cannot show that. With h near 10 it lifts the price by almost a whole unit, and a cent more or less hardly matters.",
      },
      caption: "At first the three dots sit on steps of the staircase, and gamma jumps between 0 and values far off the chart. As they move apart, the bowl grows deeper than the steps, and the answer settles.",
    },
    { from: T_BEST, to: 1, caption: "Further out the answer is calm and wrong. The parabola through three distant points is not the curve any more. Gamma comes out too low, and nothing in the picture jumps to warn you." },
    {
      from: 0,
      to: 0.62,
      params: { tick: "0.0001" },
      predict: { question: "The list now shows hundredths of a cent, a hundred times finer. What happens to the best h?", options: ["It falls a hundredfold, to 0.1", "It falls to about 3", "It stays near 10"], answer: 1, reveal: "The best bump for a bend goes with the fourth root. The fourth root of 100 is 3.2." },
      caption: "A hundred times more precision, and the best bump is only three times smaller. But the answer there is ten times better.",
    },
  ],
  time: { name: "Bump", text: (t, w) => `h = ${num(w.at(t), 1)}` },
  world: ({ tick }) => {
    const size = Number(tick);
    const hs = Float64Array.from({ length: 501 }, (_, k) => LOW * (TOP / LOW) ** (k / 500));
    return { tick: size, best: bestStep("second", M4, Math.max(size / 2, 1e-14)), at: (t) => LOW * (TOP / LOW) ** t, hs, found: hs.map((h) => bumped(h, size)) };
  },
  panels: ({ tick, best, at, hs, found }) => {
    const lift = (S: number) => 100 * (call(S) - call(100) - DELTA * (S - 100));
    const steps = (S: number) => 100 * (listed(S, tick) - call(100) - DELTA * (S - 100));
    return [
      {
        id: "bowl",
        label: "How far the price lies above its tangent, true and as listed",
        height: 330,
        span: 6,
        draw: (painter, t) => {
          const h = at(t);
          const reach = 1.4 * h;
          const high = Math.max(1.5 * lift(100 + h), 1.6);
          chart({
            id: "bowl",
            label: "",
            x: { min: 100 - reach, max: 100 + reach, label: "Share price", ticks: [100 - h, 100, 100 + h], format: (v) => num(v, h < 1 ? 2 : 1) },
            y: { min: -high * 0.35, max: high, label: "Above the tangent, cents", format: (v) => num(v, high < 4 ? 1 : 0) },
            margin: { left: 40 },
            draw: (p, _, ink) => {
              p.curve(steps, { color: ink.random, width: 1.75, points: 900 });
              p.curve(lift, { color: ink.theory, width: 2.5 });
              const [a, b, c] = [steps(100 - h), steps(100), steps(100 + h)];
              p.curve((S) => b + ((c - a) / (2 * h)) * (S - 100) + ((a - 2 * b + c) / (2 * h * h)) * (S - 100) ** 2, { color: ink.drift, width: 2, dash: [6, 5] });
            },
            over: (p, _, ink) => {
              for (const S of [100 - h, 100, 100 + h]) p.dot(S, steps(S), ink.drift, 5);
            },
          }).draw(painter, t);
        },
      },
      chart({
        id: "gamma",
        label: "Gamma that comes out for each bump",
        height: 330,
        span: 6,
        x: { min: LOW, max: TOP, log: true, label: "Bump h", ticks: [0.1, 0.3, 1, 3, 10], format: (v) => String(v) },
        y: { min: -0.02, max: 0.06, label: "Gamma", ticks: [-0.02, 0, 0.02, 0.04, 0.06], format: (v) => num(v, 2) },
        margin: { left: 44 },
        draw: (p, t, ink) => {
          const limit = Array.from(hs, (h) => cut("second", h, M4) + blur("second", h, tick / 2));
          p.band(hs, limit.map((e) => Math.max(GAMMA - e, -1)), limit.map((e) => Math.min(GAMMA + e, 1)), ink.ink2, 0.13);
          p.line(hs, found.map((v) => Math.min(Math.max(v, -1), 1)), { color: ink.drift, width: 1.75, count: Math.round(500 * t) + 1 });
          p.rule("y", GAMMA, { color: ink.theory, width: 2 });
          p.rule("x", Math.max(best, LOW), { color: ink.ink3, dash: [2, 4], width: 1 });
        },
        over: (p, t, ink) => {
          const g = bumped(at(t), tick);
          if (g > -0.02 && g < 0.06) p.dot(at(t), g, ink.drift);
        },
      }),
    ];
  },
  readouts: ({ tick, at }, _, t) => {
    const h = at(t);
    return [
      { label: "Gamma from three prices", value: num(bumped(h, tick), 4), theory: num(GAMMA, 4), ink: "drift" },
      { label: "Lift at 100 + h, cents", value: num(100 * (call(100 + h) - call(100) - DELTA * h), h < 0.5 ? 3 : 1), ink: "theory" },
      { label: "Rounding, cents", value: tick ? `± ${num(50 * tick, tick < 0.01 ? 3 : 1)}` : "none", ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "True price" },
    { mark: "line", ink: "random", label: "Listed price" },
    { mark: "line", ink: "drift", label: "Three prices, and their gamma" },
    { mark: "band", ink: "ink", label: "Largest possible error" },
  ],
});

export const scenes = { "speed-counter": counter, "zoom-breaks": zoom, "three-prices": bump };
