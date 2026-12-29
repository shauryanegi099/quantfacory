import { chart, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { damped, exactCall, exactPut, futures, heights, largestPower, payoffs, payoffSpread, phi, SHARE, typical, wave } from "./maths";

const QUARTER = 0.25;
const WAVES = 64;
const MOVE = typical(QUARTER);
const points = range(-0.6, 0.5, 220);
const truth = (() => {
  const b = 14 * MOVE;
  const A = heights(-b, b, 400, QUARTER);
  return points.map((x) => wave(A, -b, b, x));
})();
const PUT = exactPut(90, QUARTER);
const signed = (v: number, digits: number) => `${v > 0 ? "+" : ""}${num(v, digits)}`;

interface Tub {
  a: number;
  A: Float64Array;
  /** sums[n] is the shape with n waves */
  sums: Float64Array[];
  put: Float64Array;
}
const tub = scene<{ half: number }, Tub>({
  title: "A density in a tub",
  description:
    "The density of a share's log price after three months, drawn as a thin line, and beside it the shape made of standing waves between two walls. With one wave the shape is flat. With every further wave it comes closer to the density. If the walls stand too close, the shape inside looks right, but what lies outside is missing, and the price of a far put stays wrong with any number of waves. If the walls stand very far apart, 64 waves are not enough to draw the narrow peak. A second chart shows the heights of the waves, which shrink as the waves get shorter.",
  initial: { half: 3 },
  seconds: 9,
  controls: [{ slider: "half", label: "Walls, in typical moves", min: 2, max: 40, step: 1, text: (v) => `± ${v}` }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The log price of a share moves by about 0.10 in three months. We draw its density with 64 waves between two walls at −0.30 and +0.30, three typical moves to each side. By how much is the price of a put 10% below then wrong, in percent?",
        min: -40,
        max: 40,
        step: 1,
        start: 0,
        truth: -18,
        format: (v) => `${signed(v, 0)}%`,
        why: "Inside the walls the shape is nearly perfect. But this put lives from large falls, and the largest are **behind the wall**. No wave can bring them back.",
      },
      caption: "The orange shape fits the density between the walls. The price is wrong all the same.",
    },
    {
      from: 0,
      to: 1,
      params: { half: 12 },
      predict: {
        question: "The walls move to twelve typical moves on each side. The density is now a narrow peak in a wide tub. What do 64 waves give?",
        options: ["A much better price", "The same error", "A worse price, because the tub is mostly empty"],
        answer: 0,
        reveal: "The error is now about 0.01%.",
      },
      caption: "It takes more waves before the shape is right. After that, **every further wave wins digits**.",
    },
    {
      from: 0,
      to: 1,
      params: { half: 40 },
      predict: {
        question: "If wide is good, is very wide better? The walls go to forty typical moves on each side, with 64 waves as before.",
        options: ["Yes, the price gets better again", "No, the price gets worse again", "It makes no difference"],
        answer: 1,
        reveal: "The error is back at about 0.8%. In a wide tub the first 64 waves are all long ones.",
      },
      caption: "Range and number of waves belong together. Twice the range needs twice the waves for the same detail.",
    },
  ],
  time: { name: "Waves", text: (t) => (t === 0 ? "1 wave" : `${int(1 + (WAVES - 1) * t)} waves`) },
  world: ({ half }) => {
    const b = half * MOVE;
    const A = heights(-b, b, WAVES, QUARTER);
    const V = payoffs(-b, b, WAVES, 90);
    const now = new Float64Array(points.length);
    const sums = [now.slice()];
    const put = new Float64Array(WAVES + 1);
    for (let j = 0; j < WAVES; j++) {
      const u = (j * Math.PI) / (2 * b);
      for (let i = 0; i < points.length; i++) if (Math.abs(points[i]) <= b) now[i] += A[j] * Math.cos(u * (points[i] + b));
      sums.push(now.slice());
      put[j + 1] = put[j] + A[j] * V[j];
    }
    return { a: -b, A, sums, put };
  },
  panels: ({ a, A, sums }) => {
    const peak = Math.max(...Array.from(A, Math.abs));
    return [
      chart({
        id: "shape",
        label: "The density of the log price",
        height: 330,
        span: 7,
        x: { min: -0.6, max: 0.5, ticks: [-0.6, -0.4, -0.2, 0, 0.2, 0.4], format: (v) => num(v, 1), label: "Log of price over forward price" },
        y: { min: -1, max: 7, ticks: [0, 2, 4, 6], format: int, label: "Density" },
        margin: { left: 26 },
        draw: (p, t, ink) => {
          const n = Math.round(1 + (WAVES - 1) * t);
          p.line(points, truth, { color: ink.theory, width: 2 });
          const inside = points.filter((x) => Math.abs(x) <= -a);
          const first = points.findIndex((x) => Math.abs(x) <= -a);
          p.line(inside, sums[n].slice(first, first + inside.length), { color: ink.random, width: 3 });
          for (const wall of [a, -a]) if (Math.abs(wall) < 0.6) p.rule("x", wall, { color: ink.ink, width: 2 });
        },
      }),
      chart({
        id: "heights",
        label: "Heights of the waves",
        height: 330,
        span: 5,
        x: { min: 0, max: WAVES, ticks: [0, 16, 32, 48, 64], format: int, label: "Number of the wave" },
        y: { min: -1.05 * peak, max: 1.05 * peak, ticks: [0], label: "Height" },
        margin: { left: 26 },
        draw: (p, t, ink) => {
          const n = Math.round(1 + (WAVES - 1) * t);
          for (let j = 0; j < n; j++) p.line([j + 0.5, j + 0.5], [0, A[j]], { color: ink.random, width: 3 });
        },
      }),
    ];
  },
  readouts: ({ put }, _, t) => {
    const n = Math.round(1 + (WAVES - 1) * t);
    const error = 100 * (put[n] / PUT - 1);
    return [
      { label: "Put 10% below, from the waves", value: num(put[n], 4), ink: "random", theory: num(PUT, 4) },
      { label: "Error", value: Math.abs(error) > 999 ? "over 999%" : `${signed(error, 2)}%` },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Sum of the waves" },
    { mark: "line", ink: "theory", label: "The density" },
    { mark: "dash", ink: "ink", label: "Walls" },
  ],
});

const MODEL = { ...SHARE, rho: 0.7 };
const LIMIT = largestPower(1, MODEL);
const RIGHT = 2;
const LEFT = -5;
const strikes = range(RIGHT, LEFT, 210);
/** Call price over forward price at the log strikes, one year. */
const calls = (() => {
  const du = 0.05;
  const n = 1200;
  const low = Array.from({ length: n }, (_, i) => phi((i + 0.5) * du, 0.5, 1, MODEL));
  const high = Array.from({ length: n }, (_, i) => phi((i + 0.5) * du, 3.5, 1, MODEL));
  return strikes.map((k) => {
    let sum = 0;
    if (k <= 0) {
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) * du;
        sum += (Math.cos(u * k) * low[i][0] + Math.sin(u * k) * low[i][1]) / (u * u + 0.25);
      }
      return 1 - (Math.exp(k / 2) * sum * du) / Math.PI;
    }
    const a = 2.5;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * du;
      const [re, im] = [a * (a + 1) - u * u, u * (2 * a + 1)];
      const [fr, fi] = high[i];
      const [cr, ci] = [Math.cos(u * k), -Math.sin(u * k)];
      sum += ((fr * cr - fi * ci) * re + (fr * ci + fi * cr) * im) / (re * re + im * im);
    }
    return (Math.exp(-a * k) * sum * du) / Math.PI;
  });
})();
const TRUE_CALL = exactCall(110, 1, MODEL);
const formula = new Map<number, number>();

const damping = scene<{ alpha: number }, { curve: Float64Array; area: Float64Array; value: number }>({
  title: "A price that has to be damped",
  description:
    "The price of a call, divided by the forward price, against the logarithm of its strike, multiplied by a damping factor. A sweep runs from high strikes to low ones and adds up the area under the curve. Without damping the curve goes to one for low strikes, and the area grows for ever. With a damping of one and a half the curve is a hump with a finite area. With a damping of five the low strikes are quiet, but now the curve rises without end towards the high strikes, because the price in this model has no finite sixth power. The formula gives a price there too, and it is wrong.",
  initial: { alpha: 0 },
  seconds: 8,
  controls: [{ slider: "alpha", label: "Damping α", min: 0, max: 8, step: 0.5, text: (v) => num(v, 1) }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "To take a Fourier transform over all strikes, the price must die out on both sides. A call with a very high strike is worth nothing. A call with a strike close to 0: what is its undiscounted price, divided by the forward price?",
        min: -0.5,
        max: 2,
        step: 0.05,
        start: 0,
        truth: 1,
        format: (v) => num(v, 2),
        why: "A call with strike 0 **is** the share. So on the left the curve stays at 1, for ever, and the area under it has no end.",
      },
      caption: "The area grows with every strike that is added on the left. There is no transform.",
    },
    {
      from: 0,
      to: 1,
      params: { alpha: 1.5 },
      predict: {
        question: "Now we multiply by $e^{\\alpha k}$ with $\\alpha = 1.5$, where $k$ is the log of strike over forward. What does that do?",
        options: ["It pulls the left side down to 0", "It lifts the left side", "It changes nothing on the left"],
        answer: 0,
        reveal: "For low strikes $k$ is negative, so the factor shrinks. The area is finite.",
      },
      caption: "A hump has a transform. The factor is taken out again at the end, so the price does not depend on it. **Any allowed α gives the same price.**",
    },
    {
      from: 0,
      to: 1,
      params: { alpha: 5 },
      predict: {
        question: "More damping, $\\alpha = 5$. In this model the average of the sixth power of the price is infinite after a year. What does the formula give for the call 10% above the forward?",
        options: ["The right price again", "An error message", "A wrong price, and no warning"],
        answer: 2,
        reveal: "It says 0.79. The price is 4.69.",
      },
      caption: "The factor also **lifts** the high strikes. If the price has too heavy a tail, the curve on the right wins, and the transform does not exist. The computer does not know that.",
    },
  ],
  time: { name: "Log strike", text: (t) => `down to ${num(RIGHT + (LEFT - RIGHT) * t, 1)}` },
  world: ({ alpha }) => {
    const curve = calls.map((c, i) => Math.max(c, 0) * Math.exp(alpha * strikes[i]));
    const step = (RIGHT - LEFT) / 210;
    let sum = 0;
    const area = curve.map((y, i) => (i ? (sum += (step * (y + curve[i - 1])) / 2) : 0));
    if (alpha > 0 && !formula.has(alpha)) formula.set(alpha, damped(110, 1, alpha, MODEL, 100, 1500));
    return { curve, area, value: formula.get(alpha) ?? 0 };
  },
  panels: ({ curve, area }) => {
    const top = Math.max(...curve);
    const all = Math.max(...area);
    const shown = strikes;
    return [
      chart({
        id: "curve",
        label: "The damped price over all strikes",
        height: 330,
        span: 7,
        x: { min: LEFT, max: RIGHT, ticks: [-4, -2, 0, 2], format: int, label: "Log of strike over forward price" },
        y: { min: 0, max: 1.12, ticks: [0, 0.5, 1], format: (v) => num(v, 1), label: "Share of the highest point shown" },
        margin: { left: 34 },
        draw: (p, t, ink) => {
          const count = Math.max(Math.round(210 * t) + 1, 2);
          const zeros = new Float64Array(count);
          p.band(shown.slice(0, count), zeros, curve.slice(0, count).map((y) => y / top), ink.random, 0.3);
          p.line(shown, curve.map((y) => y / top), { color: ink.theory, width: 3, count });
          p.rule("x", shown[count - 1], { color: ink.random, width: 1.5 });
        },
      }),
      chart({
        id: "area",
        label: "The area so far",
        height: 330,
        span: 5,
        x: { min: -RIGHT, max: -LEFT, ticks: [-2, 0, 2, 4], format: (v) => int(-v), label: "Added down to this log strike" },
        y: { min: 0, max: 1.12, ticks: [0, 0.5, 1], format: (v) => num(v * all, all < 1 ? 2 : 1), label: "Area" },
        margin: { left: 38 },
        draw: (p, t, ink) => {
          const count = Math.max(Math.round(210 * t) + 1, 2);
          p.line(shown.map((k) => -k), area.map((y) => y / all), { color: ink.random, width: 3, count });
        },
      }),
    ];
  },
  readouts: ({ area, value }, { alpha }, t) => [
    { label: "Area so far", value: num(area[Math.round(210 * t)], 3), ink: "random" },
    { label: `Power that must stay below ${num(LIMIT, 2)}`, value: num(alpha + 1, 1) },
    { label: "Call 10% above, by the formula", value: t < 1 ? "not yet" : alpha > 0 ? num(value, 2) : "not defined", theory: t < 1 ? undefined : num(TRUE_CALL, 2) },
  ],
  legend: [
    { mark: "line", ink: "theory", label: "Price times damping" },
    { mark: "band", ink: "random", label: "Area so far" },
  ],
});

const RACE = 256;
const DRAWS = 3000;
const [FROM, TO] = [4, 1e8];
const effort = range(0, 1, 200).map((t) => FROM * (TO / FROM) ** t);
const SPREAD = payoffSpread(90, QUARTER);
const FLOOR = -9;
const digits = (error: number) => Math.max(Math.log10(Math.max(Math.abs(error), 1e-300)), FLOOR);
const roads = scene<{ half: number; seed: number }, { waves: Float64Array; run: Float64Array; sizes: Float64Array }>({
  title: "Two roads to one price",
  description:
    "The error of the price of a put against the effort, both on logarithmic axes. The error of a simulation goes down along a gentle straight line: a hundred times as many futures win one digit. The error of the waves stays large for the first twenty, then falls almost straight down and is below one ten-millionth with about two hundred waves. With walls that are too close the line of the waves stops falling at once and stays level, however many waves are added.",
  initial: { half: 14, seed: 4 },
  seconds: 8,
  controls: [
    { slider: "half", label: "Walls, in typical moves", min: 2, max: 30, step: 1, text: (v) => `± ${v}` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.24,
      guess: {
        question: "A put costs 1.07. We want its price with an error below 0.001, in a model with a random volatility. How many waves are enough, between walls at 14 typical moves?",
        min: 0,
        max: 1000,
        step: 1,
        start: 500,
        truth: 51,
        format: int,
        why: "Each wave needs one value of the characteristic function. **About fifty values, and the price is right to three digits.**",
      },
      caption: "Nothing seems to happen for the first twenty waves: they are too long to draw the peak. Then the error falls off a cliff.",
    },
    {
      from: 0.24,
      to: 1,
      predict: {
        question: "And by simulation? How many futures does it take until the typical error is 0.001?",
        options: ["About 13 thousand", "About 130 thousand", "About 13 million"],
        answer: 2,
        reveal: "One payoff has a spread of 3.65, and the error is that divided by the root of the number.",
      },
      caption: "The simulation wins one digit for a hundred times the effort. The waves win several digits for twice the effort.",
    },
    {
      from: 0,
      to: 1,
      params: { half: 4 },
      predict: {
        question: "The walls are now at 4 typical moves. What does the line of the waves do?",
        options: ["It falls as before, only later", "It stops falling and stays level", "It rises"],
        answer: 1,
        reveal: "The error stays at 0.057 for ever. That is what lies behind the walls.",
      },
      caption: "A level line looks like success: the price no longer changes. **A price that has settled is not yet a price that is right.** Move the walls too.",
    },
  ],
  time: { name: "Effort", text: (t) => `${int(Number((FROM * (TO / FROM) ** t).toPrecision(2)))}` },
  world: ({ half, seed }) => {
    const b = half * MOVE;
    const A = heights(-b, b, RACE, QUARTER);
    const V = payoffs(-b, b, RACE, 90);
    let sum = 0;
    const waves = A.map((height, j) => digits((sum += height * V[j]) - PUT));
    const ends = futures(seed, DRAWS, QUARTER, 12);
    const sizes = range(0, 1, 40).map((t) => Math.round(10 * (DRAWS / 10) ** t));
    const total = new Float64Array(DRAWS + 1);
    ends.forEach((s, i) => (total[i + 1] = total[i] + Math.max(90 - s, 0)));
    return { waves, sizes, run: sizes.map((n) => digits(total[n] / n - PUT)) };
  },
  panels: ({ waves, run, sizes }) => [
    chart({
      id: "race",
      label: "Error of the price and effort",
      height: 340,
      x: { min: FROM, max: TO, log: true, ticks: [10, 100, 1e4, 1e6, 1e8], format: (v) => (v >= 1e6 ? `${int(v / 1e6)} m` : int(v)), label: "Waves, or simulated futures" },
      y: { min: FLOOR, max: 1, ticks: [0, -2, -4, -6, -8], format: (v) => (v === 0 ? "1" : num(10 ** v, -v)), label: "Error of the price" },
      margin: { left: 78 },
      still: (p, ink) => p.rule("y", -3, { color: ink.ink, width: 1.25, dash: [5, 4] }),
      draw: (p, t, ink) => {
        const now = FROM * (TO / FROM) ** t;
        const theory = effort.filter((n) => n <= now);
        p.line(theory, theory.map((n) => Math.log10(SPREAD / Math.sqrt(n))), { color: ink.theory, width: 2.5 });
        sizes.forEach((n, i) => n <= now && p.dot(n, run[i], ink.random, 3));
        const count = Math.min(Math.floor(now), RACE);
        const xs = Float64Array.from({ length: Math.max(count - 3, 1) }, (_, i) => i + 4);
        p.line(xs, waves.slice(3, 3 + xs.length), { color: ink.drift, width: 3 });
      },
    }),
  ],
  readouts: ({ waves }, _, t) => {
    const now = FROM * (TO / FROM) ** t;
    const j = Math.min(Math.floor(now), RACE);
    const e = 10 ** waves[j - 1];
    return [
      { label: `Error with ${j} waves`, value: e < 1e-8 ? "under 0.00000001" : num(e, e < 1e-4 ? 8 : 4), ink: "drift" },
      { label: "Typical error of a simulation", value: num(SPREAD / Math.sqrt(now), 4), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Waves" },
    { mark: "line", ink: "theory", label: "Simulation, typical error" },
    { mark: "dot", ink: "random", label: "One run of a simulation" },
    { mark: "dash", ink: "ink", label: "Error 0.001" },
  ],
});

export const scenes = { "density-in-a-tub": tub, "damped-price": damping, "two-roads-one-price": roads };
