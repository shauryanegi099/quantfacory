import { chart, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normCdf } from "@/lib/quant/normal";
import type { Kind } from "@/lib/quant/options";
import { distance, duty, FRAMES, melt, payoff, rain, RATE, SPOTS, timeLeft, type Rain, type Style } from "./maths";

const signed = (v: number, digits = 2) => `${v > 0 ? "+" : ""}${num(v, digits)}`;

/** Many possible years. The duty takes all of them, the right only the good ones. */
const rightOrDuty = scene<{ kind: string; strike: number; vol: number; seed: number }, Rain & { count: Float64Array }>({
  title: "The same price, with and without the duty",
  description: "Final prices of a share fall into a chart one after another. Each is a dot on a straight line, which is the result of a duty to buy at 100, and a dot on a bent line, which is the result of the right to buy at 100. Above the strike the two lines are the same. Below it the straight line goes on down, and the bent one stays at zero. A second chart shows both averages settling down, the one of the right clearly higher.",
  initial: { kind: "call", strike: 100, vol: 0.2, seed: 6 },
  seconds: 10,
  controls: [
    {
      choice: "kind",
      label: "Contract",
      options: [
        { value: "call", label: "To buy the share" },
        { value: "put", label: "To sell the share" },
      ],
    },
    { slider: "strike", label: "Fixed price (strike)", min: 70, max: 130, step: 1, text: (v) => int(v) },
    { slider: "vol", label: "Volatility", min: 0.05, max: 0.6, step: 0.05, text: (v) => pct(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A share costs 100, and money earns 5% a year. The **duty** to buy it for 100 in a year is worth 4.88 today. What is the **right** to buy it for 100 in a year worth, if you may also say no? (Volatility is 20%.)",
        min: 0,
        max: 30,
        step: 0.1,
        start: 6,
        truth: 10.5,
        format: (v) => num(v, 1),
        why: "More than twice as much. Whenever the share ends below 100, the duty costs you money and the right costs nothing. **All those losses are cut off, and all the gains are kept.**",
      },
      caption: "Above 100 both contracts pay the same. Below 100 only the duty hurts.",
    },
    { from: 0, to: 1, params: { kind: "put" }, caption: "Now the right to **sell** at 100. The duty to sell is worth −4.88, the right 5.57. Compare with before: $10.45 - 4.88 = 5.57$. Being allowed to say no to a purchase is worth exactly as much as this contract. Lesson 9.7 explains why." },
    {
      from: 0,
      to: 1,
      params: { vol: 0.4 },
      predict: { question: "Back to the right to buy. The share becomes twice as uncertain, and its price today is still 100. What happens to the two values?", options: ["Both rise", "The right is worth more, the duty the same", "Both fall, because the risk is larger"], answer: 1, reveal: "The duty takes the bad years with the good ones, and they balance. The right takes only the good ones." },
      caption: "The duty is still worth 4.88. The right has gone from 10.45 to 18.02. **Uncertainty is what you buy with an option.**",
    },
  ],
  time: { name: "Possible years", text: (t, { ends }) => t * ends.length < 1.5 ? "1 year" : `${int(Math.round(t * ends.length))} years` },
  world: ({ kind, strike, vol, seed }) => {
    const world = rain(kind as Kind, strike, vol, seed);
    return { ...world, count: world.ends.map((_, i) => i + 1) };
  },
  panels: ({ ends, right, must, exact, count }, { kind, strike }) => {
    const type = kind as Kind;
    const n = ends.length;
    const top = Math.max(exact.right, exact.must, 1);
    const low = Math.min(exact.must, 0);
    return [
      chart({
        id: "payoffs",
        label: "What each contract pays, for every final price",
        height: 340,
        span: 7,
        x: { min: 40, max: 200, ticks: [50, 100, 150, 200], label: "Price of the share after one year", format: int },
        y: { min: -70, max: 100, ticks: [-50, 0, 50, 100], label: "Paid to you", format: int },
        draw: (p, t, ink) => {
          const { ctx } = p.p;
          const seen = Math.max(Math.round(t * n), 1);
          p.rule("y", 0, { color: ink.ink3, dash: [] });
          p.rule("x", strike, { color: ink.ink3, dash: [2, 4] });
          p.line([40, 200], [duty(type, 40, strike), duty(type, 200, strike)], { color: ink.drift, width: 2, dash: [7, 5] });
          p.line([40, strike, 200], [payoff(type, 40, strike), 0, payoff(type, 200, strike)], { color: ink.random, width: 3 });
          ctx.globalAlpha = 0.16;
          for (let i = 0; i < seen; i++) {
            const S = ends[i];
            if (S < 40 || S > 200) continue;
            const pay = payoff(type, S, strike);
            ctx.fillStyle = ink.random;
            ctx.beginPath();
            ctx.arc(p.x(S), p.y(pay), 4, 0, 7);
            ctx.fill();
            if (pay > 0) continue;
            ctx.fillStyle = ink.drift;
            ctx.beginPath();
            ctx.arc(p.x(S), p.y(duty(type, S, strike)), 4, 0, 7);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
          const last = ends[seen - 1];
          if (t < 1 && last > 40 && last < 200) p.line([last, last], [duty(type, last, strike), 96], { color: ink.ink3, width: 1 });
        },
        over: (p, _, ink) => {
          p.note("strike", strike, 100, { dx: 5, dy: 12, color: ink.ink2 });
          const far = type === "call" ? 62 : 150;
          p.note("the duty", far, duty(type, far, strike), { align: type === "call" ? "left" : "right", dx: type === "call" ? 12 : -12, dy: 4, color: ink.drift });
          p.note("the right", far, 0, { align: "center", dy: -10, color: ink.random });
        },
      }),
      chart({
        id: "averages",
        label: "Average of both contracts so far, in today's money",
        height: 340,
        span: 5,
        scrub: true,
        x: { min: 1, max: n, ticks: [1, 400, 800, 1200], label: "Possible years so far", format: int },
        y: { min: low - 0.35 * (top - low), max: top + 0.35 * (top - low), label: "Average, worth today", format: (v) => num(v, 0) },
        margin: { left: 40 },
        reveal: true,
        still: (p, ink) => {
          p.line(count, right, { color: ink.random, width: 2.5 });
          p.line(count, must, { color: ink.drift, width: 2.5 });
        },
        draw: (p, t, ink) => {
          if (t === 0) return; // a question may be open
          p.rule("y", exact.right, { color: ink.theory });
          p.rule("y", exact.must, { color: ink.theory });
        },
      }),
    ];
  },
  readouts: ({ ends, right, must, exact }, _, t) => {
    const i = Math.max(Math.round(t * ends.length), 1) - 1;
    const known = (v: number) => (t > 0 ? num(v, 2) : undefined); // not while a question is open
    return [
      { label: "The right", value: num(right[i], 2), theory: known(exact.right), ink: "random" },
      { label: "The duty", value: num(must[i], 2), theory: known(exact.must), ink: "drift" },
      { label: "Being allowed to say no", value: num(right[i] - must[i], 2), theory: known(exact.right - exact.must) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "The right" },
    { mark: "dash", ink: "drift", label: "The duty" },
    { mark: "dash", ink: "theory", label: "Exact value today" },
  ],
});

const frameTime = Float64Array.from({ length: FRAMES + 1 }, (_, i) => (12 * i) / FRAMES);

/** The value of an option sinks onto its payoff as time runs out. */
const optionMelts = scene<{ contract: string; spot: number; vol: number }, { sheets: Float64Array[]; kind: Kind; at: number; story: Float64Array }>({
  title: "How an option melts",
  description: "A smooth curve shows what an option is worth today for every price of the share. Under it lies the bent line of the payoff. As the months pass, the curve sinks and finally lies on the bent line. The space between them, coloured, is what the remaining time is worth. For a put that can be used only on the last day, the curve lies below the bent line when the share is very cheap. A second chart follows the value at one price of the share over the year.",
  initial: { contract: "call", spot: 100, vol: 0.2 },
  seconds: 10,
  controls: [
    {
      choice: "contract",
      label: "Option",
      options: [
        { value: "call", label: "Call, last day only" },
        { value: "put", label: "Put, last day only" },
        { value: "any", label: "Put, on any day" },
      ],
    },
    { slider: "spot", label: "Price of the share", min: 60, max: 140, step: 1, text: (v) => int(v) },
    { slider: "vol", label: "Volatility", min: 0.1, max: 0.5, step: 0.05, text: (v) => pct(v, 0) },
  ],
  steps: [
    {
      from: 0,
      to: 0.75,
      guess: {
        question: "The right to buy at 100 costs 10.45 with one year to go. Nine months pass, and the share is at 100 again. A quarter of the time is left. What is the right worth now?",
        min: 0,
        max: 10,
        step: 0.1,
        start: 2.6,
        truth: 4.6,
        format: (v) => num(v, 1),
        why: "The size of a typical move grows with the **square root** of time. A quarter of the time leaves half of the typical move, and so almost half of the value.",
      },
      caption: "The curve sinks slowly at first.",
    },
    { from: 0.75, to: 1, caption: "The rest goes in three months, and fastest at the very end. On the last day the curve **is** the payoff. An option whose share stands exactly at the strike ends worth nothing." },
    {
      from: 0,
      to: 1,
      params: { contract: "put", spot: 70 },
      predict: { question: "The right to **sell** at 100, on the last day only. The share is at 70. Used today it would bring 30, yet it is worth 25.56. The share stays at 70. What happens to the value as the months pass?", options: ["It falls, as it did for the call", "It climbs", "It stays where it is"], answer: 1, reveal: "You will probably get about 30, but only on the last day, and money earns 5%. Each month brings that day closer." },
      caption: "At the start the curve lies **below** the bent line on the left. There, time works for the owner. Options that can be used on the last day only are called **European**.",
    },
    { from: 0, to: 1, params: { contract: "any", spot: 70 }, caption: "The same put, which may be used on any day: an **American** option. Its curve never goes below the bent line. Where the two touch, waiting is worth nothing any more, and the best thing is to use it now." },
  ],
  time: { name: "Months passed", text: (t) => `${num(12 * t, 1)} months` },
  world: ({ contract, spot, vol }) => {
    const kind: Kind = contract === "call" ? "call" : "put";
    const style: Style = contract === "any" ? "american" : "european";
    const sheets = melt(kind, style, vol, RATE);
    const at = SPOTS.findIndex((s) => s >= spot - 1e-9);
    return { sheets, kind, at, story: Float64Array.from(sheets, (s) => s[at]) };
  },
  panels: ({ sheets, kind, at, story }) => {
    const ends = SPOTS.map((s) => payoff(kind, s, 100));
    const high = Math.max(...story, ends[at]);
    const low = Math.min(...story, ends[at]);
    const room = Math.max(0.12 * (high - low), 0.5);
    const frame = (t: number) => {
      const f = t * FRAMES;
      const i = Math.min(Math.floor(f), FRAMES - 1);
      return sheets[i].map((v, k) => v + (f - i) * (sheets[i + 1][k] - v));
    };
    return [
      chart({
        id: "curve",
        label: "Value of the option against the price of the share",
        height: 340,
        span: 7,
        x: { min: 50, max: 150, ticks: [50, 75, 100, 125, 150], label: "Price of the share", format: int },
        y: { min: 0, max: 56, ticks: [0, 10, 20, 30, 40, 50], label: "Value of the option", format: int },
        draw: (p, t, ink) => {
          const now = frame(t);
          const { ctx } = p.p;
          ctx.fillStyle = ink.random;
          ctx.globalAlpha = 0.2;
          ctx.beginPath();
          SPOTS.forEach((s, k) => (k ? ctx.lineTo(p.x(s), p.y(now[k])) : ctx.moveTo(p.x(s), p.y(now[k]))));
          for (let k = SPOTS.length - 1; k >= 0; k--) ctx.lineTo(p.x(SPOTS[k]), p.y(ends[k]));
          ctx.closePath();
          ctx.fill();
          ctx.globalAlpha = 1;
          p.line(SPOTS, ends, { color: ink.drift, width: 2, dash: [7, 5] });
          p.line(SPOTS, now, { color: ink.random, width: 3 });
          p.line([SPOTS[at], SPOTS[at]], [0, now[at]], { color: ink.ink3, width: 1, dash: [2, 3] });
        },
        over: (p, t, ink) => {
          const v = frame(t)[at];
          p.dot(SPOTS[at], v, ink.random, 6);
          p.note(num(v, 2), SPOTS[at], v, { dx: kind === "call" ? -10 : 10, dy: -8, align: kind === "call" ? "right" : "left", color: ink.random });
        },
      }),
      chart({
        id: "story",
        label: "Value at this price of the share, month by month",
        height: 340,
        span: 5,
        scrub: true,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months passed", format: int },
        y: { min: Math.max(low - room, 0), max: high + room, label: "Value at the dot", format: (v) => num(v, high - low > 6 ? 0 : 1) },
        margin: { left: 42 },
        reveal: true,
        still: (p, ink) => p.line(frameTime, story, { color: ink.random, width: 2.5 }),
        draw: (p, _, ink) => p.rule("y", ends[at], { color: ink.drift, dash: [7, 5] }),
        over: (p, t, ink) => {
          const f = t * FRAMES;
          const i = Math.min(Math.floor(f), FRAMES - 1);
          p.dot(12 * t, story[i] + (f - i) * (story[i + 1] - story[i]), ink.random);
        },
      }),
    ];
  },
  readouts: ({ kind, story, at }, _, t) => {
    const f = t * FRAMES;
    const i = Math.min(Math.floor(f), FRAMES - 1);
    const v = story[i] + (f - i) * (story[i + 1] - story[i]);
    const pays = payoff(kind, SPOTS[at], 100);
    return [
      { label: "Value now", value: num(v, 2), ink: "random" },
      { label: "Payoff if it ended now", value: num(pays, 2), ink: "drift" },
      { label: "Difference", value: signed(v - pays) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Value of the option" },
    { mark: "dash", ink: "drift", label: "Payoff" },
    { mark: "bar", ink: "random", label: "Worth of the time left" },
  ],
});

const SPAN = Math.log(52);
const ago = (T: number) => -Math.log(T) / SPAN;
const NAMES: [number, string][] = [
  [1, "1 year"],
  [0.25, "3 months"],
  [1 / 12, "1 month"],
  [1 / 52, "1 week"],
];

/** A strike that stays where it is moves out of reach. */
const strikeDistance = scene<{ part: number; vol: number }, { most: number }>({
  title: "A strike that runs away",
  description: "A hill shows how likely each final price is, measured in percent of the forward price. A vertical line marks a strike ten percent below. With one year to go, a large part of the hill lies beyond the strike and is coloured. As the last day comes closer, the hill becomes narrow, and the strike, which has not moved, is left far outside. A second chart counts how many typical moves lie between the forward price and the strike. The count climbs more and more steeply.",
  initial: { part: 0.9, vol: 0.2 },
  seconds: 9,
  controls: [
    { slider: "part", label: "Strike, part of the forward price", min: 0.7, max: 1.3, step: 0.01, text: (v) => pct(v, 0) },
    { slider: "vol", label: "Volatility", min: 0.1, max: 0.6, step: 0.05, text: (v) => pct(v, 0) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A strike lies 10% below the forward price. With one year to go, that is about half of a typical move (volatility 20%). How many typical moves is it with one week to go?",
        min: 0,
        max: 10,
        step: 0.1,
        start: 0.5,
        truth: 3.8,
        format: (v) => num(v, 1),
        why: "A week is a 52nd of a year, so a typical move is $\\sqrt{52} = 7.2$ times smaller. The strike has not moved, and it is 7.2 times further away.",
      },
      caption: "The hill becomes narrow. The strike stays where it is.",
    },
    { from: 0, to: 1, caption: "Look at the coloured part. In this model the final price is below the strike with a chance of 33% after a year, and of 0.008% after a week. That is why it helps to measure strikes in **typical moves** and not in percent." },
    { from: 0, to: 1, params: { vol: 0.4 }, caption: "With twice the volatility the same strike is only half as far away, 1.9 typical moves with a week to go. \"10% below\" means nothing until you say for how long and in which market." },
  ],
  time: { name: "Time left", text: (t) => (timeLeft(t) > 0.16 ? `${num(12 * timeLeft(t), 1)} months` : `${int(365 * timeLeft(t))} days`) },
  world: ({ part, vol }) => ({ most: Math.max(Math.abs(distance(part, vol, 1 / 52)), 1) }),
  panels: ({ most }, { part, vol }) => [
    chart({
      id: "hill",
      label: "How likely each final price is",
      height: 330,
      span: 6,
      x: { min: 0.4, max: 1.6, ticks: [0.5, 0.75, 1, 1.25, 1.5], label: "Final price, in percent of the forward price", format: (v) => pct(v, 0) },
      y: { min: 0, max: 1.18, ticks: [], label: "More likely", format: () => "" },
      margin: { left: 16 },
      draw: (p, t, ink) => {
        const s = vol * Math.sqrt(timeLeft(t));
        const hill = (x: number) => Math.exp(-0.5 * ((Math.log(x) + 0.5 * s * s) / s) ** 2);
        const { ctx } = p.p;
        const fill = (from: number, to: number, color: string, alpha: number) => {
          if (to <= from) return;
          ctx.fillStyle = color;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.moveTo(p.x(from), p.y(0));
          for (let i = 0; i <= 240; i++) {
            const x = from + (i / 240) * (to - from);
            ctx.lineTo(p.x(x), p.y(hill(x)));
          }
          ctx.lineTo(p.x(to), p.y(0));
          ctx.fill();
          ctx.globalAlpha = 1;
        };
        const below = part <= 1;
        fill(0.4, part, below ? ink.random : ink.drift, below ? 0.7 : 0.25);
        fill(part, 1.6, below ? ink.drift : ink.random, below ? 0.25 : 0.7);
        const xs = Float64Array.from({ length: 481 }, (_, i) => 0.4 + (1.2 * i) / 480);
        p.line(xs, xs.map(hill), { color: ink.ink2, width: 1.75 });
        p.rule("x", part, { color: ink.random, dash: [], width: 2 });
      },
      over: (p, _, ink) => p.note("strike", part, 1.1, { dx: part <= 1 ? -6 : 6, align: part <= 1 ? "right" : "left", color: ink.random }),
    }),
    chart({
      id: "count",
      label: "Distance of the strike, in typical moves",
      height: 330,
      span: 6,
      scrub: true,
      x: { min: 0, max: 1, ticks: NAMES.map(([T]) => ago(T)), label: "Time left", format: (v) => NAMES.find(([T]) => Math.abs(ago(T) - v) < 1e-6)?.[1] ?? "" },
      y: { min: 0, max: 1.15 * most, label: "Typical moves between forward price and strike", format: (v) => num(v, most > 2 ? 0 : 1) },
      margin: { left: 34, right: 26 },
      draw: (p, t, ink) => p.curve((x) => Math.abs(distance(part, vol, timeLeft(x))), { color: ink.theory, width: 3, from: 0, to: Math.max(t, 0.001) }),
      over: (p, t, ink) => {
        const d = Math.abs(distance(part, vol, timeLeft(t)));
        p.dot(t, d, ink.theory, 6);
        p.note(num(d, 2), t, d, { dx: t > 0.8 ? -10 : 8, dy: -9, align: t > 0.8 ? "right" : "left", color: ink.theory });
      },
    }),
  ],
  readouts: (_, { part, vol }, t) => {
    const s = vol * Math.sqrt(timeLeft(t));
    const chance = normCdf((Math.log(part) + 0.5 * s * s) / s);
    const beyond = part <= 1 ? chance : 1 - chance;
    return [
      { label: "A typical move until the end", value: pct(s, 1), ink: "drift" },
      { label: "Distance of the strike", value: `${num(Math.abs(distance(part, vol, timeLeft(t))), 2)} moves`, ink: "theory" },
      { label: "Chance of ending beyond it", value: pct(beyond, beyond < 0.01 ? 3 : 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Beyond the strike" },
    { mark: "bar", ink: "drift", label: "Not beyond it" },
    { mark: "line", ink: "theory", label: "Distance of the strike" },
  ],
});

export const scenes = { "right-or-duty": rightOrDuty, "option-melts": optionMelts, "strike-distance": strikeDistance };
