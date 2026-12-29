import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { black76 } from "@/lib/quant/options";
import { CAP, chase, fits, floor, perPoint, putPrice, QUOTES, SHEET, sheetVol, TICK, VOL } from "./maths";

const FAR = 0.08;
const GRID = Array.from(range(0, FAR, 80));
const TOP = 0.3;

/** One tick, seen through the price curve on the axis of volatility. */
const tickBand = scene<{ days: number; vol: number }, { low: number[]; high: number[]; width: number[] }>({
  title: "One tick, seen from the other axis",
  description:
    "On the left, the price of a put against its volatility, seen through a window that is always 0.40 high. A band one tick high lies around the quote, and it is carried down to the volatility axis. At the forward the curve is so steep that the band becomes a hairline. As the strike moves away from the forward, the curve flattens and the band on the axis grows. On the right, the range of volatilities that fit the quote is drawn against the distance: a line at 6% below and a wide wedge beyond it, which reaches down to zero where the quote shows 0.00.",
  initial: { days: 7, vol: VOL },
  seconds: 11,
  controls: [
    { slider: "days", label: "Days left", min: 2, max: 60, step: 1, text: (v) => `${num(v, 0)} days` },
    { slider: "vol", label: "True volatility", min: 0.08, max: 0.24, step: 0.01, text: (v) => pct(v, 0) },
  ],
  steps: [
    {
      from: 0,
      to: 0.75,
      guess: {
        question: "An index at 25,000, seven days left, volatility 13%. Prices move in steps of 0.05. At the forward, one such step is worth 0.004 points of volatility. How many points of volatility fit the same quote for a put 6% below?",
        min: 0,
        max: 3,
        step: 0.01,
        start: 0.01,
        truth: 1.04,
        format: (v) => `${num(v, 2)} points`,
        why: "The fair price is 0.03 and the screen shows 0.05. Every volatility from 12.8% to 13.8% is shown as 0.05. The step is the same. The **curve** is flat.",
      },
      caption: "The strike moves away from the forward. The window on the left keeps its height, and the curve in it lies down. One tick on the price axis becomes a wide band on the volatility axis.",
    },
    { from: 0.75, to: 1, caption: "Beyond 6% the fair price falls below half a tick, and the screen shows 0.00. Now **every** volatility from 0 up to a limit fits. This quote contains an upper bound and no volatility." },
    { from: 0, to: 1, params: { days: 30 }, caption: "The same strikes with 30 days left. The band is a hairline almost everywhere. It is not the distance alone. It is the distance in typical moves." },
  ],
  time: { name: "Distance", text: (t) => `${num(100 * FAR * t, 1)}% below` },
  world: ({ days, vol }) => {
    const all = GRID.map((b) => fits(b, days, vol));
    return { low: all.map((f) => f.low), high: all.map((f) => Math.min(f.high, 1)), width: all.map((f) => 100 * (f.high - f.low)) };
  },
  panels: ({ low, high }, { days, vol }) => [
    chart({
      id: "window",
      label: "Price of the put against volatility, through a window of fixed height",
      height: 340,
      span: 6,
      x: { min: 0, max: TOP, label: "Volatility", format: (v) => pct(v, 0) },
      y: { min: -4 * TICK, max: 4 * TICK, ticks: [-0.2, -0.1, 0, 0.1, 0.2], label: "Price, distance from the quote", format: (v) => num(v, 1) },
      draw: (p, t, ink) => {
        const f = fits(FAR * t, days, vol);
        p.band([0, TOP], [-TICK / 2, -TICK / 2], [TICK / 2, TICK / 2], ink.random, 0.2);
        p.band([f.low, Math.min(f.high, TOP)], [-4 * TICK, -4 * TICK], [TICK / 2, TICK / 2], ink.random, 0.32);
        p.curve((s) => putPrice(FAR * t, days, Math.max(s, 1e-4)) - f.quote, { color: ink.theory, width: 2.75, points: 500 });
      },
      over: (p, t, ink) => {
        const f = fits(FAR * t, days, vol);
        p.text(`quote ${num(f.quote, 2)}`, p.box.left + 8, p.y(TICK / 2) - 6, { color: ink.random });
      },
    }),
    chart({
      id: "wedge",
      label: "All volatilities that fit the quote, against the distance of the strike",
      height: 340,
      span: 6,
      scrub: true,
      x: { min: 0, max: 100 * FAR, label: "Strike below the forward, %" },
      y: { min: 0, max: TOP, label: "Volatilities that fit", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        const n = Math.max(2, Math.floor(t * 80) + 1);
        const xs = GRID.slice(0, n).map((b) => 100 * b);
        p.band(xs, low.slice(0, n), high.slice(0, n), ink.random, 0.35);
        p.line(xs, low.slice(0, n), { color: ink.random, width: 1.5 });
        p.line(xs, high.slice(0, n), { color: ink.random, width: 1.5 });
        p.rule("y", vol, { color: ink.theory });
      },
    }),
  ],
  readouts: (_, { days, vol }, t) => {
    const f = fits(FAR * t, days, vol);
    return [
      { label: "Fair price, and the quote", value: `${num(f.fair, f.fair < 1 ? 4 : 2)}, shown as ${num(f.quote, 2)}` },
      { label: "One point of volatility moves the price by", value: num(perPoint(FAR * t, days, vol), perPoint(FAR * t, days, vol) < 1 ? 4 : 2), ink: "theory" },
      { label: "Volatilities that fit", value: f.high - f.low < 0.001 ? `${pct(f.low, 2)} to ${pct(f.high, 2)}` : `${pct(f.low, 1)} to ${pct(f.high, 1)}`, ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Price of the put (left), true volatility (right)" },
    { mark: "band", ink: "random", label: "One tick, and the volatilities that fit it" },
  ],
});

const volOf = (t: number) => 0.005 * (8 / 0.005) ** t;
const STRIKES = Array.from(range(50, 150, 100));

/** The price line of all strikes is lifted from the floor to the cap. What does it touch on the way? */
const sweep = scene<{ years: number }, (number | undefined)[]>({
  title: "Two quotes that no volatility reaches",
  description:
    "A line shows the prices of calls at all strikes for one volatility. The volatility rises from half a percent to 800%, and the line lifts off from the lowest possible price, a bent line, towards the highest possible one, a flat line at 95. Five quotes are marked. Three of them are touched by the rising line, each at one moment, and that moment is their volatility. One quote lies under the bent line and one above the flat line. The line never touches them.",
  initial: { years: 1 },
  seconds: 11,
  controls: [{ slider: "years", label: "Time to expiry", min: 0.25, max: 3, step: 0.25, text: (v) => `${num(v, 2)} years` }],
  steps: [
    {
      from: 0,
      to: 0.6,
      predict: {
        question: "The volatility will rise from nearly 0 to 800%, and the line of prices will rise with it. How many of the five quotes will it touch?",
        options: ["All five", "Four of them", "Three of them"],
        answer: 2,
        reveal: "One quote lies below the starting line, and one lies above the end.",
      },
      caption: "With almost no volatility the line lies on the **floor**, the discounted value of exercising. It rises at every strike and never comes back. When it touches a quote, that is the volatility of the quote.",
    },
    { from: 0.6, to: 1, caption: "However high the volatility, the line stays below the **cap**: 95, the discounted forward. The quote at 97.5 is above it. The quote at strike 90 was under the floor from the start." },
    { from: 0, to: 1, params: { years: 0.25 }, caption: "Three months in place of a year. The same quotes are touched, at volatilities twice as high. The two others are still out of reach. Floor and cap do not depend on the model or on the volatility." },
  ],
  time: { name: "Volatility", text: (t) => pct(volOf(t), volOf(t) < 0.1 ? 1 : 0) },
  world: ({ years }) => QUOTES.map((q) => (q.price > floor(q.K) && q.price < CAP ? sheetVol(q.K, q.price, years) : undefined)),
  panels: (vols, { years }) => [
    chart({
      id: "sweep",
      label: "Prices of calls at all strikes while the volatility rises",
      height: 360,
      span: 12,
      x: { min: 50, max: 150, ticks: [60, 80, 90, 105, 130], label: "Strike" },
      y: { min: 0, max: 105, label: "Price of the call" },
      draw: (p, t, ink) => {
        p.band(STRIKES, STRIKES.map(floor), STRIKES.map(() => CAP), ink.theory, 0.09);
        p.line(STRIKES, STRIKES.map(floor), { color: ink.drift, width: 2 });
        p.line([50, 150], [CAP, CAP], { color: ink.drift, width: 2 });
        p.line(STRIKES, STRIKES.map((K) => black76(SHEET.F, K, years, volOf(t), SHEET.D, "call")), { color: ink.theory, width: 3 });
        for (let i = 1; i <= 3; i++) {
          const ghost = volOf(t) / 1.6 ** i;
          if (ghost > 0.005) p.line(STRIKES, STRIKES.map((K) => black76(SHEET.F, K, years, ghost, SHEET.D, "call")), { color: ink.theory, width: 1, alpha: 0.4 / i });
        }
      },
      over: (p, t, ink) => {
        QUOTES.forEach((q, i) => {
          const v = vols[i];
          const hit = v !== undefined && volOf(t) >= v;
          p.dot(q.K, q.price, hit ? ink.theory : ink.random, 6);
          p.note(hit ? pct(v, 0) : num(q.price, 1), q.K, q.price, { dx: 10, dy: q.price > 90 ? -8 : q.K === 90 ? 14 : -8, color: hit ? ink.theory : ink.random });
        });
        p.note("cap", 150, CAP, { dx: -4, dy: 14, align: "right", color: ink.drift });
        p.note("floor", 52, floor(52), { dx: 4, dy: 22, color: ink.drift });
      },
    }),
  ],
  readouts: (vols, _, t) => [
    { label: "Volatility now", value: pct(volOf(t), volOf(t) < 0.1 ? 1 : 0), ink: "theory" },
    { label: "Quotes touched", value: `${vols.filter((v) => v !== undefined && v <= volOf(t)).length} of 5`, ink: "theory" },
    { label: "Quotes out of reach", value: "2 of 5", ink: "random" },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "Lowest and highest possible price" },
    { mark: "line", ink: "theory", label: "Prices at one volatility" },
    { mark: "dot", ink: "random", label: "Quote not touched" },
    { mark: "dot", ink: "theory", label: "Quote touched, with its volatility" },
  ],
});

const DAYS = [1, 2, 3, 5, 7, 10, 14, 21, 30, 45, 60, 91];
const COLUMNS = Array.from({ length: 25 }, (_, i) => -0.12 + 0.01 * i);
const LIMIT = 30;

/** A solver that follows the slope and has no protection, tried on 300 contracts. */
const trial = scene<{ start: number }, ReturnType<typeof chase>[][]>({
  title: "Three hundred contracts, one solver",
  description:
    "A map of 300 contracts: 25 strikes from left to right, 12 expiries from top to bottom. Every contract has a price that belongs to a volatility of 13%. A solver without protection starts from the same first try everywhere. Cells turn green when it has found the 13%, and orange when a step throws it out to a negative or absurd volatility. The middle turns green at once. In the upper corners, short expiries and distant strikes, it is thrown out on the first step, or it is still creeping after 30 steps.",
  initial: { start: 0.1 },
  seconds: 9,
  controls: [{ slider: "start", label: "First try", min: 0.05, max: 3, step: 0.05, text: (v) => pct(v, 0) }],
  steps: [
    { from: 0, to: 1, caption: "First try: 10%. The answer is 13% in every cell. In the middle it is found in one or two steps. In the corners the price does not react to the volatility at 10%, and the first step leads to **nowhere**." },
    {
      from: 0,
      to: 1,
      params: { start: 0.2 },
      predict: {
        question: "Now the first try is 20%, which is too high instead of too low. What happens in the corners?",
        options: ["The same as before", "Nobody is thrown out, but some are still searching after 30 steps", "Everything is found quickly"],
        answer: 1,
        reveal: "From 20% no step leaves the map. In the far corners the steps go the right way, but they are tiny.",
      },
      caption: "From 20% no cell is thrown out. But with one day left the far cells creep, and the solver stops at its limit of 30 steps **somewhere on the way**. What does it report then?",
    },
    { from: 0, to: 1, params: { start: 3 }, caption: "First try: 300%. Now the **long** expiries fail, which were the easy ones. A first try that works everywhere has to lie next to the answer, which nobody knows beforehand. So a solver needs a promise for the cells in which it fails." },
  ],
  time: { name: "Steps made", text: (t) => int(Math.round(t * LIMIT)) },
  world: ({ start }) => DAYS.map((d) => COLUMNS.map((k) => chase(k, d, start, LIMIT))),
  panels: (map) => [
    {
      id: "map",
      label: "Map of 300 contracts: found, thrown out, or still searching",
      height: 360,
      span: 12,
      draw: (p, t) => {
        const { ctx, w, h, ink } = p;
        const [left, top, bottom] = [46, 22, 40];
        const [cw, ch] = [(w - left - 8) / COLUMNS.length, (h - top - bottom) / DAYS.length];
        const now = t * LIMIT;
        ctx.save();
        ctx.font = `500 12px ${ink.font}`;
        map.forEach((row, i) =>
          row.forEach((cell, j) => {
            const done = cell.outcome !== "creeping" && now >= cell.steps - 1;
            const f = done ? ease(phase(now, cell.steps - 1, cell.steps)) : 0;
            const [x, y] = [left + j * cw, top + i * ch];
            ctx.globalAlpha = 0.14;
            ctx.fillStyle = ink.ink3;
            ctx.fillRect(x + 1, y + 1, cw - 2, ch - 2);
            if (f > 0) {
              // Quick finds are strong, slow ones pale.
              ctx.globalAlpha = f * (cell.outcome === "found" ? 0.35 + 0.6 * (1 - Math.min(cell.steps, 15) / 15) : 0.9);
              ctx.fillStyle = cell.outcome === "found" ? ink.theory : ink.random;
              ctx.fillRect(x + 1, y + 1, cw - 2, ch - 2);
            }
          }),
        );
        ctx.globalAlpha = 1;
        ctx.fillStyle = ink.ink2;
        ctx.textAlign = "right";
        DAYS.forEach((d, i) => {
          if (ch > 14 || i % 2 === 0) ctx.fillText(String(d), left - 8, top + (i + 0.5) * ch + 4);
        });
        ctx.textAlign = "left";
        ctx.fillText("Days left", 2, 12);
        ctx.textAlign = "center";
        for (const j of [0, 6, 12, 18, 24]) ctx.fillText(num(COLUMNS[j], 2), left + (j + 0.5) * cw, h - bottom + 18);
        ctx.textAlign = "right";
        ctx.fillText("Strike, log(K/F)", w - 8, h - 6);
        ctx.restore();
      },
    },
  ],
  readouts: (map, _, t) => {
    const cells = map.flat();
    const now = t * LIMIT;
    const count = (o: "found" | "thrown out") => cells.filter((c) => c.outcome === o && c.steps <= now).length;
    const [found, out] = [count("found"), count("thrown out")];
    return [
      { label: "Found the 13%", value: `${found} of 300`, ink: "theory" },
      { label: "Thrown out", value: int(out), ink: "random" },
      { label: "Still searching", value: int(300 - found - out) },
    ];
  },
  legend: [
    { mark: "band", ink: "theory", label: "Found, pale if it took long" },
    { mark: "bar", ink: "random", label: "Thrown out to an impossible volatility" },
  ],
});

export const scenes = { "one-tick-other-axis": tickBand, "quotes-out-of-reach": sweep, "solver-on-trial": trial };

