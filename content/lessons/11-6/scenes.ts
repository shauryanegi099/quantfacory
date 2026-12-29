import { chart, ease, histogram, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { belowZero, DIFF_PATHS, DIFF_STEPS, differences, forward, inPoints, MARKETS, option, PATH_STEPS, payingShare, TWO_DAYS } from "./maths";

type Paying = ReturnType<typeof payingShare>;

/** The share falls on every dividend day. Its forward price does not notice. */
const twoLines = scene<{ paid: number; r: number; sigma: number; seed: number }, Paying>({
  title: "Two prices with one appointment",
  description:
    "A share price wanders through a year and drops by four on two days, after three and after nine months, when it pays a dividend. A second line, its forward price for the end of the year, moves with it but does not drop on these days. The two lines come closer and meet on the last day. Beside them grows a histogram of the share price at the end of four thousand such years. Its average is the forward price of the first day, 96.9, and not 105.1, which is where the interest alone would have carried it.",
  initial: { paid: 4, r: 0.05, sigma: 0.1, seed: 7 },
  seconds: 9,
  controls: [
    { slider: "paid", label: "Each dividend", min: 0, max: 8, step: 0.5, text: (v) => num(v, 1) },
    { slider: "r", label: "Interest rate", min: 0, max: 0.1, step: 0.005, text: (v) => pct(v, 1) },
    { slider: "sigma", label: "Volatility", min: 0.05, max: 0.4, step: 0.05, text: (v) => pct(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A share stands at 100. It pays a dividend of 4 after three months and another 4 after nine. The interest rate is 5%. Under the pricing measure Q, what is the average share price after a year?",
        min: 85,
        max: 115,
        step: 0.1,
        start: 105.1,
        truth: 96.9,
        format: (v) => num(v, 1),
        why: "Under Q the holder earns 5% on average, **dividends included**. The two dividends with interest are worth 8.2 at the end. So the price alone reaches $105.1 - 8.2 = 96.9$. That is also the forward price of today.",
      },
      caption: "The share falls by 4 on two days that everybody knew. The forward price knew them too, and it does not fall. On the last day the two are the same number.",
    },
    {
      from: 0,
      to: 1,
      params: { paid: 0 },
      predict: {
        question: "Now there are no dividends. Where does the forward price start?",
        options: ["Below the share, as before", "At 100, like the share", "Above the share"],
        answer: 2,
        reveal: "At 105.13. Whoever buys later keeps the interest until then, and gives up nothing for it.",
      },
      caption: "At every moment the gap between the lines is the interest that is still to come. At the end nothing is left to come.",
    },
    {
      from: 0,
      to: 1,
      params: { sigma: 0.2 },
      predict: {
        question: "The dividends are back, and the volatility doubles from 10% to 20%. What happens to the average at the end?",
        options: ["It stays at 96.9", "It rises", "It falls"],
        answer: 0,
        reveal: "The futures spread further apart around the same average.",
      },
      caption: "An option at expiry needs two things from its market: **where the futures are centred, and how wide they spread**. The forward price is the first, and interest and dividends are already inside it.",
    },
  ],
  time: { name: "Months", text: (t) => `${num(12 * t, 1)} months` },
  world: ({ paid, r, sigma, seed }) => payingShare(paid, r, sigma, seed),
  panels: ({ F0, time, fwd, share, ends, average }, { sigma }) => {
    const low = Math.min(...share, ...fwd) - 5;
    const high = Math.max(...share, ...fwd) + 5;
    const [min, max] = [100 * Math.exp(-3.1 * sigma) - 5, 100 * Math.exp(3.1 * sigma)];
    const bins = histogram(ends, min, max, 40);
    const top = Math.max(...bins.density);
    return [
      chart({
        id: "lines",
        label: "The share and its forward price for the end of the year",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], format: (v) => int(12 * v), label: "Months" },
        y: { min: low, max: high, label: "Price", format: int },
        reveal: true,
        still: (p, ink) => {
          for (const at of TWO_DAYS) p.rule("x", at, { color: ink.ink3, width: 1 });
          p.line(time, fwd, { color: ink.drift, width: 2.5 });
          p.line(time, share, { color: ink.random, width: 2.5 });
        },
        over: (p, t, ink) => {
          const i = Math.round(t * PATH_STEPS);
          if (t === 0) return;
          p.dot(time[i], fwd[i], ink.drift);
          p.dot(time[i], share[i], ink.random, 6);
        },
      }),
      chart({
        id: "ends",
        label: "The share price at the end of 4,000 such years",
        height: 330,
        span: 5,
        x: { min, max, ticks: sigma > 0.25 ? [50, 100, 200, 300] : [60, 80, 100, 120, 140, 160].filter((v) => v > min && v < max), label: "Share price after a year", format: int },
        y: { min: 0, max: 1.25 * top, ticks: [], label: "4,000 futures under Q" },
        margin: { left: 14 },
        draw: (p, t, ink) => {
          const grown = ease(phase(t, 0.05, 1));
          p.bars(bins.left, bins.width, bins.density.map((v) => v * grown), ink.random, { alpha: 0.45 });
          if (t > 0.05) p.rule("x", F0, { color: ink.theory, width: 2.5 });
        },
        over: (p, t, ink) => {
          if (t > 0.05) p.note(`average ${num(average, 1)}`, F0, 1.15 * top, { dx: 8, color: ink.theory });
        },
      }),
    ];
  },
  readouts: ({ F0, fwd, share, average }, _, t) => {
    const i = Math.round(t * PATH_STEPS);
    return [
      { label: "Share", value: num(share[i], 2), ink: "random" },
      { label: "Forward price for month 12", value: t > 0 ? num(fwd[i], 2) : "not yet", ink: "drift" },
      { label: "Average share price at the end", value: t > 0.05 ? num(average, 1) : "not yet", theory: t > 0.05 ? num(F0, 1) : undefined, ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "The share" },
    { mark: "line", ink: "drift", label: "Its forward price for month 12" },
    { mark: "line", ink: "theory", label: "The forward price of the first day" },
  ],
});

const DRAWN = 0.3;
interface Market {
  name: string;
  short: string;
  carry: number;
  sigma: number;
  ink: "drift" | "random" | "theory";
}
/** Four calls whose prices look unrelated until the axis is changed. */
const newAxis = scene<{ foreign: number; yield: number; vol: number }, Market[]>({
  title: "Three markets, one curve",
  description:
    "Three curves show the value at expiry of a call with strike 100, for a share without dividends, an index with a dividend yield, and a foreign currency with a high interest rate. Drawn against today's price they lie side by side. Three bars show what the three calls cost when each market stands at 100: they differ a lot. Then the axis slides from today's price to the forward price. The curves move together until they are one, and the three bars reach the same height. If one market has another volatility, its curve does not fall onto the others.",
  initial: { foreign: 9, yield: 3, vol: 20 },
  seconds: 7,
  controls: [
    { slider: "foreign", label: "Interest rate abroad", min: 0, max: 12, step: 0.5, text: (v) => `${num(v, 1)}%` },
    { slider: "yield", label: "Dividend yield of the index", min: 0, max: 8, step: 0.5, text: (v) => `${num(v, 1)}%` },
    { slider: "vol", label: "Volatility of the currency", min: 5, max: 40, step: 1, text: (v) => `${v}%` },
  ],
  steps: [
    {
      from: 0,
      to: DRAWN,
      guess: {
        question: "A one-year call on a share costs 10.45. The share stands at 100, the strike is 100, the volatility is 20%, money costs 5%. Now a call on a foreign currency: also at 100, also with strike 100 and 20% volatility. Abroad, money earns 9%. What does this call cost?",
        min: 0,
        max: 20,
        step: 0.01,
        start: 10.45,
        truth: 5.71,
        format: (v) => num(v, 2),
        why: "Whoever holds the currency earns 9% until expiry, and the holder of the call does not. So the currency is **cheaper for delivery in a year**: 96.08, against 105.13 for the share. The call is an option on that.",
      },
      caption: "The same price today, the same strike, the same volatility, and three different prices. Against today's price there are three curves.",
    },
    {
      from: DRAWN,
      to: 1,
      predict: {
        question: "Now each market is drawn against its own forward price instead of today's price. What will the three curves do?",
        options: ["Keep their distance", "Fall onto each other", "Cross each other"],
        answer: 1,
        reveal: "The forward price is all that the option knows about interest, dividends and foreign rates.",
      },
      caption: "One curve. If each forward price stands at 100, each call costs 7.58. **The three formulas of the books are one formula**, with three ways to work out a forward price.",
    },
    {
      from: DRAWN,
      to: 1,
      params: { vol: 10 },
      predict: {
        question: "The currency now moves by 10% a year and not by 20%. Does its curve still fall onto the others?",
        options: ["Yes, the forward price repairs everything", "No, it ends below them near the strike", "No, it ends above them near the strike"],
        answer: 1,
        reveal: "The forward price holds the average. It does not hold the spread.",
      },
      caption: "Two numbers of the market are left: the forward price and the volatility. For the first there is a quote. For the second there is not.",
    },
  ],
  time: { name: "Axis", text: (t) => (t <= DRAWN ? "today's price" : t >= 1 ? "forward price" : "on the way") },
  world: ({ foreign, yield: q, vol }) => [
    { name: "Share, no dividends", short: "share", carry: MARKETS.r, sigma: MARKETS.sigma, ink: "drift" },
    { name: "Index", short: "index", carry: MARKETS.r - q / 100, sigma: MARKETS.sigma, ink: "theory" },
    { name: "Currency", short: "currency", carry: MARKETS.r - foreign / 100, sigma: vol / 100, ink: "random" },
  ],
  panels: (markets) => {
    const slid = (t: number) => ease(phase(t, DRAWN, 1));
    /** the forward price if the axis shows x */
    const at = (m: Market, x: number, t: number) => forward(x, m.carry * (1 - slid(t)), 0, 1);
    const raw = (F: number, m: Market) => option(F, MARKETS.K, 1, m.sigma, 0);
    const xs = range(70, 130, 120);
    return [
      chart({
        id: "curves",
        label: "Value at expiry of a call with strike 100, for three markets",
        height: 340,
        span: 7,
        x: { min: 70, max: 130, ticks: [70, 85, 100, 115, 130], label: "Today's price, sliding to the forward price" },
        y: { min: 0, max: 38, ticks: [0, 10, 20, 30], label: "Average payoff at expiry" },
        margin: { left: 34 },
        draw: (p, t, ink) => {
          if (t <= 0) return;
          const count = Math.max(Math.round(phase(t, 0, DRAWN * 0.8) * 120) + 1, 2);
          p.rule("x", 100, { color: ink.ink3, width: 1 });
          markets.forEach((m, k) => p.line(xs, xs.map((x) => raw(at(m, x, t), m)), { color: ink[m.ink], width: 5.5 - 1.7 * k, count }));
        },
        over: (p, t, ink) => {
          if (t < DRAWN * 0.8) return;
          for (const m of markets) p.dot(100, raw(at(m, 100, t), m), ink[m.ink], 5);
        },
      }),
      {
        id: "prices",
        label: "Price of each call when its market stands at 100 on the axis",
        height: 340,
        span: 5,
        draw: (p, t) => {
          const { ctx, w, ink } = p;
          ctx.save();
          ctx.textAlign = "left";
          ctx.font = `600 13px ${ink.font}`;
          ctx.fillStyle = ink.ink2;
          ctx.fillText(t < DRAWN + 0.02 ? "Each market stands at 100 today" : t > 0.98 ? "Each forward price is 100" : "From today's price to the forward", 8, 22);
          const show = ease(phase(t, DRAWN * 0.5, DRAWN * 0.95));
          markets.forEach((m, k) => {
            const y = 66 + k * 88;
            const price = Math.exp(-MARKETS.r) * raw(at(m, 100, t), m);
            const wide = ((w - 78) * price) / 20;
            ctx.font = `600 13px ${ink.font}`;
            ctx.fillStyle = ink.ink2;
            ctx.fillText(`Call on the ${m.short}`, 8, y - 9);
            ctx.fillStyle = ink.line;
            ctx.fillRect(8, y, w - 78, 30);
            ctx.fillStyle = ink[m.ink];
            ctx.fillRect(8, y, wide * show, 30);
            if (show > 0.9) {
              ctx.font = `700 15px ${ink.font}`;
              ctx.fillText(num(price, 2), w - 58, y + 21);
            }
          });
          ctx.restore();
        },
      },
    ];
  },
  readouts: (markets, _, t) =>
    markets.map((m) => {
      const F = forward(100, m.carry * (1 - ease(phase(t, DRAWN, 1))), 0, 1);
      return { label: m.name, value: t < DRAWN * 0.95 ? "not yet" : `forward ${num(F, 2)}, call ${num(option(F, MARKETS.K, 1, m.sigma, MARKETS.r), 2)}`, ink: m.ink };
    }),
  legend: [
    { mark: "line", ink: "drift", label: "Share, no dividends" },
    { mark: "line", ink: "theory", label: "Index with a dividend yield" },
    { mark: "line", ink: "random", label: "Foreign currency" },
  ],
});

/** A price difference may be negative. One model allows it. */
const throughZero = scene<{ F: number; move: number; model: string; seed: number }, ReturnType<typeof differences>>({
  title: "A price that may pass zero",
  description:
    "Paths of a price difference start at 3 and move for a year. In the first model they move by points, and about a fifth of them end below zero. The histogram beside them widens evenly to both sides. In the second model they move in percent. They crowd above zero, never touch it, and a few run far up. If the difference starts at 40, the two histograms look almost the same.",
  initial: { F: 3, move: 4, model: "points", seed: 5 },
  seconds: 8,
  controls: [
    {
      choice: "model",
      label: "The moves are",
      options: [
        { value: "points", label: "in points (Bachelier)" },
        { value: "percent", label: "in percent (Black)" },
      ],
    },
    { slider: "F", label: "Price difference today", min: 3, max: 40, step: 1, text: (v) => String(v) },
    { slider: "move", label: "Moves, points a year", min: 1, max: 6, step: 0.5, text: (v) => num(v, 1) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "One fuel costs 3 more than another. The difference moves by about 4 points a year, up or down, with a forward price of 3. In how many of 100 futures is the first fuel the cheaper one after a year?",
        min: 0,
        max: 50,
        step: 1,
        start: 0,
        truth: 23,
        format: (v) => `${int(v)} of 100`,
        why: "Zero is only three quarters of a typical move away. For a share price a line at zero makes sense, because nobody can lose more than the share. For a difference of two prices zero is a number like any other.",
      },
      caption: "The paths pass zero without noticing it. After a year the bell curve has its middle at 3, and 23% of it lies below zero.",
    },
    {
      from: 0,
      to: 1,
      params: { model: "percent" },
      predict: {
        question: "Now the same moves are described in percent, as for a share. The call at the forward costs the same as before. How many paths end below zero?",
        options: ["None", "About as many as before", "More than before"],
        answer: 0,
        reveal: "A path that has lost 90% can only lose a percentage of what is left.",
      },
      caption: "This model says that insurance against a negative difference costs **nothing**. The other model asks 0.50 for it. Both agree on the call at 3, so that price cannot tell you which one you are in.",
    },
    {
      from: 0,
      to: 1,
      params: { F: 40 },
      predict: {
        question: "The difference stands at 40 instead of 3, still moving by 4 points a year. How much do the two models differ now?",
        options: ["As much as before", "Hardly at all", "More than before"],
        answer: 1,
        reveal: "4 points are 10% of 40, and they stay near 10% as long as the price stays near 40.",
      },
      caption: "Switch between the models in **Explore**. Points and percent differ only if the price moves by a large part of itself.",
    },
  ],
  time: { name: "Months", text: (t) => `${num(12 * t, 1)} months` },
  world: ({ F, move, model, seed }) => differences(F, move, model, seed),
  panels: ({ rows, sigma }, { F, move, model }) => {
    const [min, max] = [F - 3.3 * move, F + 4.2 * move];
    const time = range(0, 1, DIFF_STEPS);
    const lines = Array.from({ length: 60 }, (_, k) => Float64Array.from(rows, (row) => row[k]));
    return [
      chart({
        id: "paths",
        label: "Sixty paths of the price difference",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], format: (v) => int(12 * v), label: "Months" },
        y: { min, max, label: "Price difference", format: int },
        reveal: true,
        still: (p, ink) => {
          lines.forEach((path) => p.line(time, path, { color: ink.random, width: 1, alpha: 0.4 }));
          p.rule("y", 0, { color: ink.ink2, width: 2 });
        },
        over: (p, t, ink) => {
          const row = rows[Math.round(t * DIFF_STEPS)];
          for (let k = 0; k < 60; k++) if (row[k] >= min && row[k] <= max) p.dot(Math.round(t * DIFF_STEPS) / DIFF_STEPS, row[k], ink.random, 2);
        },
      }),
      chart({
        id: "spread",
        label: "Where 2,000 paths stand now",
        height: 330,
        span: 5,
        x: { min, max, label: "Price difference", format: int },
        y: { min: 0, max: (model === "points" ? 0.62 : 1.05) / move, ticks: [], label: "Share of the paths" },
        margin: { left: 14 },
        draw: (p, t, ink) => {
          const i = Math.round(t * DIFF_STEPS);
          const h = histogram(rows[i], min, max, 45);
          if (i > 0) p.bars(h.left, h.width, h.density, ink.random, { alpha: 0.5 });
          if (i > 4) {
            const T = i / DIFF_STEPS;
            const s = model === "points" ? move * Math.sqrt(T) : sigma * Math.sqrt(T);
            p.curve((x) => (model === "points" ? normPdf((x - F) / s) / s : x > 0 ? normPdf((Math.log(x / F) + s ** 2 / 2) / s) / (s * x) : 0), { color: ink.theory, width: 2.5, points: 300 });
          }
          if (min < 0) p.rule("x", 0, { color: ink.ink2, width: 2 });
        },
      }),
    ];
  },
  readouts: ({ rows }, { F, move, model }, t) => {
    const row = rows[Math.round(t * DIFF_STEPS)];
    let below = 0;
    for (const v of row) if (v < 0) below++;
    return [
      { label: "Paths below zero", value: t > 0 ? pct(below / DIFF_PATHS, 0) : "not yet", theory: t < 1 ? undefined : model === "points" ? pct(belowZero(F, move), 0) : "0%", ink: "random" },
      { label: "Call at the forward, both models", value: t < 1 ? "at the end" : num(inPoints(F, F, move), 2) },
      { label: "Put with strike 0, this model", value: t < 1 ? "at the end" : num(model === "points" ? inPoints(F, 0, move, 0.05, "put") : 0, 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Paths of the difference" },
    { mark: "line", ink: "theory", label: "Exact curve of the model" },
  ],
});

export const scenes = { "one-appointment": twoLines, "three-markets-one-curve": newAxis, "price-passes-zero": throughZero };
