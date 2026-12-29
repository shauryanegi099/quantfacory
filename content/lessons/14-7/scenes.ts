import { chart, range, scene } from "@/lib/engine/scene";
import { drawSurface } from "@/lib/engine/surface";
import { int, num } from "@/lib/format";
import { averageVariance, futures, jumpVol, price, SHARE, smileOf, TWIN } from "./maths";

const signed = (v: number, digits = 1) => `${v > 0 ? "+" : ""}${num(v, digits)}`;

const N = 900;
const FRAMES = 30;
const QUARTER = 0.25;
const cloudStrikes = range(80, 120, 16);
interface Cloud {
  x: Float64Array[];
  v: Float64Array[];
  smile: Float64Array;
  put: number;
  call: number;
}
/** Average volatility of the futures in each strip of price changes, where there are enough of them. */
function averages(change: Float64Array, now: Float64Array) {
  const xs: number[] = [];
  const ys: number[] = [];
  for (let left = -30; left < 30; left += 5) {
    let [sum, count] = [0, 0];
    for (let i = 0; i < change.length; i++)
      if (change[i] >= left && change[i] < left + 5) {
        sum += now[i];
        count++;
      }
    if (count >= 12) {
      xs.push(left + 2.5);
      ys.push(sum / count);
    }
  }
  return [xs, ys];
}
const leaning = scene<{ rho: number; xi: number; seed: number }, Cloud>({
  title: "The cloud that leans",
  description:
    "Nine hundred futures of a share, each a dot. From left to right stands the change of the price, upwards the volatility at that moment. All start at the same point with 20 percent. With a negative correlation the cloud leans: shares that fell have become restless, shares that rose have become calm. Beside it the smile of the implied volatilities for options on the last day tilts in the same way. With correlation zero the cloud stands upright and the smile is a symmetric bowl. With a positive correlation both lean to the other side.",
  initial: { rho: -0.7, xi: 0.6, seed: 3 },
  seconds: 8,
  controls: [
    { slider: "rho", label: "Correlation ρ", min: -0.9, max: 0.9, step: 0.1, text: (v) => signed(v) },
    { slider: "xi", label: "Luck of the variance ξ", min: 0.1, max: 1, step: 0.1, text: (v) => num(v, 1) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A share starts with 20% volatility. The variance moves at random and tends to rise when the price falls: the correlation is −0.7. A three-month put 10% below and a call 10% above the forward price: how many times as much as the call does the put cost?",
        min: 0,
        max: 5,
        step: 0.1,
        start: 1,
        truth: 2.9,
        format: (v) => `${num(v, 1)}×`,
        why: "On the way down the share gets restless, and falls grow long. On the way up it gets calm, and rises stay short. **The put is an option on the restless side.**",
      },
      caption: "Each dot is one future. The cloud leans to the left, and the smile leans with it.",
    },
    {
      from: 0,
      to: 1,
      params: { rho: 0 },
      predict: {
        question: "The correlation is now 0. The variance is as random as before. What does the smile look like?",
        options: ["Flat at 20%", "Higher on both sides", "Tilted as before, only less"],
        answer: 1,
        reveal: "Both far options gain, because some futures become wild. Neither side is favoured.",
      },
      caption: "Random volatility alone bends the smile. **The correlation tilts it.**",
    },
    {
      from: 0,
      to: 1,
      params: { rho: 0.7 },
      predict: {
        question: "Now the volatility tends to rise when the price rises. Which option is the dear one?",
        options: ["The put 10% below", "The call 10% above", "Both cost the same"],
        answer: 1,
        reveal: "The call costs 1.39 and the put 0.27. It is almost the first picture in a mirror.",
      },
      caption: "Look at the average volatility of the shares that fell: it is now lower than where it started.",
    },
    {
      from: 0,
      to: 1,
      params: { xi: 0.1 },
      predict: {
        question: "Back to −0.7, but the variance hardly moves any more: its luck ξ is 0.1 and not 0.6. What is left of the smile?",
        options: ["The same tilt, without the bend", "Almost a flat line", "The same smile, only lower"],
        answer: 1,
        reveal: "The tilt goes with the product of ρ and ξ. A correlation with something that stands still does nothing.",
      },
      caption: "The cloud is flat, and so is the smile. At ξ = 0 this is Black-Scholes.",
    },
  ],
  time: { name: "Days", text: (t) => `${int(91 * t)} days` },
  world: ({ rho, xi, seed }) => {
    const p = { ...SHARE, rho, volOfVol: xi };
    const { x, v } = futures(seed, N, QUARTER, FRAMES, 3, p);
    return {
      x: x.map((row) => row.map((a) => 100 * (Math.exp(a) - 1))),
      v: v.map((row) => row.map((b) => 100 * Math.sqrt(b))),
      smile: smileOf(cloudStrikes, QUARTER, p),
      put: price(90, QUARTER, p),
      call: price(110, QUARTER, p),
    };
  },
  panels: ({ x, v, smile: line }) => [
    chart({
      id: "cloud",
      label: "900 futures: price change and volatility",
      height: 330,
      span: 7,
      x: { min: -35, max: 35, ticks: [-30, -15, 0, 15, 30], format: (a) => signed(a, 0), label: "Price change so far, %" },
      y: { min: 0, max: 60, ticks: [0, 20, 40, 60], format: int, label: "Volatility now, %" },
      margin: { left: 30 },
      draw: (p, t, ink) => {
        p.rule("y", 20, { color: ink.ink, width: 1.25, dash: [5, 4] });
        const f = t * FRAMES;
        const i = Math.min(Math.floor(f), FRAMES - 1);
        const mix = (rows: Float64Array[]) => rows[i].map((a, j) => a + (f - i) * (rows[i + 1][j] - a));
        const [xs, ys] = [mix(x), mix(v)];
        for (let j = 0; j < N; j++) if (Math.abs(xs[j]) < 35 && ys[j] < 60) p.dot(xs[j], ys[j], ink.random, 1.8);
        const [ax, ay] = averages(xs, ys);
        if (t > 0.15) p.line(ax, ay, { color: ink.drift, width: 3.5 });
      },
    }),
    chart({
      id: "smile",
      label: "The smile of options on the last day",
      height: 330,
      span: 5,
      x: { min: 80, max: 120, ticks: [80, 90, 100, 110, 120], label: "Strike (the forward price is 100)" },
      y: { min: 5, max: 35, ticks: [10, 20, 30], format: int, label: "Implied volatility, %" },
      margin: { left: 30 },
      still: (p, ink) => p.rule("y", 20, { color: ink.ink, width: 1.25, dash: [5, 4] }),
      draw: (p, t, ink) => {
        if (t > 0) p.line(cloudStrikes, line, { color: ink.theory, width: 3, count: Math.max(Math.round(t * (cloudStrikes.length - 1)) + 1, 2) });
      },
    }),
  ],
  readouts: ({ x, v, put, call }, _, t) => {
    const f = Math.round(t * FRAMES);
    const average = (keep: (a: number) => boolean) => {
      const chosen = v[f].filter((_, i) => keep(x[f][i]));
      return chosen.length >= 12 ? `${num(chosen.reduce((a, b) => a + b, 0) / chosen.length, 1)}%` : "not yet";
    };
    return [
      { label: "Average volatility after a fall of over 5%", value: average((a) => a < -5), ink: "drift" },
      { label: "After a rise of over 5%", value: average((a) => a > 5), ink: "drift" },
      { label: "Put at 90, call at 110", value: t < 1 ? "not yet" : `${num(put, 2)} and ${num(call, 2)}`, ink: "theory" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "One future" },
    { mark: "line", ink: "drift", label: "Average volatility at this price change" },
    { mark: "line", ink: "theory", label: "Implied volatility" },
    { mark: "dash", ink: "ink", label: "20%" },
  ],
});

const ROWS = 14;
const COLS = 16;
const [LONG, SHORT] = [730, 30];
const daysAt = (f: number) => LONG * (SHORT / LONG) ** f;
const sheetStrikes = range(80, 120, COLS);
const rowDays = range(0, 1, ROWS).map(daysAt);
const knobs = scene<{ now: number; usual: number; kappa: number; xi: number; rho: number; turn: number }, { z: Float64Array[]; average: Float64Array }>({
  title: "Five knobs on one sheet",
  description:
    "A surface of implied volatilities for a share with random variance, over strikes from 80 to 120 and expiries from two years to one month. Five sliders change it. Volatility today moves the short end, the usual volatility the long end. The speed of return decides how fast one becomes the other. The correlation tilts the sheet from the low to the high strikes, and the luck of the variance bends it. A second chart shows the line at the forward price over the expiries, just below the root of the average variance.",
  initial: { now: 20, usual: 30, kappa: 2, xi: 0.6, rho: -0.7, turn: 30 },
  seconds: 7,
  controls: [
    { slider: "now", label: "Volatility today", min: 15, max: 40, step: 1, text: (v) => `${v}%` },
    { slider: "usual", label: "Usual volatility", min: 15, max: 40, step: 1, text: (v) => `${v}%` },
    { slider: "kappa", label: "Speed of return κ", min: 0.5, max: 8, step: 0.5, text: (v) => num(v, 1) },
    { slider: "xi", label: "Luck of the variance ξ", min: 0.1, max: 1, step: 0.1, text: (v) => num(v, 1) },
    { slider: "rho", label: "Correlation ρ", min: -0.9, max: 0.9, step: 0.1, text: (v) => signed(v) },
    { slider: "turn", label: "Turn the sheet", min: -60, max: 60, step: 5, text: (v) => `${v}°` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A share has 20% volatility today. Its usual level is 30%, and the variance is pulled back at the speed 2 a year. What is the implied volatility of a one-year option at the forward price?",
        min: 10,
        max: 40,
        step: 0.5,
        start: 20,
        truth: 24,
        format: (v) => `${num(v, 1)}%`,
        why: "The option feels the **average** over its year. That average has the root 26.2%. The option stands a little lower, because swings of the volatility cost an option at this strike some of its value.",
      },
      caption: "The sheet begins at two years, near the usual level, and comes forward to one month, near the volatility of today.",
    },
    {
      from: 0,
      to: 1,
      params: { kappa: 6 },
      predict: {
        question: "The variance is now pulled back three times as fast. Where does the line at the forward price rise more?",
        options: ["At one month", "At one year", "The same everywhere"],
        answer: 1,
        reveal: "From 24.0% to 27.8% at one year, and from 20.4% to 22.1% at one month.",
      },
      caption: "The long end is also flatter from strike to strike: every surprise in the variance is soon forgotten.",
    },
    {
      from: 0,
      to: 1,
      params: { rho: 0.7 },
      predict: {
        question: "The old speed again. The correlation turns from −0.7 to +0.7. What happens to the line at the forward price?",
        options: ["It falls by several points", "It moves little, while the two edges change places", "It becomes flat over the expiries"],
        answer: 1,
        reveal: "The edges change places. In the middle, the change is about one point at one year.",
      },
      caption: "The knobs do not work alone, but each has a place where you see it best: **ρ in the tilt, ξ in the bend, the other three along the expiries.**",
    },
  ],
  time: { name: "Expiry", text: (t) => `${int(daysAt(t))} days` },
  world: ({ now, usual, kappa, xi, rho }) => {
    const p = { v0: (now / 100) ** 2, theta: (usual / 100) ** 2, kappa, volOfVol: xi, rho };
    return {
      z: Array.from(rowDays, (d) => smileOf(sheetStrikes, d / 365, p)),
      average: rowDays.map((d) => 100 * Math.sqrt(averageVariance(d / 365, p))),
    };
  },
  panels: ({ z, average }, { now, usual, turn }) => {
    const top = Math.max(35, 5 * Math.ceil(Math.max(...z.map((r) => Math.max(...r))) / 5));
    const low = Math.min(10, 5 * Math.floor(Math.min(...z.map((r) => Math.min(...r))) / 5));
    const middle = z.map((r) => r[COLS / 2]);
    return [
      {
        id: "sheet",
        label: "Implied volatility over strikes and expiries",
        height: 350,
        span: 7,
        draw: (p, t) => drawSurface(p, { z, zMin: low, zMax: top, xLabel: "strike", yLabel: "expiry", zLabel: "implied volatility, %", xEnds: ["80", "120"], yEnds: ["2 years", "1 month"], turn, shown: Math.max(t, 1 / ROWS), color: p.ink.random }),
      },
      chart({
        id: "forward",
        label: "At the forward price, over the expiries",
        height: 350,
        span: 5,
        x: { min: SHORT, max: LONG, log: true, ticks: [30, 91, 365, 730], format: int, label: "Days to expiry" },
        y: { min: 10, max: 45, ticks: [10, 20, 30, 40], format: int, label: "Volatility, %" },
        margin: { left: 30 },
        draw: (p, t, ink) => {
          p.rule("y", now, { color: ink.ink, width: 1.25, dash: [5, 4] });
          p.rule("y", usual, { color: ink.drift, width: 1.5 });
          const count = Math.max(Math.round(t * ROWS) + 1, 2);
          p.line(rowDays, average, { color: ink.theory, width: 2, dash: [6, 4], count });
          p.line(rowDays, middle, { color: ink.random, width: 3, count });
        },
      }),
    ];
  },
  readouts: ({ z, average }, _, t) => {
    const i = Math.round(t * ROWS);
    return [
      { label: "Strike 90", value: `${num(z[i][COLS / 4], 1)}%` },
      { label: "At the forward, beside the root of the average variance", value: `${num(z[i][COLS / 2], 1)}%`, ink: "random", theory: `${num(average[i], 1)}%` },
      { label: "Strike 110", value: `${num(z[i][(3 * COLS) / 4], 1)}%` },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Implied volatility" },
    { mark: "line", ink: "theory", label: "Root of the average variance" },
    { mark: "line", ink: "drift", label: "Usual volatility" },
    { mark: "dash", ink: "ink", label: "Volatility today" },
  ],
});

const MOMENTS = 10;
const twinStrikes = range(85, 115, 12);
const left = (t: number) => 91 * (7 / 91) ** t;
const twinDays = range(0, 1, MOMENTS).map(left);
const jumpLines = Array.from(twinDays, (d) => twinStrikes.map((K) => 100 * jumpVol(K, d / 365)));
const between = (rows: Float64Array[], t: number) => {
  const f = t * MOMENTS;
  const i = Math.min(Math.floor(f), MOMENTS - 1);
  return rows[i].map((a, j) => a + (f - i) * (rows[i + 1][j] - a));
};
const twins = scene<{ xi: number; rho: number }, Float64Array[]>({
  title: "Twins for three months",
  description:
    "Two smiles in one chart. One belongs to the share with jumps from lesson 14.9, the other to a share with random variance and no jumps. For options with three months to run the two lines lie almost on top of each other. As the expiry comes closer, the line of the jumping share curls up on both sides, most on the low side. The other line hardly changes. A second chart follows the strike ten percent below: from about 24 percent in both cases, one rises to 38 percent with a week to run and the other to 25.",
  initial: { xi: TWIN.volOfVol, rho: TWIN.rho },
  seconds: 8,
  controls: [
    { slider: "xi", label: "Luck of the variance ξ", min: 0.2, max: 2, step: 0.1, text: (v) => num(v, 1) },
    { slider: "rho", label: "Correlation ρ", min: -0.9, max: 0.9, step: 0.1, text: (v) => signed(v) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Two shares have almost the same smile for three months. One jumps. The other has a random volatility and never jumps. With one week to run, the put 10% below has an implied volatility of 38.5% for the share that jumps. And for the other one?",
        min: 10,
        max: 60,
        step: 0.5,
        start: 38.5,
        truth: 25.3,
        format: (v) => `${num(v, 1)}%`,
        why: "Hardly more than with three months to run. In a week its volatility does not get far from where it stands today, and a price without gaps does not get 10% away.",
      },
      caption: "The three-month prices could not tell the two apart. **The last week can.**",
    },
    {
      from: 0,
      to: 1,
      params: { xi: 1.8 },
      predict: {
        question: "Let the variance be three times as restless. Does the share without jumps now get to 38.5% in the last week?",
        options: ["Yes, and three months still fits", "Yes, but three months no longer fits", "No, and three months no longer fits"],
        answer: 2,
        reveal: "It reaches 30%, while its three-month smile is now far too deep in the middle.",
      },
      caption: "What it takes in the last week is far too much for the three months. Within this model you cannot have both.",
    },
    {
      from: 0,
      to: 1,
      params: { rho: -0.7 },
      predict: {
        question: "The first setting again, but the correlation is −0.7. What does the line do in the last week?",
        options: ["It curls up on both sides", "It becomes a steeper, almost straight slope", "It becomes flat"],
        answer: 1,
        reveal: "The slope at the forward price stays finite, near ρξ/(4√v₀).",
      },
      caption: "Correlation tilts the line. In the last week a tilt is all it can do.",
    },
  ],
  time: { name: "Time left", text: (t) => `${int(left(t))} days left` },
  world: ({ xi, rho }) => Array.from(twinDays, (d) => smileOf(twinStrikes, d / 365, { ...TWIN, volOfVol: xi, rho })),
  panels: (lines) => [
    chart({
      id: "smiles",
      label: "Two smiles",
      height: 340,
      span: 7,
      x: { min: 85, max: 115, ticks: [85, 90, 95, 100, 105, 110, 115], label: "Strike (the forward price is 100)" },
      y: { min: 10, max: 55, ticks: [10, 20, 30, 40, 50], format: int, label: "Implied volatility, %" },
      margin: { left: 30 },
      draw: (p, t, ink) => {
        p.line(twinStrikes, between(jumpLines, t), { color: ink.random, width: 3 });
        p.line(twinStrikes, between(lines, t), { color: ink.theory, width: 3 });
      },
    }),
    chart({
      id: "ninety",
      label: "The strike 10% below the forward",
      height: 340,
      span: 5,
      x: { min: 7, max: 91, log: true, ticks: [7, 14, 30, 91], format: int, label: "Days left" },
      y: { min: 10, max: 55, ticks: [10, 20, 30, 40, 50], format: int, label: "Implied volatility, %" },
      margin: { left: 30 },
      draw: (p, t, ink) => {
        const count = Math.max(Math.round(t * MOMENTS) + 1, 2);
        for (const [rows, color] of [[jumpLines, ink.random], [lines, ink.theory]] as const) {
          p.line(twinDays, rows.map((r) => r[2]), { color, width: 3, count });
          p.dot(left(Math.round(t * MOMENTS) / MOMENTS), rows[Math.round(t * MOMENTS)][2], color, 5);
        }
      },
    }),
  ],
  readouts: (lines, _, t) => [
    { label: "Strike 90, with jumps", value: `${num(between(jumpLines, t)[2], 1)}%`, ink: "random" },
    { label: "Strike 90, random volatility", value: `${num(between(lines, t)[2], 1)}%`, ink: "theory" },
    { label: "At the forward, both", value: `${num(between(jumpLines, t)[6], 1)}% and ${num(between(lines, t)[6], 1)}%` },
  ],
  legend: [
    { mark: "line", ink: "random", label: "Share with jumps" },
    { mark: "line", ink: "theory", label: "Share with random volatility" },
  ],
});

export const scenes = { "cloud-that-leans": leaning, "five-knobs": knobs, "twins-for-three-months": twins };
