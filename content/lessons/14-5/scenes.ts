import { chart, histogram, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { butterfly, chanceBelow, D, density, draw, errorRow, F, lawUnderQ, noisyDensity, price, Q, realWorld } from "./maths";

const [LOW, HIGH] = [21_000, 28_000];
const FINE = Array.from(range(LOW, HIGH, 280));
const thousand = (v: number) => int(v);

/** Three neighbouring calls walk along the strikes. Slope and bend of their prices build the law of the price at expiry. */
const build = scene<{ bad: number; h: number }, { K: number[]; q: number[]; truth: number[] }>({
  title: "Three neighbouring calls build a distribution",
  description:
    "Three panels share the strikes on their horizontal axis. In the first, the prices of calls fall in a smooth bent line, and a tangent touches it at the current strike. In the second, the steepness of this tangent is drawn as the chance of ending above the strike. It falls from nearly 1 to 0. In the third, bars grow one after the other. The height of each bar is the price of a butterfly around the strike, and together they draw a lopsided hill with a long left side, exactly on top of the density that was used to compute the prices.",
  initial: { bad: 0.08, h: 100 },
  seconds: 11,
  controls: [
    { slider: "bad", label: "Weight of bad months", min: 0, max: 0.2, step: 0.01, text: (v) => pct(v, 0) },
    { slider: "h", label: "Distance between strikes", min: 100, max: 500, step: 100, text: (v) => `${num(v, 0)} points` },
  ],
  steps: [
    {
      from: 0,
      to: 0.44,
      guess: {
        question: "A call with strike 24,000 costs 1,106.46, one with strike 24,100 costs 1,020.77. Buy the first and sell the second: the pair pays 100 if the index ends above 24,100, and nothing below 24,000. What chance of ending above is in these prices?",
        min: 0,
        max: 100,
        step: 1,
        start: 50,
        truth: 86.1,
        format: (v) => `${num(v, 0)}%`,
        why: "The pair costs 85.69 and pays 100 or nothing, apart from a small strip in between. 100 in 30 days is worth 99.47 today. $85.69 / (100 \\times 0.9947) = 86.1\\%$. **The slope of the price line is a chance.**",
      },
      caption: "The strike moves to the right. The steeper the price line, the larger the chance of ending above the strike. The change of this chance from one strike to the next is the chance of ending **between** them. That is a bar.",
    },
    { from: 0.44, to: 1, caption: "Each bar needs three neighbouring prices and nothing else. No model was fitted. The bars land on the density from which the prices were computed." },
    { from: 0, to: 1, params: { bad: 0 }, caption: "The same market without bad months. The price line looks almost as before. The bars show the difference at once: the long left side is gone." },
  ],
  time: { name: "Strike", text: (t) => thousand(LOW + 100 + (HIGH - LOW - 200) * t) },
  world: ({ bad, h }) => {
    const law = lawUnderQ(bad);
    const K = Array.from({ length: Math.floor((HIGH - LOW) / h) - 1 }, (_, i) => LOW + (i + 1) * h);
    return { K, q: K.map((k) => butterfly(k, h, law) / (D * h * h)), truth: FINE.map((k) => density(law, k)) };
  },
  panels: ({ K, q, truth }, { bad, h }) => {
    const law = lawUnderQ(bad);
    const at = (t: number) => LOW + 100 + (HIGH - LOW - 200) * t;
    const x = { min: LOW, max: HIGH, ticks: [22_000, 24_000, 26_000], format: thousand };
    return [
      chart({
        id: "prices",
        label: "Prices of calls against the strike, with the tangent at the current strike",
        height: 340,
        span: 4,
        x: { ...x, label: "Strike" },
        y: { min: 0, max: 4000, label: "Price of the call", format: thousand },
        draw: (p, t, ink) => {
          const k = at(t);
          const slope = -D * (1 - chanceBelow(law, k));
          p.curve((s) => price(s, "call", law), { color: ink.drift, width: 2.75 });
          p.line([k - 1500, k + 1500], [price(k, "call", law) - 1500 * slope, price(k, "call", law) + 1500 * slope], { color: ink.theory, width: 2, dash: [6, 4] });
        },
        over: (p, t, ink) => p.dot(at(t), price(at(t), "call", law), ink.theory, 6),
      }),
      chart({
        id: "above",
        label: "Chance of ending above the strike, read from the slope",
        height: 340,
        span: 4,
        x: { ...x, label: "Strike" },
        y: { min: 0, max: 1, label: "Chance of ending above", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const n = FINE.filter((k) => k <= at(t));
          p.line([...n, at(t)], [...n, at(t)].map((k) => 1 - chanceBelow(law, k)), { color: ink.theory, width: 2.75 });
        },
        over: (p, t, ink) => p.dot(at(t), 1 - chanceBelow(law, at(t)), ink.theory, 6),
      }),
      chart({
        id: "bars",
        label: "Prices of butterflies as bars, on top of the density used for the prices",
        height: 340,
        span: 4,
        scrub: true,
        x: { ...x, label: "Index at expiry" },
        y: { min: 0, max: 0.055, label: "Chance per 100 points", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const done = K.filter((k) => k <= at(t) + 1e-6);
          p.bars(done.map((k) => k - h / 2), h, q.slice(0, done.length).map((v) => 100 * v), ink.random, { alpha: 0.65, gap: h > 100 ? 2 : 1 });
          p.line(FINE, truth.map((v) => 100 * v), { color: ink.theory, width: 2, dash: [6, 4] });
        },
      }),
    ];
  },
  readouts: (_, { bad, h }, t) => {
    const law = lawUnderQ(bad);
    const k = Math.round((LOW + 100 + (HIGH - LOW - 200) * t) / 100) * 100;
    const cost = butterfly(k, h, law);
    return [
      { label: `Butterfly around ${int(k)} costs`, value: num(cost, 2), ink: "random" },
      { label: "It pays at most", value: num(h, 0) },
      { label: `Chance within about ${num(h / 2, 0)} points of the strike`, value: pct(cost / (D * h), 2), ink: "random" },
      { label: "Chance of ending above", value: pct(1 - chanceBelow(law, k), 1), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Prices of calls" },
    { mark: "line", ink: "theory", label: "Tangent, chance above, true density" },
    { mark: "bar", ink: "random", label: "Bars from three prices each" },
  ],
});

const [FROM, TO] = [22_000, 27_600];
const SPACINGS = [50, 100, 200, 400, 800];
const NOISE_SEED = 4;

/** The same small errors in the prices, read at different distances between strikes. */
const shake = scene<{ h: string; seed: number }, { errors: Float64Array }>({
  title: "Small errors in prices, large errors in chances",
  description:
    "On the left, the prices of calls against the strike. The errors that are added to them are too small to be seen. On the right, bars show the density read from these prices. While the errors grow from nothing to 0.50 in size, the bars begin to jump up and down around the true density, and several fall below zero. With strikes twice as close the bars fill the whole picture. With strikes four times as far apart they are calm and lie on the true curve again.",
  initial: { h: "100", seed: NOISE_SEED },
  seconds: 9,
  controls: [{ choice: "h", label: "Distance between strikes", options: SPACINGS.map((s) => ({ value: String(s), label: String(s) })) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Prices of 57 neighbouring calls, 100 points apart, between 0.46 and 2,993. Each gets a random error of typical size 0.50. They give 55 bars. How many of the 55 will show a **negative** chance?",
        min: 0,
        max: 30,
        step: 1,
        start: 0,
        truth: 11,
        format: (v) => `${num(v, 0)} bars`,
        why: "On the left nothing can be seen. But a bar is a small difference of large prices, and three errors go into it, the middle one twice.",
      },
      caption: "The errors grow from 0 to 0.50. The price line does not change to the eye. The bars lose their shape, and the outer ones fall below zero, which no chance can do.",
    },
    { from: 0, to: 1, params: { h: "50" }, caption: "Twice as many strikes, only 50 points apart. One would hope for a finer picture. The errors in the bars become **four times** as large." },
    { from: 0, to: 1, params: { h: "400" }, caption: "400 points apart: the same errors in the prices, 16 times smaller in the bars. The price for this is detail. A bar is now an average over 800 points." },
  ],
  time: { name: "Error of a price", text: (t) => num(0.5 * t, 2) },
  world: ({ seed }) => ({ errors: errorRow((TO - FROM) / 50 + 1, seed) }),
  panels: ({ errors }, { h }) => {
    const step = Number(h);
    return [
      chart({
        id: "prices",
        label: "Prices of calls with their errors",
        height: 320,
        span: 5,
        x: { min: FROM, max: TO, ticks: [22_000, 24_000, 26_000], label: "Strike", format: thousand },
        y: { min: 0, max: 3200, label: "Price of the call", format: thousand },
        draw: (p, _, ink) => p.curve((k) => price(k, "call"), { color: ink.drift, width: 2 }),
        over: (p, t, ink) => {
          for (let k = FROM; k <= TO; k += Math.max(step, 100)) p.dot(k, price(k, "call") + 0.5 * t * errors[Math.round((k - FROM) / 50)], ink.random, 3);
        },
      }),
      chart({
        id: "bars",
        label: "The density read from these prices, with the true one",
        height: 320,
        span: 7,
        x: { min: FROM, max: TO, ticks: [22_000, 24_000, 26_000], label: "Index at expiry", format: thousand },
        y: { min: -0.03, max: 0.08, label: "Chance per 100 points", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const { K, q } = noisyDensity(FROM, TO, step, 0.5 * t, errors);
          p.bars(K.map((k) => k - step / 2), step, q.map((v) => 100 * v), ink.random, { alpha: 0.65, gap: step > 50 ? 1 : 0 });
          p.line(FINE, FINE.map((k) => 100 * density(Q, k)), { color: ink.theory, width: 2.5 });
        },
      }),
    ];
  },
  readouts: ({ errors }, { h }, t) => {
    const { q } = noisyDensity(FROM, TO, Number(h), 0.5 * t, errors);
    const step = Number(h);
    return [
      { label: "Typical error of a price", value: num(0.5 * t, 2) },
      { label: "Typical error of a bar", value: pct((100 * Math.sqrt(6) * 0.5 * t) / (D * step * step), 2), ink: "random" },
      { label: "Highest point of the true density", value: pct(100 * density(Q, 25_130), 2), ink: "theory" },
      { label: "Bars below zero", value: `${q.filter((v) => v < 0).length} of ${q.length}`, ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Exact prices" },
    { mark: "dot", ink: "random", label: "Prices with errors, and bars from them" },
    { mark: "line", ink: "theory", label: "True density" },
  ],
});

const MONTHS = 240;
const LINE = 0.94;
const MONTH_SEED = 8;
const change = Array.from(range(-0.22, 0.14, 180));

/** The chances in the prices against twenty years of months in a world where people pay extra for protection. */
const whose = scene<{ dislike: number; seed: number }, { months: Float64Array; real: ReturnType<typeof realWorld> }>({
  title: "Whose probability is it?",
  description:
    "Two bell-like curves are drawn over the monthly change of an index. One is the density read from option prices. The other is the density of what happens in this made-up world. It lies further to the right, and its left side is thinner. Bars of simulated months grow under the second curve. A second panel counts the months with a fall of more than 6%. The count climbs along the lower line, which belongs to the real chance, and stays far under the upper line, which belongs to the prices.",
  initial: { dislike: 5, seed: MONTH_SEED },
  seconds: 10,
  controls: [{ slider: "dislike", label: "Dislike of bad months", min: 0, max: 8, step: 1, text: (v) => num(v, 0) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Every month the option prices contain a chance of 6.9% that the index ends more than 6% below its forward. That would be 17 of 240 months. The people in this made-up world dislike bad months and pay extra for cover. In how many of the next 240 months will it happen?",
        min: 0,
        max: 40,
        step: 1,
        start: 17,
        truth: 10,
        format: (v) => `${num(v, 0)} months`,
        why: "The real chance in this world is 4.1%, which makes 10 months on average, give or take 3. The rest of the 6.9% is what people pay for cover against exactly these months.",
      },
      caption: "The bars are what happens. They follow the blue curve, not the green one from the prices. Nobody made a mistake: the prices contain chances **and** what people pay to avoid the bad cases.",
    },
    { from: 0, to: 1, params: { dislike: 0 }, caption: "The option prices are the same to the last digit. But here nobody minds bad months, and the two curves are one. From one day of prices the two worlds **cannot be told apart**." },
    { from: 0, to: 1, params: { dislike: 8 }, caption: "A world with more dislike, and again the same prices. Now the real chance is 3.0%, less than half of what the prices contain." },
  ],
  time: { name: "Months", text: (t) => int(Math.round(MONTHS * t)) },
  world: ({ dislike, seed }) => {
    const real = realWorld(dislike);
    return { real, months: draw(real, MONTHS, seed) };
  },
  panels: ({ months, real }) => {
    const chanceQ = chanceBelow(Q, LINE * F);
    const chanceP = chanceBelow(real, LINE * F);
    const run = [0];
    for (const m of months) run.push(run[run.length - 1] + (m < Math.log(LINE) ? 1 : 0));
    return [
      chart({
        id: "laws",
        label: "Density in the prices, density of what happens, and simulated months",
        height: 330,
        span: 7,
        x: { min: -0.22, max: 0.14, label: "Index against its forward, log change", format: (v) => pct(v, 0) },
        y: { min: 0, max: 16, label: "Density" },
        draw: (p, t, ink) => {
          const n = Math.round(MONTHS * t);
          if (n > 0) {
            const { left, width, density: d } = histogram(months.subarray(0, n), -0.22, 0.14, 36);
            p.bars(left, width, d, ink.random, { alpha: 0.4 });
          }
          const y = (law: typeof Q) => change.map((c) => density(law, F * Math.exp(c)) * F * Math.exp(c));
          p.line(change, y(real), { color: ink.drift, width: 2.5 });
          p.line(change, y(Q), { color: ink.theory, width: 2.5 });
          p.rule("x", Math.log(LINE), { color: ink.ink3 });
        },
      }),
      chart({
        id: "count",
        label: "Number of months with a fall of more than 6%, against the two expectations",
        height: 330,
        span: 5,
        scrub: true,
        x: { min: 0, max: MONTHS, ticks: [0, 60, 120, 180, 240], label: "Months" },
        y: { min: 0, max: 24, label: "Falls of more than 6%" },
        draw: (p, t, ink) => {
          p.line([0, MONTHS], [0, chanceP * MONTHS], { color: ink.drift, width: 2 });
          p.line([0, MONTHS], [0, chanceQ * MONTHS], { color: ink.theory, width: 2 });
          const n = Math.round(MONTHS * phase(t, 0, 1));
          p.line(Array.from({ length: n + 1 }, (_, i) => i), run.slice(0, n + 1), { color: ink.random, width: 2.75 });
        },
      }),
    ];
  },
  readouts: ({ months, real }, _, t) => {
    const n = Math.round(MONTHS * t);
    return [
      { label: "Chance in the prices", value: pct(chanceBelow(Q, LINE * F), 1), ink: "theory" },
      { label: "Chance in this world", value: pct(chanceBelow(real, LINE * F), 1), ink: "drift" },
      { label: "Falls so far", value: `${months.subarray(0, n).filter((m) => m < Math.log(LINE)).length} in ${n} months`, ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "From option prices" },
    { mark: "line", ink: "drift", label: "What happens in this world" },
    { mark: "bar", ink: "random", label: "Simulated months" },
  ],
});

export const scenes = { "calls-build-a-distribution": build, "small-errors-large-errors": shake, "whose-probability": whose };
