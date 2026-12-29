import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { angle, averageBond, averageRange, bond, BONDS, fairMiddle, fairRate, fan, HORIZON, lifted, linked, missing, range100, STEPS, today } from "./maths";

const GAP = 2;
const KIND = {
  tank: { middle: 8, fair: fairMiddle(GAP), value: range100, average: averageRange, target: 500, x: { min: 5, max: 12, label: "Litres for 100 km" }, y: { min: 280, max: 800, label: "Range of a full tank, km" }, unit: "km", digits: 0, reach: 40 },
  bond: { middle: 4, fair: fairRate(4, GAP), value: bond, average: averageBond, target: bond(4), x: { min: 0, max: 8, label: "Zero rate over ten years, %" }, y: { min: 40, max: 100, label: "Price of the bond" }, unit: "", digits: 2, reach: 2 },
};
type Kind = keyof typeof KIND;
/** Luck and middle at time t. "spread" lets the luck grow, "shift" moves the middle, "both" does one after the other. */
function at(kind: string, stage: string, t: number) {
  const k = KIND[kind as Kind];
  const [grow, move] = stage === "spread" ? [t, 0] : stage === "shift" ? [1, t] : [phase(t, 0, 0.5), phase(t, 0.6, 1)];
  const gap = GAP * ease(grow);
  const middle = k.middle + (k.fair - k.middle) * ease(move);
  return { k, gap, middle, average: gap > 0 ? k.average(middle, gap) : k.value(middle) };
}

const tank = scene<{ kind: string; stage: string }, null>({
  title: "A full tank, and an average",
  description:
    "A falling, bent curve shows how far a full tank takes a car for each consumption. Two dots move apart on the curve, one to each side of the middle. The point halfway between them rises above the curve, so the average range grows although the average consumption stays the same. When the middle is moved to a slightly higher consumption, the average comes back to the promised 500 kilometres. The same happens with the price of a ten-year bond and its rate.",
  initial: { kind: "tank", stage: "spread" },
  seconds: 6,
  controls: [
    { choice: "kind", label: "What is uncertain", options: [{ value: "tank", label: "the consumption of a car" }, { value: "bond", label: "the rate of a ten-year bond" }] },
    { choice: "stage", label: "What moves", options: [{ value: "spread", label: "the luck grows" }, { value: "shift", label: "the middle moves" }, { value: "both", label: "first one, then the other" }] },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A tank holds 40 litres. At 8 litres for 100 km it lasts for 500 km. Now half of the cars need 6 litres and half need 10. By how many kilometres does the average range differ from 500?",
        min: -100,
        max: 100,
        step: 1,
        start: 0,
        truth: 33,
        format: (v) => `${v > 0 ? "+" : ""}${int(v)} km`,
        why: "The thrifty cars gain 167 km and the thirsty ones lose only 100. A curve that bends upwards pays for uncertainty.",
      },
      caption: "The two dots move apart by the same distance. The point halfway between them leaves the curve and rises.",
    },
    {
      from: 0,
      to: 1,
      params: { stage: "shift" },
      caption: "Somebody has promised 500 km **on average**, not more. Then the middle has to move, to 8.47 litres. Nobody thinks that cars got worse. It is the price of the luck.",
    },
    {
      from: 0,
      to: 1,
      params: { kind: "bond", stage: "both" },
      caption: "The same with a bond over ten years. A rate of 4% that may turn out 2 points higher or lower makes the average price too high by 1.35. The middle must rise to 4.20%.",
    },
  ],
  time: { name: "Luck", text: (t, _, { kind, stage }) => `± ${num(at(kind, stage, t).gap, 1)} ${kind === "tank" ? "litres" : "points"}` },
  world: () => null,
  panels: (_, { kind, stage }) => {
    const k = KIND[kind as Kind];
    return [
      chart({
        id: "curve",
        label: k.y.label,
        height: 320,
        span: 7,
        x: k.x,
        y: k.y,
        draw: (p, t, ink) => {
          const { gap, middle, average } = at(kind, stage, t);
          p.rule("y", k.target, { color: ink.drift });
          p.curve(k.value, { color: ink.theory, width: 2.5 });
          p.line([middle - gap, middle + gap], [k.value(middle - gap), k.value(middle + gap)], { color: ink.random, width: 1.5 });
          p.line([middle, middle], [k.y.min, average], { color: ink.ink3, width: 1, dash: [3, 3] });
        },
        over: (p, t, ink) => {
          const { gap, middle, average } = at(kind, stage, t);
          p.dot(middle - gap, k.value(middle - gap), ink.random);
          p.dot(middle + gap, k.value(middle + gap), ink.random);
          p.dot(middle, average, ink.ink, 5.5);
        },
      }),
      chart({
        id: "excess",
        label: "Average less what was promised, against the size of the luck",
        height: 320,
        span: 5,
        x: { min: 0, max: 2.5, label: "Luck, up or down" },
        y: { min: -k.reach * 0.1, max: k.reach, label: "Average less the promise" },
        draw: (p, t, ink) => {
          const { gap } = at(kind, stage, t);
          p.rule("y", 0, { color: ink.drift });
          if (gap > 0) p.curve((g) => (g > 0 ? k.average(k.middle, g) : k.target) - k.target, { color: ink.random, width: 2.5, to: gap });
        },
        over: (p, t, ink) => {
          const { gap, average } = at(kind, stage, t);
          p.dot(gap, average - k.target, ink.ink, 5.5);
        },
      }),
    ];
  },
  readouts: (_, { kind, stage }, t) => {
    const { k, middle, average } = at(kind, stage, t);
    return [
      { label: kind === "tank" ? "Average consumption" : "Average rate", value: `${num(middle, 2)}${kind === "tank" ? " l" : "%"}`, ink: "drift" },
      { label: kind === "tank" ? "Average range" : "Average price", value: `${num(average, k.digits)}${k.unit ? ` ${k.unit}` : ""}`, ink: "random" },
      { label: "Promised", value: `${num(k.target, k.digits)}${k.unit ? ` ${k.unit}` : ""}`, ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "What each outcome is worth" },
    { mark: "dot", ink: "random", label: "The two outcomes" },
    { mark: "dot", ink: "ink", label: "Their average" },
    { mark: "dash", ink: "drift", label: "The promise" },
  ],
});

const DATES = range(0, 30, 120);
const TIME = range(0, HORIZON, STEPS);

/** Forward curves with and without the drift that arbitrage asks for, and what it does to bonds. */
const fair = scene<{ drift: string; sigma: number; kappa: number; seed: number }, ReturnType<typeof fan>>({
  title: "Bonds that stop being fair",
  description:
    "On the left, forty futures of a whole forward curve move for five years, and the part of the curve that has passed disappears. On the right, four lines show the average discounted price of bonds over 5, 10, 20 and 30 years, as a multiple of today's price, from six hundred futures. Without a drift the lines rise, and the line of the longest bond rises most. With the drift that depends on the volatility they all stay at one.",
  initial: { drift: "none", sigma: 0.01, kappa: 0, seed: 54 },
  seconds: 9,
  controls: [
    { choice: "drift", label: "Drift of the forward rates", options: [{ value: "none", label: "none: no opinion" }, { value: "fair", label: "the one that keeps bonds fair" }] },
    { slider: "sigma", label: "Luck per year", min: 0.002, max: 0.015, step: 0.001, text: (v) => `${num(100 * v, 1)} points` },
    { slider: "kappa", label: "How fast it fades with the distance", min: 0, max: 0.5, step: 0.05 },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Every forward rate is shaken by the same luck, 1 point a year, up or down with equal chances. Nobody gives the rates a direction. After five years, how far is the average discounted price of the 30-year bond above today's price?",
        min: -30,
        max: 60,
        step: 1,
        start: 0,
        truth: 21,
        format: (v) => `${int(v)}%`,
        why: "The rates have no direction, and the bond has. Its price is bent like the tank, and the luck of 25 to 30 years of forward rates adds up inside it.",
      },
      caption: "On the right, 1.00 would be fair. The longer the bond, the faster its average leaves this line. This model gives away money.",
    },
    {
      from: 0,
      to: 1,
      params: { drift: "fair" },
      caption: "The same luck, with the drift of this lesson. Look at the far end of the curves on the left: the blue line of their average bends upwards. On the right, all four bonds stay fair, up to the noise of 600 futures.",
    },
    {
      from: 0,
      to: 1,
      params: { kappa: 0.1 },
      predict: {
        question: "Again no drift, but now a shock fades with the distance, as in the Hull-White model. What happens to the 30-year bond?",
        options: ["It is fair now", "It is about 2% too dear", "It is still 21% too dear"],
        answer: 1,
        reveal: "2.2%. The far rates hardly move, so there is less to repair. But a missing drift is an error in every model with luck.",
      },
      caption: "The size of the error depends on the volatility alone. So the right drift must be made of the volatility alone.",
    },
  ],
  time: { name: "Time", text: (t) => `${num(t * HORIZON, 1)} years` },
  world: ({ drift, sigma, kappa, seed }) => fan(sigma, kappa, drift === "fair" ? 1 : 0, seed),
  panels: ({ average, error, noise }, { drift, sigma, kappa }) => {
    const known = (t: number, T: number) => today(T) + (drift === "fair" ? lifted(t, T, sigma, kappa) : 0);
    return [
      chart({
        id: "curves",
        label: "Forward curves in forty futures",
        height: 320,
        span: 6,
        x: { min: 0, max: 30, label: "Date, years from the start" },
        y: { min: -0.04, max: 0.14, label: "Forward rate", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const now = t * HORIZON;
          const i = Math.round(t * STEPS);
          const left = DATES.filter((T) => T >= now - 1e-9);
          p.line(DATES, DATES.map(today), { color: ink.ink3, dash: [5, 4], width: 1.5 });
          for (const x of noise)
            p.line(
              left,
              left.map((T) => known(now, T) + Math.exp(-kappa * (T - now)) * x[i]),
              { color: ink.random, width: 1, alpha: 0.35 },
            );
          p.line(
            left,
            left.map((T) => known(now, T)),
            { color: ink.drift, width: 2.75 },
          );
          p.rule("x", now, { color: ink.ink3, width: 1 });
        },
      }),
      chart({
        id: "bonds",
        label: "Average discounted bond prices as a multiple of today's price",
        height: 320,
        span: 6,
        scrub: true,
        x: { min: 0, max: HORIZON, label: "Years" },
        y: { min: 0.9, max: 1.3, label: "Average discounted bond, today = 1", format: (v) => num(v, 2) },
        margin: { right: 34 },
        draw: (p, t, ink) => {
          const n = Math.round(t * STEPS) + 1;
          p.rule("y", 1, { color: ink.theory, dash: [], width: 1.25 });
          BONDS.forEach((T, b) => {
            const x = TIME.slice(0, n);
            p.band(
              x,
              x.map((_, i) => average[b][i] - 2 * error[b][i]),
              x.map((_, i) => average[b][i] + 2 * error[b][i]),
              ink.random,
              0.12,
            );
            p.line(TIME, average[b], { color: ink.random, width: 1.25 + 0.4 * b, count: n });
            if (drift !== "fair") p.curve((s) => Math.exp(missing(s, T, sigma, kappa)), { color: ink.theory, dash: [6, 4], width: 1.5, to: t * HORIZON, points: 24 });
          });
        },
        over: (p, t, ink) => {
          const i = Math.round(t * STEPS);
          let last = Infinity;
          BONDS.map((T, b) => ({ T, y: p.y(Math.min(Math.max(average[b][i], 0.9), 1.3)) }))
            .sort((a, b) => b.y - a.y)
            .forEach(({ T, y }) => {
              const place = Math.min(y, last - 13);
              last = place;
              p.text(`${T}y`, p.box.right + 5, place + 4, { color: ink.ink2, weight: 500 });
            });
        },
      }),
    ];
  },
  readouts: ({ average }, { drift, sigma, kappa }, t) => {
    const i = Math.round(t * STEPS);
    const right = (T: number) => (drift === "fair" ? 1 : Math.exp(missing(t * HORIZON, T, sigma, kappa)));
    return [
      { label: "30-year bond, average", value: num(average[3][i], 3), theory: num(right(30), 3), ink: "random" },
      { label: "10-year bond, average", value: num(average[1][i], 3), theory: num(right(10), 3), ink: "random" },
      { label: "Forward rate for year 30, average", value: pct(today(30) + (drift === "fair" ? lifted(t * HORIZON, 30, sigma, kappa) : 0), 2), ink: "drift" },
    ];
  },
  legend: (p) => [
    { mark: "line", ink: "random", label: "Futures, and averages over 600 of them" },
    { mark: "line", ink: "drift", label: "Average forward curve" },
    { mark: "dash", ink: "ink3", label: "Today's curve" },
    ...(p.drift === "fair" ? [] : [{ mark: "dash" as const, ink: "theory" as const, label: "What the formula says" }]),
  ],
});

const FUTURES = 400;
const [NEAR, FAR] = [2, 20];
const LUCK = 0.01;

/** One source or two, with the same luck for every single rate. */
const sources = scene<{ sources: string; seed: number }, { a: Float64Array; b: Float64Array; near: Float64Array; far: Float64Array; gap: number }>({
  title: "One hand or two",
  description:
    "On the left, a forward curve is shaken again and again. With one source of chance the whole curve moves up and down together. With two sources it also tilts. On the right, each dot is one year: the change of the 2-year forward rate against the change of the 20-year forward rate. With one source all dots lie on one line. With two sources they form a wide ellipse, although each rate alone moves as much as before.",
  initial: { sources: "1", seed: 3 },
  seconds: 9,
  controls: [{ choice: "sources", label: "Sources of chance", options: [{ value: "1", label: "one" }, { value: "2", label: "two" }] }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The 2-year and the 20-year forward rate each move by 1 point in a typical year. One source of chance moves the whole curve. By how much does the **gap** between the two rates move in a typical year?",
        min: 0,
        max: 2,
        step: 0.1,
        start: 1,
        truth: 0,
        format: (v) => `${num(v, 1)} points`,
        why: "Not at all. The same shock moves both, by the same amount. A model with one source has no word for a curve that gets steeper.",
      },
      caption: "The curve goes up and down like a rail. All the dots stand on one line.",
    },
    {
      from: 0,
      to: 1,
      params: { sources: "2" },
      caption: "Two sources, and each rate still moves by 1 point a year. Now the curve tilts as well. The gap moves by 1.02 points in a typical year.",
    },
    {
      from: 1,
      to: 1,
      params: { sources: "2" },
      predict: {
        question: "Somebody has fitted both models to options on single rates. Every rate has the right volatility in both. Which contract can tell them apart?",
        options: ["An option on the 20-year rate", "An option on the gap between the two rates"],
        answer: 1,
        reveal: "With one source this option is worth nothing beyond what is certain today. With two it has a real price.",
      },
      caption: "How much each rate moves is one question. How they move **together** is another, and options on single rates do not answer it.",
    },
  ],
  time: { name: "Year", text: (t) => `${int(t * FUTURES)} of ${FUTURES}` },
  world: ({ sources, seed }) => {
    const rng = createRng(seed);
    const n = Number(sources);
    const a = Float64Array.from({ length: FUTURES }, () => rng.normal());
    const b = Float64Array.from({ length: FUTURES }, () => rng.normal());
    const move = (tau: number) => a.map((z, i) => 100 * LUCK * (Math.cos(angle(tau, n)) * z + Math.sin(angle(tau, n)) * b[i]));
    return { a, b, near: move(NEAR), far: move(FAR), gap: 100 * LUCK * Math.sqrt(2 - 2 * linked(NEAR, FAR, n)) };
  },
  panels: ({ a, b, near, far }, { sources }) => {
    const n = Number(sources);
    return [
      chart({
        id: "shaken",
        label: "The forward curve after one year in several futures",
        height: 320,
        span: 6,
        x: { min: 0, max: 30, label: "Years ahead" },
        y: { min: 0, max: 0.08, label: "Forward rate a year later", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const i = Math.min(Math.floor(t * FUTURES * 0.1), FUTURES * 0.1 - 1);
          p.line(DATES, DATES.map(today), { color: ink.ink3, dash: [5, 4], width: 1.5 });
          for (let k = Math.max(0, i - 5); k <= i; k++)
            p.line(
              DATES,
              DATES.map((tau) => today(tau) + LUCK * (Math.cos(angle(tau, n)) * a[k] + Math.sin(angle(tau, n)) * b[k])),
              { color: ink.random, width: k === i ? 2.75 : 1.25, alpha: k === i ? 1 : 0.3 },
            );
        },
        over: (p, t, ink) => {
          const i = Math.min(Math.floor(t * FUTURES * 0.1), FUTURES * 0.1 - 1);
          p.dot(NEAR, today(NEAR) + near[i] / 100, ink.ink);
          p.dot(FAR, today(FAR) + far[i] / 100, ink.ink);
        },
      }),
      chart({
        id: "cloud",
        label: "Change of the 20-year forward rate against the change of the 2-year forward rate",
        height: 320,
        span: 6,
        x: { min: -3.5, max: 3.5, label: "Change of the 2-year rate, points" },
        y: { min: -3.5, max: 3.5, label: "Change of the 20-year rate, points" },
        draw: (p, t, ink) => {
          const { ctx } = p.p;
          p.rule("x", 0, { color: ink.ink3, width: 1, dash: [] });
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          ctx.save();
          ctx.fillStyle = ink.random;
          ctx.globalAlpha = 0.6;
          for (let i = 0; i < Math.round(t * FUTURES); i++) {
            ctx.beginPath();
            ctx.arc(p.x(near[i]), p.y(far[i]), 2.6, 0, 7);
            ctx.fill();
          }
          ctx.restore();
        },
      }),
    ];
  },
  readouts: ({ near, far, gap }, _, t) => {
    const n = Math.round(t * FUTURES);
    let s = 0;
    for (let i = 0; i < n; i++) s += (far[i] - near[i]) ** 2;
    return [
      { label: "Typical move of the gap, points", value: n > 9 ? num(Math.sqrt(s / n), 2) : "not yet", theory: num(gap, 2), ink: "random" },
      { label: "Typical move of each rate, points", value: num(100 * LUCK, 2), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "The curve in one future" },
    { mark: "dash", ink: "ink3", label: "Today's curve" },
    { mark: "dot", ink: "random", label: "One year" },
    { mark: "dot", ink: "ink", label: "The two rates" },
  ],
});

export const scenes = { "full-tank-on-average": tank, "bonds-stop-being-fair": fair, "one-hand-or-two": sources };
