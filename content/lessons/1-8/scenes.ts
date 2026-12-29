import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { BOND, halve, onArctan, PRICE, tangents, value, YIELD, yieldOf, type Bracket } from "./maths";

const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);

const TRIES = 20;
const tryAt = (t: number) => Math.min(TRIES, Math.floor(t * TRIES + 1e-9));

/** The search by halving on one bond, with a view that follows the range. */
const halvingScene = scene<{ price: number }, { all: Bracket[]; truth: number }>({
  title: "Halving the range",
  description: "A falling curve shows the price of a bond for every yield, and a level line shows the price that the market asks. A shaded range from 0% to 100% holds the unknown yield. In each round the middle of the range is tried, and the half that cannot hold the answer is cut off, while the view moves closer. A second chart shows the width of the range on a scale of powers of ten, where it falls along a straight line. For a price of 150 the range runs to its edge at 0% and stops there, although the true yield is below zero.",
  initial: { price: PRICE },
  seconds: 11,
  controls: [{ slider: "price", label: "Price of the bond", min: 60, max: 160, step: 1 }],
  steps: [
    {
      from: 0,
      to: 14 / TRIES,
      guess: {
        question: "The yield of a bond lies somewhere between 0% and 100%. Each try cuts the range in half. How many tries until the range is narrower than one hundredth of a percentage point?",
        min: 1,
        max: 100,
        start: 50,
        truth: 14,
        format: (v) => int(v),
        why: "The range must shrink by a factor of 10,000, and $2^{14} = 16{,}384$. Fourteen questions of the kind \"too dear or too cheap?\" find one value in ten thousand.",
      },
      caption: "Each try keeps the half in which the curve crosses the price.",
    },
    {
      from: 14 / TRIES,
      to: 1,
      predict: { question: "You want ten times more precision. How many more tries does that take?", options: ["3 or 4", "14, twice as many", "140, ten times as many"], answer: 0, reveal: "Ten lies between $2^3 = 8$ and $2^4 = 16$." },
      caption: "Every new digit costs the same 3.3 tries. That is why the width falls along a straight line on the right.",
    },
    { from: 0, to: 1, params: { price: 150 }, caption: "Now the bond costs 150. All its payments together are only 140, so its yield is **below zero**. The search does not notice. It runs to the edge of its range and reports 0.00%. Test first that the answer lies inside." },
  ],
  time: { name: "Tries", text: (t) => `${tryAt(t)} tries` },
  world: ({ price }) => ({ all: halve(price, BOND, 0, 1, TRIES), truth: yieldOf(price) }),
  panels: ({ all }, { price }) => [
    {
      id: "curve",
      label: "Price of the bond against the yield, with the range that is left",
      height: 330,
      span: 7,
      draw: (p, t) => {
        const k = tryAt(t);
        const from = all[Math.max(k - 1, 0)];
        const to = all[k];
        const f = ease(phase(t * TRIES - k, 0, 0.45));
        const [a, b] = [from.low + f * (to.low - from.low), from.high + f * (to.high - from.high)];
        const w = b - a;
        const x = { min: a - 0.18 * w, max: b + 0.18 * w };
        const top = value(x.min) + 0.12 * (value(x.min) - value(x.max));
        const digits = w > 0.05 ? 0 : w > 0.004 ? 1 : w > 0.0004 ? 2 : 4;
        const lowest = Math.min(value(x.max), price) - 0.12 * Math.max(value(x.min) - value(x.max), 1e-3);
        chart({
          id: "inner",
          label: "",
          x: { ...x, label: "Yield", ticks: [to.low, to.high], format: (v) => pct(v, digits) },
          y: { min: lowest, max: Math.max(top, price + 0.12 * (value(x.min) - value(x.max))), label: "Price of the bond", ticks: [], format: () => "" },
          margin: { left: 14 },
          draw: (q, _, ink) => {
            const ys = [q.ys.min, q.ys.min];
            q.band([to.low, to.high], ys, [q.ys.max, q.ys.max], ink.drift, 0.16);
            q.rule("y", price, { color: ink.random, dash: [] });
            q.curve((y) => value(y), { color: ink.theory, width: 2.75 });
            const middle = (to.low + to.high) / 2;
            q.line([middle, middle], [q.ys.min, value(middle)], { color: ink.ink2, dash: [4, 4], width: 1.5 });
          },
          over: (q, _, ink) => {
            const middle = (to.low + to.high) / 2;
            q.dot(middle, value(middle), ink.theory, 5.5);
            q.note(value(middle) > price ? "too dear" : "too cheap", middle, value(middle), { dx: 9, dy: -9 });
            q.text(`market price ${num(price, 0)}`, q.box.right, q.y(price) + 17, { align: "right", color: ink.random });
          },
        }).draw(p, t);
      },
    },
    chart({
      id: "width",
      label: "Width of the range after each try, in powers of ten",
      height: 330,
      span: 5,
      margin: { left: 64 },
      x: { min: 0, max: TRIES, label: "Tries", ticks: [0, 5, 10, 15, 20] },
      y: { min: 1e-6, max: 1.6, log: true, label: "Width of the range, points of yield", format: (v) => `${100 * v >= 1 ? int(100 * v) : (100 * v).toFixed(Math.max(0, -Math.round(Math.log10(100 * v))))}%` },
      draw: (p, t, ink) => {
        const k = tryAt(t);
        p.rule("y", 1e-4, { color: ink.ink3 });
        p.line(range(0, TRIES, TRIES), range(0, TRIES, TRIES).map((n) => 2 ** -n), { color: ink.theory, dash: [5, 4], width: 1.5 });
        for (let n = 0; n <= k; n++) p.dot(n, all[n].high - all[n].low, ink.drift, 4);
      },
      over: (p, _, ink) => p.note("0.01%", 0, 1e-4, { dx: 5, dy: 15, color: ink.ink2 }),
    }),
  ],
  readouts: ({ all, truth }, _, t) => {
    const { low, high } = all[tryAt(t)];
    const digits = high - low > 0.01 ? 1 : high - low > 1e-4 ? 3 : 5;
    return [
      { label: "Range that is left", value: `${pct(low, digits)} to ${pct(high, digits)}`, ink: "drift" },
      { label: "Best answer so far", value: pct((low + high) / 2, 3), theory: pct(truth, 3), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Price of the bond" },
    { mark: "line", ink: "random", label: "Market price" },
    { mark: "band", ink: "drift", label: "Range that is left" },
  ],
});

type Walk = { y: number[]; steps: number; error: number[]; half: number[] };
/** Position in the walk: whole steps, and how far the current tangent is drawn */
const pace = (t: number, steps: number) => {
  const s = Math.min(t * steps, steps - 1e-9);
  return { k: Math.floor(s), f: s - Math.floor(s) };
};

const tangentScene = scene<{ start: number }, Walk>({
  title: "Down the tangent",
  description: "On the falling price curve of a bond a straight line touches the curve at the current guess and runs down to the market price. Where it arrives is the next guess. From a start of 0% three or four such lines are enough. From a start of 30% the curve is so flat that the first line runs far to the left, to minus 62%, and the search climbs back in small steps. A second chart compares the error with that of halving.",
  initial: { start: 0 },
  seconds: 10,
  controls: [{ slider: "start", label: "Start of the search", min: 0, max: 40, step: 1, text: (v) => `${int(v)}%` }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Halving a range of 100 percentage points needs 30 tries to know a yield to nine decimals. Newton's method also uses the slope of the curve. It starts at 0%. How many steps does it need?",
        min: 1,
        max: 30,
        start: 15,
        truth: 4,
        format: (v) => int(v),
        why: "After four steps the error is about $10^{-12}$. Look at the right chart. Halving loses the same distance in each try. Newton's dots fall faster and faster, because each step roughly **doubles the number of correct digits**.",
      },
      caption: "Each tangent runs down to the market price and gives the next guess.",
    },
    {
      from: 0,
      to: 1,
      params: { start: 30 },
      predict: { question: "Now the search starts too high, at 30%. The curve is nearly flat there. Where does the first tangent land?", options: ["Near the answer, at 4.5%", "At about 15%", "Far below zero, at −62%"], answer: 2, reveal: "A flat line must run a long way before it reaches the price." },
      caption: "From there it climbs back by about 10 points a step, and only at the end does it become fast. A **flat slope** makes a wild step.",
    },
    { from: 0, to: 1, params: { start: 10 }, caption: "A start at 10% is also too high. The first step lands on the left of the answer, and from then on every step comes closer without jumping over it. The curve bends upwards, so each tangent stays below it." },
  ],
  time: { name: "Steps", text: (t, { steps }) => `step ${Math.min(steps, Math.floor(t * steps + 1e-9))}` },
  world: ({ start }) => {
    const y = tangents(start / 100, 14);
    let steps = y.findIndex((v) => Math.abs(v - YIELD) < 1e-9);
    if (steps < 1) steps = start === 0 ? 4 : 14;
    const error = y.map((v) => Math.max(Math.abs(v - YIELD), 1e-14));
    const half = halve(PRICE, BOND, 0, 1, 14).map((b) => b.high - b.low);
    return { y, steps, error, half };
  },
  panels: ({ y, steps, error, half }, { start }) => {
    const seen = y.slice(0, steps + 1);
    const [low, high] = [Math.min(...seen, 0), Math.max(...seen, 0.08)];
    const pad = 0.08 * (high - low);
    const x = { min: low - pad, max: high + pad };
    return [
      chart({
        id: "tangents",
        label: "Price curve with the tangents of the search",
        height: 330,
        span: 7,
        x: { ...x, label: "Yield", format: (v) => pct(v, 0) },
        y: start > 12 ? { min: 0, max: 200, label: "Price of the bond" } : { min: 50, max: 155, label: "Price of the bond" },
        draw: (p, t, ink) => {
          p.curve((v) => value(v), { color: ink.theory, width: 2.75 });
          p.rule("y", PRICE, { color: ink.random, dash: [], width: 1.5 });
          const { k, f } = pace(t, steps);
          for (let i = 0; i <= k; i++) {
            const go = i < k ? 1 : ease(phase(f, 0.3, 0.95));
            const up = i < k ? 1 : ease(phase(f, 0, 0.3));
            const v = value(y[i]);
            p.line([y[i], y[i]], [PRICE, PRICE + up * (v - PRICE)], { color: ink.ink3, dash: [3, 3], width: 1.5 });
            if (go > 0) p.line([y[i], y[i] + go * (y[i + 1] - y[i])], [v, v + go * (PRICE - v)], { color: ink.drift, width: i === k ? 3 : 2, alpha: i === k ? 1 : 0.55 });
          }
        },
        over: (p, t, ink) => {
          const { k, f } = pace(t, steps);
          for (let i = 0; i <= k; i++) p.dot(y[i], PRICE, ink.drift, i === k ? 5.5 : 3.5);
          if (f > 0.95) p.dot(y[k + 1], PRICE, ink.drift, 5.5);
          p.text("start", p.x(y[0]), p.y(PRICE) + 18, { align: p.x(y[0]) > p.box.right - 40 ? "right" : "center", color: ink.ink2 });
        },
      }),
      chart({
        id: "errors",
        label: "Error of both methods after each step, in powers of ten",
        height: 330,
        span: 5,
        margin: { left: 50 },
        x: { min: 0, max: Math.max(steps, 8), label: "Steps", ticks: [0, 2, 4, 6, 8, 10, 12, 14].filter((v) => v <= Math.max(steps, 8)) },
        y: { min: 1e-13, max: 3, log: true, label: "Error in the yield", ticks: [1, 1e-3, 1e-6, 1e-9, 1e-12], format: (v) => (v === 1 ? "1" : `1e${Math.round(Math.log10(v))}`) },
        draw: (p, t, ink) => {
          const { k, f } = pace(t, steps);
          const n = k + 1 + (f > 0.95 ? 1 : 0);
          const at = range(0, 14, 14);
          p.line(at, half, { color: ink.ink2, width: 1.75, dash: [5, 4] });
          p.line(at, error, { color: ink.drift, width: 2.5, count: n });
          for (let i = 0; i < n; i++) p.dot(i, error[i], ink.drift, 4);
        },
      }),
    ];
  },
  readouts: ({ y, steps, error }, _, t) => {
    const { k, f } = pace(t, steps);
    const i = k + (f > 0.95 ? 1 : 0);
    return [
      { label: "Yield now", value: pct(y[i], error[i] < 1e-3 ? 6 : 2), theory: pct(YIELD, error[i] < 1e-3 ? 6 : 2), ink: "drift" },
      { label: "Error", value: error[i] < 1e-3 ? error[i].toExponential(0).replace("-", "−") : num(error[i], 3) },
      { label: "Error of halving", value: num(2 ** -i, i > 9 ? 5 : 3) },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Price of the bond" },
    { mark: "line", ink: "random", label: "Market price, 95" },
    { mark: "line", ink: "drift", label: "Newton's method" },
    { mark: "dash", ink: "ink", label: "Halving" },
  ],
});

const flatScene = scene<{ start: number }, { x: number[]; steps: number }>({
  title: "Thrown off the curve",
  description: "The arctangent is a smooth curve that rises through zero and becomes flat on both sides. Newton's method starts at 1.5, not far from the answer at zero. Each tangent is flatter than the one before and throws the search further out on the other side, so the picture must zoom out again and again. From a start of 1.3 the same method closes in on zero within a few steps.",
  initial: { start: 1.5 },
  seconds: 9,
  controls: [{ slider: "start", label: "Start of the search", min: 0.5, max: 1.6, step: 0.05, text: (v) => num(v, 2) }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "This curve has one answer, at 0. Newton's method starts at 1.5. How far from the answer is it after four steps?",
        min: 0,
        max: 100,
        step: 1,
        start: 0,
        truth: 32,
        format: (v) => int(v),
        why: "The curve gets flatter on both sides. Each tangent overshoots to a place that is flatter still. After two more steps the search is almost four million away.",
      },
      caption: "Watch the scale below the curve. It has to grow with every step.",
    },
    { from: 0, to: 1, params: { start: 1.3 }, caption: "A start at 1.3, a little closer. Now every step shrinks the distance, and after five steps the error is 0.00003. The border between the two fates lies at 1.39. Nothing in the formula warns you on which side you are." },
    {
      from: 0,
      to: 1,
      params: { start: 1.5 },
      predict: { question: "Back to 1.5. Would halving find the answer, if you start it with the range from −1 to 1.5?", options: ["No, the curve is too flat", "Yes, in the usual number of tries", "Only if the slope is known"], answer: 1, reveal: "Halving asks only on which side the curve is. The slope does not matter to it." },
      caption: "Newton is fast near the answer and has no brakes. Halving is slow and cannot be thrown off. Good programs use both: they keep a range, and they refuse every step that leaves it.",
    },
  ],
  time: { name: "Steps", text: (t, { steps }) => `step ${Math.min(steps, Math.floor(t * steps + 1e-9))}` },
  world: ({ start }) => ({ x: onArctan(start, 6), steps: start > 1.39 ? 4 : 5 }),
  panels: ({ x, steps }) => [
    {
      id: "arctan",
      label: "The arctangent with the tangents of the search. The scale grows with the steps",
      height: 330,
      span: 7,
      draw: (p, t) => {
        const { k, f } = pace(t, steps);
        const far = Math.max(...x.slice(0, k + 1).map(Math.abs));
        const next = Math.max(far, Math.abs(x[k + 1]));
        const wide = Math.max(2.6, 1.25 * (far + ease(phase(f, 0.25, 0.9)) * (next - far)));
        chart({
          id: "inner",
          label: "",
          x: { min: -wide, max: wide, label: "Place of the search" },
          y: { min: -2.1, max: 2.1, label: "Height of the curve", ticks: [-1, 0, 1] },
          draw: (q, _, ink) => {
            q.rule("y", 0, { color: ink.random, dash: [], width: 1.5 });
            q.curve(Math.atan, { color: ink.theory, width: 2.75, points: 400 });
            for (let i = 0; i <= k; i++) {
              const go = i < k ? 1 : ease(phase(f, 0.25, 0.95));
              const h = Math.atan(x[i]);
              q.line([x[i], x[i]], [0, h * (i < k ? 1 : ease(phase(f, 0, 0.25)))], { color: ink.ink3, dash: [3, 3], width: 1.5 });
              if (go > 0) q.line([x[i], x[i] + go * (x[i + 1] - x[i])], [h, h * (1 - go)], { color: ink.drift, width: i === k ? 3 : 2, alpha: i === k ? 1 : 0.5 });
            }
          },
          over: (q, _, ink) => {
            q.dot(0, 0, ink.theory, 5);
            for (let i = 0; i <= k; i++) q.dot(x[i], 0, ink.drift, i === k ? 5.5 : 3.5);
            if (f > 0.95) q.dot(x[k + 1], 0, ink.drift, 6);
          },
        }).draw(p, t);
      },
    },
    chart({
      id: "distance",
      label: "Distance from the answer after each step, in powers of ten",
      height: 330,
      span: 5,
      margin: { left: 50 },
      x: { min: 0, max: 6, label: "Steps", ticks: [0, 1, 2, 3, 4, 5, 6] },
      y: { min: 1e-5, max: 1e3, log: true, label: "Distance from the answer", ticks: [1e-4, 1e-2, 1, 100], format: (v) => (v < 1 ? `1e${Math.round(Math.log10(v))}` : int(v)) },
      draw: (p, t, ink) => {
        const { k, f } = pace(t, steps);
        const n = k + 1 + (f > 0.95 ? 1 : 0);
        p.rule("y", 1.3917, { color: ink.ink3 });
        const d = x.map((v) => Math.max(Math.abs(v), 1e-9));
        p.line(range(0, 6, 6), d, { color: ink.drift, width: 2.5, count: n });
        for (let i = 0; i < n; i++) p.dot(i, d[i], ink.drift, 4.5);
      },
      over: (p, _, ink) => p.text("border 1.39", p.box.right, p.y(1.3917) + 17, { align: "right", color: ink.ink2 }),
    }),
  ],
  readouts: ({ x, steps }, _, t) => {
    const { k, f } = pace(t, steps);
    const i = clamp(k + (f > 0.95 ? 1 : 0), 0, steps);
    return [
      { label: "Place of the search", value: num(x[i], Math.abs(x[i]) < 0.01 ? 5 : 2), theory: "0", ink: "drift" },
      { label: "Slope of the curve there", value: num(1 / (1 + x[i] ** 2), 4), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "The curve, arctan" },
    { mark: "line", ink: "drift", label: "Tangents of the search" },
    { mark: "line", ink: "random", label: "Height that we look for, 0" },
  ],
});

export const scenes = { "halving-the-range": halvingScene, "down-the-tangent": tangentScene, "thrown-off-the-curve": flatScene };
