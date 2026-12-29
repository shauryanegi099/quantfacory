import { chart, range, scene } from "@/lib/engine/scene";
import { drawSurface } from "@/lib/engine/surface";
import { int, num } from "@/lib/format";
import { DAYS, deltaAt, forecasts, gammaAt, LINE, LOTS, MONTHS, NIGHTS, putAside, SHORTEST, twoHedgers } from "./maths";

const JOB = 6;
const thousands = (v: number) => `${num(v, 0)},000`;

const nextHundred = scene<{ view: string; start: number; seed: number }, { forecast: Float64Array; aside: Float64Array }>({
  title: "How much of the next hundred is yours?",
  description:
    "On the left, a curve gives the amount to put aside for tax from the next 100 earned, for every forecast of the year's income. It climbs from 0 to 40, and the middle of the climb is at the tax line of 50,000. In January the climb is gentle. As the year passes it grows steeper, and on the last day it is a step. On the right, the amount is followed through the year. For a forecast that stays on the line it is 20 all year. For a forecast 6,000 higher it rises from 28 to 40. When the forecast wanders, the amount moves in small steps for most of the year. In the last days it jumps between 16 and 40.",
  initial: { view: "job", start: 50, seed: 15 },
  seconds: 9,
  controls: [
    {
      choice: "view",
      label: "Show",
      options: [
        { value: "job", label: "with and without the job" },
        { value: "year", label: "a wandering forecast" },
      ],
    },
    { slider: "start", label: "Forecast in January", min: 38, max: 68, step: 2, text: thousands },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "A translator pays no tax on the first 50,000 of a year, and 40% on everything above. In January the forecast for the year is exactly 50,000, and they put aside 20 from the next 100 they earn. Then a job of 6,000 is added to the forecast, and the 20 become 28. The same job comes in ten days before the end of the year instead. What do the 20 become?",
        min: 0,
        max: 60,
        step: 1,
        start: 28,
        truth: 40,
        format: (v) => num(v, 0),
        why: "Ten days before the end, 56,000 is nearly certain to stay above the line. So the next 100 is taxed in full. The same job moves the answer by 8 in January, and by 20 at the end.",
      },
      caption: "The curve on the left says what to put aside, for each forecast. Its height is a **slope**: what one more 100 changes. Through the year the climb gets steeper, and the gap between the two dots grows.",
    },
    {
      from: 0,
      to: 1,
      params: { view: "year" },
      predict: {
        question: "Now the forecast wanders, by a similar amount every week. When will the amount to put aside change the most?",
        options: ["In January, when most is still open", "About equally all year", "In December, if the forecast is still near the line"],
        answer: 2,
        reveal: "In January a new forecast changes little, because the year can still end anywhere. In December the same news decides everything.",
      },
      caption: "The dot moves left and right as in every other month. But in December it moves on a **steep** curve, and the amount jumps up and down.",
    },
    {
      from: 0,
      to: 1,
      params: { view: "year", start: 66 },
      caption: "A forecast far above the line. Now the end of the year is the calmest time: the amount is 40, and no news changes it. **It is the closeness to the line that makes the last weeks nervous**, not the last weeks alone.",
    },
  ],
  time: { name: "Time of the year", text: (t) => (t >= 1 ? "the last day" : `${num(MONTHS * (1 - t), 1)} months left`) },
  world: ({ start, seed }) => {
    const forecast = forecasts(start, seed);
    return { forecast, aside: forecast.map((f, i) => putAside(f, MONTHS * (1 - i / DAYS))) };
  },
  panels: ({ forecast, aside }, { view, start }) => {
    const year = view === "year";
    const months = range(0, MONTHS, DAYS);
    const y = { min: 0, max: 44, ticks: [0, 10, 20, 30, 40] };
    return [
      chart({
        id: "curve",
        label: "What to put aside, for each forecast",
        height: 330,
        span: 6,
        x: { min: 30, max: 80, ticks: [30, 40, 50, 60, 70, 80], label: "Forecast for the year, thousands" },
        y: { ...y, label: "From the next 100, put aside" },
        margin: { left: 30 },
        draw: (p, t, ink) => {
          p.rule("x", LINE, { color: ink.ink3, width: 1.25, dash: [4, 4] });
          for (const m of [12, 6, 3, 1]) if (MONTHS * (1 - t) < m - 0.05) p.curve((x) => putAside(x, m), { color: ink.theory, width: 1.25, alpha: 0.3 });
          p.curve((x) => putAside(x, MONTHS * (1 - t)), { color: ink.theory, width: 3, points: 800 });
        },
        over: (p, t, ink) => {
          const left = MONTHS * (1 - t);
          if (year) {
            const i = Math.round(t * DAYS);
            p.dot(forecast[i], aside[i], ink.random, 6);
            return;
          }
          p.dot(start, putAside(start, left), ink.drift, 6);
          p.dot(start + JOB, putAside(start + JOB, left), ink.random, 6);
        },
      }),
      chart({
        id: "year",
        label: "What to put aside, through the year",
        height: 330,
        span: 6,
        x: { min: 0, max: MONTHS, ticks: [0, 3, 6, 9, 12], label: "Months since the start of the year" },
        y: { ...y, label: "The same amount, through the year" },
        margin: { left: 30 },
        scrub: true,
        draw: (p, t, ink) => {
          const count = Math.round(t * DAYS) + 1;
          if (year) return p.line(months, aside, { color: ink.random, width: 2.25, count });
          p.line(months, months.map((m) => putAside(start, MONTHS - m)), { color: ink.drift, width: 2.5, count });
          p.line(months, months.map((m) => putAside(start + JOB, MONTHS - m)), { color: ink.random, width: 2.5, count });
        },
        over: (p, t, ink) => {
          const i = Math.round(t * DAYS);
          if (year) return p.dot(months[i], aside[i], ink.random, 5);
          p.dot(MONTHS * t, putAside(start, MONTHS * (1 - t)), ink.drift, 5);
          p.dot(MONTHS * t, putAside(start + JOB, MONTHS * (1 - t)), ink.random, 5);
        },
      }),
    ];
  },
  readouts: ({ forecast, aside }, { view, start }, t) => {
    const i = Math.round(t * DAYS);
    const left = MONTHS * (1 - t);
    if (view === "year")
      return [
        { label: "Forecast for the year", value: int(1000 * forecast[i]) },
        { label: "Put aside from the next 100", value: num(aside[i], 1), ink: "random" },
      ];
    return [
      { label: "Without the job", value: num(putAside(start, left), 1), ink: "drift" },
      { label: "With the job", value: num(putAside(start + JOB, left), 1), ink: "random" },
      { label: "The job changes it by", value: num(putAside(start + JOB, left) - putAside(start, left), 1) },
    ];
  },
  legend: ({ view }) => [
    { mark: "line", ink: "theory", label: "Put aside, for each forecast" },
    ...(view === "year" ? [{ mark: "line" as const, ink: "random" as const, label: "This year" }] : [{ mark: "line" as const, ink: "drift" as const, label: "Without the job" }, { mark: "line" as const, ink: "random" as const, label: "With the job" }]),
  ],
});

const FROM = 60;
const UPTO = 140;
const ROWS = 51;
const COLS = 64;
const TOP = 0.15;
/** Time left at a share t of the way from one year to one week. */
const leftAt = (t: number) => 1 - t * (1 - SHORTEST);

const ridge = scene<{ kind: string; at: number; sigma: number; turn: number }, { z: Float64Array[] }>({
  title: "A hill turns into a ridge",
  description:
    "A surface shows the gamma of an option over the share price, from left to right, and the time left, from one year at the back to one week at the front. At the back it is a low, wide hill. Towards the front it draws together at the strike and rises, until a narrow ridge stands there, more than seven times as high. A line on the surface follows one share price. Beside it, the delta at the same moment against the share price: a gentle climb at first, nearly a step at the end.",
  initial: { kind: "call", at: 100, sigma: 20, turn: -36 },
  seconds: 9,
  controls: [
    {
      choice: "kind",
      label: "Option with strike 100",
      options: [
        { value: "call", label: "call" },
        { value: "put", label: "put" },
      ],
    },
    { slider: "at", label: "Share price of the orange line", min: 70, max: 130, step: 5, text: (v) => String(v) },
    { slider: "sigma", label: "Volatility", min: 15, max: 60, step: 5, text: (v) => `${v}%` },
    { slider: "turn", label: "Turn the picture", min: -60, max: 60, step: 4, text: (v) => `${v}°` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You sold 1,000 calls with a strike of 100 and hold the right number of shares. The share rises from 100 to 101. With one year to go you must buy 18 more shares. How many must you buy if the calls expire in one week?",
        min: 0,
        max: 300,
        step: 1,
        start: 18,
        truth: 139,
        format: (v) => num(v, 0),
        why: "In a week the share moves by about 3 and not by 20. A step of 1 is a large part of that, so it changes much of what is still open.",
      },
      caption: "The surface grows from one year left, at the back, to one week left, at the front. Its height is the **gamma**: how much the delta changes when the share moves by 1.",
    },
    {
      from: 0,
      to: 1,
      params: { at: 110 },
      predict: {
        question: "Now follow a share price of 110, ten above the strike. What does the gamma do as expiry comes closer?",
        options: ["It rises all the way, as at 100", "It rises first, and then falls to nothing", "It falls all the time"],
        answer: 1,
        reveal: "The hill gets higher and narrower. At 110 you are first lifted by it, and then left outside.",
      },
      caption: "From 0.013 it rises to about 0.019 with three months left, and one week before expiry it is almost zero. The call will nearly surely pay, and one share for each call is right whatever happens next.",
    },
    {
      from: 0,
      to: 1,
      params: { kind: "put" },
      caption: "A put with the same strike and the same expiry. The curve on the right has moved down by exactly 1, so it runs from −1 to 0. **Its shape is the same, and so is the whole surface.** Call and put have one gamma.",
    },
    {
      from: 0,
      to: 1,
      params: { sigma: 40 },
      caption: "Twice the volatility. The ridge is half as high at the front and twice as wide. Before a wild share, one step of 1 means less.",
    },
  ],
  time: { name: "Time left", text: (t) => (t >= 0.995 ? "1 week" : `${num(12 * leftAt(t), 1)} months`) },
  world: ({ sigma }) => ({ z: Array.from({ length: ROWS + 1 }, (_, i) => range(FROM, UPTO, COLS).map((s) => gammaAt(s, leftAt(i / ROWS), sigma / 100))) }),
  panels: ({ z }, { kind, at, sigma, turn }) => {
    const put = kind === "put";
    const delta = (s: number, t: number) => deltaAt(s, leftAt(t), sigma / 100, put ? "put" : "call");
    return [
      {
        id: "surface",
        label: "Gamma over share price and time left",
        height: 350,
        span: 7,
        draw: (p, t) =>
          drawSurface(p, {
            z,
            zMin: 0,
            zMax: TOP,
            xLabel: "Share price",
            yLabel: "Time left",
            zLabel: "Gamma",
            xEnds: [String(FROM), String(UPTO)],
            yEnds: ["1 year", "1 week"],
            turn,
            shown: Math.max(t, 1 / ROWS),
            color: p.ink.drift,
            path: Array.from(range(0, Math.max(Math.round(t * ROWS), 1) / ROWS, 80), (y) => ({ x: (at - FROM) / (UPTO - FROM), y, z: gammaAt(at, leftAt(y), sigma / 100) })),
            pathColor: p.ink.random,
          }),
      },
      chart({
        id: "delta",
        label: "The delta at the front edge",
        height: 350,
        span: 5,
        x: { min: FROM, max: UPTO, ticks: [60, 80, 100, 120, 140], label: "Share price" },
        y: { min: put ? -1.06 : -0.06, max: put ? 0.06 : 1.06, ticks: put ? [-1, -0.5, 0] : [0, 0.5, 1], label: "Delta at the front edge", format: (v) => num(v, 1) },
        margin: { left: 34 },
        draw: (p, t, ink) => {
          if (t > 0.02) p.curve((s) => delta(s, 0), { color: ink.drift, width: 1.5, alpha: 0.45, dash: [5, 4] });
          p.curve((s) => delta(s, t), { color: ink.drift, width: 3, points: 480 });
        },
        over: (p, t, ink) => p.dot(at, delta(at, t), ink.random, 6),
      }),
    ];
  },
  readouts: (_, { kind, at, sigma }, t) => {
    const d = (s: number) => deltaAt(s, leftAt(t), sigma / 100, kind === "put" ? "put" : "call");
    return [
      { label: `Delta at ${at}`, value: num(d(at), 3), ink: "random" },
      { label: `Gamma at ${at}`, value: num(gammaAt(at, leftAt(t), sigma / 100), 4), ink: "drift" },
      { label: `Shares to buy for 1,000 options, from ${at} to ${at + 1}`, value: num(1000 * (d(at + 1) - d(at)), 0) },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Gamma, and delta now" },
    { mark: "dash", ink: "drift", label: "Delta one year before" },
    { mark: "line", ink: "random", label: "One share price" },
  ],
});

type Pair = ReturnType<typeof twoHedgers>;
const night = (t: number) => Math.min(Math.round(t * NIGHTS), NIGHTS);

const nervous = scene<{ end: number; seed: number }, Pair>({
  title: "Two hedgers, one share",
  description:
    "On the left, the price of a share over thirteen weeks. It wanders around the strike of 100. On the right, the number of shares that two people hold against 1,000 calls each. The calls of one of them expire in a year, and their line moves gently. The calls of the other expire after thirteen weeks. Their line moves gently at first, and in the last two weeks it runs up and down between about 100 and 900 shares. If the share ends far from the strike, that line comes to rest at 1,000 or at 0.",
  initial: { end: 100, seed: 317 },
  seconds: 12,
  controls: [
    { slider: "end", label: "Where the share ends", min: 85, max: 115, step: 5, text: (v) => String(v) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Two people sold 1,000 calls each, with the same strike of 100, on the same share. Each evening both hold the right number of shares. The first one's calls expire in a year. In these thirteen weeks they buy and sell 1,430 shares. The second one's calls expire at the end of the thirteen weeks. How many shares do they buy and sell?",
        min: 0,
        max: 8000,
        step: 10,
        start: 1430,
        truth: 4180,
        format: (v) => num(v, 0),
        why: "Nearly three times as many, on the same path. (The first purchase is not counted, for either of them.) And 1,793 of these shares fall into the last ten trading days. We picked a path that crosses the strike often at the end. On others the last days count less.",
      },
      caption: "In the first weeks the two lines move alike. In the last two the share crosses the strike again and again, and the short calls have only days left. **Every small move of the share turns their hedge around.**",
    },
    {
      from: 0,
      to: 1,
      params: { end: 115 },
      predict: {
        question: "Now the share moves away from the strike and ends at 115. Who trades more in the last two weeks?",
        options: ["The one whose calls expire now", "The one whose calls expire in a year", "Both trade the same"],
        answer: 1,
        reveal: "The short calls will nearly surely pay. Their hedge is 1,000 shares and stays there. The long calls are still open, and their hedge keeps moving.",
      },
      caption: "The orange line comes to rest at 1,000. Time alone does not make a hedge nervous. **Little time and a price near the strike** do.",
    },
    { from: 0, to: 1, params: { end: 85 }, caption: "The share falls to 85. The short calls will nearly surely pay nothing, and nearly all shares have been sold weeks before expiry." },
  ],
  time: { name: "Time", text: (t) => `trading day ${night(t)} of ${NIGHTS}` },
  world: ({ end, seed }) => twoHedgers(end, seed),
  panels: ({ S, short, long }) => {
    const days = range(0, NIGHTS, NIGHTS);
    const x = { min: 0, max: NIGHTS, ticks: [0, 20, 40, 60], label: "Trading days" };
    const [low, high] = [Math.min(...S, 95), Math.max(...S, 105)];
    return [
      chart({
        id: "share",
        label: "The share",
        height: 320,
        span: 6,
        x,
        y: { min: low - 2, max: high + 2, label: "Share price" },
        margin: { left: 34 },
        scrub: true,
        draw: (p, t, ink) => {
          p.rule("y", 100, { color: ink.ink3, width: 1.25, dash: [4, 4] });
          p.line(days, S, { color: ink.ink2, width: 2.25, count: night(t) + 1 });
        },
        over: (p, t, ink) => {
          p.dot(night(t), S[night(t)], ink.ink2, 5);
        },
      }),
      chart({
        id: "held",
        label: "Shares held against 1,000 calls",
        height: 320,
        span: 6,
        x,
        y: { min: 0, max: 1040, ticks: [0, 250, 500, 750, 1000], label: "Shares held against 1,000 calls", format: (v) => num(v, 0) },
        margin: { left: 42 },
        scrub: true,
        draw: (p, t, ink) => {
          p.line(days, long.held, { color: ink.drift, width: 2.5, count: night(t) + 1 });
          p.line(days, short.held, { color: ink.random, width: 2.5, count: night(t) + 1 });
        },
        over: (p, t, ink) => {
          p.dot(night(t), long.held[night(t)], ink.drift, 5);
          p.dot(night(t), short.held[night(t)], ink.random, 5);
        },
      }),
    ];
  },
  readouts: ({ S, short, long }, _, t) => {
    const i = night(t);
    return [
      { label: "Share price", value: num(S[i], 1) },
      { label: "Bought and sold, calls of one year", value: int(long.traded[i]), ink: "drift" },
      { label: "Bought and sold, calls of 13 weeks", value: int(short.traded[i]), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: `${num(LOTS, 0)} calls that expire in a year` },
    { mark: "line", ink: "random", label: `${num(LOTS, 0)} calls that expire on day ${NIGHTS}` },
    { mark: "dash", ink: "ink", label: "Strike" },
  ],
});

export const scenes = { "next-hundred": nextHundred, "gamma-ridge": ridge, "two-hedgers": nervous };
