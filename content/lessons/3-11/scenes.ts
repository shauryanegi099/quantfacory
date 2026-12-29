import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { ahead, ALPHA, averageAhead, BETA, firstLink, followed, garch, halfLife, squareLinks, windowVariance, YEAR } from "./maths";

const DAYS = 750;
const LAGS = 40;
const BIG = 2;

/** The same daily moves, as they came and in a random order. */
const clusters = scene<{ order: string; band: boolean; seed: number }, { r: Float64Array; v: Float64Array; links: number[]; top: number }>({
  title: "Calm times and wild times",
  description:
    "The upper chart shows 750 daily returns as bars, up and down. Wild days stand together in groups, with long calm stretches in between. The lower chart shows how the size of a day is linked to the size of earlier days. The links are positive for weeks and fade slowly. When the same 750 days are put into a random order, the groups are gone and the links disappear, although every single number is still there. A band shows the spread that the model expected before each day, and it widens after wild days.",
  initial: { order: "real", band: false, seed: 19 },
  seconds: 9,
  controls: [
    {
      choice: "order",
      label: "Order of the days",
      options: [
        { value: "real", label: "as they came" },
        { value: "mixed", label: "shuffled" },
      ],
    },
    { toggle: "band", label: "Show the expected spread (±2)" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "On 5% of all days this share moves by more than 2%. Yesterday was such a day. What is the chance that today is one as well?",
        min: 0,
        max: 50,
        start: 5,
        truth: 16,
        format: (v) => `${num(v, 0)}%`,
        why: "Wild days come in groups. After a wild day the chance is more than three times as large as on an ordinary day.",
      },
      caption: "Look at the bars as they appear. Wild stretches and calm stretches take turns. The direction of a day says nothing about the next one. Its **size** does.",
    },
    {
      from: 0,
      to: 1,
      params: { order: "mixed" },
      predict: {
        question: "Now the same 750 returns are put into a random order. What changes?",
        options: ["There are fewer wild days", "The groups vanish, and the number of wild days stays", "Nothing changes"],
        answer: 1,
        reveal: "The same numbers give the same histogram and the same volatility. Clusters are a fact about the order.",
      },
      caption: "The lower chart has lost its pattern: the bars are small and jump around zero. A histogram could never tell you the difference between the two worlds.",
    },
    {
      from: 0,
      to: 1,
      params: { band: true },
      caption: "The days as they came, with the band that a GARCH model expects **before** each day. It opens after wild days and closes slowly when it stays calm. (We picked three years in which the groups are easy to see.)",
    },
  ],
  time: { name: "Day", text: (t) => int(1 + t * (DAYS - 1)) },
  world: ({ order, seed }) => {
    const path = garch(DAYS, ALPHA, BETA, seed);
    const places = Array.from({ length: DAYS }, (_, i) => i);
    if (order === "mixed") {
      const rng = createRng(seed + 100);
      for (let i = DAYS - 1; i > 0; i--) {
        const j = Math.floor(rng.uniform() * (i + 1));
        [places[i], places[j]] = [places[j], places[i]];
      }
    }
    const r = Float64Array.from(places, (i) => path.r[i]);
    return { r, v: Float64Array.from(places, (i) => path.v[i]), links: squareLinks(r, LAGS), top: Math.max(...path.r.map(Math.abs)) * 1.08 };
  },
  panels: ({ r, v, links, top }, { band, order }) => {
    const days = range(1, DAYS, DAYS - 1);
    return [
      chart({
        id: "days",
        label: "Daily returns in percent",
        height: 250,
        scrub: true,
        x: { min: 0, max: DAYS, label: "Day" },
        y: { min: -top, max: top, label: "Return, %", format: (x) => num(x, 0) },
        reveal: true,
        still: (p, ink) => {
          if (band) p.band(days, v.map((x) => -2 * Math.sqrt(x)), v.map((x) => 2 * Math.sqrt(x)), ink.drift, 0.25);
          p.bars(range(0, DAYS - 1, DAYS - 1), 1, r, ink.random, { alpha: 0.9, gap: 0 });
        },
      }),
      chart({
        id: "links",
        label: "Correlation of the squared returns, by the number of days between them",
        height: 190,
        x: { min: 0, max: LAGS + 1, label: "Days apart", ticks: [1, 10, 20, 30, 40] },
        y: { min: -0.1, max: 0.36, label: "Correlation of squares", format: (x) => num(x, 1) },
        draw: (p, t, ink) => {
          p.band([0, LAGS + 1], [-1.96 / Math.sqrt(DAYS), -1.96 / Math.sqrt(DAYS)], [1.96 / Math.sqrt(DAYS), 1.96 / Math.sqrt(DAYS)], ink.ink3, 0.18);
          p.bars(range(0.6, LAGS - 0.4, LAGS - 1), 0.8, links.map((x) => x * Math.min(1, 1.2 * t)), ink.random, { alpha: 0.8 });
          p.rule("y", 0, { color: ink.ink3, dash: [] });
          if (order === "real" && t > 0.8) p.line(range(1, LAGS, LAGS - 1), Array.from({ length: LAGS }, (_, k) => firstLink(ALPHA, BETA) * (ALPHA + BETA) ** k), { color: ink.theory, width: 2.25 });
        },
      }),
    ];
  },
  readouts: ({ r }, { order }, t) => {
    const seen = Array.from(r.slice(0, Math.max(2, Math.round(t * DAYS))), (x) => Math.abs(x) > BIG);
    const { marked, again } = followed(seen, 1);
    return [
      { label: "Days beyond 2% so far", value: int(marked), ink: "random" },
      { label: "Followed by another one", value: marked ? `${int(again)}, or ${pct(again / marked, 0)}` : "not yet", theory: order === "real" ? "16%" : "5%", ink: "random" },
    ];
  },
  legend: ({ band, order }) => [
    { mark: "bar", ink: "random", label: "Return, and links in this sample" },
    ...(order === "real" ? ([{ mark: "line", ink: "theory", label: "Links of the model" }] as const) : []),
    ...(band ? ([{ mark: "band", ink: "drift", label: "±2 times the expected spread" }] as const) : []),
  ],
});

const HORIZON = 120;
const LAMBDA = 0.94;
const yearly = (variance: number) => Math.sqrt(YEAR * variance);

/** What one wild day does to the forecast, for three rules. */
const shock = scene<{ move: number; alpha: number; persistence: number; compare: boolean }, { tomorrow: number; ewma: number }>({
  title: "One wild day",
  description:
    "Before day zero everything is normal: the spread is one percent a day. Then the price falls by four percent. On the left, the variance that the model expects is drawn for the days after. It jumps to more than twice the usual value and then falls back, a little each day, to the long-run level. Half of the jump is gone only after 34 days. A dashed line can be added for the EWMA rule, which stays flat for ever. On the right, the average volatility that each rule expects over a longer and longer time is drawn, per year.",
  initial: { move: 4, alpha: ALPHA, persistence: 0.98, compare: false },
  seconds: 9,
  controls: [
    { slider: "move", label: "Size of the move", min: 0, max: 8, step: 0.5, text: (v) => `${num(v, 1)}%` },
    { slider: "alpha", label: "Weight α of the last move", min: 0.02, max: 0.3, step: 0.01, text: (v) => num(v, 2) },
    { slider: "persistence", label: "Persistence α + β", min: 0.5, max: 0.995, step: 0.005, text: (v) => num(v, 3) },
    { toggle: "compare", label: "Compare with EWMA" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The model keeps 90% of yesterday's variance, adds 8% of yesterday's squared return and a small constant. After a wild day the expected variance has jumped. After how many days is half of the jump gone?",
        min: 1,
        max: 60,
        step: 1,
        start: 7,
        truth: 34,
        format: (v) => `${num(v, 0)} days`,
        why: "7 days would be right if only the 90% counted. But a wild day makes the next days wild too, and they feed the 8%. So 98% of the jump is kept from day to day.",
      },
      caption: "The teal curve is the model. It comes back to the long-run level so slowly that the shock is still visible after three months.",
    },
    {
      from: 0,
      to: 1,
      params: { compare: true },
      predict: {
        question: "A simpler rule, EWMA, keeps 94% of yesterday's variance and adds 6% of yesterday's squared return. It has no constant. What does it expect for the days after tomorrow, and for next year?",
        options: ["The same volatility as for tomorrow", "Slowly falling volatility", "Rising volatility"],
        answer: 0,
        reveal: "Its weights add up to 1 and it has no long-run level, so nothing pulls it back.",
      },
      caption: "The dashed orange line is EWMA. For tomorrow the two rules nearly agree. For a year they do not: 22% a year against 18%. **How far you look decides which rule you need.**",
    },
    {
      from: 0,
      to: 1,
      params: { alpha: 0.3, persistence: 0.6 },
      caption: "Another world: the last move counts more, and little is kept. The jump is higher and gone within days, with a half-life of 1.4 days. A daily limit reacts strongly, and a yearly forecast hardly changes.",
    },
  ],
  time: { name: "Days after the move", text: (t) => int(t * HORIZON) },
  world: ({ move, alpha, persistence }) => ({
    tomorrow: 1 - persistence + alpha * move ** 2 + Math.max(0, persistence - alpha),
    ewma: LAMBDA + (1 - LAMBDA) * move ** 2,
  }),
  panels: ({ tomorrow, ewma }, { persistence, compare }) => {
    const days = range(1, HORIZON, HORIZON - 1);
    const top = Math.max(1.6, tomorrow, ewma) * 1.12;
    const longs = range(1, YEAR, YEAR - 1);
    const line = (v: number) => longs.map((d) => yearly(averageAhead(v, persistence, d)));
    const high = Math.max(20, yearly(tomorrow), yearly(ewma)) * 1.08;
    return [
      chart({
        id: "variance",
        label: "Expected variance on each day after the move",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: -10, max: HORIZON, label: "Days after the move" },
        y: { min: 0, max: top, label: "Variance, 1 = usual", format: (x) => num(x, 1) },
        draw: (p, t, ink) => {
          const until = Math.max(1, Math.round(t * HORIZON));
          p.line([-10, 0], [1, 1], { color: ink.theory, width: 2.75 });
          p.line([0, 1], [1, tomorrow], { color: ink.theory, width: 2.75 });
          p.rule("y", 1, { color: ink.drift, dash: [2, 4] });
          if (compare) p.line([0, 1, until], [1, ewma, ewma], { color: ink.random, width: 2, dash: [7, 4] });
          const seen = days.slice(0, until);
          p.line(seen, seen.map((d) => ahead(tomorrow, persistence, d - 1)), { color: ink.theory, width: 2.75 });
          const half = 1 + halfLife(persistence);
          if (half <= until && tomorrow > 1.001) p.rule("x", half, { color: ink.ink3 });
          p.dot(until, ahead(tomorrow, persistence, until - 1), ink.theory);
        },
      }),
      chart({
        id: "average",
        label: "Expected volatility over the next days, per year",
        height: 330,
        span: 5,
        x: { min: 0, max: YEAR, label: "Length of the forecast, days", ticks: [1, 60, 120, 180, 252] },
        y: { min: 10, max: high, label: "Average volatility a year", format: (x) => `${num(x, 0)}%` },
        reveal: true,
        still: (p, ink) => {
          p.rule("y", yearly(1), { color: ink.drift, dash: [2, 4] });
          if (compare) p.line([1, YEAR], [yearly(ewma), yearly(ewma)], { color: ink.random, width: 2, dash: [7, 4] });
          p.line(longs, line(tomorrow), { color: ink.theory, width: 2.75 });
        },
      }),
    ];
  },
  readouts: ({ tomorrow, ewma }, { persistence, compare }, t) => {
    const day = Math.max(1, Math.round(t * HORIZON));
    return [
      { label: "Half of the jump is gone after", value: `${num(halfLife(persistence), 1)} days`, ink: "theory" },
      { label: `Volatility on day ${int(day)}, model`, value: `${num(yearly(ahead(tomorrow, persistence, day - 1)), 1)}% a year`, ink: "theory" },
      ...(compare ? ([{ label: "The same day, EWMA", value: `${num(yearly(ewma), 1)}% a year`, ink: "random" }] as const) : []),
    ];
  },
  legend: ({ compare }) => [
    { mark: "line", ink: "theory", label: "GARCH" },
    ...(compare ? ([{ mark: "dash", ink: "random", label: "EWMA with λ = 0.94" }] as const) : []),
    { mark: "dash", ink: "drift", label: "Long-run level" },
  ],
});

const WINDOW = 250;
const LENGTH = 1000;
const Z99 = 2.326;

/** Two daily loss limits on the same days. */
const limits = scene<{ rule: string; seed: number }, { r: Float64Array; limit: Float64Array; marks: boolean[]; low: number }>({
  title: "Limits that move",
  description:
    "Four years of daily returns are drawn as bars, with a loss limit below them that should be broken on one day in a hundred. The first limit comes from the volatility of the last 250 days. It hardly moves, and it is broken in groups: several times within days when a wild stretch starts. The second limit follows the model. It drops right after a wild day, and its breaches are spread out over the years. A lower chart counts the breaches against the expected number.",
  initial: { rule: "window", seed: 5 },
  seconds: 10,
  controls: [
    {
      choice: "rule",
      label: "The limit follows",
      options: [
        { value: "window", label: "the last 250 days" },
        { value: "model", label: "the GARCH model" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A loss limit is built to be broken on 1 day in 100. It uses the volatility of the last 250 days. If breaches were independent, one of them would be followed by another within 10 days in 10% of cases. What is the true share in a market with clusters, on average?",
        min: 0,
        max: 80,
        start: 10,
        truth: 35,
        format: (v) => `${num(v, 0)}%`,
        why: "The window is slow. When a wild stretch starts, the limit still believes in the calm year before, and it is broken again and again.",
      },
      caption: "Each orange dot is a breach. In this sample there are 20 of them, and 10 were expected. Look at how they stand in groups, at the start of the wild stretches.",
    },
    {
      from: 0,
      to: 1,
      params: { rule: "model" },
      predict: {
        question: "The second limit uses the variance that the model expects for the next day. What happens to the breaches?",
        options: ["None are left", "About 10 are left, spread over the years", "About 20, in the same groups"],
        answer: 1,
        reveal: "A good limit is still broken on 1 day in 100. What it must not do is break in groups.",
      },
      caption: "The limit drops the day after a wild day, so the next blow is expected. 9 breaches are left, and here none of them is followed by another within 10 days. On average 1 in 10 is.",
    },
    {
      from: 0,
      to: 1,
      params: { rule: "model", seed: 10 },
      caption: "Another four years from the same model. The limit is only as good as the model behind it, and here the model is the truth. On real data it is not, as the Python section shows.",
    },
  ],
  time: { name: "Day", text: (t) => int(1 + t * (LENGTH - 1)) },
  world: ({ rule, seed }) => {
    const path = garch(WINDOW + LENGTH, ALPHA, BETA, seed);
    const variance = rule === "window" ? windowVariance(path.r, WINDOW) : path.v.slice(WINDOW);
    const r = path.r.slice(WINDOW);
    const limit = variance.map((v) => -Z99 * Math.sqrt(v));
    return { r, limit, marks: Array.from(r, (x, i) => x < limit[i]), low: Math.min(...r, ...limit) * 1.1 };
  },
  panels: ({ r, limit, marks, low }, { rule }) => {
    const days = range(1, LENGTH, LENGTH - 1);
    const counts = new Float64Array(LENGTH);
    let c = 0;
    marks.forEach((m, i) => (counts[i] = c += m ? 1 : 0));
    return [
      chart({
        id: "limit",
        label: "Daily returns in percent, and the loss limit",
        height: 290,
        scrub: true,
        x: { min: 0, max: LENGTH, label: "Day" },
        y: { min: low, max: -low * 0.75, label: "Return, %", format: (x) => num(x, 0) },
        reveal: true,
        still: (p, ink) => {
          p.bars(range(0, LENGTH - 1, LENGTH - 1), 1, r, ink.ink3, { alpha: 0.6, gap: 0 });
          p.line(days, limit, { color: rule === "window" ? ink.drift : ink.theory, width: 2.5 });
          marks.forEach((m, i) => m && p.dot(i + 1, r[i], ink.random, 4));
        },
      }),
      chart({
        id: "count",
        label: "Breaches so far, and the number expected",
        height: 170,
        x: { min: 0, max: LENGTH, label: "Day" },
        y: { min: 0, max: Math.max(14, c * 1.12), label: "Breaches so far", format: (x) => num(x, 0) },
        reveal: true,
        still: (p, ink) => {
          p.line([0, LENGTH], [0, LENGTH / 100], { color: ink.theory, width: 1.75, dash: [6, 4] });
          p.line(days, counts, { color: ink.random, width: 2.5 });
        },
      }),
    ];
  },
  readouts: ({ marks }, { rule }, t) => {
    const n = Math.max(1, Math.round(t * LENGTH));
    const { marked, again } = followed(marks.slice(0, n), 10);
    return [
      { label: "Breaches", value: int(marks.slice(0, n).filter(Boolean).length), theory: num(n / 100, 1), ink: "random" },
      { label: "Followed by another within 10 days", value: marked ? `${int(again)} of ${int(marked)}` : "not yet", theory: rule === "window" ? "35%" : "10%", ink: "random" },
    ];
  },
  legend: ({ rule }) => [
    rule === "window" ? { mark: "line", ink: "drift", label: "Limit from the last 250 days" } : { mark: "line", ink: "theory", label: "Limit from the model" },
    { mark: "dot", ink: "random", label: "Breach" },
    { mark: "dash", ink: "theory", label: "Expected: 1 in 100 days" },
  ],
});

export const scenes = { "calm-and-wild": clusters, "one-wild-day": shock, "limits-that-move": limits };
