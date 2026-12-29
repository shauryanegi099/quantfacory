import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { belowHigh, bestOf, ceiling, deeperThan, expectedBest } from "./maths";

const HOURS = 100;

/** Equal snails, a winner, and the race after. */
const snails = scene<{ count: string; seed: number }, { first: Float32Array[]; second: Float32Array[]; win: number; mean: Float64Array }>({
  title: "The fastest snail",
  description:
    "Equally good snails climb a wall for a hundred hours, each with its own luck. On average they climb 100 cm. The best of a hundred climbs about 351 cm and is marked. Then a second race begins, from the start line, with the same snails. The winner of the first race is somewhere in the middle of the field, and climbs 100 cm on average like all the others.",
  initial: { count: "100", seed: 267 },
  seconds: 11,
  controls: [
    {
      choice: "count",
      label: "Snails in the race",
      options: [
        { value: "10", label: "10" },
        { value: "100", label: "100" },
        { value: "300", label: "300" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.5,
      guess: {
        question: "A hundred snails climb a wall. All are equally good: 1 cm an hour on average, with swings of 10 cm from hour to hour. After 100 hours the winner is 351 cm up. You buy it. How far will it climb in the next 100 hours, on average?",
        min: 0,
        max: 400,
        start: 350,
        truth: 100,
        format: (v) => `${int(v)} cm`,
        why: "All snails are equal, so the winner is a snail like the others: $100 \\times 1$ cm. The other 251 cm were luck, and luck does not travel to the next race.",
      },
      caption: "The first race. Everybody climbs 100 cm on average, and luck adds or takes another 100. With 100 snails, **somebody has to be far ahead**.",
    },
    { from: 0.5, to: 1, caption: "The second race, with the winner of the first in orange. It is a snail in the crowd. Nothing went wrong with it. **It was never a fast snail, only a lucky one.**" },
    {
      from: 0,
      to: 1,
      params: { count: "10" },
      predict: { question: "Now only 10 snails take part, just as good as before. How far does the best one climb in the first race, on average?", options: ["About 351 cm again", "About 254 cm", "About 100 cm"], answer: 1, reveal: "Fewer tries, less luck at the top. The snails are the same." },
      caption: "The best of 10 climbs 254 cm on average, the best of 100 climbs 351, the best of 300 climbs 388. To judge a winner **you must know how many took part**.",
    },
  ],
  time: { name: "Hours", text: (t) => (t < 0.5 ? `race 1, hour ${int(t * 200)}` : `race 2, hour ${int(t * 200 - 100)}`) },
  world: ({ count, seed }) => {
    const rng = createRng(seed);
    const n = Number(count);
    const climb = () => {
      const line = new Float32Array(HOURS + 1);
      for (let h = 1; h <= HOURS; h++) line[h] = line[h - 1] + 1 + 10 * rng.normal();
      return line;
    };
    const first = Array.from({ length: n }, climb);
    const second = Array.from({ length: n }, climb);
    let win = 0;
    first.forEach((line, k) => {
      if (line[HOURS] > first[win][HOURS]) win = k;
    });
    return { first, second, win, mean: range(0, HOURS, HOURS) };
  },
  panels: ({ first, second, win, mean }) => {
    const hour = range(0, HOURS, HOURS);
    const race = (id: string, label: string, lines: Float32Array[], start: number) =>
      chart({
        id,
        label,
        height: 330,
        span: 6 as const,
        x: { min: 0, max: HOURS, label: "Hours" },
        y: { min: -250, max: 480, label: id === "first" ? "Race 1: cm above the start" : "Race 2: cm above the start" },
        draw: (p, t, ink) => {
          const n = Math.round(Math.min(1, Math.max(0, (t - start) * 2)) * HOURS) + 1;
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          lines.slice(0, 120).forEach((line, k) => k !== win && p.line(hour, line, { color: ink.ink3, width: 1, alpha: 0.4, count: n }));
          p.line(hour, mean, { color: ink.drift, width: 2 });
          p.line(hour, lines[win], { color: ink.random, width: 2.75, count: n });
          if (n > 1) p.dot(n - 1, lines[win][n - 1], ink.random);
        },
      });
    return [race("first", "First race, the later winner in orange", first, 0), race("second", "Second race, the same snails", second, 0.5)];
  },
  readouts: ({ first, second, win }, { count }, t) => [
    { label: "The winner in race 1", value: t < 0.5 ? "not yet" : `${int(first[win][HOURS])} cm`, theory: `${int(100 + 100 * expectedBest(Number(count)))} cm`, ink: "random" },
    { label: "The same snail in race 2", value: t < 0.99 ? "not yet" : `${int(second[win][HOURS])} cm`, theory: "100 cm", ink: "random" },
    { label: "Average snail", value: "100 cm", ink: "drift" },
  ],
  legend: [
    { mark: "line", ink: "random", label: "Winner of race 1" },
    { mark: "line", ink: "ink", label: "The others" },
    { mark: "line", ink: "drift", label: "Average" },
  ],
});

const VOL = 0.1;

/** A strategy with a known ratio, its high so far, and the distance between the two. */
const water = scene<{ ratio: number; years: number; seed: number }, { x: Float64Array; value: Float64Array; high: Float64Array; gap: Float64Array; below: Float64Array; worst: Float64Array }>({
  title: "Below the high",
  description:
    "The value of a strategy over ten years, with 10% volatility and a yearly ratio of 1, and a stepped line for its highest point so far. The value touches this line only now and then. A second chart shows the distance below the high as a filled area that hangs from zero. A third chart shows on what share of the days this distance is larger than a given size, against an exact curve that falls exponentially.",
  initial: { ratio: 1, years: 10, seed: 219 },
  seconds: 10,
  controls: [
    { slider: "ratio", label: "True yearly ratio", min: 0.25, max: 2.5, step: 0.25, text: (v) => num(v, 2) },
    { slider: "years", label: "Length of the record", min: 5, max: 40, step: 5, text: (v) => `${int(v)} years` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A good strategy: 10% a year on average with 10% volatility, a yearly ratio of 1. On what share of all days is its value below an earlier high?",
        min: 0,
        max: 100,
        start: 50,
        truth: 91,
        format: (v) => `${int(v)}%`,
        why: "A new high needs the value to beat its best day so far, and daily luck is 16 times larger than the daily gain. Even a good strategy sets a new high on only one day in eleven.",
      },
      caption: "The value and its high so far. In the lower chart the distance hangs down from zero. **Being below the high is the normal state**, also for a strategy that works.",
    },
    {
      from: 0,
      to: 1,
      params: { years: 40 },
      predict: { question: "The same strategy with a record of 40 years. How does its largest fall compare with the largest fall in 10 years?", options: ["Smaller, it had time to recover", "The same, it is the same strategy", "Larger"], answer: 2, reveal: "A longer record has more chances for a deep fall, and the largest one never gets smaller." },
      caption: "On average the largest fall is 16% in ten years and 21% in forty. So never compare largest falls of records of different length. **The older strategy looks worse because it has lived longer.**",
    },
    { from: 0, to: 1, params: { ratio: 0.5 }, caption: "Half the ratio, with the same volatility. In the long run the value is now more than 10% below its high for 35% of the time, and not for 12%. A weak strategy is not only slower. **Its falls are deeper and last longer.**" },
  ],
  time: { name: "Years", text: (t, _, p) => `year ${num(t * p.years, 1)}` },
  world: ({ ratio, years, seed }) => {
    const rng = createRng(seed);
    const days = 252 * years;
    const x = range(0, years, days);
    const value = new Float64Array(days + 1);
    const high = new Float64Array(days + 1);
    const gap = new Float64Array(days + 1);
    const below = new Float64Array(days + 1);
    const worst = new Float64Array(days + 1);
    const sd = VOL / Math.sqrt(252);
    let log = 0;
    let top = 0;
    value[0] = high[0] = 100;
    for (let d = 1; d <= days; d++) {
      log += (ratio * VOL) / 252 + sd * rng.normal();
      top = Math.max(top, log);
      value[d] = 100 * Math.exp(log);
      high[d] = 100 * Math.exp(top);
      gap[d] = -100 * (1 - Math.exp(log - top));
      below[d] = below[d - 1] + Number(log < top);
      worst[d] = Math.min(worst[d - 1], gap[d]);
    }
    return { x, value, high, gap, below, worst };
  },
  panels: ({ x, value, high, gap, worst }, { ratio, years }) => {
    const days = x.length - 1;
    const at = (t: number) => Math.max(1, Math.round(t * days));
    const top = high[days] * 1.08;
    const low = value.reduce((least, v) => Math.min(least, v), 100) * 0.95;
    const floor = -10 * Math.ceil(Math.max(15, -worst[days]) / 10);
    const sorted = Float64Array.from(gap.subarray(1), (v) => -v).sort();
    const depth = range(0, 40, 80);
    const share = depth.map((d) => sorted.reduce((n, v) => n + Number(v > d), 0) / days);
    return [
      chart({
        id: "value",
        label: "Value, and its high so far",
        height: 220,
        span: 7,
        scrub: true,
        x: { min: 0, max: years, label: "Years" },
        y: { min: low, max: top, log: true, ticks: [50, 100, 200, 400, 1000, 4000, 10000, 40000].filter((v) => v >= low && v <= top), label: "Value, start 100", format: (v) => int(v) },
        draw: (p, t, ink) => {
          p.line(x, high, { color: ink.theory, width: 1.75, count: at(t) + 1 });
          p.line(x, value, { color: ink.random, width: 1.75, count: at(t) + 1 });
        },
      }),
      chart({
        id: "deeper",
        label: "Share of days that are deeper below the high than a given size",
        height: 220,
        span: 5,
        x: { min: 0, max: 40, label: "Distance below the high, %" },
        y: { min: 0, max: 1, label: "Share of days that are deeper", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          p.curve((d) => deeperThan(-Math.log(1 - d / 100), ratio, VOL), { color: ink.theory, width: 2.25, dash: [6, 4] });
          if (t > 0.98) p.line(depth, share, { color: ink.random, width: 2.5 });
          else p.note("the record is not complete yet", 38, 0.88, { align: "right", color: ink.ink3 });
        },
      }),
      chart({
        id: "gap",
        label: "Distance below the high, in percent",
        height: 150,
        scrub: true,
        x: { min: 0, max: years, label: "Years" },
        y: { min: floor, max: 0, ticks: [floor, floor / 2, 0], label: "Below the high, %", format: (v) => num(v, 0) },
        draw: (p, t, ink) => {
          const n = at(t);
          p.band(x.subarray(0, n + 1), gap.subarray(0, n + 1), new Float64Array(n + 1), ink.random, 0.35);
          p.line(x, gap, { color: ink.random, width: 1.25, count: n + 1 });
        },
      }),
    ];
  },
  readouts: ({ x, gap, below, worst }, { ratio }, t) => {
    const d = Math.max(1, Math.round(t * (x.length - 1)));
    return [
      { label: "Below the high now", value: `${num(-gap[d], 1)}%`, ink: "random" },
      { label: "Days below the high", value: pct(below[d] / d, 0), theory: `${pct(belowHigh(ratio), 0)} in the long run`, ink: "random" },
      { label: "Largest fall so far", value: `${num(-worst[d], 1)}%`, ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Value, and distance below the high" },
    { mark: "line", ink: "theory", label: "High so far" },
    { mark: "dash", ink: "theory", label: "Long run, by the theorem" },
  ],
});

const ERROR = 0.5;
const TRIES = Array.from({ length: 31 }, (_, k) => Math.round(10 ** (k / 10)));

/** Many tries, one pick, and the four years after. */
const picked = scene<{ tries: string; skill: number; link: number; seed: number }, { shown: Float64Array; next: Float64Array; win: number }>({
  title: "Picked, then lived",
  description:
    "Many strategies are drawn as lines from their yearly ratio in the first four years to their ratio in the next four. The best one of the first period is marked. In the second period it falls back towards the middle of the field. A second chart shows how the best ratio grows with the number of tries when no strategy has any skill, from 0 for one try to 1.6 for a thousand, below a ceiling that holds in every case.",
  initial: { tries: "100", skill: 0, link: 0, seed: 569 },
  seconds: 9,
  controls: [
    {
      choice: "tries",
      label: "Strategies tried",
      options: [
        { value: "10", label: "10" },
        { value: "100", label: "100" },
        { value: "1000", label: "1,000" },
      ],
    },
    { slider: "skill", label: "Spread of the true ratios", min: 0, max: 1, step: 0.05, text: (v) => num(v, 2) },
    { slider: "link", label: "Link between their luck", min: 0, max: 0.95, step: 0.05, text: (v) => num(v, 2) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      params: { skill: 0.25 },
      guess: {
        question: "You try 100 strategies on four years of data. Some are a little good, some a little bad: their true yearly ratios have the average 0 and a spread of 0.25. The best one shows 1.40. What will it earn in the next four years, on average?",
        min: 0,
        max: 1.6,
        step: 0.01,
        start: 1.4,
        truth: 0.28,
        format: (v) => num(v, 2),
        why: "The luck of four years has a spread of 0.5, twice that of skill. So skill makes up $0.25^2/(0.25^2 + 0.5^2) = 20\\%$ of the variance, and 20% of the result comes back.",
      },
      caption: "Follow the thick line. The winner is a little better than the others, and a lot luckier. **The luck stays behind.**",
    },
    { from: 0, to: 1, caption: "Now no strategy has any skill. The best of 100 still shows 1.25 on average, and then earns nothing. On the right, the curve tells what the best shows for each number of tries. **Compare your best result with this curve, not with zero.**" },
    {
      from: 0,
      to: 1,
      params: { link: 0.9 },
      predict: { question: "The 100 strategies are now 100 versions of one idea: their luck has a correlation of 0.9. All are useless. What does the best show, on average?", options: ["Still about 1.25", "About 0.40", "About 2.5"], answer: 1, reveal: "Versions that move together do not give 100 separate chances. Only the small part that differs can be picked." },
      caption: "All lines move together, and the best is only a little above the rest: $1.25 \\times \\sqrt{1 - 0.9} = 0.40$. A hundred versions of one idea are far fewer tries than a hundred ideas.",
    },
  ],
  time: { name: "Years", text: (t) => (t < 0.5 ? "first four years" : "next four years") },
  world: ({ tries, skill, link, seed }) => {
    const rng = createRng(seed);
    const n = Number(tries);
    const shown = new Float64Array(n);
    const next = new Float64Array(n);
    const common = [rng.normal(), rng.normal()];
    const a = ERROR * Math.sqrt(link);
    const b = ERROR * Math.sqrt(1 - link);
    let win = 0;
    for (let k = 0; k < n; k++) {
      const truth = skill * rng.normal();
      shown[k] = truth + a * common[0] + b * rng.normal();
      next[k] = truth + a * common[1] + b * rng.normal();
      if (shown[k] > shown[win]) win = k;
    }
    return { shown, next, win };
  },
  panels: ({ shown, next, win }, { tries, skill, link }) => [
    chart({
      id: "slopes",
      label: "Every strategy: ratio in the first four years, and in the next four",
      height: 340,
      span: 7,
      x: { min: -0.12, max: 1.12, ticks: [0, 1], format: (v) => (v ? "next four years" : "first four years") },
      y: { min: -2.6, max: 2.6, label: "Yearly ratio" },
      draw: (p, t, ink) => {
        const go = Math.min(1, Math.max(0, (t - 0.3) / 0.6));
        p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
        const many = Math.min(shown.length, 250);
        for (let k = 0; k < many; k++) {
          if (k === win) continue;
          p.dot(0, shown[k], ink.ink3, 2);
          if (go > 0) p.line([0, go], [shown[k], shown[k] + go * (next[k] - shown[k])], { color: ink.ink3, width: 1, alpha: 0.35 });
        }
        const best = bestOf(shown.length, skill, ERROR, link);
        p.line([0, 1], [best.shown, best.next], { color: ink.theory, width: 2, dash: [6, 4] });
        p.dot(0, shown[win], ink.random, 5);
        if (go > 0) {
          const y = shown[win] + go * (next[win] - shown[win]);
          p.line([0, go], [shown[win], y], { color: ink.random, width: 3 });
          p.dot(go, y, ink.random, 5);
        }
      },
    }),
    chart({
      id: "best",
      label: "Average ratio of the best useless strategy, by the number of tries",
      height: 340,
      span: 5,
      x: { min: 0, max: 3, ticks: [0, 1, 2, 3], format: (v) => int(10 ** v), label: "Tries" },
      y: { min: 0, max: 2.1, label: "Best ratio after four years, no skill" },
      draw: (p, _, ink) => {
        const x = TRIES.map((n) => Math.log10(n));
        p.line(x, TRIES.map((n) => ERROR * ceiling(n)), { color: ink.ink3, width: 1.5, dash: [3, 4] });
        p.line(x, TRIES.map((n) => ERROR * expectedBest(n)), { color: ink.theory, width: 1.5, alpha: 0.5 });
        p.line(x, TRIES.map((n) => bestOf(n, 0, ERROR, link).shown), { color: ink.theory, width: 2.75 });
        const n = Number(tries);
        p.dot(Math.log10(n), bestOf(n, 0, ERROR, link).shown, ink.theory, 5);
        p.note("ceiling", 2.05, ERROR * ceiling(110), { dy: -9, align: "right", color: ink.ink2 });
      },
    }),
  ],
  readouts: ({ shown, next, win }, { skill, link }, t) => {
    const best = bestOf(shown.length, skill, ERROR, link);
    return [
      { label: "The best, first four years", value: num(shown[win], 2), theory: num(best.shown, 2), ink: "random" },
      { label: "The same one, next four years", value: t < 0.9 ? "not yet" : num(next[win], 2), theory: num(best.next, 2), ink: "random" },
      { label: "Tries", value: int(shown.length) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "The one you pick" },
    { mark: "line", ink: "ink", label: "The others" },
    { mark: "line", ink: "theory", label: "Expected best without skill" },
    { mark: "dash", ink: "theory", label: "Average of the pick, exact" },
  ],
});

export const scenes = { "snail-race": snails, "under-water": water, "picked-then-lived": picked };
