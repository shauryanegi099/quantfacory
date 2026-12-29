import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { above, beyond, crowd, EDGE, FRAMES, HALL, heap, height, MINUTES, SECONDS, shaken, spread, walkers, type Tray } from "./maths";

const MARBLES = 1000;
const frame = (t: number) => Math.round(t * FRAMES);

/** The signature scene: particles on their own, and the equation of their density. */
const marbles = scene<{ tray: string; shake: number; seed: number }, { x: Float64Array[]; cells: Float64Array; p: Float64Array[] }>({
  title: "A cloud of particles becomes a density",
  description:
    "The left chart is a cut through a tray with two hollows. A thousand marbles start in the left hollow, and the tray is shaken. Each marble rolls downhill and is knocked about, and now and then one gets over the ridge into the right hollow. The right chart counts them: bars show how many marbles are at each place, and a smooth line shows the density that comes from the forward equation, which knows none of the marbles. The line and the bars change their shape together the whole time: one hump at first, then a second one that grows on the right.",
  initial: { tray: "two", shake: 0.7, seed: 4 },
  seconds: 12,
  controls: [
    {
      choice: "tray",
      label: "The tray",
      options: [
        { value: "two", label: "two hollows" },
        { value: "one", label: "one hollow" },
      ],
    },
    { slider: "shake", label: "Strength of the shaking", min: 0.4, max: 1.2, step: 0.05, text: (v) => num(v, 2) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A thousand marbles lie in the left hollow of a tray. The right hollow is equally deep. The tray is shaken for 12 seconds. How many marbles are on the right side then?",
        min: 0,
        max: 1000,
        step: 10,
        start: 500,
        truth: 360,
        format: int,
        why: "In the long run it will be half of them. But a marble has to climb the ridge first, and that takes luck and time. After 12 seconds the heap is still on its way.",
      },
      caption: "Bars: the marbles, counted. Line: the solution of one equation for the whole heap. **The equation never saw a marble**, and it was solved once.",
    },
    {
      from: 0,
      to: 0.4,
      caption: "Follow the first seconds. The narrow heap spreads inside its hollow. Then a second hump grows on the right, and the line predicts how fast.",
    },
    {
      from: 0,
      to: 1,
      params: { shake: 0.95 },
      predict: {
        question: "The same tray, shaken harder: 0.95 in place of 0.70. How many of the 1,000 are on the right after 12 seconds?",
        options: ["About 360, as before", "Nearly half", "Nearly all"],
        answer: 1,
        reveal: "Harder shaking carries marbles over the ridge far more often. After 12 seconds about 490 are on the right, and as many go back as come over.",
      },
      caption: "Now the heap has almost reached its final shape: two equal humps. From here on the marbles keep moving and **the heap stays**.",
    },
    {
      from: 0,
      to: 1,
      params: { tray: "one" },
      caption: "One hollow, where the pull grows with the distance. This is the process of lesson 8.3, and the equation ends at the bell that was found there.",
    },
  ],
  time: { name: "Seconds", text: (t) => `second ${num(t * SECONDS, 1)}` },
  world: ({ tray, shake, seed }) => {
    const { x, p } = heap(tray as Tray, shake);
    return { x: shaken(tray as Tray, shake, seed, MARBLES), cells: x, p };
  },
  panels: ({ x, cells, p }, { tray, seed }) => {
    const rng = createRng(seed + 1000);
    const lift = Float64Array.from({ length: 300 }, () => 0.02 + 0.13 * rng.uniform());
    return [
      chart({
        id: "tray",
        label: "300 of the marbles in the tray, seen from the side",
        height: 320,
        span: 6,
        x: { min: -2.1, max: 2.1, ticks: [-2, -1, 0, 1, 2] },
        y: { min: -0.1, max: 1.5, ticks: [], label: "The tray, seen from the side" },
        margin: { left: 24 },
        still: (plot, ink) => plot.curve((v) => height(tray as Tray, v), { color: ink.drift, width: 3 }),
        draw: (plot, t, ink) => {
          const now = x[frame(t)];
          for (let i = 0; i < 300; i++) plot.dot(now[i], height(tray as Tray, now[i]) + lift[i], ink.random, 3);
        },
      }),
      chart({
        id: "heap",
        label: "Where all marbles are, and what the equation says",
        height: 320,
        span: 6,
        x: { min: -2.1, max: 2.1, ticks: [-2, -1, 0, 1, 2], label: "Place in the tray" },
        y: { min: 0, max: tray === "one" ? 1.5 : 1.3, ticks: [], label: "Marbles counted, and the equation" },
        margin: { left: 24 },
        draw: (plot, t, ink) => {
          const bars = histogram(x[frame(t)], -EDGE, EDGE, 48);
          plot.bars(bars.left, bars.width, bars.density, ink.random, { alpha: 0.7, gap: 1 });
          plot.line(cells, p[frame(t)], { color: ink.theory, width: 3 });
        },
      }),
    ];
  },
  readouts: ({ x, cells, p }, _, t) => [
    { label: "On the right side, counted", value: int(x[frame(t)].filter((v) => v > 0).length), theory: int(MARBLES * beyond(cells, p[frame(t)], 0)), ink: "random" },
    { label: "Area under the line", value: num(beyond(cells, p[frame(t)], -EDGE), 3), theory: "1", ink: "theory" },
  ],
  legend: [
    { mark: "bar", ink: "random", label: "Marbles" },
    { mark: "line", ink: "theory", label: "Forward equation" },
    { mark: "line", ink: "drift", label: "Tray: the push points downhill" },
  ],
});

const PEOPLE = 1000;

/** No push anywhere, and still the crowd moves. */
const calm = scene<{ ratio: number; seed: number }, { x: Float64Array[]; right: Float64Array; left: Float64Array; cells: Float64Array; p: Float64Array[]; most: number }>({
  title: "Where the steps are small, people pile up",
  description:
    "A long hall is seen from above, with a thousand people spread evenly. Everybody wanders left and right by chance, with no aim. In the left half their steps are short, in the right half they are twice as long. Slowly the left half fills up and the right half empties, until four people out of five are on the left. The second chart shows the crowd at each place as bars, with the solution of the forward equation as a line. At the end the line is a tall flat step on the left and a low flat step on the right.",
  initial: { ratio: 2, seed: 7 },
  seconds: 12,
  controls: [{ slider: "ratio", label: "Steps on the right, times those on the left", min: 1, max: 3, step: 0.25, text: (v) => num(v, 2) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "A thousand people are spread evenly over a hall. They wander by chance, left as often as right, and nobody has an aim. In the left half steps are short, in the right half they are twice as long. After a long time, how many people are in the left half?",
        min: 0,
        max: 1000,
        step: 10,
        start: 500,
        truth: 800,
        format: int,
        why: "Long steps carry people quickly across the middle, and short steps carry them back slowly. The balance is reached when the left half is $2^2 = 4$ times as crowded: 800 against 200.",
      },
      caption: "Nobody was pushed. **The crowd gathers where the steps are short.** In the equation this is why $b^2$ stands *inside* the derivative.",
    },
    {
      from: 0,
      to: 0.15,
      caption: "At first both halves are equally full, but over the middle more people come from the right than go there: their steps reach further. The two counts below show it.",
    },
    {
      from: 0,
      to: 1,
      params: { ratio: 3 },
      predict: {
        question: "Steps on the right three times as long. How many of the 1,000 are in the left half in the long run?",
        options: ["750", "900", "All of them"],
        answer: 1,
        reveal: "The crowd per metre goes with 1 over the square of the step: 9 to 1. That makes 900 and 100.",
      },
      caption: "Nine to one. At the end about as many people cross the middle to the left as to the right, and the picture stays.",
    },
    { from: 0, to: 1, params: { ratio: 1 }, caption: "Equal steps everywhere, and the crowd stays even. The number of people in each half moves only by luck." },
  ],
  time: { name: "Seconds", text: (t) => `second ${int(t * MINUTES)}` },
  world: ({ ratio, seed }) => {
    const { x, p } = crowd(ratio);
    return { ...walkers(ratio, seed, PEOPLE), cells: x, p, most: (1.25 * ratio ** 2 * 2) / (1 + ratio ** 2) / HALL };
  },
  panels: ({ x, cells, p, most }, { seed }) => {
    const rng = createRng(seed + 500);
    const side = Float64Array.from({ length: PEOPLE }, () => rng.uniform());
    return [
      chart({
        id: "hall",
        label: "A thousand people in the hall, seen from above",
        height: 320,
        span: 6,
        x: { min: 0, max: HALL, ticks: [0, 5, 10, 15, 20] },
        y: { min: 0, max: 1, ticks: [], label: "From above: short steps | long steps" },
        margin: { left: 24 },
        draw: (plot, t, ink) => {
          plot.rule("x", HALL / 2, { color: ink.ink3, width: 1.5 });
          const now = x[frame(t)];
          for (let i = 0; i < PEOPLE; i++) plot.dot(now[i], 0.03 + 0.94 * side[i], ink.random, 2.2);
        },
      }),
      chart({
        id: "crowd",
        label: "How crowded it is at each place",
        height: 320,
        span: 6,
        x: { min: 0, max: HALL, ticks: [0, 5, 10, 15, 20], label: "Metres from the left wall" },
        y: { min: 0, max: Math.max(most, 0.075) * PEOPLE, ticks: [0, 25, 50, 75, 100, 125].filter((v) => v < 0.97 * Math.max(most, 0.075) * PEOPLE), label: "People per metre" },
        draw: (plot, t, ink) => {
          const bars = histogram(x[frame(t)], 0, HALL, 40);
          plot.bars(bars.left, bars.width, bars.density.map((v) => PEOPLE * v), ink.random, { alpha: 0.7, gap: 1 });
          plot.line(cells, p[frame(t)].map((v) => PEOPLE * v), { color: ink.theory, width: 3 });
        },
      }),
    ];
  },
  readouts: ({ x, right, left, cells, p }, _, t) => {
    const f = frame(t);
    const count = (all: Float64Array) => {
      let s = 0;
      for (let i = Math.max(1, f - 9); i <= f; i++) s += all[i];
      return f ? int(s) : "not yet";
    };
    return [
      { label: "People in the left half", value: int(x[f].filter((v) => v < HALL / 2).length), theory: int(PEOPLE * (1 - beyond(cells, p[f], HALL / 2))), ink: "random" },
      { label: "Went right, last ten pictures", value: count(right) },
      { label: "Went left, last ten pictures", value: count(left) },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "People" },
    { mark: "line", ink: "theory", label: "Forward equation" },
  ],
});

const YEARS = 1.5;
const places = range(-2, 2, 200);

/** Forward and backward: the same number as an area and as a height. */
const ways = scene<{ start: number; level: number; pull: number }, { past: Float64Array[] }>({
  title: "One chance, found two ways",
  description:
    "Two charts share one clock. On the left, a price gap starts at one place, and its density spreads and moves towards zero; the part above a chosen level is filled. On the right, the chance to end above that level is drawn against every possible start. It begins as a step from 0 to 1, melts into a smooth slope, and in the end is almost flat. At every moment the filled area on the left is equal to the height of the marked point on the right.",
  initial: { start: 1, level: 0.5, pull: 2 },
  seconds: 10,
  controls: [
    { slider: "start", label: "The gap starts at", min: -1.5, max: 1.5, step: 0.25, text: (v) => num(v, 2) },
    { slider: "level", label: "The level in question", min: -1, max: 1.5, step: 0.25, text: (v) => num(v, 2) },
    { slider: "pull", label: "Speed of return, per year", min: 0.5, max: 4, step: 0.5, text: (v) => num(v, 1) },
  ],
  steps: [
    {
      from: 0,
      to: 0.35,
      caption: "Left: one start, every end. Right: one question, every start. The filled **area** and the **height** of the point are the same number, at every moment.",
    },
    {
      from: 0.35,
      to: 1,
      predict: {
        question: "Let much more time pass. What becomes of the curve on the right?",
        options: ["It becomes a flat line", "It becomes a bell", "It goes back to a step"],
        answer: 0,
        reveal: "After a long time the gap has forgotten where it started. Then the chance is almost the same from every start: 16%, the long-run chance to be above the level.",
      },
      caption: "On the left the heap comes to rest in its long-run shape. On the right the curve goes flat. Both say the same: **the start is forgotten.**",
    },
    {
      from: 0,
      to: 0.35,
      params: { start: -0.5 },
      predict: {
        question: "The gap starts at −0.5 in place of 1. Which curve has to be computed again?",
        options: ["Only the left one", "Only the right one", "Both"],
        answer: 0,
        reveal: "The right curve holds the answer for every start already. Only the point on it moves.",
      },
      caption: "The right curve is the same as before. The density on the left is a new one, because it belongs to one start.",
    },
    {
      from: 0,
      to: 0.35,
      params: { start: -0.5, level: 0 },
      caption: "Another level. This time the density on the left stays as it was, and the curve on the right is new. **Many levels, one start: go forward. Many starts, one level: go backward.**",
    },
  ],
  time: { name: "Years", text: (t) => `${num(t * YEARS, 2)} years` },
  world: ({ level, pull }) => ({ past: [0.02, 0.1, 0.25, 0.5].map((s) => places.map((x) => above(level, x, pull, 0.5 * Math.sqrt(2 * pull), s * YEARS))) }),
  panels: ({ past }, { start, level, pull }) => {
    const luck = 0.5 * Math.sqrt(2 * pull);
    const now = (t: number) => Math.max(t * YEARS, 0.012);
    return [
      chart({
        id: "ends",
        label: "Forward: one start, every end",
        height: 320,
        span: 6,
        x: { min: -2, max: 2, ticks: [-2, -1, 0, 1, 2], label: "Where the gap ends" },
        y: { min: 0, max: 2.2, ticks: [], label: "Forward: density of the end" },
        margin: { left: 24 },
        draw: (plot, t, ink) => {
          const m = start * Math.exp(-pull * now(t));
          const s = spread(pull, luck, now(t));
          const f = (y: number) => normPdf((y - m) / s) / s;
          const part = range(level, 2, 160);
          plot.clip(() => plot.area(part, part.map(f), ink.theory, 0.4));
          plot.clip(() => plot.curve(f, { points: 400, color: ink.theory, width: 3 }));
          plot.rule("x", level, { color: ink.ink3, width: 1.5 });
        },
        over: (plot, _, ink) => plot.dot(start, 0, ink.drift, 7),
      }),
      chart({
        id: "starts",
        label: "Backward: one question, every start",
        height: 320,
        span: 6,
        x: { min: -2, max: 2, ticks: [-2, -1, 0, 1, 2], label: "Where the gap starts" },
        y: { min: 0, max: 1.02, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Backward: chance to end above", format: (v) => pct(v, 0) },
        draw: (plot, t, ink) => {
          for (const [i, s] of [0.02, 0.1, 0.25, 0.5].entries()) if (t > s) plot.line(places, past[i], { color: ink.ink3, width: 1.2, alpha: 0.6 });
          plot.curve((x) => above(level, x, pull, luck, now(t)), { points: 400, color: ink.theory, width: 3 });
        },
        over: (plot, t, ink) => {
          const u = above(level, start, pull, luck, now(t));
          plot.line([start, start], [0, u], { color: ink.drift, width: 2 });
          plot.dot(start, u, ink.drift, 7);
        },
      }),
    ];
  },
  readouts: (_, { start, level, pull }, t) => {
    const luck = 0.5 * Math.sqrt(2 * pull);
    const h = Math.max(t * YEARS, 0.012);
    const [m, s] = [start * Math.exp(-pull * h), spread(pull, luck, h)];
    // the area is added up, so that the two numbers are found in two ways
    let area = 0;
    const width = (Math.max(level, m) + 8 * s - level) / 2000;
    for (let i = 0; i < 2000; i++) area += normPdf((level + (i + 0.5) * width - m) / s) / s;
    return [
      { label: "Filled area, left", value: pct(area * width), ink: "theory" },
      { label: "Height of the point, right", value: pct(above(level, start, pull, luck, h)), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Solutions of the two equations" },
    { mark: "dot", ink: "drift", label: "The start" },
  ],
});

export const scenes = { "cloud-becomes-density": marbles, "calm-half-fills-up": calm, "same-chance-two-ways": ways };
