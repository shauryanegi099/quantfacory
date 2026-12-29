import { chart, phase, range, scene } from "@/lib/engine/scene";
import { Plot, type Painter } from "@/lib/engine/draw";
import { createRng } from "@/lib/quant/rng";
import { int, num } from "@/lib/format";
import { bus, busForecast, call, CALL } from "./maths";

function drawBus(p: Painter, front: number, floor: number, length: number, color: string, ghost: boolean) {
  const { ctx, ink } = p;
  const h = Math.min(Math.max(length * 0.34, 12), 26);
  const wheel = h * 0.2;
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(front - length, floor - wheel - h, length, h, h * 0.18);
  if (ghost) {
    ctx.globalAlpha = 0.2;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    ctx.fill();
    ctx.fillStyle = ink.sheet;
    ctx.globalAlpha = 0.75;
    const panes = 4;
    const w = (length * 0.86) / panes;
    for (let i = 0; i < panes; i++) ctx.fillRect(front - length * 0.95 + i * w, floor - wheel - h * 0.84, w * 0.78, h * 0.36);
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = ink.ink;
  for (const at of [0.2, 0.78]) {
    ctx.beginPath();
    ctx.arc(front - length * at, floor - wheel, wheel, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}

const NAMES: Record<string, string> = { "1": "speed", "2": "speed and acceleration", "3": "all three" };

/** Forecast a bus from what can be measured now. */
const busScene = scene<{ terms: string; horizon: number }, { terms: number; top: number }>({
  title: "Where will the bus be?",
  description: "A bus drives along a road while a pale forecast bus drives beside it. The forecast uses only what was measured at the start: the speed, then also the acceleration, then also how the acceleration is changing. A chart shows distance against time for the real bus and for the forecasts. Close to the start they agree. Far ahead they come apart, and the third forecast even turns back.",
  initial: { terms: "1", horizon: 5 },
  seconds: 6,
  controls: [
    { choice: "terms", label: "The forecast uses", options: ["1", "2", "3"].map((value) => ({ value, label: value === "3" ? "Also how acceleration changes" : value === "2" ? "Speed and acceleration" : "Speed only" })) },
    { slider: "horizon", label: "Look ahead", min: 5, max: 40, step: 5, text: (v) => `${num(v, 0)} s` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A bus does 10 metres per second. Its speed is growing by 1.2 metres per second each second, and a little less as it gets faster. How far does it get in 5 seconds?",
        min: 40,
        max: 100,
        step: 0.1,
        start: 50,
        truth: 62.8,
        format: (v) => `${num(v, 1)} m`,
        why: "Speed alone gives 50 metres. The growing speed adds nearly 13 more.",
      },
      caption: "The pale bus keeps the first speed and falls behind. After 5 seconds it is 12.8 metres short.",
    },
    { from: 0, to: 1, params: { terms: "2" }, caption: "Now the forecast knows the acceleration too, and adds $\\frac12 \\times 1.2 \\times 5^2 = 15$ metres. It ends at 65, only 2.2 metres too far." },
    { from: 0, to: 1, params: { terms: "3" }, caption: "The third term knows that the acceleration is fading. The forecast is 62.5 and the bus is at 62.8. **Every term uses one more thing you can measure now.**" },
    {
      from: 0,
      to: 1,
      params: { terms: "3", horizon: 40 },
      predict: { question: "The three-term forecast was the best one. What does it do if you ask it for 40 seconds ahead?", options: ["It stays the best", "It drives backwards", "It is a little too fast"], answer: 1, reveal: "The third term is negative and grows with the cube of the time, so in the end it wins." },
      caption: "The real bus is at 762 metres and the forecast says 80. More terms help **nearby**. Far away they can make things worse.",
    },
  ],
  time: { name: "Time", text: (t, _, { horizon }) => `${num(t * horizon, 1)} s` },
  world: ({ terms, horizon }) => {
    const n = Number(terms);
    let top = bus(horizon);
    for (let i = 0; i <= 40; i++) top = Math.max(top, busForecast((i / 40) * horizon, Math.min(n, 2)));
    return { terms: n, top };
  },
  panels: ({ terms, top }, { horizon }) => {
    const reach = Math.max(bus(horizon), ...Array.from({ length: 41 }, (_, i) => busForecast((i / 40) * horizon, terms)));
    return [
      {
        id: "road",
        label: "The real bus and the forecast bus on a road",
        height: 310,
        span: 6,
        draw: (p, t) => {
          const { ctx, ink } = p;
          const s = t * horizon;
          const plot = new Plot(p, { min: -reach * 0.24, max: reach * 1.03, label: "Metres from the start", ticks: [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round((reach * f) / 5) * 5) }, { min: 0, max: 1, label: "The road" }, { left: 8, right: 8 });
          const { left, right, top: high, bottom } = plot.box;
          const edge = [high + (bottom - high) * 0.12, high + (bottom - high) * 0.94];
          const middle = (edge[0] + edge[1]) / 2;
          ctx.save();
          ctx.fillStyle = ink.ink3;
          ctx.globalAlpha = 0.13;
          ctx.fillRect(left, edge[0], right - left, edge[1] - edge[0]);
          ctx.globalAlpha = 0.6;
          ctx.strokeStyle = ink.ink3;
          ctx.lineWidth = 2;
          ctx.setLineDash([14, 12]);
          ctx.beginPath();
          ctx.moveTo(left, middle);
          ctx.lineTo(right, middle);
          ctx.stroke();
          ctx.restore();
          plot.axes({ yTicks: false });
          plot.rule("x", 0, { color: ink.ink2, dash: [3, 4] });
          const length = Math.min(Math.max(plot.x(12) - plot.x(0), 34), 74);
          const lane = (at: number, floor: number, color: string, ghost: boolean) => {
            drawBus(p, plot.x(at), floor, length, color, ghost);
            plot.text(`${num(at, 0)} m`, Math.min(Math.max(plot.x(at) - length / 2, left + 24), right - 24), floor - 40, { align: "center" });
          };
          lane(bus(s), middle - 12, ink.theory, false);
          lane(busForecast(s, terms), edge[1] - 12, ink.drift, true);
        },
      },
      chart({
        id: "distance",
        label: "Distance against time, for the bus and the forecasts",
        height: 310,
        span: 6,
        scrub: true,
        x: { min: 0, max: horizon, label: "Seconds from now" },
        y: { min: 0, max: top * 1.06, label: "Metres" },
        draw: (p, t, ink) => {
          for (let k = 1; k < terms; k++) p.curve((s) => busForecast(s, k), { color: ink.drift, width: 1.5, dash: [3, 5], alpha: 0.6 });
          p.curve((s) => busForecast(s, terms), { color: ink.drift, width: 2.25, dash: [7, 5], to: t * horizon });
          p.curve(bus, { color: ink.theory, width: 2.5, to: t * horizon });
        },
        over: (p, t, ink) => {
          const s = t * horizon;
          p.dot(s, bus(s), ink.theory);
          if (busForecast(s, terms) <= p.ys.max) p.dot(s, busForecast(s, terms), ink.drift);
        },
      }),
    ];
  },
  readouts: ({ terms }, { horizon }, t) => {
    const s = t * horizon;
    return [
      { label: "The bus", value: `${num(bus(s), 1)} m`, ink: "theory" },
      { label: `Forecast from ${NAMES[terms]}`, value: `${num(busForecast(s, terms), 1)} m`, ink: "drift" },
      { label: "Forecast is off by", value: `${num(busForecast(s, terms) - bus(s), 1)} m`, ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "The bus" },
    { mark: "dash", ink: "drift", label: "The forecast" },
  ],
});

interface Shape {
  f: (x: number) => number;
  /** coefficients of h to the power `first`, `first` + 1, … */
  c: number[];
  first: number;
  start: number;
  x: [number, number];
  y: [number, number];
  xLabel: string;
  yLabel: string;
  digits: number;
}
const factorial = (k: number) => Array.from({ length: k }, (_, i) => i + 1).reduce((a, b) => a * b, 1);
const SHAPES: Record<string, Shape> = {
  exp: { f: Math.exp, c: Array.from({ length: 8 }, (_, k) => 1 / factorial(k)), first: 0, start: 0, x: [-3, 2.6], y: [-3, 12], xLabel: "x", yLabel: "e to the power x", digits: 3 },
  log: { f: (x) => Math.log(1 + x), c: Array.from({ length: 10 }, (_, k) => (-1) ** k / (k + 1)), first: 1, start: 0, x: [-0.96, 2], y: [-2.6, 2.2], xLabel: "x", yLabel: "log(1 + x)", digits: 3 },
  call: { f: call, c: [CALL[0], CALL[1], CALL[2] / 2, CALL[3] / 6], first: 0, start: 100, x: [60, 140], y: [-14, 48], xLabel: "Stock price", yLabel: "Option price", digits: 2 },
};

/** A polynomial grows term by term. */
const termsAddUp = scene<{ shape: string; far: number; move: number }, { s: Shape; h: number; sums: number[]; truth: number; low: number; high: number }>({
  title: "A curve built term by term",
  description: "On the left, a curve and a polynomial that touches it at one point. As terms are added, the polynomial bends and follows the curve over a longer stretch. On the right, the sum at one chosen distance is built up as steps, one for each term, beside the true value. For the exponential the steps settle quickly. For the logarithm at a distance beyond 1 they swing wider and wider.",
  initial: { shape: "exp", far: 1, move: -20 },
  seconds: 8,
  controls: [
    {
      choice: "shape",
      label: "Curve",
      options: [
        { value: "exp", label: "Exponential, from 0" },
        { value: "log", label: "log(1 + x), from 0" },
        { value: "call", label: "Option price, from 100" },
      ],
    },
    { slider: "far", label: "How far from the start", min: -0.9, max: 1.9, step: 0.1, text: (v) => num(v, 1), when: (p) => p.shape !== "call" },
    { slider: "move", label: "How far the stock moves", min: -40, max: 40, step: 5, text: (v) => num(v, 0), when: (p) => p.shape === "call" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Build e = 2.718… from what you can see at x = 0: 1 + 1 + 1/2 + 1/6 and so on. How many terms do you need to get within 0.01?",
        min: 2,
        max: 60,
        start: 25,
        truth: 5,
        format: (v) => `${int(v)} terms`,
        why: "The terms are divided by 1, 2, 6, 24, 120. They shrink so fast that 1 + 1 + 1/2 + 1/6 + 1/24 = 2.708 is close enough.",
      },
      caption: "Each new term bends the blue curve a little further along the teal one. After **5 terms** the sum at $x = 1$ is 2.708.",
    },
    { from: 0, to: 1, params: { shape: "log", far: 0.5 }, caption: "The logarithm. The first term is $R$. The second is $-R^2/2$, the gap from lesson 0.1. The sums go 0.500, 0.375, 0.417, and close in on $\\log 1.5 = 0.405$ from both sides." },
    {
      from: 0,
      to: 1,
      params: { shape: "log", far: 1.5 },
      predict: { question: "Same formula, further out: log(2.5) is 0.916. What will the sums do?", options: ["Close in, only slower", "Swing wider and wider", "Settle on a wrong number"], answer: 1, reveal: "Beyond a distance of 1 the terms stop shrinking and start to grow." },
      caption: "Ten terms give $-2.4$. At $x = -1$ the logarithm falls to minus infinity, and the series cannot reach further to the right than it can to the left. It works up to a distance of 1.",
    },
    { from: 0, to: 1, params: { shape: "call", move: -20 }, caption: "An option when the stock falls from 100 to 80. The straight line says **−2.29**, and no option is worth less than nothing. The bend brings it to 1.47, and the next term to 2.15. The true price is 1.86." },
  ],
  time: { name: "Terms", text: (t, { s }) => `${Math.min(Math.floor(t * s.c.length + 1e-9), s.c.length)} terms` },
  world: ({ shape, far, move }) => {
    const s = SHAPES[shape];
    const h = shape === "call" ? move : far;
    let sum = 0;
    const sums = s.c.map((c, k) => (sum += c * h ** (k + s.first)));
    const truth = s.f(s.start + h);
    const [a, b] = [Math.min(0, truth, ...sums), Math.max(truth, ...sums)];
    const pad = (b - a) * 0.1 || 1;
    return { s, h, sums, truth, low: a < 0 ? a - pad : 0, high: b + pad };
  },
  panels: ({ s, h, sums, truth, low, high }) => {
    const n = s.c.length;
    const poly = (x: number, k: number) => {
      const d = x - s.start;
      let sum = 0;
      for (let i = 0; i < n; i++) sum += s.c[i] * d ** (i + s.first) * phase(k, i, i + 1);
      return sum;
    };
    return [
      chart({
        id: "curve",
        label: "The curve and the polynomial built so far",
        height: 320,
        span: 7,
        x: { min: s.x[0], max: s.x[1], label: s.xLabel },
        y: { min: s.y[0], max: s.y[1], label: s.yLabel },
        draw: (p, t, ink) => {
          const k = t * n;
          for (let i = 2; i < Math.floor(k); i++) p.curve((x) => poly(x, i), { color: ink.drift, width: 1.25, alpha: 0.28 });
          p.curve(s.f, { color: ink.theory, width: 3 });
          if (k > 0) p.curve((x) => poly(x, k), { color: ink.drift, width: 2.5, dash: [8, 5] });
          p.rule("x", s.start + h, { color: ink.ink3, width: 1.25, dash: [2, 4] });
        },
        over: (p, t, ink) => {
          p.dot(s.start, s.f(s.start), ink.ink2, 4);
          const at = poly(s.start + h, t * n);
          if (truth > p.ys.min && truth < p.ys.max) p.dot(s.start + h, truth, ink.theory);
          if (at > p.ys.min && at < p.ys.max && t > 0) p.dot(s.start + h, at, ink.drift);
        },
      }),
      chart({
        id: "sums",
        label: "The sum at the chosen distance, one step for each term",
        height: 320,
        span: 5,
        x: { min: 0, max: n, label: "Terms added", ticks: Array.from({ length: n }, (_, i) => i + 0.5), format: (v) => String(Math.ceil(v)) },
        margin: { right: 48 },
        y: { min: low, max: high, label: h === 1 ? "Sum at 1" : `Sum at ${num(s.start + h, s.start ? 0 : 1)}` },
        draw: (p, t, ink) => {
          const k = t * n;
          sums.forEach((sum, i) => {
            const f = phase(k, i, i + 1);
            if (f <= 0) return;
            const before = i ? sums[i - 1] : 0;
            p.bars([i + 0.12], 0.76, [before + (sum - before) * f], ink.drift, { base: before, alpha: 0.85 });
            if (f === 1 && i < n - 1) p.line([i + 0.88, i + 1.12], [sum, sum], { color: ink.drift, width: 1.25 });
          });
          p.rule("y", truth, { color: ink.theory, width: 2 });
        },
        over: (p, _, ink) => p.note(num(truth, s.digits), n, truth, { dx: 6, dy: 4, color: ink.theory }),
      }),
    ];
  },
  readouts: ({ s, sums, truth }, _, t) => {
    const k = Math.min(Math.floor(t * s.c.length + 1e-9), s.c.length);
    const sum = k ? sums[k - 1] : 0;
    return [
      { label: "Sum of the terms so far", value: num(sum, s.digits), theory: num(truth, s.digits), ink: "drift" },
      { label: "Still missing", value: num(truth - sum, s.digits + 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "The true curve, and its value" },
    { mark: "dash", ink: "drift", label: "The terms added so far" },
  ],
});

const LEVELS = [1, 4, 16, 64, 256, 1024];

/** Which number of steps is being drawn at time t, and how much of it. */
const stage = (t: number) => {
  const k = Math.max(Math.ceil(t * LEVELS.length - 1e-9) - 1, 0);
  return { k, n: LEVELS[k], part: Math.min((t * LEVELS.length - k) / 0.82, 1) };
};

/** Squares of smooth steps vanish. Squares of random steps do not. */
const squaresLeftOver = scene<{ seed: number }, { walks: { time: Float64Array; at: Float64Array }[] }>({
  title: "The squares that refuse to vanish",
  description: "On the left, a straight climb from 0 to 1 and a random walk that goes up or down by equal steps at each flip of a coin. Both use 1 step, then 4, 16 and so on up to 1,024. On the right, the squares of the steps are added up. For the straight climb the total shrinks towards zero. For the random walk it reaches 1 every time, however fine the steps are.",
  initial: { seed: 4 },
  seconds: 12,
  controls: [{ seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A price takes 1,000 random steps, each 0.0316 up or down (that is 1 divided by the square root of 1,000). The ups and downs mostly cancel. Now square each step and add up the squares. What do you get?",
        min: 0,
        max: 3,
        step: 0.05,
        start: 0,
        truth: 1,
        format: (v) => num(v, 2),
        why: "A square has no sign, so nothing cancels. Each square is 1/1,000 and there are 1,000 of them.",
      },
      caption: "Follow the orange total on the right. More steps, smaller steps, and it climbs to **1** every time.",
    },
    { from: 0, to: 1, caption: "Now the blue one. The smooth climb has steps of $1/n$, so its squares add up to $n \\times 1/n^2 = 1/n$. With 1,024 steps that is 0.001. **This is why ordinary calculus may forget the second-order term.**" },
    { from: 0.5, to: 1, params: { seed: 11 }, caption: "Other coin flips. The walk ends somewhere else, and the squares still add up to 1. The path is random and this total is not." },
  ],
  time: { name: "Steps", text: (t) => (stage(t).n === 1 ? "1 step" : `${int(stage(t).n)} steps`) },
  world: ({ seed }) => ({
    walks: LEVELS.map((n, i) => {
      const rng = createRng(seed * 31 + i);
      const at = new Float64Array(n + 1);
      for (let k = 1; k <= n; k++) at[k] = at[k - 1] + (rng.uniform() < 0.5 ? -1 : 1) / Math.sqrt(n);
      return { time: range(0, 1, n), at };
    }),
  }),
  panels: ({ walks }) => {
    const stairs = (n: number, part: number, size: number) => {
      const xs: number[] = [0];
      const ys: number[] = [0];
      const done = Math.floor(part * n + 1e-9);
      for (let i = 1; i <= done; i++) {
        xs.push(i / n, i / n);
        ys.push((i - 1) * size, i * size);
      }
      xs.push(part);
      ys.push(done * size);
      return { xs, ys };
    };
    return [
      chart({
        id: "paths",
        label: "A smooth climb and a random walk, in the same number of steps",
        height: 320,
        span: 6,
        x: { min: 0, max: 1, label: "Time", format: (v) => num(v, v % 1 ? 1 : 0) },
        y: { min: -2.4, max: 2.4, label: "Position" },
        draw: (p, t, ink) => {
          const { k, n, part } = stage(t);
          const steps = Math.max(1, Math.floor(part * n + 1e-9)) + 1;
          p.line(walks[k].time, walks[k].at, { color: ink.random, width: n > 200 ? 1.25 : 2, count: part * n >= 1 ? steps : 1 });
          p.line([0, part], [0, part], { color: ink.drift, width: 2.5 });
          if (n <= 64) for (let i = 1; i <= Math.floor(part * n + 1e-9); i++) p.dot(i / n, i / n, ink.drift, 2.5);
        },
      }),
      chart({
        id: "squares",
        label: "Squares of the steps added up, for both paths",
        height: 320,
        span: 6,
        x: { min: 0, max: 1, label: "Time", format: (v) => num(v, v % 1 ? 1 : 0) },
        y: { min: 0, max: 1.12, label: "Squared steps, added up", format: (v) => num(v, v % 1 ? 1 : 0) },
        draw: (p, t, ink) => {
          const { k, n, part } = stage(t);
          for (let i = 0; i < k; i++) p.line([0, 1], [0, 1 / LEVELS[i]], { color: ink.drift, width: 1.25, alpha: 0.35 });
          p.rule("y", 1, { color: ink.theory });
          const a = stairs(n, part, 1 / n);
          p.line(a.xs, a.ys, { color: ink.random, width: 2.5 });
          const b = stairs(n, part, 1 / n ** 2);
          p.line(b.xs, b.ys, { color: ink.drift, width: 2.5 });
        },
        over: (p, t, ink) => {
          const { n, part } = stage(t);
          const done = Math.floor(part * n + 1e-9);
          p.dot(part, done / n, ink.random);
          p.dot(part, done / n ** 2, ink.drift);
        },
      }),
    ];
  },
  readouts: (_, __, t) => {
    const { n, part } = stage(t);
    const done = Math.floor(part * n + 1e-9);
    return [
      { label: "Steps", value: int(n) },
      { label: "Squares of the random steps", value: num(done / n, 3), theory: "1 at the end", ink: "random" },
      { label: "Squares of the smooth steps", value: num(done / n ** 2, 3), theory: `${num(1 / n, 3)} at the end`, ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Random walk, and its squares" },
    { mark: "line", ink: "drift", label: "Smooth climb, and its squares" },
    { mark: "dash", ink: "theory", label: "Exactly 1" },
  ],
});

export const scenes = { "bus-forecast": busScene, "terms-add-up": termsAddUp, "squares-left-over": squaresLeftOver };
