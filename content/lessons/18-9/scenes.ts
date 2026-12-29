import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normInv } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { std } from "@/lib/quant/stats";
import { atLeastOnce, exactVar, historical, inverse, lossOf, place, placeDensity, SEA, STORM, UNIT, wallOf, type Law, type Position } from "./maths";

const DAYS = 250;
const thousand = (v: number) => (v === 0 ? "0" : `${int(v / 1000)}k`);

/** One year of high water at a wall. */
const sea = scene<{ level: number; bay: string; seed: number }, { water: Float64Array; wall: number }>({
  title: "A wall for 99 days out of 100",
  description:
    "Bars show the high water of a fishing village on 250 days, one after another. A horizontal line is the sea wall, at the height that 99 days out of 100 do not pass. Two or three bars reach over it in a normal year. A second chart sorts the 20 highest waters seen so far, and the wall runs near the third of them. In a second bay with the same wall, the days over the wall are as rare, and the water then stands far higher.",
  initial: { level: 0.99, bay: "bell", seed: 5 },
  seconds: 9,
  controls: [
    { slider: "level", label: "Days that stay below the wall", min: 0.95, max: 0.999, step: 0.001, text: (v) => pct(v, 1) },
    {
      choice: "bay",
      label: "The bay",
      options: [
        { value: "bell", label: "a bell curve of heights" },
        { value: "storm", label: "calm, with rare storms" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A village builds a sea wall. It is so high that 99 days out of 100 stay below it. The days are independent. How likely is it that the water passes the wall at least once in a year of 250 days?",
        min: 0,
        max: 100,
        start: 1,
        truth: 92,
        format: (v) => `${int(v)}%`,
        why: "Each day stays below with probability 0.99. All 250 days do so with probability $0.99^{250} = 8\\%$.",
      },
      caption: "On average 2.5 days a year go over the wall. The wall is not broken and the builder made no mistake. **A 99% limit is made to be passed, one day in 100.**",
    },
    {
      from: 0,
      to: 1,
      params: { level: 0.999 },
      predict: { question: "A higher wall: now 999 days out of 1,000 stay below. How likely is at least one wet day in a year?", options: ["About 2%", "About 22%", "About 50%"], answer: 1, reveal: "1 − 0.999 to the power 250 is 22%. The wall is only 23 cm higher than before." },
      caption: "In a log of one year such a limit has no trace: no day, or one. **Nobody can read the 99.9% height from 250 days.** You need far more days, or a formula you trust.",
    },
    { from: 0, to: 1, params: { bay: "storm" }, caption: "Another bay with **exactly the same 99% height**, 2.70 m. Its days over the wall are as rare as before. But on such a day the water stands at 3.89 m on average, and not at 2.80 m. The height of the wall does not tell you this." },
  ],
  time: { name: "Days", text: (t) => int(Math.max(1, t * DAYS)) },
  world: ({ level, bay, seed }) => {
    const rng = createRng(seed);
    const water = Float64Array.from({ length: DAYS }, () => {
      const storm = rng.uniform() < SEA.stormChance;
      const z = rng.normal();
      const e = -Math.log(rng.uniform());
      if (bay === "bell") return SEA.mean + SEA.sd * z;
      return storm ? SEA.stormFrom + STORM * e : SEA.calmMean + SEA.calmSd * z;
    });
    return { water, wall: wallOf(level) };
  },
  panels: ({ water, wall }, { bay }) => {
    const top = bay === "bell" ? 3.2 : 7;
    const at = (t: number) => Math.max(1, Math.round(t * DAYS));
    return [
      chart({
        id: "days",
        label: "High water on each day",
        height: 320,
        span: 8,
        scrub: true,
        x: { min: 0, max: DAYS, label: "Day" },
        y: { min: 1, max: top, label: "Height, metres", format: (v) => num(v, 1) },
        draw: (p, t, ink) => {
          const n = at(t);
          for (let d = 0; d < n; d++) {
            const over = water[d] > wall;
            p.line([d + 0.5, d + 0.5], [1, water[d]], { color: over ? ink.random : ink.drift, width: over ? 3 : 1.5, alpha: over ? 1 : 0.45 });
            if (over) p.dot(d + 0.5, Math.min(water[d], top), ink.random, 4.5);
          }
          p.rule("y", wall, { color: ink.theory, dash: [], width: 2.5 });
        },
      }),
      chart({
        id: "sorted",
        label: "The 20 highest waters so far, sorted",
        height: 320,
        span: 4,
        x: { min: 0, max: 21, ticks: [1, 3, 5, 10, 15, 20], format: (v) => int(v), label: "Place, from the top" },
        y: { min: 1, max: top, label: "Height, metres", format: (v) => num(v, 1) },
        draw: (p, t, ink) => {
          const best = Array.from(water.subarray(0, at(t))).sort((a, b) => b - a).slice(0, 20);
          best.forEach((v, k) => {
            const over = v > wall;
            p.dot(k + 1, Math.min(v, top), over ? ink.random : ink.drift, over ? 5 : 4);
          });
          p.rule("y", wall, { color: ink.theory, dash: [], width: 2.5 });
        },
      }),
    ];
  },
  readouts: ({ water, wall }, { level }, t) => {
    const n = Math.max(1, Math.round(t * DAYS));
    const seen = water.subarray(0, n);
    return [
      { label: "Height of the wall", value: `${num(wall, 2)} m`, ink: "theory" },
      { label: "Days over the wall", value: int(seen.filter((v) => v > wall).length), theory: num(n * (1 - level), 1), ink: "random" },
      { label: "Chance of at least one by now", value: pct(atLeastOnce(level, n), 0), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Below the wall" },
    { mark: "dot", ink: "random", label: "Over the wall" },
    { mark: "line", ink: "theory", label: "The wall" },
  ],
});

const DRAWS = 20000;
const BINS = 60;
/** Three estimates of the same quantile, for positions that are straight or bent. */
const ways = scene<{ position: string; law: string; seed: number }, { moves: Float64Array; past: number; formula: number; counts: Uint32Array[]; simulated: number[]; low: number; high: number }>({
  title: "Three ways, one position",
  description:
    "A first chart shows the money lost for every move of a share between minus 5% and plus 5%. For hedged sold options it is a bowl: small moves earn a little, large moves in either direction cost much. Dots on the curve are the 250 moves of last year. A second chart fills with simulated losses. Marks show the 99% Value at Risk from history, from the straight-line formula and from the simulation, beside the exact one. The formula stands at zero, while the simulation and the exact value stand near 56,000.",
  initial: { position: "sold", law: "bell", seed: 20 },
  seconds: 9,
  controls: [
    {
      choice: "position",
      label: "Position",
      options: [
        { value: "sold", label: "options sold and hedged" },
        { value: "shares", label: "shares for 1,000,000" },
        { value: "bought", label: "options bought and hedged" },
      ],
    },
    {
      choice: "law",
      label: "Moves of the share in truth",
      options: [
        { value: "bell", label: "a bell curve" },
        { value: "fat", label: "fat tails, same spread" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Hedged sold options lose 10,000 (x² − 1) on a move of x percent. Moves are normal with a spread of 1%. Judged by small moves, the 99% Value at Risk is 0. And in truth?",
        min: -10000,
        max: 100000,
        step: 100,
        start: 0,
        truth: 56300,
        format: (v) => int(v),
        why: "One day in 100 the share moves by more than 2.576% up or down. Then the loss is at least $10{,}000\\,(2.576^2 - 1) = 56{,}349$.",
      },
      caption: "The hedge removes the straight part of the risk, and the formula knows only that part. The bowl is what remains. **History and simulation push each move through the real position**, so they see it.",
    },
    { from: 0, to: 1, params: { position: "shares" }, caption: "For shares the loss is a straight line. Now the formula, 23,263, is exact, and the simulation needs 20,000 draws to say nearly the same. History has 250 days and is the roughest of the three." },
    {
      from: 0,
      to: 1,
      params: { law: "fat" },
      predict: { question: "The hedged options again. The moves have fat tails now, with the same spread of 1%. The simulation still draws from a bell curve. What does it say?", options: ["The new truth, about 96,000", "The same as before, about 56,000", "Something in between"], answer: 1, reveal: "It cannot know. A simulation returns the tail that you put in." },
      caption: "The truth is 95,988 now. The simulation has 20,000 draws and an answer with a tiny error bar, **for the wrong world**. History has the right tail in it, but only two or three days of it.",
    },
  ],
  time: { name: "Simulated days", text: (t) => int(Math.max(100, Math.round(t * 100) * (DRAWS / 100))) },
  world: ({ position, law, seed }) => {
    const rng = createRng(seed);
    const draw = inverse(law as Law);
    const loss = lossOf[position as Position];
    const moves = Float64Array.from({ length: DAYS }, () => draw(rng.uniform()));
    const past = historical(moves.map(loss), 0.99);
    const formula = position === "shares" ? UNIT * normInv(0.99) : 0;
    const [low, high] = position === "sold" ? [-20000, 130000] : [-50000, 50000];
    const counts = [new Uint32Array(BINS)];
    const all: number[] = [];
    const simulated = [NaN];
    for (let k = 1; k <= 100; k++) {
      const c = counts[k - 1].slice();
      for (let i = 0; i < DRAWS / 100; i++) {
        const v = loss(rng.normal());
        all.push(v);
        const b = Math.floor(((v - low) / (high - low)) * BINS);
        if (b >= 0 && b < BINS) c[b]++;
      }
      counts.push(c);
      simulated.push(historical(all, 0.99));
    }
    return { moves, past, formula, counts, simulated, low, high };
  },
  panels: ({ moves, past, formula, counts, simulated, low, high }, { position, law }) => {
    const loss = lossOf[position as Position];
    const exact = exactVar(position as Position, law as Law, 0.99);
    const step = (t: number) => Math.max(1, Math.round(100 * t));
    const width = (high - low) / BINS;
    return [
      chart({
        id: "position",
        label: "Loss of the position for every move of the share, with last year's moves",
        height: 330,
        span: 5,
        x: { min: -5, max: 5, label: "Move of the share, %" },
        y: { min: position === "sold" ? -20000 : -50000, max: position === "sold" ? 130000 : 50000, format: thousand, label: "Loss" },
        draw: (p, _, ink) => {
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          if (position !== "shares") p.line([-5, 5], [0, 0], { color: ink.ink2, width: 1.75, dash: [3, 4] });
          p.curve(loss, { color: ink.drift, width: 2.5 });
          moves.forEach((x) => p.dot(x, loss(x), ink.random, loss(x) >= past ? 5 : 2.5));
        },
      }),
      chart({
        id: "losses",
        label: "Simulated losses and three estimates of the 99% limit",
        height: 330,
        span: 7,
        x: { min: low, max: high, format: thousand, label: "Loss of one day" },
        y: { min: 0, max: position === "shares" ? 0.09 : 0.4, label: "Share of simulated days", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const k = step(t);
          const total = (k * DRAWS) / 100;
          p.bars(range(low, high, BINS).subarray(0, BINS), width, [...counts[k]].map((c) => c / total), ink.drift, { alpha: 0.35, gap: 1 });
          p.rule("x", exact, { color: ink.theory, dash: [], width: 3 });
          p.rule("x", formula, { color: ink.ink2, dash: [3, 4], width: 2 });
          p.rule("x", past, { color: ink.random, dash: [], width: 2 });
          p.rule("x", simulated[k], { color: ink.drift, dash: [8, 4], width: 2.25 });
        },
      }),
    ];
  },
  readouts: ({ past, formula, simulated }, { position, law }, t) => [
    { label: "Straight-line formula", value: int(formula) },
    { label: "History, 250 days", value: int(past), ink: "random" },
    { label: "Simulation", value: int(simulated[Math.max(1, Math.round(100 * t))]), ink: "drift" },
    { label: "Exact", value: int(exactVar(position as Position, law as Law, 0.99)), ink: "theory" },
  ],
  legend: [
    { mark: "line", ink: "theory", label: "Exact" },
    { mark: "line", ink: "random", label: "From history" },
    { mark: "dash", ink: "drift", label: "From simulation" },
    { mark: "dash", ink: "ink", label: "From the straight line" },
  ],
});

const RECORDS = 400;
const CELLS = 50;
/** The estimate itself is random: one estimate for each year of data. */
const luck = scene<{ way: string; law: string; days: number; seed: number }, { records: Float64Array[]; estimates: Float64Array }>({
  title: "Two years, two limits",
  description:
    "A position of 1,000,000 has the same risk every year. Again and again a new record of daily losses is drawn, and a 99% limit is computed from it. The first chart shows the losses of the newest record, with its limit and the true one. The second collects all limits in a histogram. From sorted losses of 250 days they spread from about 19,000 to 28,000 around the true 23,263. From the normal formula the spread is less than half as wide. When the losses have fat tails, the limits of the formula gather in the wrong place.",
  initial: { way: "history", law: "bell", days: 250, seed: 1 },
  seconds: 9,
  controls: [
    {
      choice: "way",
      label: "Limit from",
      options: [
        { value: "history", label: "sorted losses" },
        { value: "formula", label: "the normal formula" },
      ],
    },
    {
      choice: "law",
      label: "Losses in truth",
      options: [
        { value: "bell", label: "a bell curve" },
        { value: "fat", label: "fat tails, same spread" },
      ],
    },
    { slider: "days", label: "Days in a record", min: 250, max: 1000, step: 250, text: (v) => int(v) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The risk of a position is the same in two years, with a true 99% Value at Risk of 23,263. Two colleagues estimate it as the third-worst loss of 250 days, each with the days of another year. How far apart are their two numbers on average?",
        min: 0,
        max: 6000,
        step: 50,
        start: 500,
        truth: 2600,
        format: (v) => int(v),
        why: "One estimate has a standard error of about 2,300. The difference of two of them has $\\sqrt 2$ times that, and its average size is about 0.8 of its standard error.",
      },
      caption: "Nothing changed between the years, and the limits differ by 11% on average. If a limit rises from 22,000 to 25,000, **that alone is no news**.",
    },
    {
      from: 0,
      to: 1,
      params: { way: "formula" },
      predict: { question: "Now both colleagues measure the standard deviation of the 250 days and multiply it by 2.326. What happens to the spread of the limits?", options: ["It is less than half as wide", "It stays the same", "It gets wider"], answer: 0, reveal: "The formula uses all 250 days, not only the few worst." },
      caption: "The standard error falls from 2,361 to 1,040. **The price is an assumption:** the tail has to belong to the bell curve that fits the middle.",
    },
    { from: 0, to: 1, params: { way: "formula", law: "fat", days: 1000 }, caption: "The losses have fat tails now, with the same spread, and each record has 1,000 days. The true limit is 26,495. The formula gives a heap around 23,000. **More data makes the heap narrower. It does not move it to the right place.** Sorted losses hit the right place on average, within about 1%, with a larger error." },
  ],
  time: { name: "Records", text: (t) => int(Math.max(1, t * RECORDS)) },
  world: ({ way, law, days, seed }) => {
    const rng = createRng(seed);
    const draw = inverse(law as Law);
    const records = Array.from({ length: RECORDS }, () => Float64Array.from({ length: days }, () => UNIT * draw(rng.uniform())));
    return { records, estimates: Float64Array.from(records, (r) => (way === "history" ? historical(r, 0.99) : normInv(0.99) * std(r))) };
  },
  panels: ({ records, estimates }, { way, law, days }) => {
    const truth = UNIT * inverse(law as Law)(0.99);
    const at = (t: number) => Math.max(1, Math.round(t * RECORDS));
    const [low, high] = [10000, 50000];
    const width = (high - low) / CELLS;
    const exact = placeDensity(days, place(days, 0.99), law as Law);
    return [
      chart({
        id: "record",
        label: "The losses of the newest record, one dot for each day",
        height: 320,
        span: 5,
        x: { min: 0, max: days, label: "Day" },
        y: { min: -50000, max: 50000, format: thousand, label: "Loss" },
        draw: (p, t, ink) => {
          const k = at(t) - 1;
          records[k].forEach((v, d) => p.dot(d + 0.5, Math.max(-50000, Math.min(50000, v)), v > estimates[k] ? ink.random : ink.ink3, v > estimates[k] ? 4 : 1.75));
          p.rule("y", truth, { color: ink.theory, dash: [], width: 2.5 });
          p.rule("y", estimates[k], { color: ink.random, dash: [], width: 2 });
        },
      }),
      chart({
        id: "limits",
        label: "All limits so far, and the true one",
        height: 320,
        span: 7,
        x: { min: low, max: high, format: thousand, label: "Estimated 99% Value at Risk" },
        y: { min: 0, max: way === "formula" ? 0.4 : days > 500 ? 0.3 : 0.2, label: "Share of records", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const n = at(t);
          const c = new Float64Array(CELLS);
          for (let i = 0; i < n; i++) {
            const b = Math.floor((estimates[i] - low) / width);
            if (b >= 0 && b < CELLS) c[b] += 1 / n;
          }
          p.bars(range(low, high, CELLS).subarray(0, CELLS), width, c, ink.random, { alpha: 0.6, gap: 1 });
          if (way === "history") p.curve((x) => (exact(x / UNIT) / UNIT) * width, { color: ink.theory, width: 2, dash: [6, 4] });
          p.rule("x", truth, { color: ink.theory, dash: [], width: 2.5 });
        },
      }),
    ];
  },
  readouts: ({ estimates }, { law }, t) => {
    const n = Math.max(1, Math.round(t * RECORDS));
    const seen = estimates.subarray(0, n);
    return [
      { label: "True limit", value: int(UNIT * inverse(law as Law)(0.99)), ink: "theory" },
      { label: "Average of all limits", value: int(seen.reduce((a, b) => a + b, 0) / n), ink: "random" },
      { label: "Typical error of one", value: n < 10 ? "not yet" : int(std(seen)) },
    ];
  },
  legend: [
    { mark: "band", ink: "random", label: "Limits, one for each record" },
    { mark: "line", ink: "theory", label: "True limit" },
    { mark: "dash", ink: "theory", label: "Exact spread for sorted losses" },
  ],
});

export const scenes = { "sea-wall": sea, "three-ways": ways, "limit-with-luck": luck };
