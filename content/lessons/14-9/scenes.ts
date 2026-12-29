import { chart, range, scene } from "@/lib/engine/scene";
import { drawSurface } from "@/lib/engine/surface";
import { int, num } from "@/lib/format";
import { calmVol, cloud, CLOUD, fadeSlope, far, farCalm, place, SHARE, vol, type Dot, type Jumping } from "./maths";

const calmShare: Jumping = { ...SHARE, sigma: calmVol(SHARE), rate: 0 };
const signed = (v: number, digits = 2) => `${v > 0 ? "+" : ""}${num(v, digits)}`;

/** Two thousand end prices. The bell closes as the time runs out, and the shares that jumped stay out. */
const thrown = scene<{ kind: string; K: number; both: boolean; seed: number }, { dots: Dot[]; share: Jumping }>({
  title: "The cloud shrinks, the thrown ones stay",
  description:
    "Two thousand dots show where a share may stand at expiry, with the price from left to right. Four weeks before expiry they form a wide cloud around 100, and some dots that have jumped lie far to the left. As the days pass the cloud becomes a thin column. There are fewer jumped dots, but those that are left lie as far out as before. Beside this, a line shows what is left of the price of a put 20 percent below. With jumps it falls almost in proportion to the days that are left. Without jumps it drops to zero at once.",
  initial: { kind: "jumps", K: 80, both: false, seed: 4 },
  seconds: 8,
  controls: [
    {
      choice: "kind",
      label: "The share",
      options: [
        { value: "jumps", label: "jumps from time to time" },
        { value: "none", label: "never jumps, same variance" },
      ],
    },
    { slider: "K", label: "Strike of the put", min: 75, max: 97, step: 1, text: (v) => String(v) },
    { toggle: "both", label: "Prices of both shares" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A share jumps about once in two years, typically by about 10% down. A put 20% below the forward price has four weeks to run. Three weeks later the share stands where it stood. How much of the price of the put is left, in percent?",
        min: 0,
        max: 100,
        step: 1,
        start: 50,
        truth: 22,
        format: (v) => `${int(v)}%`,
        why: "A quarter of the time is left, so a quarter of the chance of a jump. And if a jump comes, it goes as far as ever. **The price of this put is a price for jumps, by the day.**",
      },
      caption: "The orange dots have jumped. There are fewer of them each day, but nothing pulls them in.",
    },
    {
      from: 0,
      to: 1,
      params: { kind: "none" },
      predict: {
        question: "Now a share that never jumps. The variance per year is the same as before. How much of the price of this put is left after three weeks?",
        options: ["About 22% again", "About 2%", "Less than a millionth"],
        answer: 2,
        reveal: "In one week a continuous path gets 3% far in a typical case. It has no way to be 20% away.",
      },
      caption: "The whole cloud has closed. A share that moves without gaps needs **time** to get anywhere. A share that jumps does not.",
    },
    {
      from: 0,
      to: 1,
      params: { K: 95, both: true },
      predict: {
        question: "The strike moves up to 95, only 5% below. Both shares are priced side by side. How far apart are the two lines now?",
        options: ["As far as at 80", "They run close together", "They change places"],
        answer: 1,
        reveal: "14% of the price is left with jumps, 10% without.",
      },
      caption: "So near to the forward price, ordinary moves do most of the work, and the jumps hide behind them. What a price says about jumps depends on **how far away and how soon**.",
    },
  ],
  time: { name: "Days left", text: (t) => `${num(28 - 21 * t, 0)} days left` },
  world: ({ kind, seed }) => {
    const share = kind === "jumps" ? SHARE : calmShare;
    return { share, dots: cloud(seed, share, 28 / 365) };
  },
  panels: ({ dots, share }, { K, kind, both }) => {
    const left = (days: number, jumps: boolean) => {
      const f = jumps ? far : farCalm;
      return (100 * f(K, days / 365)) / f(K, 28 / 365);
    };
    const xs = range(0, 21, 84);
    const lines = [true, false].map((jumps) => xs.map((d) => left(28 - d, jumps)));
    const shown = both ? [true, false] : [kind === "jumps"];
    return [
      chart({
        id: "cloud",
        label: "Two thousand possible prices at expiry",
        height: 330,
        span: 7,
        x: { min: 55, max: 130, ticks: [60, 80, 100, 120], label: "Price at expiry (the forward price is 100)" },
        y: { min: 0, max: 1.1, ticks: [], label: "One dot for each of 2,000 futures" },
        margin: { left: 14 },
        draw: (p, t, ink) => {
          const T = (28 - 21 * t) / 365;
          p.rule("x", K, { color: ink.theory, width: 2 });
          for (const dot of dots) {
            const { price, jumped } = place(dot, T, share);
            if (price < 55 || price > 130) continue;
            p.dot(price, dot.row, jumped ? ink.random : ink.drift, jumped ? 3.4 : 1.5);
          }
        },
        over: (p, _, ink) => p.note(`strike ${K}`, K, 1.04, { dx: -7, align: "right", color: ink.theory }),
      }),
      chart({
        id: "left",
        label: "What is left of the price of the put",
        height: 330,
        span: 5,
        scrub: true,
        x: { min: 0, max: 21, ticks: [0, 7, 14, 21], format: (v) => int(28 - v), label: "Days left" },
        y: { min: 0, max: 105, ticks: [0, 25, 50, 75, 100], label: "Price, % of the first day" },
        margin: { left: 36 },
        draw: (p, t, ink) => {
          p.curve((d) => (100 * (28 - d)) / 28, { color: ink.theory, dash: [6, 4], width: 1.75 });
          const count = Math.max(Math.round(84 * t) + 1, 2);
          for (const jumps of shown) {
            p.line(xs, lines[jumps ? 0 : 1], { color: jumps ? ink.random : ink.drift, width: 3, count });
            p.dot(21 * t, left(28 - 21 * t, jumps), jumps ? ink.random : ink.drift, 5.5);
          }
        },
      }),
    ];
  },
  readouts: ({ dots, share }, { K, kind, both }, t) => {
    const T = (28 - 21 * t) / 365;
    let jumped = 0;
    for (const dot of dots) if (place(dot, T, share).jumped) jumped++;
    const f = kind === "jumps" ? far : farCalm;
    const price = 100 * f(K, T);
    const rest = (100 * f(K, T)) / f(K, 28 / 365);
    const words = rest >= 0.05 ? `${num(rest, rest < 1 ? 1 : 0)}%` : "under 0.1%";
    return [
      { label: "Shares that have jumped by expiry", value: `${jumped} of ${int(CLOUD)}`, ink: "random" },
      { label: "Put on 100 units", value: price >= 0.005 ? num(price, 2) : "under 0.01" },
      { label: "Left of the first day's price", value: both ? `${words}, without jumps ${num((100 * farCalm(K, T)) / farCalm(K, 28 / 365), 0)}%` : words },
      { label: "Left of the time", value: `${num((100 * T * 365) / 28, 0)}%`, ink: "theory" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Has jumped, and prices with jumps" },
    { mark: "dot", ink: "drift", label: "Has not, and prices without jumps" },
    { mark: "line", ink: "theory", label: "Strike, and the time that is left" },
  ],
});

const ROWS = 28;
const COLS = 20;
const [LONG, SHORT] = [365, 7];
const daysAt = (f: number) => LONG * (SHORT / LONG) ** f;
const strikes = range(80, 120, COLS);

/** The implied volatilities of a share that jumps, as a sheet over strikes and expiries. */
const sheet = scene<{ rate: number; m: number; sd: number; turn: number }, { z: Float64Array[] }>({
  title: "A sheet that curls up at the front",
  description:
    "A surface of implied volatilities over strikes and expiries, for a share that jumps. At one year it is almost flat. Towards the shortest expiries the edge at the low strikes curls up steeply, and the edge at the high strikes less. Beside it stands a cut through the sheet at the present expiry, the smile. If the jumps go up on average, the other edge rises more. With jumps around zero both rise. Without jumps the sheet is flat.",
  initial: { rate: 0.5, m: -0.1, sd: 0.15, turn: 30 },
  seconds: 8,
  controls: [
    { slider: "rate", label: "Jumps a year", min: 0, max: 2, step: 0.25, text: (v) => num(v, 2) },
    { slider: "m", label: "Average log jump", min: -0.2, max: 0.2, step: 0.05, text: (v) => signed(v) },
    { slider: "sd", label: "Spread of the jumps", min: 0.05, max: 0.2, step: 0.05, text: (v) => num(v, 2) },
    { slider: "turn", label: "Turn the sheet", min: -60, max: 60, step: 5, text: (v) => `${v}°` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The same share: 20% volatility between jumps, one jump in two years. A one-week option at the forward price has an implied volatility of 21%. What is it for a one-week put 10% below?",
        min: 10,
        max: 70,
        step: 0.5,
        start: 21,
        truth: 38.5,
        format: (v) => `${num(v, 1)}%`,
        why: "Its price is almost all for the jumps. To get that price out of small moves alone, the volatility must be enormous. One year before expiry the same strike stands at 23.5%.",
      },
      caption: "Far from expiry the sheet is nearly flat: many small moves and a few jumps add up to something close to a bell curve. **The curl comes with the last weeks.**",
    },
    {
      from: 0,
      to: 1,
      params: { m: 0.1 },
      predict: {
        question: "Now a typical jump goes up by 10% instead of down. Which edge of the sheet curls up more?",
        options: ["The low strikes, as before", "The high strikes", "Both the same"],
        answer: 1,
        reveal: "The sheet shows where the jumps go. A few of them still go down, so the low edge rises a little too.",
      },
      caption: "A smile that leans to one side says which jumps the prices contain: their direction, their size, their number.",
    },
    {
      from: 0,
      to: 1,
      params: { rate: 0 },
      predict: {
        question: "The last setting: no jumps at all. What does the sheet look like?",
        options: ["Flat at 20%", "A little curled at the front", "Flat, but higher than 20%"],
        answer: 0,
        reveal: "This is the world of Black-Scholes, with one volatility for everything.",
      },
      caption: "Every bend of this sheet came from the jumps. In a real market a bend can have other causes as well.",
    },
  ],
  time: { name: "Expiry", text: (t) => `${int(daysAt(t))} days` },
  world: ({ rate, m, sd }) => ({ z: Array.from({ length: ROWS + 1 }, (_, i) => strikes.map((K) => 100 * vol(K, daysAt(i / ROWS) / 365, { sigma: 0.2, rate, m, sd }))) }),
  panels: ({ z }, { turn }) => {
    const top = Math.max(45, 5 * Math.ceil(Math.max(...z.map((r) => Math.max(...r))) / 5));
    return [
      {
        id: "sheet",
        label: "Implied volatility over strikes and expiries",
        height: 350,
        span: 7,
        draw: (p, t) => drawSurface(p, { z, zMin: 15, zMax: top, xLabel: "strike", yLabel: "expiry", zLabel: "implied volatility, %", xEnds: ["80", "120"], yEnds: ["1 year", "1 week"], turn, shown: Math.max(t, 1 / ROWS), color: p.ink.random }),
      },
      chart({
        id: "cut",
        label: "The smile at this expiry",
        height: 350,
        span: 5,
        x: { min: 80, max: 120, ticks: [80, 90, 100, 110, 120], label: "Strike (the forward price is 100)" },
        y: { min: 15, max: top, label: "Implied volatility, %", format: int },
        draw: (p, t, ink) => {
          p.line(strikes, z[0], { color: ink.ink, width: 1.5 });
          p.line(strikes, z[Math.round(t * ROWS)], { color: ink.random, width: 3 });
          p.rule("y", 20, { color: ink.drift, width: 1.75 });
        },
      }),
    ];
  },
  readouts: ({ z }, _, t) => {
    const row = z[Math.round(t * ROWS)];
    return [
      { label: "10% below the forward", value: `${num(row[COLS / 4], 1)}%`, ink: "random" },
      { label: "At the forward", value: `${num(row[COLS / 2], 1)}%` },
      { label: "10% above", value: `${num(row[(3 * COLS) / 4], 1)}%` },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Implied volatility at this expiry" },
    { mark: "line", ink: "ink", label: "At one year" },
    { mark: "line", ink: "drift", label: "Volatility between jumps" },
  ],
});

const LAST = 2;
const daysLeft = (t: number) => LONG * (LAST / LONG) ** t;
/** The moment at which seven days are left. */
const WEEK = Math.log(LONG / 7) / Math.log(LONG / LAST);
interface Fade {
  days: Float64Array;
  lines: { jumps: boolean; level: Float64Array; slope: Float64Array }[];
  forward: Float64Array;
}
const twoWays = scene<{ kind: string; below: number }, Fade>({
  title: "Two ways to fade",
  description:
    "The price of a put divided by the time left, against the time left, both on logarithmic axes. Coming from one year, the line of the share with jumps bends and then runs level towards expiry. The line of a share without jumps falls ever more steeply. A second chart shows the slopes of the lines: the first goes to zero, the second grows without limit. For a strike only three percent below the forward price the two lines are almost the same until a week before expiry, and part only in the last days.",
  initial: { kind: "jumps", below: 20 },
  seconds: 8,
  controls: [
    {
      choice: "kind",
      label: "The share",
      options: [
        { value: "jumps", label: "jumps from time to time" },
        { value: "none", label: "never jumps, same variance" },
        { value: "both", label: "both" },
      ],
    },
    { slider: "below", label: "Strike below the forward price", min: 2, max: 25, step: 1, text: (v) => `${v}%` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Suppose the price of an option is proportional to the time left: half the time, half the price. The chart shows the price divided by the time left, against the time left. Both axes are logarithmic. How steep is the line?",
        min: -1,
        max: 2,
        step: 0.1,
        start: 1,
        truth: 0,
        format: (v) => num(v, 1),
        why: "Price divided by time is then the same number at every moment. The division is there to make this case easy to see: **level means proportional to time**.",
      },
      caption: "Read it from right to left, towards expiry. For a put 20% below, the line of the share with jumps becomes level.",
    },
    {
      from: 0,
      to: 1,
      params: { kind: "none" },
      predict: {
        question: "The same put on a share without jumps. What does its line do as expiry comes closer?",
        options: ["It becomes level too, only lower", "It falls, steeper and steeper", "It falls at a steady slope"],
        answer: 1,
        reveal: "At one week the slope is about 24, and at two days about 81.",
      },
      caption: "The price disappears much faster than the time. The slope on the right leaves the chart.",
    },
    {
      from: 0,
      to: WEEK,
      params: { kind: "both", below: 3 },
      predict: {
        question: "Now a strike only 3% below, and both shares. One week before expiry, can the slope tell you which share jumps?",
        options: ["Yes, as clearly as before", "Yes, but the other way round", "No, the slopes are almost equal"],
        answer: 2,
        reveal: "0.38 with jumps and 0.36 without.",
      },
      caption: "One week before expiry, 3% is less than one typical move of this share. Both lines still do what ordinary moves tell them to do.",
    },
    { from: WEEK, to: 1, params: { kind: "both", below: 3 }, caption: "In the last days 3% has become far. Now the lines part: with jumps the slope turns back towards 0, without them it climbs. **The rule is about the limit. How close you have to be depends on the strike.**" },
  ],
  time: { name: "Time left", text: (t) => `${num(daysLeft(t), t > 0.75 ? 1 : 0)} days` },
  world: ({ kind, below }) => {
    const days = range(0, 1, 160).map(daysLeft);
    const K = 100 - below;
    const kinds = kind === "both" ? [true, false] : [kind === "jumps"];
    return {
      days,
      lines: kinds.map((jumps) => {
        const f = (T: number) => Math.max((jumps ? far : farCalm)(K, T), 1e-300);
        return { jumps, level: days.map((d) => Math.max(Math.log10(f(d / 365) / (d / 365)), -9)), slope: days.map((d) => Math.min(fadeSlope(f, d / 365), 99)) };
      }),
      forward: days.map((d) => Math.log10((kinds[0] ? far : farCalm)(100, d / 365) / (d / 365))),
    };
  },
  panels: ({ days, lines, forward }, { below }) => {
    const x = { min: LAST, max: LONG, log: true, ticks: [2, 7, 30, 91, 365], format: int, label: "Days left" };
    const color = (jumps: boolean, ink: { random: string; drift: string }) => (jumps ? ink.random : ink.drift);
    return [
      chart({
        id: "fade",
        label: "Price divided by the time left",
        height: 340,
        span: 7,
        x,
        y: { min: below > 8 ? -4 : -1, max: 2.6, ticks: below > 8 ? [-4, -2, 0, 2] : [-1, 0, 1, 2], format: (v) => (v < 0 ? `1/${int(10 ** -v)}` : int(10 ** v)), label: "Price ÷ years left" },
        margin: { left: 56 },
        draw: (p, t, ink) => {
          const count = Math.max(Math.round(160 * t) + 1, 2);
          p.line(days, forward, { color: ink.ink, width: 1.5, dash: [6, 4], count });
          for (const { jumps, level } of lines) p.line(days, level, { color: color(jumps, ink), width: 3, count });
          const i = Math.round(160 * t);
          for (const { jumps, level } of lines) p.dot(days[i], level[i], color(jumps, ink), 5);
        },
      }),
      chart({
        id: "slope",
        label: "How steep the lines are",
        height: 340,
        span: 5,
        x,
        y: { min: -1, max: 6, ticks: [0, 2, 4, 6], format: int, label: "Slope" },
        margin: { left: 26 },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.theory, width: 2 });
          const count = Math.max(Math.round(160 * t) + 1, 2);
          for (const { jumps, slope } of lines) p.line(days, slope, { color: color(jumps, ink), width: 3, count });
          const i = Math.round(160 * t);
          for (const { jumps, slope } of lines) if (slope[i] < 6) p.dot(days[i], slope[i], color(jumps, ink), 5);
        },
      }),
    ];
  },
  readouts: ({ lines }, { below }, t) => {
    const at = (jumps: boolean) => {
      if (!lines.some((l) => l.jumps === jumps)) return "not shown";
      const slope = fadeSlope((T) => Math.max((jumps ? far : farCalm)(100 - below, T), 1e-300), daysLeft(t) / 365);
      return slope >= 99 ? "over 99" : num(slope, 2);
    };
    return [
      { label: "Slope with jumps", value: at(true), ink: "random" },
      { label: "Slope without jumps", value: at(false), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Share with jumps" },
    { mark: "line", ink: "drift", label: "Share without jumps" },
    { mark: "dash", ink: "ink", label: "Strike at the forward price" },
    { mark: "line", ink: "theory", label: "Price proportional to time" },
  ],
});

export const scenes = { "thrown-ones-stay": thrown, "sheet-curls-up": sheet, "two-ways-to-fade": twoWays };
