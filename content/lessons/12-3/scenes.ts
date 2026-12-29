import { chart, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { bookResult, boats, crossing, LEGS, perPoint, SOLD, vegaHedge } from "./maths";

type Boats = ReturnType<typeof boats>;

const boat = scene<{ way: number; gust: number; degrees: number; seed: number }, Boats>({
  title: "One gust, or a compass that is off",
  description:
    "Two boats start on the same straight course. A gust pushes the first one three kilometres to the side at the very beginning, and from then on it runs parallel to the course. The compass of the second one is off by one degree. At first nobody could tell its path from the right one, but the gap grows with every kilometre. After about 172 kilometres it is further away than the first boat, and at the end of a long journey more than three times as far.",
  initial: { way: 600, gust: 3, degrees: 1, seed: 5 },
  seconds: 9,
  controls: [
    { slider: "way", label: "Way to go", min: 50, max: 600, step: 50, text: (v) => `${int(v)} km` },
    { slider: "gust", label: "The gust pushes by", min: 0, max: 6, step: 0.5, text: (v) => `${num(v, 1)} km` },
    { slider: "degrees", label: "The compass is off by", min: 0, max: 2, step: 0.25, text: (v) => `${num(v, 2)} degrees` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "Two boats sail 600 km on the same course. A gust pushes the first boat 3 km to the side right after the start. The compass of the second one is off by 1 degree all the way. After how many kilometres is the second boat further off the course than the first?",
        min: 0,
        max: 600,
        step: 1,
        start: 30,
        truth: 172,
        format: (v) => `${num(v, 0)} km`,
        why: "One degree is worth 17 metres to the side for each kilometre. That is nothing at first. But it is added on **every** kilometre, and the gust came only once.",
      },
      caption: "The orange boat was pushed once and then runs parallel to the course. The blue boat drifts away a little on every kilometre.",
    },
    {
      from: 0,
      to: 1,
      params: { way: 50 },
      predict: {
        question: "Now the harbour is only 50 km away. Which boat arrives closer to it?",
        options: ["The one with the wrong compass", "The one that got the gust", "Both miss it by the same distance"],
        answer: 0,
        reveal: "One degree over 50 km is 0.9 km. The gust is still worth 3 km. On a short way the event of today counts, and on a long way the error in the plan.",
      },
      caption: "**The gust costs the same on every journey. What the compass costs depends on the way that is left.**",
    },
    { from: 0, to: 1, params: { degrees: 0.5 }, caption: "Half a degree on the long way. The error is half as large everywhere, and the paths cross twice as far out, after 344 km." },
  ],
  time: { name: "Sailed", text: (t, _, { way }) => `${num(t * way, 0)} km` },
  world: ({ way, gust, degrees, seed }) => boats(way, gust, degrees, seed),
  panels: ({ km, pushed, tilted }, { way, gust, degrees }) => {
    const top = Math.max(4, Math.max(...pushed, ...tilted) * 1.15);
    const cross = degrees > 0 ? crossing(gust, degrees) : Infinity;
    return [
      chart({
        id: "sea",
        label: "Distance from the right course",
        height: 340,
        span: 12,
        x: { min: 0, max: way, label: "Kilometres sailed" },
        y: { min: -0.12 * top, max: top, label: "Distance from the course, in km" },
        margin: { left: 36 },
        scrub: true,
        draw: (p, t, ink) => {
          const n = Math.round(t * LEGS) + 1;
          p.rule("y", 0, { color: ink.theory, width: 1.75, dash: [6, 5] });
          if (cross < way * t && gust > 0) p.rule("x", cross, { color: ink.ink3, width: 1 });
          p.line(km, pushed, { color: ink.random, width: 2.75, count: n });
          p.line(km, tilted, { color: ink.drift, width: 2.75, count: n });
        },
        over: (p, t, ink) => {
          const i = Math.round(t * LEGS);
          p.dot(km[i], pushed[i], ink.random, 5.5);
          p.dot(km[i], tilted[i], ink.drift, 5.5);
        },
      }),
    ];
  },
  readouts: ({ km, pushed, tilted }, _, t) => {
    const i = Math.round(t * LEGS);
    return [
      { label: "Kilometres sailed", value: num(km[i], 0) },
      { label: "Off course, after the gust", value: `${num(pushed[i], 1)} km`, ink: "random" },
      { label: "Off course, wrong compass", value: `${num(tilted[i], 1)} km`, ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Pushed by one gust" },
    { mark: "line", ink: "drift", label: "Compass off all the way" },
    { mark: "dash", ink: "theory", label: "The right course" },
  ],
});

/** Time runs from one year left to one week left, evenly in the root of the time. */
const WEEK = 1 / 52;
const lifeAt = (t: number) => (1 + t * (Math.sqrt(WEEK) - 1)) ** 2;
const lifeText = (T: number) => (T > 0.12 ? `${num(12 * T, 1)} months` : `${num(52 * T, 1)} weeks`);

const hills = scene<{ kind: string; at: number }, null>({
  title: "Two hills that move against each other",
  description:
    "On the left, the gamma of an option over the share price. On the right, its vega. With one year to go the gamma is a low, wide hill and the vega a high, wide one. As time passes the gamma hill grows into a sharp peak at the strike, while the vega hill sinks and becomes narrow. A dashed curve on the right is the gamma, multiplied by the squared share price, the volatility and the time left. It covers the vega curve at every moment. For a put both hills are the same as for a call.",
  initial: { kind: "call", at: 100 },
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
    { slider: "at", label: "Share price", min: 60, max: 140, step: 5, text: (v) => String(v) },
  ],
  steps: [
    {
      from: 0,
      to: 0.687,
      guess: {
        question: "The share is at the strike. With one year to go, a call gains 0.375 when its volatility goes up by one point. How much does it gain for a point when only two months are left, a sixth of the time?",
        min: 0,
        max: 0.5,
        step: 0.001,
        start: 0.063,
        truth: 0.161,
        format: (v) => num(v, 3),
        why: "The time shrinks to a sixth, but the gamma at the strike grows by about the root of six meanwhile. So the vega falls only by about the root of six.",
      },
      caption: "The hill on the left is what one move of the share is worth. The hill on the right is what one point of volatility is worth.",
    },
    {
      from: 0,
      to: 1,
      caption: "Follow both hills to the last week. The left one has become about eight times as high, and the right one has fallen to a seventh. **The dashed curve is the left hill times $\\sigma\\tau S^2$.** It lies on the vega at every moment.",
    },
    {
      from: 0,
      to: 1,
      params: { kind: "put" },
      predict: {
        question: "Now a put instead of the call, with the same strike and expiry. Which hill changes?",
        options: ["Both turn upside down", "Only the vega hill changes", "Neither of them"],
        answer: 2,
        reveal: "A call less a put is a share less a fixed amount of money. That has no bend, and no volatility in it.",
      },
      caption: "Owners of calls and owners of puts both gain when the volatility goes up. They are both paid for distance, and only the side is different.",
    },
    {
      from: 0,
      to: 1,
      params: { at: 120 },
      predict: {
        question: "Back to the call, with the share at 120. How does its vega behave towards the end, compared with a share at the strike?",
        options: ["It falls with the root of the time, as before", "It falls faster and is nearly gone in the last weeks", "It grows, because the option is worth more"],
        answer: 1,
        reveal: "In the last week a typical move is about 3%. The strike is far out of reach, so it no longer matters whether the volatility is 20% or 21%.",
      },
      caption: "Both hills withdraw to the strike. What stays behind at 120 has no gamma and no vega. It moves like a share.",
    },
  ],
  time: { name: "Time left", text: (t) => lifeText(lifeAt(t)) },
  world: () => null,
  panels: (_, { kind, at }) => {
    const v = (s: number, t: number) => perPoint(s, lifeAt(t), kind as "call" | "put");
    return [
      chart({
        id: "gamma",
        label: "Gamma at each share price",
        height: 320,
        span: 6,
        x: { min: 50, max: 150, ticks: [60, 80, 100, 120, 140], label: "Share price" },
        y: { min: 0, max: 0.16, ticks: [0, 0.05, 0.1, 0.15], label: "Gamma" },
        margin: { left: 38 },
        draw: (p, t, ink) => {
          p.rule("x", at, { color: ink.ink3, width: 1 });
          p.curve((s) => v(s, t).gamma, { color: ink.random, width: 2.75 });
        },
        over: (p, t, ink) => p.dot(at, v(at, t).gamma, ink.random, 5.5),
      }),
      chart({
        id: "vega",
        label: "Vega at each share price, per point of volatility",
        height: 320,
        span: 6,
        x: { min: 50, max: 150, ticks: [60, 80, 100, 120, 140], label: "Share price" },
        y: { min: 0, max: 0.45, ticks: [0, 0.1, 0.2, 0.3, 0.4], label: "Vega for one point" },
        margin: { left: 34 },
        draw: (p, t, ink) => {
          const T = lifeAt(t);
          p.rule("x", at, { color: ink.ink3, width: 1 });
          p.curve((s) => v(s, t).vega, { color: ink.drift, width: 7, alpha: 0.45 });
          p.curve((s) => (0.2 * T * s * s * v(s, t).gamma) / 100, { color: ink.theory, width: 2.25, dash: [7, 6] });
        },
        over: (p, t, ink) => p.dot(at, v(at, t).vega, ink.drift, 5.5),
      }),
    ];
  },
  readouts: (_, { kind, at }, t) => {
    const v = perPoint(at, lifeAt(t), kind as "call" | "put");
    return [
      { label: `Gamma at ${at}`, value: num(v.gamma, 4), ink: "random" },
      { label: "Vega for one point", value: num(v.vega, 3), ink: "drift" },
      { label: "Time left", value: lifeText(lifeAt(t)) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Gamma" },
    { mark: "line", ink: "drift", label: "Vega" },
    { mark: "dash", ink: "theory", label: "Gamma times στS²" },
  ],
});

const REACH = 0.05;
const moves = range(-REACH, REACH, 100);
const results = (T: number, year: number, short: number, hedged: boolean) => moves.map((m) => bookResult(T, m, year, short, hedged));

const book = scene<{ months: number; year: number; short: number }, { bare: Float64Array; hedged: Float64Array }>({
  title: "The same vega and twelve times the gamma",
  description:
    "A trader has sold a thousand one-year calls and buys shorter calls until the two vegas cancel. On the left, bars compare the gamma sold with the gamma bought. With one-month calls the bought bar is twelve times as high. On the right, the result of the book if the share moves today. Without the hedge it is a shallow curve that bends down. With the hedge it is a deep cup. If the hedge uses calls with one year left, both bars are equal and the cup becomes flat. If the quote of the short calls moves more than that of the long ones, the whole curve shifts although the vega is zero.",
  initial: { months: 1, year: 0, short: 0 },
  seconds: 7,
  controls: [
    { slider: "months", label: "Time left of the calls that are bought", min: 1, max: 12, step: 1, text: (v) => (v === 1 ? "1 month" : `${v} months`) },
    { slider: "year", label: "The one-year quote changes by", min: -4, max: 4, step: 1, text: (v) => `${v} points` },
    { slider: "short", label: "The short quote changes by", min: -4, max: 4, step: 1, text: (v) => `${v} points` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "A trader has sold 1,000 one-year calls at the strike, delta-hedged. To get rid of the vega the trader buys calls with one month left, 3,275 of them. Now a change of the volatility by one point, for both expiries, costs nothing. How many times as much gamma do the bought calls have as the sold ones?",
        min: 0,
        max: 20,
        step: 0.1,
        start: 3.3,
        truth: 12,
        format: (v) => `${num(v, 1)} times`,
        why: "For the same vega the gammas stand in the opposite proportion of the times left: 12 months against 1. There are 3.3 times as many calls, and each has 3.7 times the gamma.",
      },
      caption: "Left, the gamma that was sold and bought. Right, the result of the whole book if the share moves today. The hedge has turned a small bend downwards into a large bend upwards.",
    },
    {
      from: 0,
      to: 1,
      params: { months: 6 },
      caption: "Hedged with calls that have half a year left. Two times the gamma, and a much flatter cup. **The closer the expiries, the less comes in with the hedge.**",
    },
    {
      from: 0,
      to: 1,
      params: { short: 4, year: 1 },
      predict: {
        question: "One-month calls again. The volatility of the one-month calls goes up by 4 points, that of the one-year calls by only 1. The total vega of the book is zero. What happens to the book?",
        options: ["Nothing, the vega is zero", "It gains about 1,100", "It loses about 1,100"],
        answer: 1,
        reveal: "Each side has 375 per point. The bought calls gain about $4 \\times 375$ and the sold ones cost 375. The total vega of zero assumed that both quotes move together.",
      },
      caption: "The dashed curve is the book without any change in the quotes. The whole cup has moved up. If the quotes had fallen in the same way, it would have moved down.",
    },
  ],
  time: { name: "Move of the share", text: (t) => `up to ${num(100 * REACH * t, 1)}% each way` },
  world: ({ months, year, short }) => ({ bare: results(months / 12, year, short, false), hedged: results(months / 12, year, short, true) }),
  panels: ({ bare, hedged }, { months, year, short }) => {
    const h = vegaHedge(months / 12);
    const quiet = results(months / 12, 0, 0, true);
    const lo = Math.min(-400, Math.min(...bare, ...hedged) * 1.1);
    const hi = Math.max(1000, Math.max(...bare, ...hedged) * 1.08);
    const part = (t: number) => {
      const half = Math.round(50 * t);
      return (v: Float64Array) => [moves.slice(50 - half, 51 + half).map((m) => 100 * m), v.slice(50 - half, 51 + half)] as const;
    };
    return [
      chart({
        id: "bars",
        label: "Gamma sold and gamma bought",
        height: 330,
        span: 4,
        x: { min: 0, max: 2, ticks: [] },
        y: { min: 0, max: Math.max(60, h.gammaBought * 1.2), label: "Gamma of the calls" },
        margin: { left: 36 },
        draw: (p, t, ink) => {
          const grow = Math.min(1, 2.5 * t);
          p.bars([0.25], 0.5, [h.gammaSold], ink.drift, { alpha: 0.85 });
          p.bars([1.25], 0.5, [h.gammaBought * grow], ink.random, { alpha: 0.85 });
          p.note(num(h.gammaSold, 0), 0.5, h.gammaSold, { color: ink.drift, align: "center", dy: -10 });
          if (grow === 1) p.note(num(h.gammaBought, 0), 1.5, h.gammaBought, { color: ink.random, align: "center", dy: -10 });
        },
      }),
      chart({
        id: "result",
        label: "Result of the book for each move of the share",
        height: 330,
        span: 8,
        x: { min: -100 * REACH, max: 100 * REACH, ticks: [-4, -2, 0, 2, 4], label: "Move of the share today, in percent" },
        y: { min: lo, max: hi, label: "Result of the book", format: (v) => int(v) },
        margin: { left: 48 },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
          if (t < 0.02) return;
          const cut = part(t);
          if (year !== 0 || short !== 0) p.line(...cut(quiet), { color: ink.ink3, width: 1.5, dash: [5, 5] });
          p.line(...cut(bare), { color: ink.drift, width: 2.75 });
          p.line(...cut(hedged), { color: ink.random, width: 2.75 });
        },
      }),
    ];
  },
  readouts: ({ hedged }, { months }, t) => {
    const h = vegaHedge(months / 12);
    const half = Math.round(50 * t);
    return [
      { label: "Calls bought, for 1,000 sold", value: int(h.bought) },
      { label: "Vega for a point, sold and bought", value: `−${int(h.vega)} and +${int(h.vega)}`, ink: "drift" },
      { label: "Result if the share stands still", value: int(hedged[50]) },
      { label: half ? `Result at −${num((100 * REACH * half) / 50, 1)}%` : "Result at the edge", value: half ? int(hedged[50 - half]) : "not yet", ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: `${int(SOLD)} one-year calls sold` },
    { mark: "line", ink: "random", label: "With the shorter calls" },
  ],
});

export const scenes = { "gust-and-compass": boat, "two-hills": hills, "same-vega-other-gamma": book };
