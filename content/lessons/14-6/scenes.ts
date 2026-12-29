import { drawSurface } from "@/lib/engine/surface";
import { chart, phase, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { EXPIRIES, forwardRun, fromQuotes, local, paths, shortImplied, shortLocal, smileOf } from "./maths";

const PLACES = range(80, 115, 140);

const average = scene<{ slope: number }, { place: Float64Array; quote: Float64Array }>({
  title: "An average over the way down",
  description:
    "The teal line gives the volatility of each place: 20 percent at a price of 100, and 25 percent about ten percent lower. The blue line is the implied volatility of options that expire very soon. At 100 the two agree. For lower strikes the blue line climbs only about half as fast, because the implied volatility is an average over all places between 100 and the strike. A shaded area marks the places that enter this average while the strike moves down.",
  initial: { slope: 0.5 },
  seconds: 8,
  controls: [{ slider: "slope", label: "How fast the volatility of the place rises when the price falls", min: 0, max: 0.8, step: 0.1, text: (v) => num(v, 1) }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Options that expire very soon are quoted at **20%** for the strike 100, today's forward price, and at **22.4%** for a strike 10% lower. How high is the volatility of the share when it *stands* at the lower strike?",
        min: 18,
        max: 32,
        step: 0.1,
        start: 22.4,
        truth: 25,
        format: (v) => `${num(v, 1)}%`,
        why: "On the way to the strike the share passes all places in between, and the first of them have only 20%. If the average is 22.4%, the end must be well above it.",
      },
      caption: "Teal is the volatility of the place. Blue is what is quoted for the strike, the average over the shaded part.",
    },
    {
      from: 0,
      to: 1,
      params: { slope: 0.8 },
      predict: {
        question: "Now the volatility of the places rises faster. How does the slope of the blue line near 100 compare with the slope of the teal line?",
        options: ["They are equal near 100", "The blue one is half as steep", "The blue one is twice as steep"],
        answer: 1,
        reveal: "The average of a straight line is its value halfway. So the quote climbs half as fast as the thing it averages.",
      },
      caption: "Half the slope, whatever the slope is. To go from quotes to places, double the slope.",
    },
    { from: 0, to: 1, params: { slope: 0 }, caption: "Without a slope there is one volatility for all places and all strikes. This is the model of lesson 11.1." },
  ],
  time: { name: "Strike", text: (t) => num(100 * Math.exp(-0.1 - 0.1 * (t - 1)), 1) },
  world: ({ slope }) => ({ place: PLACES.map((K) => shortLocal(K, 0.2, -slope)), quote: PLACES.map((K) => shortImplied(K, 0.2, -slope)) }),
  panels: ({ place, quote }, { slope }) => [
    chart({
      id: "lines",
      label: "Volatility of each place, and implied volatility of each strike",
      height: 340,
      x: { min: 84, max: 110, ticks: [85, 90, 95, 100, 105, 110], label: "Price of the share, and strike" },
      y: { min: 0.1, max: 0.34, ticks: [0.1, 0.15, 0.2, 0.25, 0.3], format: (v) => pct(v, 0), label: "Volatility" },
      draw: (p, t, ink) => {
        const K = 100 * Math.exp(-0.1 * t);
        const way = range(K, 100, 40);
        p.band(way, way.map(() => 0.1), way.map((x) => shortLocal(x, 0.2, -slope)), ink.theory, 0.16);
        p.line(PLACES, place, { color: ink.theory, width: 2.5 });
        p.line(PLACES, quote, { color: ink.drift, width: 2.5 });
        p.rule("x", 100, { color: ink.ink3, width: 1.25 });
        p.rule("x", K, { color: ink.ink3, width: 1, dash: [3, 3] });
        p.dot(K, shortLocal(K, 0.2, -slope), ink.theory, 5);
        p.dot(K, shortImplied(K, 0.2, -slope), ink.drift, 5);
      },
      over: (p, _, ink) => p.note("forward price", 100, 0.32, { dx: 6, color: ink.ink2 }),
    }),
  ],
  readouts: (_, { slope }, t) => {
    const K = 100 * Math.exp(-0.1 * t);
    return [
      { label: "Strike", value: num(K, 1) },
      { label: "Quoted: average on the way", value: pct(shortImplied(K, 0.2, -slope), 1), ink: "drift" },
      { label: "Volatility at that place", value: pct(shortLocal(K, 0.2, -slope), 1), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Volatility of the place" },
    { mark: "line", ink: "drift", label: "Implied volatility of the strike" },
    { mark: "band", ink: "theory", label: "Places that enter the average" },
  ],
});

const STRIKES = range(80, 120, 40);
const QUOTED = forwardRun(local, EXPIRIES);

const microscope = scene<{ gap: number; tick: string }, { found: { K: number; vol: number }[]; missing: number[] }>({
  title: "Closer strikes, worse answer",
  description:
    "Left: call prices for half a year against the strike, rounded to a tick. They lie on a smooth curve, and no error can be seen. Right: the local volatility computed from these prices with Dupire's formula, beside the true curve that made the prices. With strikes five apart the points lie close to the curve. With strikes one apart and prices rounded to 0.05, more than half of the points do not exist, because the bend of the prices comes out as zero or negative, and the others are far off.",
  initial: { gap: 5, tick: "0.05" },
  seconds: 7,
  controls: [
    { slider: "gap", label: "Distance between the strikes", min: 1, max: 5, step: 1, text: (v) => num(v, 0) },
    { choice: "tick", label: "Prices rounded to", options: [{ value: "0", label: "not at all" }, { value: "0.01", label: "0.01" }, { value: "0.05", label: "0.05" }] },
  ],
  steps: [
    { from: 0, to: 1, caption: "Prices rounded to 0.05, strikes five apart. Each volatility needs three neighbouring strikes. The points lie close to the true curve." },
    {
      from: 0,
      to: 1,
      params: { gap: 1 },
      predict: {
        question: "Dupire's formula contains derivatives. So we take strikes that are closer together, one apart in place of five, with the same rounding. What happens to the points on the right?",
        options: ["They come closer to the curve", "They stay as they are, only more of them", "Most of them become useless"],
        answer: 2,
        reveal: "The butterfly of three strikes that lie one apart is worth about 0.02. The prices are rounded to 0.05. The rounding is larger than the thing we want to measure.",
      },
      caption: "Crosses at the bottom mark strikes where the bend is zero or negative. **There is no volatility that belongs to these quotes.** On the left you still see nothing wrong.",
    },
    { from: 0, to: 1, params: { gap: 1, tick: "0" }, caption: "The same close strikes without any rounding. The formula is exact. The trouble is not in the mathematics, it is in the last digit of the prices." },
  ],
  time: { name: "Strikes read", text: (t) => `up to ${num(80 + 40 * t, 0)}` },
  world: ({ gap, tick }) => {
    const found: { K: number; vol: number }[] = [];
    const missing: number[] = [];
    for (let K = 80; K <= 120; K += gap) {
      const { variance } = fromQuotes(QUOTED, K, gap, Number(tick));
      if (variance > 0) found.push({ K, vol: Math.sqrt(variance) });
      else missing.push(K);
    }
    return { found, missing };
  },
  panels: ({ found, missing }, { gap, tick }) => [
    chart({
      id: "prices",
      label: "Quoted call prices for half a year",
      height: 330,
      span: 5,
      x: { min: 79, max: 121, ticks: [80, 90, 100, 110, 120], label: "Strike" },
      y: { min: 0, max: 22, label: "Call price" },
      draw: (p, t, ink) => {
        for (let K = 80; K <= 80 + 40 * t + 1e-9; K += gap) {
          const c = QUOTED[1][K];
          p.dot(K, Number(tick) ? Math.round(c / Number(tick)) * Number(tick) : c, ink.drift, gap > 2 ? 4 : 3);
        }
      },
    }),
    chart({
      id: "found",
      label: "Local volatility from these prices, and the truth",
      height: 330,
      span: 7,
      x: { min: 79, max: 121, ticks: [80, 90, 100, 110, 120], label: "Strike" },
      y: { min: 0, max: 0.42, ticks: [0, 0.1, 0.2, 0.3, 0.4], format: (v) => pct(v, 0), label: "Local volatility" },
      draw: (p, t, ink) => {
        const now = 80 + 40 * t + 1e-9;
        p.line(STRIKES, STRIKES.map((K) => local(0.5, K)), { color: ink.theory, width: 2.5 });
        for (const { K, vol } of found) if (K <= now) p.dot(K, Math.min(vol, 0.41), ink.random, gap > 2 ? 5 : 4);
        for (const K of missing)
          if (K <= now) {
            p.line([K - 0.35, K + 0.35], [0.008, 0.032], { color: ink.random, width: 2 });
            p.line([K - 0.35, K + 0.35], [0.032, 0.008], { color: ink.random, width: 2 });
          }
      },
    }),
  ],
  readouts: ({ found, missing }, { gap, tick }, t) => {
    const now = 80 + 40 * t + 1e-9;
    const seen = found.filter((f) => f.K <= now);
    const lost = missing.filter((K) => K <= now).length;
    const miss = seen.length ? Math.sqrt(seen.reduce((a, f) => a + (f.vol - local(0.5, f.K)) ** 2, 0) / seen.length) : 0;
    return [
      { label: "Strikes without any volatility", value: `${lost} of ${seen.length + lost}`, ink: "random" },
      { label: "Typical error of the others", value: `${num(100 * miss, 1)} points`, ink: "random" },
      { label: "Butterfly at 90, three quotes", value: num(fromQuotes(QUOTED, 90, gap, Number(tick)).butterfly, 3), ink: "drift" },
    ];
  },
  legend: [
    { mark: "dot", ink: "drift", label: "Quoted prices" },
    { mark: "line", ink: "theory", label: "The local volatility that made them" },
    { mark: "dot", ink: "random", label: "What Dupire's formula finds" },
    { mark: "cross", ink: "random", label: "No volatility exists" },
  ],
});

const LIFE = 0.25;
const SMILE = range(85, 115, 15);
const STARTS = 10;
/** Date and place axes of the surface: two years, prices from 70 to 130. */
const FLOOR = Array.from(range(75, 125, 30));
const DATES = Array.from(range(0, 2, 24));

const melting = scene<{ seed: number }, { smiles: number[][]; line: Float64Array }>({
  title: "The smile that melts",
  description:
    "Left: the local volatility as a surface over two years and over prices from 75 to 125, with one path of the share running over it. At early dates the surface is steep, high at low prices and low at high prices. At later dates it becomes flat. Right: the smile of three-month options. The blue curve is today's smile and stays. The orange curve is the smile of three-month options that start later, when the share stands at 100 again, as this model sees it. It starts on the blue curve and becomes flatter as the start date moves out to two years.",
  initial: { seed: 11 },
  seconds: 9,
  controls: [{ seed: true }],
  steps: [
    { from: 0, to: 0, caption: "On the left is the whole model: one volatility for each date and each price. On the right is the smile of three-month options today, as steep as the quotes have it." },
    {
      from: 0,
      to: 0.5,
      predict: {
        question: "A year passes, and the share stands at 100 again. What does the three-month smile look like then, in this model?",
        options: ["As today, since nothing has happened to the share", "Flatter", "Steeper"],
        answer: 1,
        reveal: "The volatilities for next year are already written on the surface, and the surface is flat there. The slope from 90 to 110 falls from 3.1 to 1.3 points.",
      },
      caption: "The model fits all options of today. The price for that is a fixed plan for tomorrow, and in this plan the smile melts.",
    },
    { from: 0.5, to: 1, caption: "After two years only a third of the slope is left. Will the market do the same? The options of today cannot tell you. **A perfect fit of today is not a forecast of the smile.**" },
  ],
  time: { name: "Options start in", text: (t) => `${num(24 * t, 0)} months` },
  world: ({ seed }) => {
    const smiles = Array.from({ length: STARTS + 1 }, (_, i) => smileOf(forwardRun(local, [LIFE], (2 * i) / STARTS)[0], LIFE, SMILE));
    return { smiles, line: paths(1, 48, 2, seed)[0] };
  },
  panels: ({ smiles, line }) => {
    const now = (t: number) => {
      const i = Math.min(Math.floor(t * STARTS), STARTS - 1);
      const f = t * STARTS - i;
      return smiles[i].map((v, j) => v + f * (smiles[i + 1][j] - v));
    };
    return [
      {
        id: "surface",
        label: "Local volatility for each date and price, with one path",
        height: 360,
        span: 7,
        draw: (p, t) => {
          const n = Math.max(1, Math.round(48 * t));
          drawSurface(p, {
            z: DATES.map((d) => FLOOR.map((K) => local(d, K))),
            zMin: 0.08,
            zMax: 0.33,
            xLabel: "Price",
            yLabel: "Date",
            zLabel: "Volatility",
            xEnds: ["75", "125"],
            yEnds: ["today", "2 years"],
            turn: 142,
            color: p.ink.theory,
            path: Array.from(line.subarray(0, n + 1), (S, i) => ({ x: Math.min(Math.max((S - 75) / 50, 0), 1), y: i / 48, z: local(i / 24, S) + 0.004 })),
            pathColor: p.ink.random,
          });
        },
      },
      chart({
        id: "smiles",
        label: "Smile of three-month options, today and later",
        height: 360,
        span: 5,
        x: { min: 84, max: 116, ticks: [85, 90, 95, 100, 105, 110, 115], label: "Strike, in % of the price at the start" },
        y: { min: 0.165, max: 0.235, ticks: [0.17, 0.18, 0.19, 0.2, 0.21, 0.22, 0.23], format: (v) => pct(v, 0), label: "Implied volatility" },
        draw: (p, t, ink) => {
          p.line(SMILE, smiles[0], { color: ink.drift, width: 2.5 });
          p.line(SMILE, now(t), { color: ink.random, width: 2.75, dash: t < 0.02 ? [6, 5] : [] });
        },
        over: (p, t, ink) => {
          p.note("today", 86, smiles[0][0], { dx: 6, dy: -4, color: ink.drift });
          if (phase(t, 0.1, 0.2) > 0.5) p.note("later", 86, now(t)[0], { dx: 4, dy: 18, color: ink.random });
        },
      }),
    ];
  },
  readouts: ({ smiles }, _, t) => {
    const slope = (s: number[]) => 100 * (interpolate(s, 90) - interpolate(s, 110));
    const i = Math.min(Math.floor(t * STARTS), STARTS - 1);
    const f = t * STARTS - i;
    return [
      { label: "Slope today, 90 to 110", value: `${num(slope(smiles[0]), 1)} points`, ink: "drift" },
      { label: "Slope at the later start", value: `${num((1 - f) * slope(smiles[i]) + f * slope(smiles[i + 1]), 1)} points`, ink: "random" },
      { label: "Local volatility at 90 then", value: pct(local(2 * t, 90), 1), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Local volatility" },
    { mark: "line", ink: "drift", label: "Three-month smile today" },
    { mark: "line", ink: "random", label: "A path, and the three-month smile that starts later" },
  ],
});
function interpolate(smile: number[], K: number) {
  const x = (K - 85) / 2;
  const i = Math.min(Math.floor(x), smile.length - 2);
  return smile[i] + (x - i) * (smile[i + 1] - smile[i]);
}

export const scenes = { "average-on-the-way-down": average, "closer-strikes-worse-answer": microscope, "smile-that-melts": melting };
