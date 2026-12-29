import { chart, ease, histogram, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { beliefs, exactLeft, kmeans, left, MARKET, nearest, oneStorm, PATH_DAYS, ratio, STORM_END, STORM_START, TRENDS, trendDays } from "./maths";

const POINTS = 600;
const ROUNDS = 10;

/** k-means on one hill or two. */
const groups = scene<{ gap: number; k: string; seed: number }, { x: Float64Array; path: number[][]; share: number[]; goal: number }>({
  title: "Two groups in one hill",
  description:
    "Left: 600 made-up numbers from one bell curve, as a histogram. Two centres start close together, left of the middle. In each round every number joins its nearest centre, and each centre moves to the average of its numbers. The colours show the groups. Right: the share of the variance that is left inside the groups. It falls from round to round and stops near 36 percent, although the numbers have no groups at all. With two real hills it falls lower, and with more centres it falls too.",
  initial: { gap: 0, k: "2", seed: 3 },
  seconds: 9,
  controls: [
    { slider: "gap", label: "Distance between two real hills", min: 0, max: 6, step: 1, text: (v) => (v ? int(v) : "0, one hill") },
    { choice: "k", label: "Number of centres", options: ["2", "3", "4"].map((value) => ({ value, label: value })) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "600 numbers come from one bell curve. There are no groups in them. We force them into two groups, each with its own centre. By how much does the average squared distance to the centre fall?",
        min: 0,
        max: 100,
        start: 0,
        truth: 64,
        format: (v) => `${int(v)}%`,
        why: "The two halves of a bell curve have centres at $\\pm 0.8$. Most numbers lie closer to one of them than to the middle. The exact fall is $2/\\pi$.",
      },
      caption: "**Two groups \"explain\" 64% of the variance of numbers that have no groups.** k-means cuts, it does not ask whether there is something to cut.",
    },
    { from: 0, to: 1, params: { gap: 4 }, caption: "Now there are two real hills. 19% of the variance is left. The number to compare with is not 100%. It is the 36% that you get from nothing." },
    {
      from: 0,
      to: 1,
      params: { gap: 0, k: "4" },
      predict: { question: "One hill again, but four centres. What happens to the 36%?", options: ["It stays, because there is only one hill", "It falls to about 12%", "It rises, because four groups fit worse"], answer: 1, reveal: "More centres always bring some number closer to one of them. The best sum can only fall." },
      caption: "Whoever picks the number of groups by the smallest sum will always pick more.",
    },
  ],
  time: { name: "Rounds", text: (t) => `round ${int(Math.floor(t * ROUNDS + 1e-9))} of ${ROUNDS}` },
  world: ({ gap, k, seed }) => {
    const rng = createRng(seed);
    const x = Float64Array.from({ length: POINTS }, () => (rng.uniform() < 0.5 ? -0.5 : 0.5) * gap + rng.normal());
    const count = Number(k);
    const start = Array.from({ length: count }, (_, g) => (1 + gap / 4) * (0.6 * g - 0.9));
    const path = kmeans(x, start, ROUNDS);
    return { x, path, share: path.map((c) => left(x, c)), goal: exactLeft(gap, count) };
  },
  panels: ({ x, path, share, goal }, { gap }) => {
    const edge = 4 + gap / 2;
    const { left: bins, width, density } = histogram(x, -edge, edge, 48);
    const counts = density.map((v) => v * width * x.length);
    const tall = Math.max(...counts) * 1.25;
    /** Centres at time t, gliding between two rounds. */
    const centres = (t: number) => {
      const r = Math.min(Math.floor(t * ROUNDS + 1e-9), ROUNDS - 1);
      const f = ease(Math.min(1, (t * ROUNDS - r) * 1.6));
      return path[r].map((c, g) => c + f * (path[r + 1][g] - c));
    };
    return [
      chart({
        id: "hill",
        label: "The numbers, coloured by their nearest centre",
        height: 320,
        span: 7,
        x: { min: -edge, max: edge, label: "Value" },
        y: { min: 0, max: tall, label: "Count" },
        draw: (p, t, ink) => {
          const c = centres(t);
          const inks = [ink.drift, ink.random, ink.theory, ink.ink3];
          for (let i = 0; i < 48; i++) p.bars([bins[i]], width, [counts[i]], inks[nearest(bins[i] + width / 2, c)], { alpha: 0.55 });
          c.forEach((v, g) => p.rule("x", v, { color: inks[g], width: 2.5, dash: [] }));
        },
      }),
      chart({
        id: "left",
        label: "Share of the variance left inside the groups, by round",
        height: 320,
        span: 5,
        x: { min: 0, max: ROUNDS, label: "Round", ticks: [0, 2, 4, 6, 8, 10] },
        y: { min: 0, max: 1.05, label: "Variance left", ticks: [0, 0.25, 0.5, 0.75, 1], format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const n = Math.floor(t * ROUNDS + 1e-9) + 1;
          const shown = share.map((v) => Math.min(v, 1.05));
          if (t > 0.5) p.rule("y", goal, { color: ink.theory, width: 2, alpha: Math.min(1, (t - 0.5) * 4) });
          p.line(range(0, ROUNDS, ROUNDS), shown, { color: ink.ink, width: 2.5, count: n });
        },
        over: (p, t, ink) => {
          const r = Math.floor(t * ROUNDS + 1e-9);
          p.dot(r, Math.min(share[r], 1.05), ink.ink, 5);
        },
      }),
    ];
  },
  readouts: ({ path, share, goal }, _, t) => {
    const r = Math.floor(t * ROUNDS + 1e-9);
    return [
      { label: "Centres", value: path[r].map((c) => num(c, 1)).join(", ") },
      { label: "Variance left in the groups", value: pct(share[r], 0), theory: pct(goal, 0) },
    ];
  },
  legend: ({ k }) => [
    { mark: "bar", ink: "drift", label: "Group 1" },
    { mark: "bar", ink: "random", label: "Group 2" },
    ...(Number(k) > 2 ? [{ mark: "bar" as const, ink: "theory" as const, label: "Group 3" }] : []),
    { mark: "line", ink: "ink", label: "Variance left" },
    { mark: "dash", ink: "theory", label: "With endless data" },
  ],
});

/** One storm, seen on the day and looking back. */
const hindsight = scene<{ view: string; end: number; seed: number }, { y: Float64Array; now: Float64Array; later: Float64Array }>({
  title: "Belief and hindsight",
  description:
    "Top: 120 daily moves of a made-up market. A storm begins on day 41 with a move of 3 percent and lasts 30 days. Bottom: two answers to the question whether it is stormy. The first uses only the days so far. After the first big move it says about 20 percent, and the next wild day makes it sure. A quiet week inside the storm fools it, and after the storm it takes about a week to calm down. The second answer uses all days. It rises already before the storm begins, because it knows what comes later.",
  initial: { view: "now", end: 0.05, seed: 9 },
  seconds: 11,
  controls: [
    {
      choice: "view",
      label: "Show",
      options: [
        { value: "now", label: "the belief of the day" },
        { value: "both", label: "the belief and the hindsight" },
      ],
    },
    { slider: "end", label: "Chance that a storm ends, in the model", min: 0.02, max: 0.5, step: 0.01, text: (v) => pct(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0.2,
      to: (STORM_START + 1) / PATH_DAYS,
      guess: {
        question: "Calm days have a spread of 1%, stormy ones of 3%. A storm begins on 1 calm day in 100. The market has been calm for weeks. Today it moves by 3%, which a calm market does once in 370 days. How likely is it that a storm has begun?",
        min: 0,
        max: 100,
        start: 95,
        truth: 22,
        format: (v) => `${int(v)}%`,
        why: "Before today the chance was 1.5%, about 1 to 65. A move of 3% is 18 times more likely on a stormy day. That makes 18 to 65, or 22%.",
      },
      caption: "The big move is rare on calm days. But **storms are rare too.** After one day the belief is 22%.",
    },
    { from: (STORM_START + 1) / PATH_DAYS, to: 1, caption: "A second wild day settles it. **A quiet week inside the storm fools it.** And when the storm is over, the belief needs about a week: a quiet day is only 3 times more likely in a calm market than in a storm." },
    {
      from: 0,
      to: 1,
      params: { view: "both" },
      predict: { question: "Now all 120 days are used for every day. What does that belief say on the day before the storm?", options: ["The same as before", "More than the belief of that day", "100%, it knows the storm"], answer: 1, reveal: "It knows that wild days follow, and storms last. So the day before may already have been one." },
      caption: "The orange line rises *before* the storm and falls when it ends. **It has read the future.** For telling the past this is fine. For a decision on that day it is cheating.",
    },
  ],
  time: { name: "Days", text: (t) => `day ${int(Math.max(1, t * PATH_DAYS))}` },
  world: ({ end, seed }) => {
    const y = oneStorm(seed);
    const { now, later } = beliefs(y, { ...MARKET, end });
    return { y, now, later };
  },
  panels: ({ y, now, later }, { view }) => {
    const days = range(1, PATH_DAYS, PATH_DAYS - 1);
    const x = { min: 0, max: PATH_DAYS + 1, ticks: [0, 20, 40, 60, 80, 100, 120] };
    const n = (t: number) => Math.max(1, Math.round(t * PATH_DAYS));
    return [
      chart({
        id: "moves",
        label: "Daily moves. The grey strip is the storm that nobody sees",
        height: 250,
        span: 12,
        x,
        y: { min: -10, max: 10, ticks: [-10, -5, 0, 5, 10], label: "Move of the day, %" },
        draw: (p, t, ink) => {
          const d = n(t);
          if (d > STORM_START) p.band([STORM_START + 0.5, Math.min(d, STORM_END) + 0.5], [-10, -10], [10, 10], ink.ink3, 0.18);
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          p.bars(Float64Array.from({ length: d }, (_, i) => i + 0.6), 0.8, Float64Array.from(y.slice(0, d), (v) => Math.max(-10, Math.min(10, v))), ink.ink);
        },
      }),
      chart({
        id: "belief",
        label: "How likely is a storm on this day?",
        height: 270,
        span: 12,
        scrub: true,
        x: { ...x, label: "Days" },
        y: { min: 0, max: 1.03, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Chance of a storm", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const d = n(t);
          if (d > STORM_START) p.band([STORM_START + 0.5, Math.min(d, STORM_END) + 0.5], [0, 0], [1.03, 1.03], ink.ink3, 0.18);
          if (view === "both") p.line(days, later, { color: ink.random, width: 2.5 });
          p.line(days, now, { color: ink.drift, width: 2.75, count: d });
        },
        over: (p, t, ink) => p.dot(n(t), now[n(t) - 1], ink.drift, 5),
      }),
    ];
  },
  readouts: ({ y, now, later }, { view }, t) => {
    const d = Math.max(1, Math.round(t * PATH_DAYS)) - 1;
    return [
      { label: "Move of the day", value: `${num(y[d], 1)}%` },
      { label: "Belief of the day", value: pct(now[d], 0), ink: "drift" },
      { label: "With hindsight", value: view === "both" ? pct(later[d], 0) : "not known yet", ink: "random" },
    ];
  },
  legend: ({ view }) => [
    { mark: "line", ink: "drift", label: "Filtered: days up to now" },
    ...(view === "both" ? [{ mark: "line" as const, ink: "random" as const, label: "Smoothed: all days" }] : []),
    { mark: "band", ink: "ink3", label: "The hidden storm" },
  ],
});

const YEARS = 8;
const TOTAL = 252 * YEARS;
const EVERY = 8;
const STOPS = TOTAL / EVERY;
/** Long-run ratios over a million days: known yesterday, and smoothed after a wait of 1, 5 or 20 days. Checked in facts.ts. */
const LONG = {
  noise: { known: 0, late: { "1": 3.08, "5": 1.62, "20": 0.14 } },
  moods: { known: 1.36, late: { "1": 3.85, "5": 2.53, "20": 0.54 } },
};

type Run = { price: Float64Array; bad: Uint8Array; lines: { sum: Float64Array; ratio: number }[] };

/** A rule on smoothed beliefs earns a lot in pure noise. */
const noise = scene<{ wait: string; real: boolean; seed: number }, Run>({
  title: "Moods in pure noise",
  description:
    "Left: the sum of 2,016 daily returns without any pattern. A model with rising and falling moods has cut it into spells, using all days. The falling spells are shaded. Right: the summed gains of two rules that hold the market only in rising spells. The first uses the smoothed belief of yesterday and climbs steadily, with a yearly ratio near 3. If it waits five days, about half of that is left. The second uses what could be known yesterday and earns about nothing. If the market has real moods, both rules earn, and the first one still shows far too much.",
  initial: { wait: "1", real: false, seed: 5 },
  seconds: 10,
  controls: [
    { choice: "wait", label: "Age of the smoothed mood", options: ["1", "5", "20"].map((value) => ({ value, label: value === "1" ? "1 day" : `${value} days` })) },
    { toggle: "real", label: "The market has real moods" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Daily returns are pure noise with average zero. A model cuts all 8 years into rising and falling moods. A careful analyst takes the mood of yesterday, never of today, and holds the market only if it was a rising one. What yearly ratio of gain to spread does the backtest show?",
        min: 0,
        max: 5,
        step: 0.1,
        start: 0,
        truth: 3.1,
        format: (v) => num(v, 1),
        why: "The mood of yesterday was worked out from all days, also from today and tomorrow. A big gain today makes yesterday look like a rising day.",
      },
      caption: "The orange rule reads the smoothed mood of yesterday. **Waiting a day does not help if the label itself knows the future.** The blue rule uses only what was known yesterday. It earns nothing, because there is nothing.",
    },
    {
      from: 0,
      to: 1,
      params: { wait: "5" },
      predict: { question: "The returns are still noise. The orange rule now waits five days before it uses a mood. What is left of its ratio of 3?", options: ["Nothing, five days are safe", "About half", "All of it"], answer: 1, reveal: "The model believes that a mood lasts 20 days. So the returns of a week later still shape the label of today." },
      caption: "A leak does not stop after a day. It fades as slowly as the moods of the model. After 20 days a little is still there: 0.1.",
    },
    {
      from: 0,
      to: 1,
      params: { real: true },
      predict: { question: "Now the moods are real: the average is +0.3% a day in a rising spell and −0.3% in a falling one. What does the honest blue rule earn?", options: ["As much as the orange one, because the moods are real", "Something, but far less than the orange one", "Still nothing"], answer: 1, reveal: "In the long run its ratio is 1.4. The orange one shows 3.9." },
      caption: "Real moods can be used, but only as fast as they can be *recognised*. The distance between the lines is the price of not knowing the future.",
    },
  ],
  time: { name: "Years", text: (t) => `year ${num(Math.max(0.1, t * YEARS), 1)}` },
  world: ({ wait, real, seed }) => {
    const late = Number(wait);
    const y = trendDays(TOTAL, real, seed);
    const { before, later } = beliefs(y, TRENDS);
    const unit = Math.sqrt(252);
    const sums = (hold: (t: number) => number) => {
      const gains = y.map((v, t) => v * hold(t));
      const sum = new Float64Array(STOPS + 1);
      let s = 0;
      gains.forEach((v, t) => {
        s += v / unit;
        if ((t + 1) % EVERY === 0) sum[(t + 1) / EVERY] = s;
      });
      return { sum, ratio: ratio(gains) };
    };
    const all = sums(() => 1);
    return {
      price: all.sum,
      bad: Uint8Array.from({ length: STOPS }, (_, i) => (later[i * EVERY + EVERY / 2] > 0.5 ? 1 : 0)),
      lines: [sums((t) => (t >= late && later[t - late] < 0.5 ? 1 : 0)), sums((t) => (before[t] < 0.5 ? 1 : 0))],
    };
  },
  panels: ({ price, bad, lines }) => {
    const years = range(0, YEARS, STOPS);
    const low = Math.min(...price, -2) - 0.5;
    const high = Math.max(...price, 2) + 0.5;
    const top = Math.max(22, ...lines[0].sum) + 1;
    const x = { min: 0, max: YEARS, label: "Years" };
    return [
      chart({
        id: "price",
        label: "The market, with its falling moods shaded",
        height: 330,
        span: 6,
        x,
        y: { min: low, max: high, label: "Sum of returns, usual yearly moves" },
        reveal: true,
        still: (p, ink) => {
          for (let i = 0; i < STOPS; i++) if (bad[i]) p.band([years[i], years[i + 1]], [low, low], [high, high], ink.random, 0.2);
          p.line(years, price, { color: ink.ink, width: 2 });
        },
      }),
      chart({
        id: "gains",
        label: "Summed gains of the two rules",
        height: 330,
        span: 6,
        scrub: true,
        x,
        y: { min: -5, max: top, label: "Gain, usual yearly moves" },
        draw: (p, t, ink) => {
          const count = Math.round(t * STOPS) + 1;
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          p.line(years, lines[0].sum, { color: ink.random, width: 2.75, count });
          p.line(years, lines[1].sum, { color: ink.drift, width: 2.75, count });
        },
      }),
    ];
  },
  readouts: ({ lines }, { wait, real }, t) => {
    const long = real ? LONG.moods : LONG.noise;
    return [
      { label: "Ratio of 8 years, smoothed mood", value: t < 1 ? "at the end" : num(lines[0].ratio, 1), theory: num(long.late[wait as "1" | "5" | "20"], 1), ink: "random" },
      { label: "Ratio of 8 years, known mood", value: t < 1 ? "at the end" : num(lines[1].ratio, 1), theory: num(long.known, 1), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "ink", label: "Market" },
    { mark: "band", ink: "random", label: "Falling mood, with hindsight" },
    { mark: "line", ink: "random", label: "Rule on the smoothed mood" },
    { mark: "line", ink: "drift", label: "Rule on what was known yesterday" },
  ],
});

export const scenes = { "groups-in-one-hill": groups, "belief-and-hindsight": hindsight, "moods-in-noise": noise };
