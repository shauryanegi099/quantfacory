import { chart, range, scene } from "@/lib/engine/scene";
import { num } from "@/lib/format";
import { CANDIDATES, chance, logBell, prices, SHARE, SHOWN, STEPS, through, TICKS, touches, YEARS, type Candidate } from "./maths";

const years = range(0, YEARS, STEPS);

/** Pays 1 when the share first stands at H. */
const half = scene<{ H: number; sigma: number; seed: number }, ReturnType<typeof touches>>({
  title: "Half a share",
  description:
    "Forty futures of a share that starts at 100, without interest and without dividends, over a hundred years. A path that reaches 200 stops there with a dot. The others sink. On the right, the part of 2,000 futures that has reached 200. It climbs quickly at first and then comes close to one half. With twice the volatility it gets there faster and stops at the same place.",
  initial: { H: 200, sigma: 0.3, seed: 6 },
  seconds: 9,
  controls: [
    { slider: "H", label: "The contract pays 1 at", min: 120, max: 400, step: 20, text: (v) => num(v, 0) },
    { slider: "sigma", label: "Volatility", min: 0.1, max: 0.8, step: 0.05, text: (v) => `${num(100 * v, 0)}%` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A share costs 100 and pays no dividends. Interest is zero. A contract pays **1** at the first moment at which the share stands at 200, however long that takes. What is the contract worth today?",
        min: 0,
        max: 1,
        step: 0.01,
        start: 0.2,
        truth: 0.5,
        format: (v) => num(v, 2),
        why: "Buy a two-hundredth part of the share. When the share stands at 200, your part is worth 1. That is all you need, and it costs half of 1.",
      },
      caption: "The average price of all futures stays at 100. The others sink towards zero, so half of them must have reached 200. Nobody asked for the volatility.",
    },
    {
      from: 0,
      to: 1,
      params: { sigma: 0.6 },
      caption: "Twice the volatility. The futures decide sooner, and the curve comes to rest at the same height. **Volatility changes when, and not whether.**",
    },
    {
      from: 0,
      to: 1,
      params: { sigma: 0.6, H: 400 },
      predict: {
        question: "Now the contract pays 1 at 400. What is it worth?",
        options: ["0.50", "0.25", "Less than 0.10"],
        answer: 1,
        reveal: "A four-hundredth part of the share costs 100/400.",
      },
      caption: "The answer is always the price today divided by the target. In an interview, look for something that you can buy before you calculate.",
    },
  ],
  time: { name: "Time", text: (t) => `${num(t * YEARS, 0)} years` },
  world: ({ H, sigma, seed }) => touches(H, sigma, seed),
  panels: ({ paths, end, share }, { H, sigma }) => [
    chart({
      id: "futures",
      label: "Forty futures of the share, on a scale of equal factors",
      height: 330,
      span: 6,
      x: { min: 0, max: YEARS, label: "Years" },
      y: { min: 1, max: 800, log: true, label: "Price of the share", ticks: [1, 10, 100, 200, 400] },
      draw: (p, t, ink) => {
        const n = Math.round(t * STEPS) + 1;
        p.rule("y", H, { color: ink.theory, dash: [], width: 1.75 });
        for (let i = 0; i < SHOWN; i++) {
          const stop = end[i] < 0 ? STEPS + 1 : end[i] + 1;
          p.line(years, paths[i], { color: end[i] < 0 ? ink.random : ink.drift, width: 1.1, alpha: 0.6, count: Math.min(n, stop) });
        }
      },
      over: (p, t, ink) => {
        const n = Math.round(t * STEPS);
        for (let i = 0; i < SHOWN; i++) if (end[i] >= 0 && end[i] <= n) p.dot(years[end[i]], H, ink.drift, 3);
      },
    }),
    chart({
      id: "share",
      label: "Part of the futures that has reached the target",
      height: 330,
      span: 6,
      x: { min: 0, max: YEARS, label: "Years" },
      y: { min: 0, max: 1, label: "Reached the target" },
      draw: (p, t, ink) => {
        const n = Math.round(t * STEPS) + 1;
        p.rule("y", SHARE / H, { color: ink.theory, dash: [], width: 1.75 });
        p.curve((T) => chance(H, sigma, T), { color: ink.theory, dash: [6, 4], width: 1.75, to: t * YEARS });
        p.line(years, share, { color: ink.drift, width: 2.5, count: n });
      },
    }),
  ],
  readouts: ({ share }, { H, sigma }, t) => {
    const p = share[Math.round(t * STEPS)];
    const exact = chance(H, sigma, t * YEARS);
    return [
      { label: "Part that has reached the target", value: num(p, 3), theory: num(exact, 3), ink: "drift" },
      { label: "Price of the contract", value: num(SHARE / H, 3), ink: "theory" },
      { label: "Average price of the others, exact", value: num((SHARE - H * exact) / (1 - exact), 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Futures that reached the target" },
    { mark: "line", ink: "random", label: "The others" },
    { mark: "line", ink: "theory", label: "The target, and its price" },
    { mark: "dash", ink: "theory", label: "Exact chance up to that year" },
  ],
});

const time = range(0, 2, 2 * TICKS);

/** An average that never moves, and a forecast that does. */
const fair = scene<{ which: Candidate; x: number; seed: number }, ReturnType<typeof through>>({
  title: "The average that fools you",
  description:
    "Thirty Brownian paths that stand at 1 at time 1. Seen from time 0, the average of the third power is zero at every later time. Seen from time 1, its forecast climbs from 1 to 4 within one unit of time. So it is not a martingale. With the correction, the third power less three times the clock times the path, the forecast stays flat.",
  initial: { which: "cube", x: 1, seed: 6 },
  seconds: 7,
  controls: [
    { choice: "which", label: "Candidate", options: (Object.keys(CANDIDATES) as Candidate[]).map((value) => ({ value, label: CANDIDATES[value].label })) },
    { slider: "x", label: "Place at time 1", min: -1.5, max: 1.5, step: 0.25, text: (v) => num(v, 2) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "$B$ is a Brownian motion. The average of $B_t^3$ is 0 for every $t$, because up and down are alike. It is time 1, and you see $B_1 = 1$. What is your forecast of $B_2^3$?",
        min: 0,
        max: 6,
        step: 0.1,
        start: 1,
        truth: 4,
        format: (v) => num(v, 1),
        why: "From 1, moves up count more than moves down, because the cube bends upwards there. The half bend is 3B, so the forecast climbs by 3 in one unit of time.",
      },
      caption: "Seen from time 0 the average is flat. Seen from time 1 it is not. **A martingale needs a flat forecast from every point,** and not only a flat average.",
    },
    {
      from: 0.5,
      to: 1,
      params: { which: "fixed" },
      caption: "Subtract the drift that Itô shows, $3B\\,dt$. The candidate $B^3 - 3tB$ stays where it is, at −2. Move the place at time 1: the line moves and remains flat.",
    },
    {
      from: 0.5,
      to: 1,
      params: { which: "clock" },
      predict: {
        question: "The next candidate is $t\\,B_t$. Is it a martingale?",
        options: ["Yes, its average is 0", "No, it has the drift B dt", "Only if B is positive"],
        answer: 1,
        reveal: "The clock runs, so today's place gets a larger weight tomorrow.",
      },
      caption: "The test takes one line: slope in time plus half the bend must be zero, for all $t$ and $x$.",
    },
  ],
  time: { name: "Time", text: (t) => num(2 * t, 2) },
  world: ({ which, x, seed }) => through(x, which, seed),
  panels: ({ shown, average }, { which, x }) => {
    const { f, forecast } = CANDIDATES[which];
    const after = range(1, 2, TICKS);
    return [
      chart({
        id: "paths",
        label: "Thirty paths that pass through one point at time 1",
        height: 320,
        span: 6,
        x: { min: 0, max: 2, label: "Time" },
        y: { min: -4, max: 4, label: "Path" },
        draw: (p, t, ink) => {
          const n = Math.round(t * 2 * TICKS) + 1;
          for (const path of shown) p.line(time, path, { color: ink.random, width: 1.1, alpha: 0.5, count: n });
          if (t >= 0.5) p.rule("x", 1, { color: ink.ink3, dash: [4, 4], width: 1.25 });
        },
        over: (p, t, ink) => {
          if (t >= 0.5) p.dot(1, x, ink.theory);
        },
      }),
      chart({
        id: "forecast",
        label: "Average seen from time 0, and forecast seen from time 1",
        height: 320,
        span: 6,
        x: { min: 0, max: 2, label: "Time" },
        y: { min: -4, max: 6, label: CANDIDATES[which].label },
        draw: (p, t, ink) => {
          const to = 2 * t;
          p.line([0, to], [0, 0], { color: ink.drift, width: 2.25 });
          if (to > 1) {
            const n = Math.round((to - 1) * TICKS) + 1;
            p.line([1, 2], [f(1, x), f(1, x)], { color: ink.ink3, dash: [4, 4], width: 1.25 });
            p.line(after, average, { color: ink.random, width: 2.5, count: n });
            p.line(
              after,
              Array.from(after, (s) => forecast(1, x, s)),
              { color: ink.theory, dash: [6, 4], width: 1.75, count: n },
            );
          }
        },
        over: (p, t, ink) => {
          if (t >= 0.5) p.dot(1, f(1, x), ink.theory);
        },
      }),
    ];
  },
  readouts: ({ average }, { which, x }, t) => {
    const s = 2 * t;
    const late = s >= 1;
    return [
      { label: "Average seen from time 0", value: num(0, 2), ink: "drift" },
      {
        label: "Forecast seen from time 1",
        value: late ? num(average[Math.round((s - 1) * TICKS)], 2) : "not yet",
        ...(late ? { theory: num(CANDIDATES[which].forecast(1, x, s), 2) } : {}),
        ink: "random",
      },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Average seen from time 0" },
    { mark: "line", ink: "random", label: "Paths, and their average from time 1" },
    { mark: "dash", ink: "theory", label: "Forecast by Itô" },
  ],
});

const TOP = 5;
const vol = (t: number) => TOP * t;

/** Call, put and digital while the volatility grows from 0 to 500%. */
const wild = scene<{ K: number }, null>({
  title: "Volatility without limit",
  description:
    "The volatility of a share grows from zero to 500 percent a year. On the left, the prices of a one-year call, a put and a digital that pays 100. The call and the put climb and come to rest below the price of the share and the strike. The digital falls towards zero. On the right, where the share ends: with more volatility nearly all futures lie far below 100, and very few lie extremely high.",
  initial: { K: 100 },
  seconds: 8,
  controls: [{ slider: "K", label: "Strike", min: 60, max: 160, step: 10, text: (v) => num(v, 0) }],
  steps: [
    {
      from: 0,
      to: 0.4,
      guess: {
        question: "A share stands at 100, interest is zero. A **digital** pays 100 if the share is above 100 in a year, and otherwise nothing. The volatility rises to 200%. What is the digital worth?",
        min: 0,
        max: 100,
        step: 1,
        start: 50,
        truth: 16,
        format: (v) => num(v, 0),
        why: "The average of all futures must stay at 100. A few extremely high ones pull it up, so most of the others must end below.",
      },
      caption: "The digital only counts the futures above 100, and there are fewer and fewer. The call also counts how high they are, so it gets dearer.",
    },
    {
      from: 0.4,
      to: 1,
      caption: "At 500% the call costs 98.8. It can never cost more than the share, because nobody pays more for the right to buy than for the thing itself. **An answer of \"infinity\" is wrong.**",
    },
    {
      from: 0,
      to: 1,
      params: { K: 120 },
      predict: {
        question: "The strike is now 120, and interest is zero. At a volatility of 500%, which one is dearer?",
        options: ["The call", "The put, by 20", "Both the same, because volatility drives both"],
        answer: 1,
        reveal: "Call less put is 100 − 120 for every volatility. That is parity.",
      },
      caption: "The two curves keep their distance of 20 all the way. Parity does not know the volatility.",
    },
  ],
  time: { name: "Volatility", text: (t) => `${num(100 * vol(t), 0)}%` },
  world: () => null,
  panels: (_, { K }) => {
    const s = range(0, TOP, 200);
    const all = Array.from(s, (v) => prices(v, K));
    const y = range(Math.log(1e-7), Math.log(1e5), 800);
    const price = Array.from(y, Math.exp);
    return [
      chart({
        id: "prices",
        label: "Prices of three options against the volatility",
        height: 320,
        span: 6,
        x: { min: 0, max: TOP, label: "Volatility a year", format: (v) => `${num(100 * v, 0)}%` },
        y: { min: 0, max: 130, label: "Price" },
        draw: (p, t, ink) => {
          const n = Math.round(t * 200) + 1;
          p.rule("y", SHARE, { color: ink.ink3, dash: [4, 4], width: 1.25 });
          p.line(
            s,
            all.map((v) => v.put),
            { color: ink.drift, width: 4, alpha: 0.6, count: n },
          );
          p.line(
            s,
            all.map((v) => v.call),
            { color: ink.random, width: 2, count: n },
          );
          p.line(
            s,
            all.map((v) => v.digital),
            { color: ink.theory, width: 2.5, count: n },
          );
        },
      }),
      chart({
        id: "ends",
        label: "Where the share ends, on a scale of equal factors",
        height: 320,
        span: 6,
        x: { min: 1e-7, max: 1e5, log: true, label: "Price in a year", ticks: [1e-6, 1e-3, 1, 1000], format: (v) => (v < 1 ? String(v) : num(v, 0)) },
        y: { min: 0, max: 1, label: "How likely", ticks: [] },
        draw: (p, t, ink) => {
          const v = Math.max(vol(t), 0.1);
          const bell = Array.from(y, (q) => logBell(q, v));
          const over = price.map((q, i) => [q, bell[i]]).filter(([q]) => q >= K);
          p.area(
            over.map((q) => q[0]),
            over.map((q) => q[1]),
            ink.theory,
            0.35,
          );
          p.line(price, bell, { color: ink.random, width: 2 });
          p.rule("x", K, { color: ink.ink3, dash: [4, 4], width: 1.25 });
        },
      }),
    ];
  },
  readouts: (_, { K }, t) => {
    const v = prices(vol(t), K);
    return [
      { label: "Call", value: num(v.call, 1), ink: "random" },
      { label: "Put", value: num(v.put, 1), ink: "drift" },
      { label: "Digital that pays 100", value: num(v.digital, 1), ink: "theory" },
      { label: "Call less put", value: num(v.call - v.put, 1), theory: num(SHARE - K, 1) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Call, and the futures of the share" },
    { mark: "line", ink: "drift", label: "Put" },
    { mark: "line", ink: "theory", label: "Digital, and the futures in which it pays" },
  ],
});

export const scenes = { "half-a-share": half, "average-that-fools": fair, "volatility-without-limit": wild };
