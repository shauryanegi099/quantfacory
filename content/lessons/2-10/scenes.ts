import { chart, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { std } from "@/lib/quant/stats";
import { fairPrices, LAST, peekGain } from "./maths";

const LEGS = 12;
const DRIVERS = 600;
const BASE = 4;
const DELAY = 4;
const HOPE = 2.5;
const legsDone = (t: number) => Math.min(LEGS, Math.floor(t * LEGS + 1e-9));

/** An arrival time that is updated after every leg, for one driver and for all of them. */
const arrival = scene<{ app: string; seed: number }, { shown: Float64Array[]; mean: Float64Array; spread: Float64Array }>({
  title: "The arrival time keeps changing",
  description:
    "Many drivers make the same journey of twelve legs, and after each leg an app shows a new estimate of the total time. The estimate of one driver jumps up and down. The estimates of all drivers start at the same number and fan out, but their average stays level. On the right, two stacked areas show how uncertainty moves from still open to already known, while the total stays the same. An app that is too hopeful at the start gives estimates that creep upwards on average.",
  initial: { app: "honest", seed: 42 },
  seconds: 10,
  controls: [
    {
      choice: "app",
      label: "The app",
      options: [
        { value: "honest", label: "honest: the average, given what is known" },
        { value: "hopeful", label: "hopeful: expects smaller delays" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.5,
      guess: {
        question: "At the start, an app says 96 minutes to everybody, and 96 is the true average. Halfway, every driver gets a new estimate. Some have lost time and some have gained. What is the average of all the new estimates?",
        min: 70,
        max: 140,
        start: 108,
        truth: 96,
        format: (v) => `${num(v, 0)} min`,
        why: "Bad surprises and good ones balance. If you could tell in advance that the estimates would go up, 96 would have been the wrong number to start with.",
      },
      caption: "Each line is one driver's estimate. They spread out as news comes in. The blue line, their average, **stays where it was**.",
    },
    { from: 0.5, to: 1, caption: "On the right, watch the uncertainty change hands. What was *still open* becomes *already known*. The two parts always add up to the same total. This is the law of total variance." },
    {
      from: 0,
      to: 1,
      params: { app: "hopeful" },
      caption: "This app expects delays of 2.5 minutes a leg, and they are 4. It starts at 78, and then its estimates creep up, leg after leg. **A forecast that you can expect to be revised in one direction is a bad forecast.**",
    },
  ],
  time: { name: "Legs done", text: (t) => `${legsDone(t)} of ${LEGS} legs` },
  world: ({ app, seed }) => {
    const rng = createRng(seed);
    const ahead = BASE + (app === "honest" ? DELAY : HOPE);
    const shown = Array.from({ length: DRIVERS }, () => {
      const line = new Float64Array(LEGS + 1);
      let gone = 0;
      for (let k = 0; k <= LEGS; k++) {
        if (k) gone += BASE - DELAY * Math.log(1 - rng.uniform());
        line[k] = gone + (LEGS - k) * ahead;
      }
      return line;
    });
    const at = (k: number) => Float64Array.from(shown, (line) => line[k]);
    const mean = Float64Array.from({ length: LEGS + 1 }, (_, k) => at(k).reduce((a, b) => a + b, 0) / DRIVERS);
    const spread = Float64Array.from({ length: LEGS + 1 }, (_, k) => std(at(k)) ** 2);
    return { shown, mean, spread };
  },
  panels: ({ shown, mean, spread }) => {
    const legs = range(0, LEGS, LEGS);
    const total = LEGS * DELAY * DELAY;
    return [
      chart({
        id: "estimates",
        label: "The estimate on the screen after each leg",
        height: 340,
        span: 7,
        scrub: true,
        x: { min: 0, max: LEGS, label: "Legs done" },
        y: { min: 55, max: 155, label: "Estimated total, minutes" },
        draw: (p, t, ink) => {
          const count = Math.max(1, Math.floor(t * LEGS) + 1);
          for (let i = 1; i <= 90; i++) p.line(legs, shown[i], { color: ink.random, width: 1, alpha: 0.2, count });
          p.rule("y", LEGS * (BASE + DELAY), { color: ink.theory, width: 1.5 });
          p.line(legs, shown[0], { color: ink.random, width: 3, count });
          p.line(legs, mean, { color: ink.drift, width: 3, count });
        },
        over: (p, t, ink) => {
          const k = legsDone(t);
          p.dot(k, shown[0][k], ink.random, 5);
          p.dot(k, mean[k], ink.drift, 5);
        },
      }),
      chart({
        id: "uncertainty",
        label: "Variance: already known, and still open",
        height: 340,
        span: 5,
        x: { min: 0, max: LEGS, label: "Legs done" },
        y: { min: 0, max: total * 1.22, label: "Variance, minutes squared" },
        draw: (p, t, ink) => {
          const k = t * LEGS;
          const known = (x: number) => DELAY * DELAY * x;
          p.band([0, k], [0, 0], [0, known(k)], ink.drift, 0.45);
          p.band([0, k], [0, known(k)], [total, total], ink.random, 0.35);
          p.rule("y", total, { color: ink.theory, width: 2 });
          p.line([0, LEGS], [0, total], { color: ink.theory, width: 1.25, alpha: 0.5 });
          for (let i = 0; i <= legsDone(t); i++) p.dot(i, spread[i], ink.drift, 4);
        },
        over: (p, t, ink) => {
          if (t > 0.35) {
            p.note("still open", 0.5, total * 0.86, { color: ink.random });
            p.note("already known", t * LEGS, total * 0.07, { dx: -6, align: "right", color: ink.drift });
          }
        },
      }),
    ];
  },
  readouts: ({ shown, mean, spread }, _, t) => {
    const k = legsDone(t);
    return [
      { label: "This driver's estimate", value: `${num(shown[0][k], 0)} min`, ink: "random" },
      { label: "Average of all estimates", value: `${num(mean[k], 1)} min`, theory: `${LEGS * (BASE + DELAY)} min`, ink: "drift" },
      { label: "Spread between drivers", value: `${num(Math.sqrt(spread[k]), 1)} min`, theory: num(DELAY * Math.sqrt(k), 1), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Drivers, one of them bold" },
    { mark: "line", ink: "drift", label: "Average of all drivers" },
    { mark: "dash", ink: "theory", label: "True average, and total variance" },
  ],
});

const PATHS = 2000;
const dayOf = (t: number) => Math.min(LAST, Math.floor(t * LAST + 1e-9));

/** A claim on a price: its fair value now is the average over the futures that are still possible. */
const fairPriceNow = scene<{ kind: string; strike: number; seed: number }, { price: Float64Array[]; claim: Float64Array[]; mean: Float64Array }>({
  title: "The fair price now",
  description:
    "A price moves up or down by 1 each day for twenty days. On the left, a cone shows every price that can still be reached, and dots at the right edge show how likely each final price is. As days pass the cone shrinks. On the right, the fair price of a claim on the final price is updated each day. For one path it wanders until it lands on what the claim pays. The average over two thousand paths stays level all the time.",
  initial: { kind: "call", strike: 100, seed: 10 },
  seconds: 11,
  controls: [
    {
      choice: "kind",
      label: "The claim pays, on day 20",
      options: [
        { value: "call", label: "the price minus the strike, if positive" },
        { value: "ticket", label: "10 if the price is above the strike" },
      ],
    },
    { slider: "strike", label: "Strike", min: 94, max: 106, step: 2, text: (v) => num(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.6,
      guess: {
        question: "A price starts at 100 and moves up or down by 1 each day, like a coin toss. After 20 days a claim pays you the amount above 100, or nothing. What is it worth today, as an average?",
        min: 0,
        max: 10,
        step: 0.05,
        start: 5,
        truth: 1.76,
        format: (v) => num(v, 2),
        why: "Most final prices are close to 100. More than half of all paths pay nothing, and the others pay about 4 on average.",
      },
      caption: "The cone holds every future that is **still possible**. Each day it loses the half that did not happen, and the fair price is the average over what remains.",
    },
    {
      from: 0.6,
      to: 1,
      predict: {
        question: "Suppose the claim has become much more expensive than it was at the start. What is its average price tomorrow?",
        options: ["Higher, it is on a good run", "Lower, it must come back to 1.76", "Exactly what it is now"],
        answer: 2,
        reveal: "Today's price is already the average of the two possible prices of tomorrow.",
      },
      caption: "One path ends where its luck takes it. The blue average of two thousand paths **stays level**. Good and bad news cancel, because the price already contained everything that could be expected.",
    },
    { from: 0, to: 1, params: { kind: "ticket" }, caption: "This claim pays 10 or nothing. Its fair price divided by 10 is the probability of being paid, given today. On the last days one step can move it by several units: the news is no longer about a detail, it decides everything." },
  ],
  time: { name: "Days", text: (t) => `day ${dayOf(t)}` },
  world: ({ kind, strike, seed }) => {
    const rng = createRng(seed);
    const table = fairPrices(kind, strike);
    const price: Float64Array[] = [];
    const claim: Float64Array[] = [];
    const mean = new Float64Array(LAST + 1);
    for (let i = 0; i < PATHS; i++) {
      const s = new Float64Array(LAST + 1);
      const c = new Float64Array(LAST + 1);
      let ups = 0;
      for (let k = 0; k <= LAST; k++) {
        if (k && rng.uniform() < 0.5) ups++;
        s[k] = 100 + 2 * ups - k;
        c[k] = table[k][ups];
        mean[k] += c[k] / PATHS;
      }
      price.push(s);
      claim.push(c);
    }
    return { price, claim, mean };
  },
  panels: ({ price, claim, mean }, { kind, strike }) => {
    const days = range(0, LAST, LAST);
    const start = fairPrices(kind, strike)[0][0];
    return [
      chart({
        id: "price",
        label: "The price so far, and every price that can still be reached",
        height: 340,
        span: 6,
        x: { min: 0, max: LAST + 1.5, ticks: [0, 5, 10, 15, 20], label: "Days" },
        y: { min: 78, max: 122, label: "Price" },
        draw: (p, t, ink) => {
          const k = dayOf(t);
          const now = price[0][k];
          const left = LAST - k;
          p.rule("y", strike, { color: ink.ink3, dash: [6, 4] });
          if (left) p.band([k, LAST], [now, now - left], [now, now + left], ink.random, 0.16);
          p.line(days, price[0], { color: ink.random, width: 2.5, count: k + 1 });
          // How likely each final price is, seen from today.
          let chance = 0.5 ** left;
          for (let ups = 0; ups <= left; ups++) {
            const end = now - left + 2 * ups;
            if (chance > 0.002) p.dot(LAST + 0.7, end, end > strike ? ink.random : ink.ink3, 1.5 + 9 * Math.sqrt(chance));
            chance *= (left - ups) / (ups + 1);
          }
        },
        over: (p, t, ink) => {
          p.dot(dayOf(t), price[0][dayOf(t)], ink.random, 5.5);
          p.note("strike", 0, strike, { dx: 4, dy: -6, color: ink.ink2 });
        },
      }),
      chart({
        id: "claim",
        label: "The fair price of the claim, updated each day",
        height: 340,
        span: 6,
        scrub: true,
        x: { min: 0, max: LAST, label: "Days" },
        y: { min: 0, max: kind === "ticket" ? 10.6 : Math.max(8, start * 2.6), label: "Fair price of the claim" },
        draw: (p, t, ink) => {
          const count = dayOf(t) + 1;
          for (let i = 1; i <= 70; i++) p.line(days, claim[i], { color: ink.random, width: 1, alpha: 0.18, count });
          p.rule("y", start, { color: ink.theory, width: 1.75 });
          p.line(days, claim[0], { color: ink.random, width: 3, count });
          p.line(days, mean, { color: ink.drift, width: 3, count });
        },
        over: (p, t, ink) => {
          p.dot(dayOf(t), claim[0][dayOf(t)], ink.random, 5.5);
          p.dot(dayOf(t), mean[dayOf(t)], ink.drift, 5);
        },
      }),
    ];
  },
  readouts: ({ price, claim, mean }, { kind, strike }, t) => [
    { label: "Price now", value: num(price[0][dayOf(t)], 0), ink: "random" },
    { label: "Fair price of the claim now", value: num(claim[0][dayOf(t)], 2), ink: "random" },
    { label: "Average over 2,000 paths", value: num(mean[dayOf(t)], 2), theory: num(fairPrices(kind, strike)[0][0], 2), ink: "drift" },
  ],
  legend: [
    { mark: "line", ink: "random", label: "Paths, one of them bold" },
    { mark: "band", ink: "random", label: "Still possible" },
    { mark: "line", ink: "drift", label: "Average over all paths" },
    { mark: "dash", ink: "theory", label: "Fair price on day 0" },
  ],
});

const DAYS = 250;
const HISTORIES = 60;
const MONEY = 1000;

/** The same rule on pure noise, once with a signal that already contains the day it trades. */
const tooEarly = scene<{ signal: string; window: number; seed: number }, { price: Float64Array; hold: Int8Array; gain: Float64Array[]; mean: Float64Array }>({
  title: "One day too early",
  description:
    "A trading rule buys when the last few days were up on balance and sells when they were down. The price is pure noise. On the left, one price history is coloured by what the rule holds. On the right, the summed gains of sixty histories are drawn. When the signal already contains the day that is traded, nearly all lines climb steeply. When the signal stops at yesterday, the lines spread out evenly around zero.",
  initial: { signal: "today", window: 5, seed: 8 },
  seconds: 9,
  controls: [
    {
      choice: "signal",
      label: "The signal for today's trade uses prices",
      options: [
        { value: "today", label: "up to today's close" },
        { value: "yesterday", label: "up to yesterday's close" },
      ],
    },
    { slider: "window", label: "Days in the signal", min: 1, max: 20, step: 1, text: (v) => num(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A price is pure noise and moves by 1% a day. A rule buys 100,000 when the last five days were up on balance, and sells 100,000 when they were down. By mistake, the code counts today among the five. What does the backtest earn in a year, on average?",
        min: -50_000,
        max: 200_000,
        step: 100,
        start: 5_000,
        truth: 89_200,
        format: int,
        why: "On a day with a large rise, the five days are more likely to be up, because this day is one of them. The rule buys on days that have already risen.",
      },
      caption: "A smooth climb in almost every history, out of **pure noise**. No forecast was needed. The rule had already seen the answer.",
    },
    { from: 0, to: 1, params: { signal: "yesterday" }, caption: "Move the signal back by one day, so that it uses only what was known. The gains are gone. The lines spread out around zero as chance would have them." },
    { from: 0, to: 1, params: { signal: "today", window: 20 }, caption: "With twenty days in the signal, today is only a small part of it. The mistake is harder to see, and it still makes about 45,000 a year out of nothing." },
  ],
  time: { name: "Days", text: (t) => `day ${int(Math.max(1, t * DAYS))}` },
  world: ({ signal, window, seed }) => {
    const rng = createRng(seed);
    const lag = signal === "today" ? 0 : 1;
    const price = new Float64Array(DAYS + 1).fill(100);
    const hold = new Int8Array(DAYS + 1);
    const mean = new Float64Array(DAYS + 1);
    const gain = Array.from({ length: HISTORIES }, (_, h) => {
      const z = Float64Array.from({ length: DAYS + 1 + window + 1 }, () => rng.normal());
      const line = new Float64Array(DAYS + 1);
      for (let d = 1; d <= DAYS; d++) {
        const i = d + window;
        let sum = 0;
        for (let j = 0; j < window; j++) sum += z[i - lag - j];
        const side = sum > 0 ? 1 : -1;
        line[d] = line[d - 1] + side * MONEY * z[i];
        mean[d] += line[d] / HISTORIES;
        if (h === 0) {
          hold[d] = side;
          price[d] = price[d - 1] * (1 + 0.01 * z[i]);
        }
      }
      return line;
    });
    return { price, hold, gain, mean };
  },
  panels: ({ price, hold, gain, mean }, { signal, window }) => {
    const days = range(0, DAYS, DAYS);
    const slope = signal === "today" ? MONEY * peekGain(window) : 0;
    const top = Math.max(60_000, slope * DAYS * 1.35);
    return [
      chart({
        id: "history",
        label: "One price history, coloured by what the rule holds",
        height: 330,
        span: 5,
        x: { min: 0, max: DAYS, label: "Days" },
        y: { min: Math.min(...price) - 2, max: Math.max(...price) + 2, label: "Price of one history" },
        draw: (p, t, ink) => {
          const n = Math.max(1, Math.round(t * DAYS));
          for (let d = 1; d <= n; d++) p.line([d - 1, d], [price[d - 1], price[d]], { color: hold[d] > 0 ? ink.drift : ink.random, width: 2 });
        },
      }),
      chart({
        id: "gains",
        label: "Summed gains of sixty histories",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: DAYS, label: "Days" },
        y: { min: -50_000, max: top, format: (v) => (v ? `${num(v / 1000, 0)}K` : "0"), label: "Summed gains" },
        draw: (p, t, ink) => {
          const count = Math.max(1, Math.round(t * DAYS)) + 1;
          if (!slope) p.band(days, days.map((d) => -1.96 * MONEY * Math.sqrt(d)), days.map((d) => 1.96 * MONEY * Math.sqrt(d)), ink.theory, 0.13);
          for (let h = 1; h < HISTORIES; h++) p.line(days, gain[h], { color: ink.random, width: 1, alpha: 0.25, count });
          p.line(days, gain[0], { color: ink.random, width: 2.75, count });
          p.line([0, DAYS], [0, slope * DAYS], { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(days, mean, { color: ink.drift, width: 3, count });
        },
      }),
    ];
  },
  readouts: ({ gain, mean }, { signal, window }, t) => {
    const n = Math.max(1, Math.round(t * DAYS));
    const slope = signal === "today" ? MONEY * peekGain(window) : 0;
    return [
      { label: "This history", value: int(gain[0][n]), ink: "random" },
      { label: "Average of sixty", value: int(mean[n]), theory: int(slope * n), ink: "drift" },
      { label: "Histories with a gain", value: `${gain.filter((g) => g[n] > 0).length} of ${HISTORIES}` },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Holds the share (left), average (right)" },
    { mark: "line", ink: "random", label: "Has sold it (left), histories (right)" },
    { mark: "dash", ink: "theory", label: "Exact average" },
  ],
});

export const scenes = { "arrival-updates": arrival, "fair-price-now": fairPriceNow, "one-day-too-early": tooEarly };
