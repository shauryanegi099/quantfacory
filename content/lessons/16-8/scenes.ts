import { chart, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { DAYS, FINE, lift, MANY, period, perSkier, PRICE, RATES, season, spreadOf, START, STEPS, worlds, YEARS } from "./maths";

const LAST = 0.8;

/** The same days, averaged in two ways. */
const pass = scene<{ link: number; seed: number }, ReturnType<typeof season>>({
  title: "Per day or per skier",
  description:
    "Three hundred days at a ski lift. Each dot is a day, with the number of skiers to the right and the price of a ticket upwards. At first the two have nothing to do with each other, and the average price per day and per skier is the same, 40. Then busy days become dear days. The average per day stays at 40, and the average per skier rises to 44.",
  initial: { link: LAST, seed: 1 },
  seconds: 7,
  controls: [{ slider: "link", label: "Link at the end, from −1 to 1", min: -0.9, max: 0.9, step: 0.1, text: (v) => num(v, 1) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A lift changes its price from day to day. The average over all days is 40. On busy days the ticket tends to be dearer. What does the average **skier** pay?",
        min: 30,
        max: 50,
        step: 0.5,
        start: 40,
        truth: 44.2,
        format: (v) => num(v, 1),
        why: "The dear days hold more skiers, so they count more. Nobody has changed a single price. Only the weights are different.",
      },
      caption: "The days do not change their number, and the average per day stays at 40. The average per skier climbs, because the dots at the top move to the right.",
    },
    {
      from: 1,
      to: 1,
      params: { link: -0.8 },
      caption: "Turn it round: busy days are cheap. Now the average skier pays 36. **Both averages are right.** They answer different questions, and the difference comes from the link between price and weight.",
    },
    {
      from: 0,
      to: 1,
      predict: {
        question: "A bond is worth more if later interest rates are low. You count a rate in units of such a bond. Which rates get more weight?",
        options: ["The high ones", "The low ones", "All the same"],
        answer: 1,
        reveal: "Futures with low rates hold more bond value, as busy days hold more skiers.",
      },
      caption: "This is what will happen to interest rates in this lesson. A rate is fair in one unit. In another unit its average moves, and the link says by how much.",
    },
  ],
  time: { name: "Link between crowd and price", text: (t, _, { link }) => num(t * link, 2) },
  world: ({ seed }) => season(seed),
  panels: (w, { link }) => [
    chart({
      id: "days",
      label: "Price of a ticket against the number of skiers, one dot for each day",
      height: 340,
      span: 7,
      x: { min: 0, max: 4000, label: "Skiers on that day" },
      y: { min: 0, max: 90, label: "Price of a ticket" },
      draw: (p, t, ink) => {
        const { skiers, price, perDay, perHead } = lift(w, t * link);
        const { ctx } = p.p;
        ctx.save();
        ctx.fillStyle = ink.random;
        ctx.globalAlpha = 0.45;
        for (let i = 0; i < DAYS; i++) {
          ctx.beginPath();
          ctx.arc(p.x(skiers[i]), p.y(price[i]), 1 + Math.sqrt(skiers[i]) / 14, 0, 7);
          ctx.fill();
        }
        ctx.restore();
        p.rule("y", perDay, { color: ink.drift, dash: [6, 4], width: 2 });
        p.rule("y", perHead, { color: ink.theory, dash: [], width: 2 });
      },
    }),
    chart({
      id: "averages",
      label: "The two averages against the link",
      height: 340,
      span: 5,
      x: { min: -1, max: 1, label: "Link between crowd and price" },
      y: { min: 30, max: 50, label: "Average price" },
      draw: (p, t, ink) => {
        const x = range(0, t * link, 40);
        p.line([-1, 1], [PRICE, PRICE], { color: ink.drift, dash: [6, 4], width: 2 });
        p.line(
          x,
          x.map((r) => lift(w, r).perHead),
          { color: ink.theory, width: 2.5 },
        );
      },
      over: (p, t, ink) => {
        p.dot(t * link, lift(w, t * link).perHead, ink.theory);
        p.dot(t * link, PRICE, ink.drift);
      },
    }),
  ],
  readouts: (w, { link }, t) => {
    const { perDay, perHead } = lift(w, t * link);
    return [
      { label: "Average per day", value: num(perDay, 1), theory: num(PRICE, 1), ink: "drift" },
      { label: "Average per skier", value: num(perHead, 1), theory: num(perSkier(t * link), 1), ink: "theory" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "One day, larger with more skiers" },
    { mark: "dash", ink: "drift", label: "Average per day" },
    { mark: "line", ink: "theory", label: "Average per skier" },
  ],
});

const NUMBERS = Array.from({ length: RATES }, (_, i) => i + 1);

/** Ten rates under one measure: averages on the left, prices on the right. */
const ten = scene<{ unit: number; drift: string; beta: number; seed: number }, ReturnType<typeof worlds>>({
  title: "Ten rates, one of them at home",
  description:
    "Ten forward rates for the years 6 to 15, all at 5 percent today, move for five years. On the left stand their averages over two thousand futures, counted in the bond that ends with the rate marked by a vertical line. That rate keeps its average. Rates that end earlier drift down, later ones drift up. On the right, ten contracts that are worth nothing today: they stay at zero with these drifts, and without the drifts they show a gain that does not exist.",
  initial: { unit: RATES, drift: "fair", beta: 0, seed: 5 },
  seconds: 8,
  controls: [
    { slider: "unit", label: "Counted in the bond that ends with rate", min: 0, max: RATES, step: 1, text: (v) => (v ? int(v) : "0, the first bond") },
    { choice: "drift", label: "Drift", options: [{ value: "fair", label: "from the theorem" }, { value: "none", label: "none" }] },
    { slider: "beta", label: "Correlation falls with the distance", min: 0, max: 0.3, step: 0.05, text: (v) => num(v, 2) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Ten yearly rates stand at 5%, each with a volatility of 25%. We count everything in the **last** bond, in which the last rate is a fair game. After five years, what is the average of the first rate?",
        min: 3.5,
        max: 6.5,
        step: 0.05,
        start: 5,
        truth: 4.31,
        format: (v) => `${num(v, 2)}%`,
        why: "Futures with low rates hold more value of the last bond, so they weigh more. Nine rates lie between the first one and this bond, and each pulls a little.",
      },
      caption: "On the left, only rate 10 keeps its average. The others sink, the first one most. On the right, all ten contracts keep the price zero.",
    },
    {
      from: 0,
      to: 1,
      params: { drift: "none" },
      caption: "Each rate is a fair game in **its own** bond, so why not let all of them keep their average? Because we count in one bond. The contracts on the right now seem to be worth up to 103 basis points. They cost nothing today, so this is an error.",
    },
    {
      from: 0,
      to: 1,
      params: { unit: 0 },
      predict: {
        question: "Now count in the bond that ends when the first rate begins. What happens to the averages?",
        options: ["All ten rise", "All ten fall", "The first stays, the others fall"],
        answer: 0,
        reveal: "All ten end later than this bond. The last rate rises most, to 6.00%.",
      },
      caption: "Other averages, the same prices. Now move the unit through the ten bonds. The rate that ends with the bond is always the one that stays.",
    },
  ],
  time: { name: "Time", text: (t) => `${num(t * YEARS, 1)} years` },
  world: ({ unit, drift, beta, seed }) => worlds(unit, beta, drift === "fair", seed),
  panels: ({ average, value, error }, { unit }) => [
    chart({
      id: "averages",
      label: "Average of each of the ten rates",
      height: 320,
      span: 6,
      x: { min: 0, max: RATES + 0.6, label: "Rate number" },
      y: { min: 0.038, max: 0.066, label: "Average rate", format: (v) => `${num(100 * v, 1)}%` },
      draw: (p, t, ink) => {
        const s = Math.round(t * STEPS);
        p.rule("y", START, { color: ink.drift, dash: [6, 4], width: 1.75 });
        p.rule("x", unit, { color: ink.theory, dash: [], width: 1.5 });
        p.line(
          NUMBERS,
          average.map((a) => a[s]),
          { color: ink.random, width: 1.5 },
        );
      },
      over: (p, t, ink) => average.forEach((a, i) => p.dot(i + 1, a[Math.round(t * STEPS)], ink.random)),
    }),
    chart({
      id: "values",
      label: "Value of ten contracts that cost nothing today, in basis points",
      height: 320,
      span: 6,
      x: { min: 0, max: RATES + 0.6, label: "Rate number" },
      y: { min: -90, max: 130, label: "Value today, basis points" },
      draw: (p, t, ink) => {
        const s = Math.round(t * STEPS);
        p.bars(
          NUMBERS.map((i) => i - 0.34),
          0.68,
          value.map((v) => v[s]),
          ink.random,
          { gap: 0 },
        );
        p.rule("y", 0, { color: ink.theory, dash: [], width: 1.5 });
        if (s === STEPS) value.forEach((v, i) => p.line([i + 1, i + 1], [v[s] - 2 * error[i], v[s] + 2 * error[i]], { color: ink.ink, width: 1.25 }));
      },
    }),
  ],
  readouts: ({ average, value }, _, t) => {
    const s = Math.round(t * STEPS);
    return [
      { label: "Average of rate 1", value: `${num(100 * average[0][s], 2)}%`, ink: "random" },
      { label: "Average of rate 10", value: `${num(100 * average[RATES - 1][s], 2)}%`, ink: "random" },
      { label: "Contract on rate 1, basis points", value: num(value[0][s], 1), theory: "0", ink: "random" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Averages over 2,000 futures" },
    { mark: "dash", ink: "drift", label: "Today" },
    { mark: "line", ink: "theory", label: "The bond that we count in, and the right price" },
  ],
});

/** A rate that is fixed at the start against a rate that is known at the end. */
const known = scene<{ begin: number; move: number; seed: number }, ReturnType<typeof period>>({
  title: "Known on the first day, known on the last",
  description:
    "On the left, forty futures of what one year of interest will bring, as far as it is known at each moment. If the rate is fixed on the first day of the year, the lines go flat there. If it is compounded from overnight rates, they keep moving during the year, less and less, until the last day. On the right, the spread of both rates grows with time, and the compounded one ends higher.",
  initial: { begin: 0, move: 1, seed: 19 },
  seconds: 9,
  controls: [
    { slider: "begin", label: "The year of interest begins after", min: 0, max: 3, step: 0.5, text: (v) => `${num(v, 1)} years` },
    { slider: "move", label: "Move of the overnight rate a year", min: 0.5, max: 1.5, step: 0.1, text: (v) => `${num(v, 1)} points` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The overnight rate stands at 4% and moves by 1 point in a typical year. You get the compounded overnight rate of the coming year. How far from 4% will it be in a typical case?",
        min: 0,
        max: 1.5,
        step: 0.02,
        start: 1,
        truth: 0.58,
        format: (v) => `${num(v, 2)} points`,
        why: "A shock in the last month changes only the last month of interest. Counted over the year, a third of the variance is left, and the root of 1/3 is 0.58.",
      },
      caption: "The lines spread quickly at first and slowly at the end. With every day that passes, less of the year is open. A rate fixed on the first day would be known already.",
    },
    {
      from: 0,
      to: 1,
      params: { begin: 1 },
      caption: "Now the year begins in one year. Up to then the two kinds of rate are the same thing. The dashed line is where the fixed rate stops moving. The compounded rate goes on.",
    },
    {
      from: 1,
      to: 1,
      params: { begin: 1 },
      predict: {
        question: "Two options on this year of interest have the same strike of 4%. One uses the rate fixed at the start, the other the compounded rate. Which one is worth more?",
        options: ["The one with the rate fixed at the start", "The one with the compounded rate", "Both the same"],
        answer: 1,
        reveal: "Its rate has more time to move: a spread of 1.15 points and not of 1.00. The option is worth about 15% more.",
      },
      caption: "The extra variance is a third of the length of the period. For a period of three months that begins in one year it is small. For the current period it is everything.",
    },
  ],
  time: { name: "Time", text: (t, w) => `${num(t * w.end, 2)} years` },
  world: ({ begin, move, seed }) => period(begin, 1, move, seed),
  panels: ({ known, first, end, spread, level }, { begin, move }) => {
    const x = range(0, end, FINE);
    const top = 1.6 * move * Math.sqrt(begin + 0.5);
    return [
      chart({
        id: "futures",
        label: "Interest for one year, as far as it is known, in forty futures",
        height: 320,
        span: 7,
        x: { min: 0, max: end, label: "Years" },
        y: { min: level - 4, max: level + 4, label: "Rate for the year, %" },
        draw: (p, t, ink) => {
          const n = Math.round(t * FINE) + 1;
          p.band([begin, end], [level - 4, level - 4], [level + 4, level + 4], ink.ink3, 0.1);
          p.rule("y", level, { color: ink.drift, dash: [6, 4], width: 1.75 });
          for (let k = 0; k < 40; k++) p.line(x, known[k], { color: ink.random, width: 1.1, alpha: 0.5, count: n });
          if (n > first && first > 0)
            for (let k = 0; k < 40; k++) p.line([x[first], x[n - 1]], [known[k][first], known[k][first]], { color: ink.ink, width: 0.9, alpha: 0.45, dash: [3, 3] });
        },
      }),
      chart({
        id: "spread",
        label: "Spread of the two rates against time",
        height: 320,
        span: 5,
        x: { min: 0, max: end, label: "Years" },
        y: { min: 0, max: top, label: "Spread, points" },
        draw: (p, t, ink) => {
          const n = Math.round(t * FINE) + 1;
          p.band([begin, end], [0, 0], [top, top], ink.ink3, 0.1);
          p.line(x, spread, { color: ink.random, width: 2.5, count: n });
          p.curve((s) => spreadOf(s, begin, 1, move).late, { color: ink.theory, dash: [6, 4], width: 1.75, to: t * end });
          p.curve((s) => spreadOf(s, begin, 1, move).early, { color: ink.ink, dash: [3, 3], width: 1.75, to: t * end });
        },
      }),
    ];
  },
  readouts: ({ spread, end }, { begin, move }, t) => {
    const s = spreadOf(t * end, begin, 1, move);
    return [
      { label: "Compounded rate, spread in points", value: num(spread[Math.round(t * FINE)], 2), theory: num(s.late, 2), ink: "random" },
      { label: "Rate fixed at the start, spread in points", value: num(s.early, 2) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: `Compounded rate, spread over ${int(MANY)} futures` },
    { mark: "dash", ink: "ink", label: "Rate fixed at the start" },
    { mark: "dash", ink: "theory", label: "What the formula says" },
    { mark: "band", ink: "ink3", label: "The year of interest" },
  ],
});

export const scenes = { "per-day-or-per-skier": pass, "ten-rates-one-at-home": ten, "known-first-or-last-day": known };
