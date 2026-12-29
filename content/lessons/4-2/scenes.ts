import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { ask, averageSteps, daysNeeded, DOWN, passes, reachGoal, sharesOverTime, UP, upChance, walk } from "./maths";

const CAFES = 600;
const DAYS = 6000;
const EACH = 20;
const GOAL = 100;
type Walk = ReturnType<typeof walk>;

/** Café reserves between closing and buying the building. */
const cafes = scene<{ p: number; start: number; seed: number }, { all: Walk[]; exact: ReturnType<typeof sharesOverTime> }>({
  title: "Six hundred cafés, one good day short",
  description:
    "On the left, the reserves of many cafés start at the same level and go up or down by one unit a day. A line ends when it reaches zero, where the café closes, or one hundred, where it buys its building. On the right, stacked areas show the share of cafés that have closed, that are still open and that have reached the goal, with exact curves drawn over them. With 49 percent good days most lines end at zero. With 51 percent most end at the goal.",
  initial: { p: 0.49, start: 50, seed: 2 },
  seconds: 11,
  controls: [
    { slider: "p", label: "Chance of a good day", min: 0.46, max: 0.54, step: 0.005, text: (v) => pct(v, 1) },
    { slider: "start", label: "Reserve at the start", min: 10, max: 90, step: 5, text: (v) => int(v) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A café starts with a reserve of 50. Each day the reserve goes up by 1 with a chance of 49%, or down by 1. At 0 it closes. At 100 it can buy its building. How many of 100 cafés get to buy?",
        min: 0,
        max: 100,
        step: 0.1,
        start: 45,
        truth: 11.9,
        format: (v) => num(v, 1),
        why: "A day costs 0.02 on average. That is nothing in a week, and it is there for almost two thousand days.",
      },
      caption: "One point below fair, and **seven of eight cafés close**. No single day looks bad. The small disadvantage works every day, and luck does not last that long.",
    },
    {
      from: 0,
      to: 1,
      params: { p: 0.51 },
      predict: {
        question: "Now a day is good with a chance of 51%. How many of 100 cafés reach the goal?",
        options: ["About 55", "About 70", "About 88"],
        answer: 2,
        reveal: "It is the mirror image of the first picture.",
      },
      caption: "From 12% to **88%**, by two points a day. Watch the lines near the start: you could not tell the two pictures apart in the first months.",
    },
    { from: 0, to: 1, params: { p: 0.49, start: 75 }, caption: "Back to 49%, with a reserve of 75. Three quarters of the way to the goal, and still only 36% arrive. **A larger reserve buys time**, and time works against you here." },
  ],
  time: { name: "Day", text: (t) => `day ${int(t * DAYS)}` },
  world: ({ p, start, seed }) => {
    const rng = createRng(seed);
    return {
      all: Array.from({ length: CAFES }, (_, i) => walk(rng, p, start, GOAL, DAYS, EACH, i < 70)),
      exact: sharesOverTime(p, start, GOAL, DAYS, EACH),
    };
  },
  panels: ({ all, exact }) => {
    const times = range(0, DAYS, DAYS / EACH);
    const share = (test: (w: Walk) => boolean) => {
      const count = new Float64Array(times.length);
      for (const w of all) if (w.end < Infinity && test(w)) count[Math.ceil(w.end / EACH)]++;
      let sum = 0;
      return count.map((c) => (sum += c / CAFES));
    };
    const closed = share((w) => w.x === 0);
    const bought = share((w) => w.x === GOAL);
    const from = bought.map((v) => 1 - v);
    const ones = times.map(() => 1);
    return [
      chart({
        id: "reserves",
        label: "Reserves of 70 cafés, day by day",
        height: 340,
        span: 7,
        scrub: true,
        reveal: true,
        x: { min: 0, max: DAYS, label: "Day" },
        y: { min: 0, max: GOAL, ticks: [0, 25, 50, 75, 100], label: "Reserve" },
        still: (p, ink) => {
          for (const w of all.slice(0, 70)) {
            const xs = w.places.map((_, i) => Math.min(i * EACH, w.end));
            p.line(xs, w.places, { color: ink.random, width: 1.1, alpha: 0.36 });
          }
          p.line([0, DAYS], [0.4, 0.4], { color: ink.ink3, width: 2 });
          p.line([0, DAYS], [GOAL - 0.4, GOAL - 0.4], { color: ink.drift, width: 2.5 });
        },
      }),
      chart({
        id: "shares",
        label: "Share of cafés that have closed, are open, and have reached the goal",
        height: 340,
        span: 5,
        scrub: true,
        reveal: true,
        x: { min: 0, max: DAYS, ticks: [0, 2000, 4000, 6000], label: "Day" },
        y: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Share of cafés", format: (v) => pct(v, 0) },
        still: (p, ink) => {
          p.area(times, closed, ink.random, 0.5);
          p.band(times, from, ones, ink.drift, 0.5);
          p.line(times, exact.zero, { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(times, exact.top.map((v) => 1 - v), { color: ink.theory, width: 2, dash: [6, 4] });
        },
        over: (p, t, ink) => {
          if (t < 0.99) return;
          if (closed[closed.length - 1] > 0.12) p.note("closed", DAYS * 0.96, 0.05, { align: "right", color: ink.ink });
          if (bought[bought.length - 1] > 0.08) p.note("reached the goal", DAYS * 0.96, 0.95, { align: "right", dy: 5, color: ink.ink });
        },
      }),
    ];
  },
  readouts: ({ all, exact }, { p, start }, t) => {
    const day = t * DAYS;
    const k = Math.round(day / EACH);
    const at = (x: number) => all.filter((w) => w.end <= k * EACH && w.x === x).length / CAFES;
    return [
      { label: "Reached the goal so far", value: pct(at(GOAL), 1), theory: pct(exact.top[k], 1), ink: "drift" },
      { label: "Closed so far", value: pct(at(0), 1), theory: pct(exact.zero[k], 1), ink: "random" },
      { label: "Average days until one of the two", value: t === 1 ? int(averageSteps(p, start, GOAL)) : "at the end", ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Reserves (right: closed)" },
    { mark: "line", ink: "drift", label: "The goal" },
    { mark: "dash", ink: "theory", label: "Exact shares" },
  ],
});

const N = 20;
const SWEEPS = 700;

/** Solving the first-step equation by asking the neighbours again and again. */
const neighbours = scene<{ p: number; from: number }, { chance: Float64Array[]; steps: Float64Array[] }>({
  title: "Ask the neighbours",
  description:
    "On the left, one bar for each reserve from 0 to 20 shows the current answer for the chance to reach 20 before 0. It is 0 everywhere at first, except at the goal. In every round each bar is replaced by the weighted average of its two neighbours, and slowly the bars fill up to the exact curve. On the right the same is done for the average number of steps, where each bar is one plus the average of its neighbours. For a fair walk the first picture ends as a straight line and the second as an arch.",
  initial: { p: 0.5, from: 10 },
  seconds: 10,
  controls: [
    { slider: "p", label: "Chance of a step up", min: 0.4, max: 0.6, step: 0.01, text: (v) => pct(v, 0) },
    { slider: "from", label: "Reserve we look at", min: 1, max: 19, step: 1, text: (v) => int(v) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A fair walk starts at 10 and ends when it reaches 0 or 20. How many steps does it take on average?",
        min: 0,
        max: 300,
        start: 20,
        truth: 100,
        format: int,
        why: "A walk spreads like the square root of time (lesson 4.1). To get 10 away it needs about 10 squared steps.",
      },
      caption: "Nobody knows the answer at first, except the two ends. In each round, every bar takes the **average of its neighbours**. The knowledge creeps inwards. On the left a straight line appears, on the right an arch with 100 at its top.",
    },
    {
      from: 0,
      to: 1,
      params: { p: 0.45 },
      predict: {
        question: "Now a step goes up with a chance of 45%. What happens to the chance from 10, which was 50%?",
        options: ["It is about 45%", "It is about 30%", "It is about 12%"],
        answer: 2,
        reveal: "The disadvantage of one step is multiplied over the whole way.",
      },
      caption: "The line sags. From the middle only **12%** reach the goal. The neighbour below now counts for 55%, and this happens at every place.",
    },
    { from: 0, to: 1, params: { p: 0.55 }, caption: "With 55% the picture is turned around. A reserve of 5 is enough for a chance of 65%. The first units of reserve are worth the most." },
  ],
  time: { name: "Rounds", text: (t) => `${int(round(t))} rounds` },
  world: ({ p }) => ask(p, N, SWEEPS),
  panels: ({ chance, steps }, { p, from }) => {
    const places = range(0, N, N);
    const exactSteps = places.map((a) => averageSteps(p, a, N));
    const panel = (id: string, label: string, y: { max: number; label: string; format?: (v: number) => string }, now: (k: number) => Float64Array, exact: Float64Array) =>
      chart({
        id,
        label,
        height: 330,
        span: 6,
        x: { min: -0.6, max: N + 0.6, ticks: [0, 5, 10, 15, 20], label: "Reserve" },
        y: { min: 0, ...y },
        draw: (plot, t, ink) => {
          const v = now(round(t));
          plot.bars(places.map((a) => a - 0.42), 0.84, v, ink.random, { alpha: 0.45, gap: 0 });
          plot.bars([from - 0.42], 0.84, [v[from]], ink.drift, { gap: 0 });
          if (t > 0) plot.line(places, exact, { color: ink.theory, width: 2.25, dash: [6, 4] });
        },
      });
    return [
      panel("chance", "Chance to reach 20 before 0, from every reserve", { max: 1.04, label: "Chance to reach 20 first", format: (v) => pct(v, 0) }, (k) => chance[k], places.map((a) => reachGoal(p, a, N))),
      panel("steps", "Average number of steps, from every reserve", { max: 115, label: "Average number of steps" }, (k) => steps[k], exactSteps),
    ];
  },
  readouts: ({ chance, steps }, { p, from }, t) => [
    { label: `Chance from ${from}`, value: pct(chance[round(t)][from], 1), theory: t > 0 ? pct(reachGoal(p, from, N), 1) : undefined, ink: "drift" },
    { label: `Average steps from ${from}`, value: num(steps[round(t)][from], 1), theory: t > 0 ? num(averageSteps(p, from, N), 1) : undefined, ink: "drift" },
    { label: "Rounds", value: int(round(t)) },
  ],
  legend: [
    { mark: "line", ink: "random", label: "Current answer for every reserve" },
    { mark: "line", ink: "drift", label: "The reserve we look at" },
    { mark: "dash", ink: "theory", label: "Exact answer" },
  ],
});

/** Early rounds change much, late ones little. */
function round(t: number) {
  return Math.round(SWEEPS * t * t);
}

const PEOPLE = 2000;
const SIZES = [0.25, 0.5, 1];

/** A trading evaluation, by skill and by the size of a day. */
const trial = scene<{ sharpe: string; size: string; seed: number }, { all: Walk[]; days: number }>({
  title: "Passing the evaluation",
  description:
    "On the left, the results of candidates move up and down in percent. A line ends at plus 8, where the candidate passes, or at minus 5, where the candidate fails. On the right, three bars show the share that passes when a day moves by a quarter, a half or one percent, with a dashed line for pure luck. Without skill all three bars are at 38.5 percent. With skill the bars rise as the days get smaller.",
  initial: { sharpe: "0", size: "1", seed: 9 },
  seconds: 9,
  controls: [
    {
      choice: "sharpe",
      label: "Skill of the candidates",
      options: [
        { value: "0", label: "none" },
        { value: "1", label: "Sharpe ratio 1" },
        { value: "2", label: "Sharpe ratio 2" },
        { value: "-1", label: "Sharpe ratio −1" },
      ],
    },
    { choice: "size", label: "Size of a day", options: SIZES.map((v) => ({ value: String(v), label: `${v}%` })) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "To get money to trade, a candidate must gain 8% before losing 5%. How many of 100 candidates pass who have no skill at all, and gain or lose 1% a day at random?",
        min: 0,
        max: 100,
        step: 0.5,
        start: 10,
        truth: 38.5,
        format: (v) => num(v, 1),
        why: "From the floor it is 5 steps to the start and 13 to the goal. For a fair walk the chance is 5/13.",
      },
      caption: "Pure chance passes in **38.5%** of cases. So a pass alone is weak evidence of skill.",
    },
    { from: 0, to: 1, params: { sharpe: "1" }, caption: "Now all candidates have real skill, a Sharpe ratio of 1. Only 58% pass. The test throws out four of ten good traders, and lets in four of ten candidates without skill." },
    {
      from: 0,
      to: 1,
      params: { sharpe: "1", size: "0.5" },
      predict: {
        question: "The same skilled candidates halve their positions. A day now moves by 0.5%. What happens to the share that passes?",
        options: ["It falls, the goal is further away", "It stays the same", "It rises"],
        answer: 2,
        reveal: "The floor is further away as well, and more days let the skill add up.",
      },
      caption: "**74% pass.** With small steps luck averages out before a barrier is reached. It takes almost four times as long. Without skill the size would make no difference.",
    },
  ],
  time: { name: "Day", text: (t, _, { size }) => `day ${int((t * 200) / Number(size) ** 2)}` },
  world: ({ sharpe, size, seed }) => {
    const rng = createRng(seed);
    const s = Number(size);
    const days = 200 / s ** 2;
    return { all: Array.from({ length: PEOPLE }, (_, i) => walk(rng, upChance(Number(sharpe)), DOWN / s, (UP + DOWN) / s, days, 1, i < 60)), days };
  },
  panels: ({ all, days }, { sharpe, size }) => {
    const s = Number(size);
    const goal = (UP + DOWN) / s;
    return [
      chart({
        id: "results",
        label: "Results of 60 candidates",
        height: 340,
        span: 7,
        scrub: true,
        reveal: true,
        x: { min: 0, max: days, label: "Day" },
        y: { min: -6, max: 9, ticks: [-5, 0, 8], label: "Result so far", format: (v) => `${v > 0 ? "+" : ""}${num(v, 0)}%` },
        still: (p, ink) => {
          for (const w of all.slice(0, 60)) p.line(w.places.map((_, i) => i), w.places.map((v) => v * s - DOWN), { color: ink.random, width: 1.2, alpha: 0.4 });
          p.line([0, days], [UP, UP], { color: ink.drift, width: 2.5 });
          p.line([0, days], [-DOWN, -DOWN], { color: ink.ink3, width: 2.5 });
        },
      }),
      chart({
        id: "passes",
        label: "Share of candidates who pass, for three sizes of a day",
        height: 340,
        span: 5,
        x: { min: 0, max: 3, ticks: [0.5, 1.5, 2.5], label: "Size of a day", format: (v) => `${SIZES[Math.floor(v)]}%` },
        y: { min: 0, max: 1, label: "Candidates who pass", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const here = SIZES.indexOf(s);
          const passed = all.filter((w) => w.end <= t * days && w.x === goal).length / PEOPLE;
          p.bars([here + 0.15], 0.7, [passed], ink.drift, { alpha: 0.7 });
          p.rule("y", DOWN / (UP + DOWN), { color: ink.ink3, width: 1.5 });
          if (t > 0.98) SIZES.forEach((v, i) => p.line([i + 0.1, i + 0.9], [passes(Number(sharpe), v), passes(Number(sharpe), v)], { color: ink.theory, width: 3.5 }));
        },
        over: (p, t, ink) => {
          p.note("pure luck", 0.02, DOWN / (UP + DOWN), { dx: 4, dy: 15, color: ink.ink2 });
        },
      }),
    ];
  },
  readouts: ({ all, days }, { sharpe, size }, t) => {
    const s = Number(size);
    const at = (x: number) => all.filter((w) => w.end <= t * days && w.x === x).length / PEOPLE;
    return [
      { label: "Passed so far", value: pct(at((UP + DOWN) / s), 1), theory: t === 1 ? pct(passes(Number(sharpe), s), 1) : undefined, ink: "drift" },
      { label: "Failed so far", value: pct(at(0), 1), ink: "random" },
      { label: "Average days until the decision", value: t === 1 ? int(daysNeeded(Number(sharpe), s)) : "at the end", ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Results of candidates" },
    { mark: "line", ink: "drift", label: "Goal (right: passed)" },
    { mark: "line", ink: "theory", label: "Exact chance to pass" },
    { mark: "dash", ink: "ink", label: "Pure luck, 38.5%" },
  ],
});

export const scenes = { "cafe-reserve": cafes, "ask-the-neighbours": neighbours, "evaluation-and-size": trial };
