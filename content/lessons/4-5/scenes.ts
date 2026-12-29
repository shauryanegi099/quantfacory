import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { approved, averageShown, blockAverage, DAYS, falseGain, OUT, publications, QUARTER, randomYear, saysYes, STATIONS, votesAhead, WORLDS, YEAR, type Year } from "./maths";

const N = STATIONS.length;
const NAMES = ["A", "B", "C", "D"];
const counted = (t: number) => Math.min(N, Math.floor(t * N + 1e-9));
const WORLD_NAMES = Array.from({ length: WORLDS }, (_, w) => NAMES.map((_, i) => (saysYes(w, i) ? "yes" : "no")).join(", "));

/** Signature scene: information arriving on a tree of possible worlds. */
const night = scene<{ world: string; ask: string; p: number }, { shown: number[]; average: number[] }>({
  title: "Sixteen ways the night can end",
  description:
    "On the left, a tree of sixteen possible worlds grows from one point, with a yes branch and a no branch at each of four polling stations. As stations report, the branches that did not happen fade, and a number at the current point shows the chance that the plan is approved, given the reports so far. On the right, one bar for each world shows how it ends, and a blue step line shows the average within each group of worlds that cannot yet be told apart. The groups split in two with every report until each world stands alone. The average of all the blue steps never changes.",
  initial: { world: "6", ask: "approved", p: 0.5 },
  seconds: 9,
  controls: [
    { choice: "world", label: "Reports of A, B, C and D", options: WORLD_NAMES.map((label, w) => ({ value: String(w), label })) },
    {
      choice: "ask",
      label: "What we ask",
      options: [
        { value: "approved", label: "Is it approved?" },
        { value: "votes", label: "How many votes ahead?" },
      ],
    },
    { slider: "p", label: "Chance of a yes", min: 0.2, max: 0.8, step: 0.05, text: (v) => pct(v, 0) },
  ],
  steps: [
    {
      from: 0,
      to: 0.25,
      guess: {
        question: "A town votes on a new swimming pool. Four polling stations have leads of 400, 300, 200 and 200 votes, each as likely for yes as for no. The largest reports first, and it says yes. What is the chance of approval now?",
        min: 50,
        max: 100,
        start: 60,
        truth: 87.5,
        format: (v) => `${num(v, 1)}%`,
        why: "Eight worlds are left. The plan fails in only one of them, where all three others say no.",
      },
      caption: "One report, and half of the tree fades. Of the **eight worlds still possible**, seven end in a yes. The chance goes from 50% to 87.5%.",
    },
    { from: 0.25, to: 1, caption: "B says no, C says no, and the chance falls to 75% and to 50%. D decides. Nobody changed the count. Only **what is known** has changed." },
    {
      from: 0,
      to: 0.5,
      predict: {
        question: "In each of the 16 worlds there is a number on the screen after two reports. What is the average of these 16 numbers?",
        options: ["Less than 50%", "Exactly 50%", "More than 50%"],
        answer: 1,
        reveal: "An average of group averages is the average of all. This is the tower property.",
      },
      caption: "Watch the right side. Worlds that cannot be told apart form a block, and the blue line is the average of each block. Each report **splits every block in two**, and the average of the blue line stays at 50%.",
    },
    { from: 0, to: 0.5, params: { world: "3" }, caption: "Here A and B both say yes. After two reports the result is certain, with two stations still to count. The whole block lies inside \"approved\", so the question has its answer early." },
  ],
  time: { name: "Reports", text: (t) => `${counted(t)} of ${N} stations` },
  world: ({ world, ask, p }) => {
    const f = ask === "votes" ? votesAhead : approved;
    return {
      shown: Array.from({ length: N + 1 }, (_, k) => blockAverage(Number(world), k, f, p)),
      average: Array.from({ length: N + 1 }, (_, k) => averageShown(k, f, p)),
    };
  },
  panels: ({ shown, average }, { world, ask, p: chance }) => {
    const here = Number(world);
    const votes = ask === "votes";
    const f = votes ? votesAhead : approved;
    const text = (v: number) => (votes ? num(v, 0) : pct(v, v % 0.01 < 1e-9 || v % 0.01 > 0.01 - 1e-9 ? 0 : 1));
    // Row 0 is drawn at the top, so that both panels line up.
    const row = (w: number) => WORLDS - w - 0.5;
    const middle = (first: number, k: number) => row(first) - (WORLDS / 2 ** k - 1) / 2;
    return [
      chart({
        id: "tree",
        label: "Tree of the sixteen possible worlds",
        height: 400,
        span: 7,
        margin: { left: 14, right: 30 },
        x: { min: 0, max: N, ticks: [0, 1, 2, 3, 4], label: "Stations that have reported", format: (v) => (v ? `${v}: ${NAMES[v - 1]}` : "0") },
        y: { min: 0, max: WORLDS, ticks: [], label: "Yes goes up, no goes down" },
        draw: (p, t, ink) => {
          const k = counted(t);
          for (let depth = 0; depth < N; depth++) {
            const size = WORLDS >> depth;
            for (let first = 0; first < WORLDS; first += size) {
              for (const child of [first, first + size / 2]) {
                const inBlock = (d: number) => Math.floor(child / (WORLDS >> d)) === Math.floor(here / (WORLDS >> d));
                const open = inBlock(Math.min(k, depth + 1));
                const taken = depth < k && inBlock(depth + 1);
                const xs = [depth, depth + 0.5, depth + 1];
                const a = middle(first, depth);
                const b = middle(child, depth + 1);
                p.line(xs, [a, (a + b) / 2, b], { color: taken ? ink.random : ink.ink2, width: taken ? 4 : 1.75, alpha: taken ? 1 : open ? 0.8 : 0.13 });
              }
            }
          }
        },
        over: (p, t, ink) => {
          const k = counted(t);
          for (let w = 0; w < WORLDS; w++) {
            const open = Math.floor(w / (WORLDS >> k)) === Math.floor(here / (WORLDS >> k));
            const { ctx } = p.p;
            ctx.save();
            ctx.globalAlpha = open ? 1 : 0.18;
            ctx.beginPath();
            ctx.arc(p.x(N) + 11, p.y(row(w)), 5, 0, 7);
            ctx.strokeStyle = ctx.fillStyle = ink.random;
            ctx.lineWidth = 1.5;
            if (approved(w)) ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
          const size = WORLDS >> k;
          const y = middle(Math.floor(here / size) * size, k);
          p.dot(k, y, ink.drift, 7);
          p.note(text(shown[k]), k, y, { dx: k === N ? -14 : 12, dy: -14, align: k === N ? "right" : "left", color: ink.drift });
        },
      }),
      chart({
        id: "blocks",
        label: "How each world ends, and the average of every block of worlds that cannot be told apart",
        height: 400,
        span: 5,
        margin: { left: 14, right: 22 },
        x: votes ? { min: -1200, max: 1200, ticks: [-1000, 0, 1000], label: "Votes ahead" } : { min: 0, max: 1.05, ticks: [0, 0.5, 1], label: "Approved: 1, rejected: 0" },
        y: { min: 0, max: WORLDS, ticks: [], label: "The same 16 worlds" },
        draw: (p, t, ink) => {
          const k = counted(t);
          const size = WORLDS >> k;
          const { ctx } = p.p;
          for (let w = 0; w < WORLDS; w++) {
            const open = Math.floor(w / size) === Math.floor(here / size);
            ctx.save();
            ctx.globalAlpha = open ? 0.75 : 0.2;
            ctx.fillStyle = ink.random;
            const a = p.x(0);
            const b = p.x(f(w));
            ctx.fillRect(Math.min(a, b), p.y(row(w) + 0.36), Math.max(Math.abs(b - a), 2), p.y(row(w) - 0.36) - p.y(row(w) + 0.36));
            ctx.restore();
          }
          p.rule("x", average[0], { color: ink.theory, width: 2 });
          for (let first = 0; first < WORLDS; first += size) {
            const v = blockAverage(first, k, f, chance);
            const now = first === Math.floor(here / size) * size;
            const top = WORLDS - first;
            p.line([v, v], [top - size + 0.12, top - 0.12], { color: ink.drift, width: now ? 5 : 3, alpha: now ? 1 : 0.7 });
            if (first) p.line([p.xs.min, p.xs.max], [top, top], { color: ink.ink3, width: 1, alpha: 0.6 });
          }
        },
      }),
    ];
  },
  readouts: ({ shown, average }, { ask }, t) => {
    const k = counted(t);
    const text = (v: number) => (ask === "votes" ? num(v, 0) : pct(v, 1));
    return [
      { label: ask === "votes" ? "Votes ahead, average of what is possible" : "Chance of approval now", value: text(shown[k]), ink: "drift" },
      { label: "Average of the blue line, all 16 worlds", value: text(average[k]), theory: text(average[0]), ink: "theory" },
      { label: "Worlds still possible", value: int(WORLDS >> k), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "What happened (right: how each world ends)" },
    { mark: "line", ink: "drift", label: "Average, given what is known" },
    { mark: "dash", ink: "theory", label: "Average of all worlds" },
    { mark: "dot", ink: "random", label: "Ends with approval (empty: rejected)" },
  ],
});

const COMPANIES = 1000;
const NOISE = 0.012;

/** A backtest that files a company figure under the quarter it is about. */
const early = scene<{ wait: number; size: number; seed: number }, { price: Float64Array; good: boolean[]; gain: Float64Array[]; mean: Float64Array }>({
  title: "Filed under the wrong date",
  description:
    "On the left is the price of one made-up company over a year. Vertical lines mark the ends of quarters, round marks show the week in which the figure for that quarter is published, and the price jumps in that week. Shading shows whether the rule holds the share or has sold it short. On the right, the gains of many companies are drawn, with their average in blue. If the rule trades in any week before publication, the average climbs in steps at every publication. If it waits until the figure is out, the average stays at zero.",
  initial: { wait: 0, size: 0.04, seed: 3 },
  seconds: 10,
  controls: [
    { slider: "wait", label: "Weeks from quarter end to the trade", min: 0, max: 12, step: 1, text: (v) => int(v) },
    { slider: "size", label: "Price move on the news", min: 0, max: 0.08, step: 0.01, text: (v) => pct(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A company's figure for a quarter comes out 6 weeks after the quarter ends, and the price moves 4% that week, up or down. A backtest buys after good quarters and sells short after bad ones, on the day the quarter ends. How much does it seem to earn in a year?",
        min: 0,
        max: 40,
        step: 0.5,
        start: 4,
        truth: 16,
        format: (v) => `${num(v, 1)}%`,
        why: "Four publications a year, and the rule is on the right side of every one, because it knows the figure 6 weeks early.",
      },
      caption: "In the table, the figure stands beside the quarter it is *about*. The rule reads it there and trades six weeks before anybody knew it. It collects **4% at every publication**.",
    },
    {
      from: 0,
      to: 1,
      params: { wait: 5 },
      predict: {
        question: "Now the rule waits five weeks after the quarter ends. That is one week before publication. What is left of the 16%?",
        options: ["About a sixth", "About half", "All of it"],
        answer: 2,
        reveal: "The news is worth the same one week early as six weeks early.",
      },
      caption: "Nothing is lost. Knowing something early is not a matter of degree. **One week is enough**, and so is one day.",
    },
    { from: 0, to: 1, params: { wait: 6 }, caption: "Now the rule trades at the end of the week in which the figure came out. The price has already moved. The average gain is zero, and half the companies lose." },
  ],
  time: { name: "Week", text: (t) => `week ${int(t * YEAR)}` },
  world: ({ wait, size, seed }) => {
    const rng = createRng(seed);
    let price = new Float64Array(0);
    let first: boolean[] = [];
    const mean = new Float64Array(YEAR + 1);
    const gain = Array.from({ length: COMPANIES }, (_, c) => {
      const good = Array.from({ length: 5 }, () => rng.uniform() < 0.5);
      const path = new Float64Array(YEAR + 1);
      const g = new Float64Array(YEAR + 1);
      for (let w = 0; w < YEAR; w++) {
        const quarter = Math.floor((w + 1) / QUARTER);
        const news = (w + 1) % QUARTER === OUT ? (good[quarter] ? size : -size) : 0;
        const move = news + NOISE * rng.normal();
        path[w + 1] = path[w] + move;
        g[w + 1] = g[w] + side(good, w, wait) * move;
      }
      for (let w = 0; w <= YEAR; w++) mean[w] += g[w] / COMPANIES;
      if (c === 0) [price, first] = [path, good];
      return g;
    });
    return { price, good: first, gain, mean };
  },
  panels: ({ price, good, gain, mean }, { wait, size }) => {
    const weeks = range(0, YEAR, YEAR);
    const known = wait >= OUT;
    const low = Math.min(...price) - 0.05;
    const high = Math.max(...price) + 0.04;
    const exact = weeks.map((w) => (known ? 0 : size * publications(w)));
    const wide = 0.34;
    return [
      chart({
        id: "company",
        label: "Price of one company, with the quarters, the publications and the position of the rule",
        height: 340,
        span: 7,
        margin: { left: 50 },
        x: { min: 0, max: YEAR, ticks: [0, 13, 26, 39, 52], label: "Week (lines: a quarter ends)" },
        y: { min: low, max: high, label: "Price against the start", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const now = t * YEAR;
          for (let w = 0; w < Math.floor(now); w++) {
            const s = side(good, w, wait);
            if (s) p.band([w, w + 1], [low, low], [low + 0.025, low + 0.025], s > 0 ? ink.drift : ink.ink3, s > 0 ? 0.55 : 0.4);
          }
          for (let q = 0; q <= 4; q++) p.line([q * QUARTER, q * QUARTER], [low, high], { color: ink.ink3, width: 1, dash: [3, 4] });
          p.line(weeks, price, { color: ink.random, width: 2.5, count: Math.floor(now) + 1 });
        },
        over: (p, t, ink) => {
          const now = t * YEAR;
          for (let q = 0; q < 4; q++) {
            const week = q * QUARTER + OUT;
            if (now >= week) p.dot(week, price[week], ink.theory, 6);
            if (now >= q * QUARTER + wait) p.note(good[q] ? "buy" : "sell", q * QUARTER + wait, low + 0.025, { dx: 3, dy: -8, color: ink.ink2 });
          }
        },
      }),
      chart({
        id: "gains",
        label: "Gain of the rule for many companies, and the average",
        height: 340,
        span: 5,
        scrub: true,
        reveal: true,
        margin: { left: 50 },
        x: { min: 0, max: YEAR, ticks: [0, 13, 26, 39, 52], label: "Week" },
        y: { min: -wide, max: wide + 0.12, label: "Gain since the start", format: (v) => pct(v, 0) },
        still: (p, ink) => {
          for (let i = 0; i < 70; i++) p.line(weeks, gain[i], { color: ink.random, width: 1, alpha: 0.2 });
          p.line(weeks, exact, { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(weeks, mean, { color: ink.drift, width: 3 });
        },
      }),
    ];
  },
  readouts: ({ gain, mean }, { wait, size }, t) => {
    const w = Math.floor(t * YEAR);
    return [
      { label: `Average gain of ${int(COMPANIES)} companies`, value: pct(mean[w], 1), theory: pct(wait >= OUT ? 0 : size * publications(w), 1), ink: "drift" },
      { label: "Companies with a gain", value: pct(gain.filter((g) => g[w] > 0).length / COMPANIES, 0), ink: "random" },
      { label: "Is the figure known when we trade?", value: wait >= OUT ? "yes" : "no" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Price of one company, and gains of many" },
    { mark: "line", ink: "drift", label: "Average gain (left: weeks in which the rule holds the share)" },
    { mark: "dash", ink: "theory", label: "Exact average" },
    { mark: "dot", ink: "theory", label: "Figure published" },
  ],
});

/** 1, −1 or 0: what the rule holds from week w to week w + 1. */
function side(good: boolean[], w: number, wait: number): number {
  const q = Math.floor((w - wait) / QUARTER);
  return q < 0 ? 0 : good[q] ? 1 : -1;
}

const YEARS = 1500;

/** Buying below the average of the year, with some of the future inside the average. */
const average = scene<{ leak: number; seed: number }, { years: Year[]; mean: Float64Array; exact: Float64Array }>({
  title: "Buy below the average",
  description:
    "On the left, one year of a price made of pure chance is drawn, with the average that the rule compares it to. The rule holds many shares when the price is far below the average and sells short when it is above. On the right, the gains of many such years are drawn as lines, with their average in blue. If the average contains the whole year, the gains climb steadily and almost every year ends with a profit. If it contains only the days so far, the average gain stays at zero.",
  initial: { leak: DAYS, seed: 11 },
  seconds: 11,
  controls: [{ slider: "leak", label: "Days of the future in the average", min: 0, max: DAYS, step: 1, text: (v) => (v >= DAYS ? "all" : int(v)) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A price is pure chance. A rule buys below the average price of the year and sells above it: the further away, the more shares. In how many of 100 years does a backtest of this rule show a profit?",
        min: 0,
        max: 100,
        start: 50,
        truth: 96,
        format: int,
        why: "The average of the year contains prices from December. If it lies above today's price, the price is likely to rise.",
      },
      caption: "The level line is the average of the *whole* year. It is known on the last day, and the rule uses it from the first. A price of pure chance turns into **a steady income**.",
    },
    {
      from: 0,
      to: 1,
      params: { leak: 0 },
      caption: "The same prices, and an average of the days so far. The average gain is **zero**. Two years in three still end with a profit, and the losses of the third are larger. A win rate alone proves nothing.",
    },
    {
      from: 0,
      to: 1,
      params: { leak: 5 },
      predict: {
        question: "Now only the next 5 days slip into the average, out of 250. Does that matter?",
        options: ["No, the gain is nearly zero", "Yes, there is a clear false gain", "The rule now loses"],
        answer: 1,
        reveal: "It is 15% of the full effect, from 2% of the year.",
      },
      caption: "The false gain is 19 a year. But single years differ by about 100, so you would not see it in a chart of one backtest. **Small leaks hide**, and you have to look for them in the code.",
    },
  ],
  time: { name: "Day", text: (t) => `day ${int(t * DAYS)}` },
  world: ({ leak, seed }) => {
    const rng = createRng(seed);
    const years = Array.from({ length: YEARS }, () => randomYear(() => rng.normal(), leak));
    const mean = new Float64Array(DAYS + 1);
    for (const y of years) for (let d = 0; d <= DAYS; d++) mean[d] += y.gain[d] / YEARS;
    const exact = new Float64Array(DAYS + 1);
    for (let d = 1; d <= DAYS; d++) exact[d] = exact[d - 1] + falseGain(leak, d) - falseGain(leak, d - 1);
    return { years, mean, exact };
  },
  panels: ({ years, mean, exact }, { leak }) => {
    const days = range(0, DAYS, DAYS);
    const { price, average } = years[0];
    const reach = Math.max(...price.map(Math.abs)) * 1.12;
    return [
      chart({
        id: "price",
        label: "One random year, and the average that the rule uses",
        height: 350,
        span: 6,
        x: { min: 0, max: DAYS, label: "Day" },
        y: { min: 100 - reach, max: 100 + reach, label: "Price" },
        draw: (p, t, ink) => {
          const count = Math.floor(t * DAYS) + 1;
          const at = (v: Float64Array) => v.slice(0, count).map((x) => 100 + x);
          if (count > 1) p.band(days.slice(0, count), at(price), at(average), ink.drift, 0.18);
          p.line(days, average.map((v) => 100 + v), { color: ink.drift, width: 2.5, count: leak >= DAYS && t > 0 ? undefined : count });
          p.line(days, price.map((v) => 100 + v), { color: ink.random, width: 2.25, count });
        },
        over: (p, t, ink) => {
          const d = Math.floor(t * DAYS);
          p.dot(d, 100 + price[d], ink.random, 5);
          if (leak >= DAYS && t > 0) p.note("known on day 250", DAYS, 100 + average[d], { dx: -4, dy: -10, align: "right", color: ink.drift });
        },
      }),
      chart({
        id: "gains",
        label: "Gain of the rule in many random years, and the average",
        height: 350,
        span: 6,
        scrub: true,
        reveal: true,
        x: { min: 0, max: DAYS, label: "Day" },
        y: { min: -260, max: 380, label: "Gain so far" },
        still: (p, ink) => {
          for (let i = 0; i < 80; i++) p.line(days, years[i].gain, { color: ink.random, width: 1, alpha: 0.24 });
          p.line(days, exact, { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(days, mean, { color: ink.drift, width: 3 });
        },
      }),
    ];
  },
  readouts: ({ years, mean, exact }, _, t) => {
    const d = Math.floor(t * DAYS);
    const sd = Math.sqrt(years.reduce((s, y) => s + (y.gain[d] - mean[d]) ** 2, 0) / YEARS);
    return [
      { label: "Average gain so far", value: num(mean[d], 1), theory: num(exact[d], 1), ink: "drift" },
      { label: "Years with a gain so far", value: pct(years.filter((y) => y.gain[d] > 0).length / YEARS, 0), ink: "random" },
      { label: "Spread between years (sd)", value: num(sd, 0), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Price, and gains of single years" },
    { mark: "line", ink: "drift", label: "Average the rule uses, and average gain" },
    { mark: "dash", ink: "theory", label: "Exact average gain" },
  ],
});

export const scenes = { "worlds-still-possible": night, "before-it-was-published": early, "average-of-the-year": average };
