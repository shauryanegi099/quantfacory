import { chart, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { acceptance, cloud, heavyDays, hills, quantiles, walk, worth, type Cloud, type Walk } from "./maths";

const MOVES = 20_000;
const BINS = 50;
const grid = range(0, 10, 200);
const lefts = range(0, 9.8, BINS - 1);
const minus = (v: number, d = 1) => `${v < 0 ? "−" : ""}${num(Math.abs(v), d)}`;

const compares = scene<{ step: number; seed: number }, Walk>({
  title: "A walker who compares",
  description:
    "A curve with two hills is drawn, and a walker moves along the axis. It proposes a random step. If the new place is higher, it goes there. If it is lower, it goes there with a chance equal to the ratio of the two heights. The bars show how often each place was visited. After a few hundred steps they are rough. After 20,000 steps they follow the curve, and about two thirds of the time was spent on the left hill, which holds 65 percent of the area.",
  initial: { step: 2, seed: 5 },
  seconds: 9,
  controls: [{ slider: "step", label: "Usual size of a step", min: 0.2, max: 10, step: 0.2, text: (v) => num(v, 1) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.25,
      guess: {
        question: "A walker stands where the curve has height 2. It thinks about a step to a place of height 1. At the end it should have spent twice as much time at the high place. With which chance should it take the step down?",
        min: 0,
        max: 100,
        step: 1,
        start: 0,
        truth: 50,
        format: (v) => `${num(v, 0)}%`,
        why: "Steps up are always taken. If steps down are taken half of the time, the traffic both ways is equal when the high place is visited twice as often.",
      },
      caption: "The lower part shows the last steps of the walker, the upper part the bars of all places so far. After some hundred steps they are rough.",
    },
    { from: 0.25, to: 1, caption: "After 20,000 steps the bars follow the curve. **The walker never knew the area under the curve.** It only compared two heights at a time." },
    {
      from: 0,
      to: 1,
      params: { step: 0.2 },
      predict: {
        question: "The same number of steps, but ten times smaller. What happens to the bars?",
        options: ["They fit better, since the walker looks more closely", "They fit worse", "There is no difference after 20,000 steps"],
        answer: 1,
        reveal: "The walker needs ages to cross the valley. The balance between the two hills is still wrong at the end.",
      },
      caption: "Inside each hill the shape is right. **But the balance between the hills is not,** and nothing in the bars tells you so.",
    },
  ],
  time: { name: "Steps", text: (t) => num(Math.max(1, Math.round(MOVES * t ** 3)), 0) },
  world: ({ step, seed }) => walk(hills, 1, step, MOVES, seed),
  panels: ({ places }) => {
    const n = (t: number) => Math.max(1, Math.round(MOVES * t ** 3));
    const x = { min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10], label: "Place" };
    return [
      chart({
        id: "bars",
        label: "How often each place was visited",
        height: 300,
        span: 7,
        x,
        y: { min: 0, max: 0.5, ticks: [0, 0.2, 0.4], label: "Share of the visits" },
        draw: (p, t, ink) => {
          const heights = new Float64Array(BINS);
          const m = n(t);
          for (let i = 0; i < m; i++) {
            const b = Math.floor(places[i] / 0.2);
            if (b >= 0 && b < BINS) heights[b] += 5 / m;
          }
          p.bars(lefts, 0.2, heights, ink.drift, { alpha: 0.55, gap: 1 });
          p.line(grid, grid.map(hills), { color: ink.theory, width: 3 });
        },
        over: (p, t, ink) => p.dot(places[n(t) - 1], hills(places[n(t) - 1]), ink.random, 6),
      }),
      chart({
        id: "trail",
        label: "The last 200 steps of the walker",
        height: 300,
        span: 5,
        x,
        y: { min: 0, max: 200, ticks: [0, 100, 200], label: "Steps ago" },
        draw: (p, t, ink) => {
          const m = n(t);
          const from = Math.max(0, m - 200);
          const xs = places.subarray(from, m);
          p.line(xs, xs.map((_, i) => m - from - 1 - i), { color: ink.random, width: 1.5 });
        },
        over: (p, t, ink) => p.dot(places[n(t) - 1], 0, ink.random),
      }),
    ];
  },
  readouts: ({ places, accepted }, _, t) => {
    const m = Math.max(1, Math.round(MOVES * t ** 3));
    let left = 0;
    for (let i = 0; i < m; i++) if (places[i] < 5) left++;
    return [
      { label: "Time on the left hill", value: pct(left / m, 0), ink: "drift" },
      { label: "Area of the left hill", value: "65%", ink: "theory" },
      { label: "Steps accepted", value: pct(accepted, 0) },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Visits" },
    { mark: "line", ink: "theory", label: "The curve" },
    { mark: "line", ink: "random", label: "The walker" },
  ],
});

const SHOWN = 1000;
const sizes = [0.1, 0.15, 0.25, 0.4, 0.6, 0.9, 1.3, 1.8, 2.4, 3.2, 4.5, 6.5, 10, 16, 25, 40];
let curve: number[] | undefined;
const worths = () => (curve ??= sizes.map((s) => 1000 * worth(s)));
const bell = (x: number) => Math.exp((-x * x) / 2);
const steps = scene<{ size: number; seed: number }, { places: Float64Array; value: number }>({
  title: "How long should a step be?",
  description:
    "A walk through a normal curve is drawn for three sizes of step, measured in standard deviations of the curve. With steps of 0.1 the walk creeps, 97 percent of the proposals are accepted, and 1,000 steps are worth 2 independent draws. With steps of 2.4 only 44 percent are accepted, and 1,000 steps are worth 228 draws. With steps of 40 the walk stands still for long times, and 1,000 steps are worth 20 draws.",
  initial: { size: -1, seed: 3 },
  seconds: 7,
  controls: [{ slider: "size", label: "Size of a step", min: -1, max: 1.6, step: 0.05, text: (v) => `${num(10 ** v, v < 0.3 ? 2 : 1)} standard deviations` }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      predict: {
        question: "The first walk takes small steps, a tenth of the width of the curve. It accepts 97% of its proposals. Is this a good walk?",
        options: ["Yes, hardly a step is wasted", "No, it moves too slowly", "One cannot say from this number"],
        answer: 1,
        reveal: "It accepts nearly everything because nearly nothing changes. After 1,000 steps it is worth two independent draws.",
      },
      caption: "The walk creeps. In 1,000 steps it crosses the range about once each way. **A high acceptance rate is a warning, not praise.**",
    },
    { from: 0, to: 1, params: { size: Math.log10(2.4) }, caption: "Steps of 2.4 standard deviations are the best for a normal curve. More than half of the proposals are refused, and still 1,000 steps are worth 228 draws. This is what a healthy walk looks like: **no trend, no pauses**." },
    { from: 0, to: 1, params: { size: 1.6 }, caption: "With huge steps nearly every proposal lands far outside and is refused. The walk stands still, jumps, and stands still. The hump on the right is broad, though. Any size between 1 and 6 is fine." },
  ],
  time: { name: "Steps", text: (t) => num(Math.round(t * SHOWN), 0) },
  world: ({ size, seed }) => ({ places: walk(bell, 2.5, 10 ** size, SHOWN + 1, seed).places, value: 1000 * worth(10 ** size) }),
  panels: ({ places, value }, { size }) => [
    chart({
      id: "trace",
      label: "Places of the walk, one after the other",
      height: 320,
      span: 7,
      scrub: true,
      reveal: true,
      x: { min: 0, max: SHOWN, ticks: [0, 250, 500, 750, 1000], label: "Steps", format: (v) => num(v, 0) },
      y: { min: -4, max: 4, ticks: [-4, -2, 0, 2, 4], label: "Place" },
      still: (p, ink) => {
        p.band([0, SHOWN], [-1.96, -1.96], [1.96, 1.96], ink.theory, 0.12);
        p.line(range(0, SHOWN, SHOWN), places, { color: ink.drift, width: 1.5 });
      },
      over: (p, t, ink) => p.dot(Math.round(t * SHOWN), places[Math.round(t * SHOWN)], ink.drift),
    }),
    chart({
      id: "worth",
      label: "What 1,000 steps are worth, by the size of the step",
      height: 320,
      span: 5,
      x: { min: -1, max: 1.6, ticks: [-1, 0, 1], label: "Size of a step", format: (v) => num(10 ** v, v < 0 ? 1 : 0) },
      y: { min: 0, max: 250, ticks: [0, 100, 200], label: "Independent draws" },
      still: (p, ink) => p.line(sizes.map(Math.log10), worths(), { color: ink.ink3, width: 2 }),
      over: (p, _, ink) => p.dot(size, value, ink.drift, 6),
    }),
  ],
  readouts: ({ value }, { size }) => [
    { label: "Steps accepted", value: pct(acceptance(10 ** size), 0) },
    { label: "1,000 steps are worth", value: `${num(value, 0)} draws`, ink: "drift" },
    { label: "Size of a step", value: `${num(10 ** size, size < 0.3 ? 2 : 1)}` },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "The walk" },
    { mark: "band", ink: "theory", label: "95% of the curve" },
    { mark: "line", ink: "ink3", label: "Worth of 1,000 steps" },
  ],
});

const LONG = 6000;
const FORGET = 500;
const WIDTH = 0.5;
const cols = range(-16, -3 - WIDTH, 25);
const point = scene<{ days: number; seed: number }, Cloud>({
  title: "A cloud and not a point",
  description:
    "The walk moves through two parameters of 500 made-up daily returns: the scale, and the tail index, where a small index means heavy tails. It starts far off, at a scale of 2 and a tail index of 40, and finds the region that fits the data within about a hundred steps. Then it draws a cloud. For each place in the cloud there is a worst day in 1000. The middle of these is minus 6.9 percent, and 95 percent of them lie between minus 9.9 and minus 5.3. With 1000 days the cloud is smaller.",
  initial: { days: 500, seed: 5 },
  seconds: 9,
  controls: [{ slider: "days", label: "Days of data", min: 100, max: 1000, step: 50, text: (v) => num(v, 0) }, { seed: true }],
  steps: [
    { from: 0, to: 0.35, caption: "The walk starts far off, at thin tails and a large scale. It runs to the region that fits the data. **This first part says nothing about the data,** only about the start. It is thrown away." },
    {
      from: 0.35,
      to: 1,
      predict: {
        question: "The best single fit gives a worst day in 1000 of about −6.9%. How sure can you be after 500 days?",
        options: ["Within half a point", "Between about −8 and −6", "Between about −10 and −5"],
        answer: 2,
        reveal: "Heavy tails are learned from the few large days, and there are few of them.",
      },
      caption: "Each place in the cloud fits the data, and each has its own worst day. **The answer is a whole curve, and not a number.** On the right is what a risk manager needs.",
    },
    { from: 0.35, to: 1, params: { days: 1000 }, caption: "Twice the data, and other days. The cloud shrinks by about a third, as with every average: its width goes with one over the root of the number of days." },
  ],
  time: { name: "Steps", text: (t) => num(Math.max(2, Math.round(LONG * t ** 3)), 0) },
  world: ({ days, seed }) => cloud(heavyDays(days, 4, seed), LONG, 1, [2, 40]),
  panels: ({ scale, tail, worst }) => {
    const n = (t: number) => Math.max(2, Math.round(LONG * t ** 3));
    const logTail = tail.map(Math.log10);
    return [
      chart({
        id: "cloud",
        label: "Places of the walk: scale and tail index",
        height: 330,
        span: 6,
        x: { min: 0.6, max: 2.1, ticks: [0.8, 1, 1.2, 1.4, 1.6, 1.8, 2], label: "Scale, %" },
        y: { min: 0.25, max: 2, ticks: [0.301, 0.602, 1, 1.301, 1.699], format: (v) => num(10 ** v, 0), label: "Tail index" },
        draw: (p, t, ink) => {
          const m = n(t);
          p.line(scale.subarray(0, Math.min(m, 150)), logTail.subarray(0, Math.min(m, 150)), { color: ink.random, width: 1.2 });
          for (let i = FORGET; i < m; i += 4) p.dot(scale[i], logTail[i], ink.drift, 1.6);
        },
        over: (p, t, ink) => {
          p.dot(1, Math.log10(4), ink.theory, 6);
          p.dot(scale[n(t) - 1], logTail[n(t) - 1], ink.random);
        },
      }),
      chart({
        id: "worst",
        label: "The worst day in 1000, for each place in the cloud",
        height: 330,
        span: 6,
        x: { min: -16, max: -3, ticks: [-15, -12, -9, -6, -3], label: "Return, %" },
        y: { min: 0, max: 0.45, ticks: [0, 0.2, 0.4], label: "Belief" },
        draw: (p, t, ink) => {
          const m = n(t);
          if (m > FORGET + 50) {
            const heights = new Float64Array(cols.length);
            for (let i = FORGET; i < m; i++) {
              const b = Math.floor((worst[i] + 16) / WIDTH);
              if (b >= 0 && b < cols.length) heights[b] += 1 / (m - FORGET) / WIDTH;
            }
            p.bars(cols, WIDTH, heights, ink.drift, { alpha: 0.6, gap: 1 });
          }
          p.rule("x", -7.17, { color: ink.theory, width: 2, dash: [6, 4] });
        },
      }),
    ];
  },
  readouts: ({ worst, tail }, _, t) => {
    const m = Math.max(2, Math.round(LONG * t ** 3));
    const ready = m > FORGET + 50;
    const q = ready ? quantiles(worst.subarray(FORGET, m), [0.025, 0.5, 0.975]) : [];
    return [
      { label: "Worst day, middle", value: ready ? `${minus(q[1])}%` : "still walking", ink: "drift" },
      { label: "95% range", value: ready ? `${minus(q[0])}% to ${minus(q[2])}%` : "still walking", ink: "drift" },
      { label: "Tail index now", value: num(tail[m - 1], 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "First steps, thrown away" },
    { mark: "dot", ink: "drift", label: "Places that fit" },
    { mark: "dash", ink: "theory", label: "The truth behind the data" },
  ],
});

export const scenes = { "a-walker-who-compares": compares, "three-sizes-of-step": steps, "a-cloud-and-not-a-point": point };
