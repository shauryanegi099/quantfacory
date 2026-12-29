import type { Ink, Plot } from "@/lib/engine/draw";
import { chart, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { BASE, basket, exchange, FOREIGN, plainForward, quantoForward, separate } from "./maths";

const PAIRS = 900;
const [FROM, TO] = [-0.95, 0.95];
const rhoAt = (t: number) => FROM + (TO - FROM) * t;
const RHOS = range(FROM, TO, 38);

interface Cloud {
  a: Float64Array;
  b: Float64Array;
  basket: Float64Array;
  exchange: Float64Array;
}

const cloud = scene<{ s2: number; seed: number }, Cloud>({
  title: "Turn the cloud",
  description:
    "Nine hundred futures of two shares, each a dot, with the first price to the right and the second price upwards. As the correlation goes from minus one to plus one, the cloud turns from a falling band to a rising one. Orange dots are futures in which the average of the two prices is above 100. On the right are three prices against the correlation. Half an option on each share costs 12.34 at every correlation. An option on the average costs less, and its price rises with the correlation. The right to exchange one share for the other falls with it.",
  initial: { s2: 0.3, seed: 4 },
  seconds: 9,
  controls: [{ slider: "s2", label: "Volatility of the second share", min: 0.1, max: 0.4, step: 0.05, text: (v) => pct(v, 0) }, { seed: true }],
  steps: [
    {
      from: 0.7632,
      to: 0.7632,
      guess: {
        question: "Two shares stand at 100, with volatilities of 20% and 30% and a correlation of 0.5. Half a call on each, strike 100, costs **12.34**. What does **one** call on the average of the two prices cost?",
        min: 6,
        max: 15,
        step: 0.1,
        start: 12.3,
        truth: 11.1,
        format: (v) => num(v, 1),
        why: "Two separate options also pay when one share rises and the other falls. The option on the average lets the loss count against the gain.",
      },
      caption: "Orange dots pay, for the option on the average. Look at the dots at the upper left: the second share is far above 100, and the first one takes it back.",
    },
    {
      from: 0,
      to: 1,
      predict: {
        question: "The correlation goes from −0.95 up to 0.95. The price of the call on the average rises. What does the right to exchange the first share for the second do?",
        options: ["It rises too, since both contracts are options", "It falls", "It stays, since the volatilities do not change"],
        answer: 1,
        reveal: "This right pays on the *distance* between the shares. Shares that move together keep a small distance.",
      },
      caption: "The same cloud, two contracts, opposite signs. **Before you ask for the volatility of two assets, ask which way the correlation counts.**",
    },
    { from: 0, to: 1, params: { s2: 0.2 }, caption: "Now both volatilities are 20%. With a correlation close to one the shares are almost twins, and the right to exchange them is worth very little." },
  ],
  time: { name: "Correlation", text: (t) => num(rhoAt(t), 2) },
  world: ({ s2, seed }) => {
    const rng = createRng(seed);
    const p = { ...BASE, s2 };
    return {
      a: Float64Array.from({ length: PAIRS }, () => rng.normal()),
      b: Float64Array.from({ length: PAIRS }, () => rng.normal()),
      basket: RHOS.map((rho) => basket({ ...p, rho })),
      exchange: RHOS.map((rho) => exchange({ ...p, rho })),
    };
  },
  panels: ({ a, b, basket: onAverage, exchange: swap }, { s2 }) => {
    const price = (z: number, s: number) => 100 * Math.exp(BASE.r - (s * s) / 2 + s * z);
    return [
      chart({
        id: "cloud",
        label: "Nine hundred futures of the two shares after a year",
        height: 340,
        span: 6,
        x: { min: 40, max: 200, ticks: [50, 100, 150, 200], label: "First share" },
        y: { min: 40, max: 200, ticks: [50, 100, 150, 200], label: "Second share" },
        draw: (p, t, ink) => {
          const rho = rhoAt(t);
          const own = Math.sqrt(1 - rho * rho);
          p.line([40, 160], [160, 40], { color: ink.ink3, width: 1.25, dash: [6, 4] });
          p.line([40, 200], [40, 200], { color: ink.drift, width: 1.25, dash: [6, 4] });
          for (let i = 0; i < PAIRS; i++) {
            const [x, y] = [price(a[i], BASE.s1), price(rho * a[i] + own * b[i], s2)];
            p.dot(x, y, x + y > 200 ? ink.random : ink.ink3, 2);
          }
        },
        over: (p, _, ink) => {
          p.note("average is 100", 150, 50, { dx: 10, dy: 4, color: ink.ink2 });
          p.note("equal prices", 190, 190, { align: "right", dx: -8, dy: -2, color: ink.drift });
        },
      }),
      chart({
        id: "prices",
        label: "Three prices against the correlation",
        height: 340,
        span: 6,
        x: { min: -1, max: 1, ticks: [-1, -0.5, 0, 0.5, 1], label: "Correlation" },
        y: { min: 0, max: Math.max(20, swap[0] + 1), label: "Price today" },
        draw: (p, t, ink) => {
          const rho = rhoAt(t);
          p.rule("y", separate({ ...BASE, s2 }), { color: ink.ink3, width: 1.5 });
          p.line(RHOS, onAverage, { color: ink.random, width: 2.5 });
          p.line(RHOS, swap, { color: ink.drift, width: 2.5 });
          p.rule("x", rho, { color: ink.ink3, width: 1, dash: [3, 3] });
          p.dot(rho, basket({ ...BASE, s2, rho }), ink.random, 5);
          p.dot(rho, exchange({ ...BASE, s2, rho }), ink.drift, 5);
        },
      }),
    ];
  },
  readouts: (_, { s2 }, t) => {
    const p = { ...BASE, s2, rho: rhoAt(t) };
    return [
      { label: "Half a call on each", value: num(separate(p), 2) },
      { label: "One call on the average", value: num(basket(p), 2), ink: "random" },
      { label: "Right to exchange", value: num(exchange(p), 2), ink: "drift" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Average above 100, and the option on the average" },
    { mark: "line", ink: "drift", label: "Right to exchange one share for the other" },
    { mark: "dash", ink: "ink3", label: "Half a call on each share" },
  ],
});

const DAYS = 252;
const MONTHS = range(0, 12, DAYS);
const YEARS = 60;
interface Leak {
  share: Float64Array;
  rate: Float64Array;
  /** added products of the daily moves, in percent: one shown year, then the average over all years */
  shown: Float64Array;
  all: Float64Array[];
}

const leak = scene<{ rho: number; sX: number; seed: number }, Leak>({
  title: "The leak at the exchange counter",
  description:
    "Left: one year of a foreign share and of the exchange rate, both starting at 100. They tend to move in opposite directions. Right: each day the two percentage moves are multiplied and the products are added up. With a correlation of minus one half the sum slides downwards, about one percent in a year, almost in a straight line, although each single product is tiny. Sixty years are drawn, and all of them end near minus one percent. With a correlation of zero the sum stays near zero.",
  initial: { rho: FOREIGN.rho, sX: FOREIGN.sX, seed: 4 },
  seconds: 10,
  controls: [
    { slider: "rho", label: "Correlation of share and exchange rate", min: -0.9, max: 0.9, step: 0.1, text: (v) => num(v, 1) },
    { slider: "sX", label: "Volatility of the exchange rate", min: 0.02, max: 0.2, step: 0.02, text: (v) => pct(v, 0) },
    { seed: true },
  ],
  steps: [
    { from: 0, to: 1, caption: "A gain of the day is made in foreign money and changed at the rate of the evening. So each day has a small extra term, the move of the share times the move of the rate. On the right these terms are added up." },
    {
      from: 0,
      to: 1,
      params: { rho: 0 },
      predict: {
        question: "Now share and exchange rate move without any connection. Each is as wild as before. What does the sum of the products do?",
        options: ["It stays near zero", "It grows, because both are volatile", "It falls as before"],
        answer: 0,
        reveal: "Products with a plus and products with a minus are equally common, so they cancel. Only what the two have in common adds up.",
      },
      caption: "No connection, no leak. The wildness of the two prices alone costs nothing.",
    },
    { from: 0, to: 1, params: { rho: 0.6, sX: 0.2 }, caption: "A strong connection and a wild exchange rate: 0.6 × 20% × 20% = 2.4% a year, now upwards. The teal line is $\\rho\\,\\sigma_S\\,\\sigma_X\\,t$." },
  ],
  time: { name: "Months", text: (t) => `${num(12 * t, 1)} months` },
  world: ({ rho, sX, seed }) => {
    const rng = createRng(seed);
    const share = new Float64Array(DAYS + 1).fill(100);
    const rate = new Float64Array(DAYS + 1).fill(100);
    const all: Float64Array[] = [];
    const h = 1 / Math.sqrt(DAYS);
    const own = Math.sqrt(1 - rho * rho);
    for (let y = 0; y < YEARS; y++) {
      const sum = new Float64Array(DAYS + 1);
      for (let k = 1; k <= DAYS; k++) {
        const z = rng.normal();
        const [a, b] = [FOREIGN.sS * h * z, sX * h * (rho * z + own * rng.normal())];
        if (y === 0) {
          share[k] = share[k - 1] * (1 + FOREIGN.rf / DAYS + a);
          rate[k] = rate[k - 1] * (1 + b);
        }
        sum[k] = sum[k - 1] + 100 * a * b;
      }
      all.push(sum);
    }
    return { share, rate, shown: all[0], all };
  },
  panels: ({ share, rate, shown, all }, { rho, sX }) => {
    const slope = 100 * rho * FOREIGN.sS * sX;
    const reach = Math.max(1.5, Math.abs(slope) + 0.6);
    const count = (t: number) => Math.round(t * DAYS) + 1;
    return [
      chart({
        id: "two-lines",
        label: "The foreign share and the exchange rate, both starting at 100",
        height: 320,
        span: 6,
        scrub: true,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months" },
        y: { min: Math.min(...share, ...rate) - 3, max: Math.max(...share, ...rate) + 3, label: "Start = 100" },
        draw: (p, t, ink) => {
          p.line(MONTHS, share, { color: ink.random, width: 2, count: count(t) });
          p.line(MONTHS, rate, { color: ink.drift, width: 2, count: count(t) });
        },
      }),
      chart({
        id: "leak",
        label: "Products of the daily moves, added up, in percent",
        height: 320,
        span: 6,
        scrub: true,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months" },
        y: { min: slope > 0 ? -1 : -reach, max: slope < 0 ? 1 : reach, format: (v) => `${num(v, 1)}%`, label: "Sum of the products" },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          for (const line of all) p.line(MONTHS, line, { color: ink.ink3, width: 1, alpha: 0.3, count: count(t) });
          p.line(MONTHS, shown, { color: ink.random, width: 2.25, count: count(t) });
          p.line([0, 12 * t], [0, slope * t], { color: ink.theory, width: 2.5 });
        },
      }),
    ];
  },
  readouts: ({ all, shown }, { rho, sX }, t) => {
    const k = Math.round(t * DAYS);
    const mean = all.reduce((a, line) => a + line[k], 0) / YEARS;
    return [
      { label: "Sum in this year", value: `${num(shown[k], 2)}%`, ink: "random" },
      { label: `Average of ${YEARS} years`, value: `${num(mean, 2)}%`, theory: `${num(100 * rho * FOREIGN.sS * sX * t, 2)}%`, ink: "theory" },
      { label: "Forward price at the fixed rate", value: num(quantoForward({ ...FOREIGN, rho, sX }), 2) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Foreign share, and the sum in this year" },
    { mark: "line", ink: "drift", label: "Exchange rate" },
    { mark: "line", ink: "theory", label: "Correlation times both volatilities times time" },
    { mark: "line", ink: "ink3", label: "Fifty-nine other years" },
  ],
});

const DOTS = 700;
interface Weighing {
  S: Float64Array;
  X: Float64Array;
}
const weighing = scene<{ rho: number; seed: number }, Weighing>({
  title: "Count each future at home",
  description:
    "Seven hundred futures under the foreign pricing weights. To the right the exchange rate after a year, upwards the foreign share. At first every dot has the same size, and the average share price is the foreign forward price, about 103. Then each dot is weighted for an investor at home: futures in which foreign money has become dear get a smaller dot, futures in which it has become cheap a larger one. With a correlation of minus one half the large dots lie at high share prices, and the average rises to about 104.",
  initial: { rho: FOREIGN.rho, seed: 11 },
  seconds: 7,
  controls: [{ slider: "rho", label: "Correlation of share and exchange rate", min: -0.9, max: 0.9, step: 0.1, text: (v) => num(v, 1) }, { seed: true }],
  steps: [
    { from: 0, to: 0, caption: "All dots count the same. These are the weights of an investor **abroad**, for whom the foreign share grows with the foreign rate of 3%." },
    {
      from: 0,
      to: 1,
      predict: {
        question: "Now we count like an investor at home, for whom a future with dear foreign money weighs less. Share and exchange rate are negatively correlated. Where does the average share price go?",
        options: ["Up", "Down", "Nowhere, since the dots do not move"],
        answer: 0,
        reveal: "Where foreign money is cheap, the share tends to be high. These futures now count more, so the average rises, from about 103 to about 104.",
      },
      caption: "No dot has moved. Only the weights have changed, and with them the average. That is a change of measure.",
    },
    { from: 0, to: 1, params: { rho: 0.6 }, caption: "With a positive correlation the same weights pull the average down." },
  ],
  time: { name: "Weights", text: (t) => (t < 0.01 ? "abroad" : t > 0.99 ? "at home" : "changing") },
  world: ({ rho, seed }) => {
    // Pairs of opposite draws, so that the averages sit close to their true values.
    const rng = createRng(seed);
    const { rf, r, sS, sX } = FOREIGN;
    const S = new Float64Array(DOTS);
    const X = new Float64Array(DOTS);
    const own = Math.sqrt(1 - rho * rho);
    let [z, w] = [0, 0];
    for (let i = 0; i < DOTS; i++) {
      if (i % 4 === 0) [z, w] = [rng.normal(), rng.normal()];
      const a = i % 2 ? -z : z;
      const b = i % 4 > 1 ? -w : w;
      S[i] = FOREIGN.S * Math.exp(rf - (sS * sS) / 2 + sS * a);
      X[i] = Math.exp(r - rf + (sX * sX) / 2 + sX * (rho * a + own * b));
    }
    return { S, X };
  },
  panels: ({ S, X }) => [
    chart({
      id: "dots",
      label: "Foreign share against the exchange rate, dots as large as their weights",
      height: 360,
      x: { min: 0.7, max: 1.45, ticks: [0.8, 1, 1.2, 1.4], format: (v) => num(v, 1), label: "Exchange rate after a year" },
      y: { min: 65, max: 145, ticks: [80, 100, 120, 140], label: "Foreign share" },
      draw: (p, t, ink) => {
        for (let i = 0; i < DOTS; i++) {
          // Weights stretched for the eye, the averages use the true ones.
          const size = 3.2 * weight(X[i], t) ** 2.5;
          p.dot(X[i], S[i], weight(X[i], t) >= 1 ? ink.random : ink.ink3, size);
        }
        means(p, t, ink, S, X);
      },
      over: (p, t, ink) => {
        const m = average(S, X, t);
        p.note(`average ${num(m, 1)}`, 1.45, m, { align: "right", dx: -6, dy: -9, color: ink.theory });
      },
    }),
  ],
  readouts: ({ S, X }, { rho }, t) => [
    { label: "Average share price with these weights", value: num(average(S, X, t), 2), ...(t < 0.01 ? { theory: num(plainForward(), 2) } : t > 0.99 ? { theory: num(quantoForward({ ...FOREIGN, rho }), 2) } : {}), ink: "theory" },
    { label: "Weight where the rate is 0.9", value: num(weight(0.9, t), 2), ink: "random" },
    { label: "Weight where the rate is 1.2", value: num(weight(1.2, t), 2) },
  ],
  legend: [
    { mark: "dot", ink: "random", label: "Counts at least as much as before" },
    { mark: "dot", ink: "ink3", label: "Counts less" },
    { mark: "line", ink: "theory", label: "Average share price" },
  ],
});
/** Weight at home of a future with exchange rate x: (X_0 / x) e^{(r - rf) T}. t leads from the foreign weights to these. */
function weight(x: number, t: number) {
  return 1 + t * (Math.exp(FOREIGN.r - FOREIGN.rf) / x - 1);
}
function average(S: Float64Array, X: Float64Array, t: number) {
  let [sum, total] = [0, 0];
  for (let i = 0; i < S.length; i++) {
    const w = weight(X[i], t);
    sum += w * S[i];
    total += w;
  }
  return sum / total;
}
function means(p: Plot, t: number, ink: Ink, S: Float64Array, X: Float64Array) {
  p.rule("y", average(S, X, 0), { color: ink.ink3, width: 1.25 });
  p.rule("y", average(S, X, t), { color: ink.theory, width: 2.5, dash: [] });
}

export const scenes = { "turn-the-cloud": cloud, "leak-at-the-counter": leak, "count-each-future-at-home": weighing };
