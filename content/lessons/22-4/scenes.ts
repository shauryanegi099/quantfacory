import { chart, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { mean } from "@/lib/quant/stats";
import { balances, borrowers, durationOf, OWN, payment, PEOPLE, poolPrice, WAVE, yearlySpeed, type Borrowers } from "./maths";

const LOAN = 200_000;
const goes = scene<{ rate: number; years: number }, { owed: Float64Array; interest: Float64Array; pay: number; months: Float64Array }>({
  title: "Where the payment goes",
  description:
    "A loan of 200,000 is paid back over thirty years with 360 equal payments of 1,199. At first 1,000 of each payment is interest and only 199 reduces the debt. The interest part shrinks slowly and then fast. The debt follows a curve that stays high for long: after half of the time 142,000 of the 200,000 are still owed.",
  initial: { rate: 6, years: 30 },
  seconds: 9,
  controls: [
    { slider: "rate", label: "Interest rate, a year", min: 1, max: 10, step: 0.5, text: (v) => `${num(v, 1)}%` },
    { slider: "years", label: "Length of the loan", min: 10, max: 40, step: 5, text: (v) => `${num(v, 0)} years` },
  ],
  steps: [
    {
      from: 0,
      to: 0.5,
      guess: {
        question: "You borrow 200,000 at 6% and pay it back over 30 years, with the same payment every month. How much do you still owe after 15 years?",
        min: 0,
        max: 200000,
        step: 1000,
        start: 100000,
        truth: 142098,
        format: (v) => num(v, 0),
        why: "Interest is due on the whole debt first. In the first month that is 1,000 of the 1,199 that you pay.",
      },
      caption: "Half of the time has passed, and 71% of the debt is still there. **Early payments are nearly all interest.**",
    },
    { from: 0.5, to: 1, caption: "The debt falls to one half only after 21 years. Then it goes fast: less debt, less interest, and more of each payment for the debt. Over 30 years the interest adds up to 231,676, more than the loan." },
    { from: 0, to: 1, params: { rate: 2 }, caption: "At 2% the payment is 739, and the debt falls almost along a straight line. **The curve is made by the interest rate**, and not by the length." },
  ],
  time: { name: "Time", text: (t, _, { years }) => `${num(t * years, 1)} years` },
  world: ({ rate, years }) => {
    const n = years * 12;
    const owed = balances(rate / 100, n).map((b) => LOAN * b);
    return { owed, interest: owed.subarray(0, n).map((b) => (b * rate) / 1200), pay: LOAN * payment(rate / 100, n), months: range(0, years, n) };
  },
  panels: ({ owed, interest, pay, months }, { years }) => {
    const n = interest.length;
    const at = (t: number) => Math.max(1, Math.round(t * n));
    const ticks = [0, years / 2, years];
    return [
      chart({
        id: "split",
        label: "Each monthly payment: interest and money back",
        height: 320,
        span: 6,
        scrub: true,
        x: { min: 0, max: years, ticks, label: "Years" },
        y: { min: 0, max: pay * 1.15, label: "Paid in the month" },
        draw: (p, t, ink) => {
          const k = at(t);
          const x = months.subarray(0, k);
          p.band(x, interest.subarray(0, k).map(() => 0), interest.subarray(0, k), ink.random, 0.55);
          p.band(x, interest.subarray(0, k), interest.subarray(0, k).map(() => pay), ink.drift, 0.55);
        },
      }),
      chart({
        id: "owed",
        label: "What is still owed",
        height: 320,
        span: 6,
        scrub: true,
        x: { min: 0, max: years, ticks, label: "Years" },
        y: { min: 0, max: 220, ticks: [0, 50, 100, 150, 200], label: "Owed, thousands" },
        still: (p, ink) => p.line([0, years], [200, 0], { color: ink.theory, dash: [6, 4] }),
        draw: (p, t, ink) => p.line(months, owed.map((b) => b / 1000), { color: ink.drift, width: 3, count: at(t) + 1 }),
        over: (p, t, ink) => p.dot(months[at(t)], owed[at(t)] / 1000, ink.drift),
      }),
    ];
  },
  readouts: ({ owed, interest, pay }, _, t) => {
    const k = Math.max(1, Math.round(t * interest.length));
    return [
      { label: "Payment, every month", value: num(pay, 2) },
      { label: "Interest in this one", value: num(interest[k - 1], 2), ink: "random" },
      { label: "Still owed", value: num(owed[k], 0), ink: "drift" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Interest" },
    { mark: "bar", ink: "drift", label: "Pays back the debt" },
    { mark: "dash", ink: "theory", label: "If it fell evenly" },
  ],
});

const HIGH = 9;
const LOW = 3;
const N = 120;
const rateAt = (t: number) => HIGH - (HIGH - LOW) * t;
const stops = scene<{ top: number; hurdle: number }, { m: Float64Array; pool: Float64Array; fixed: Float64Array; speed: Float64Array }>({
  title: "The price that stops rising",
  description:
    "The value of 100 owed at 6 percent is drawn against the rate for new loans, from 9 percent down to 3. If nobody could repay early, the value would rise along a steep curve, to 126.8 at a rate of 4 percent. The value of the pool follows this curve at high rates and bends flat below 6 percent, near 103. A second curve shows why: the share of borrowers that leave in a year goes from 5 percent to 50 percent when a new loan is one or two points cheaper.",
  initial: { top: 45, hurdle: 1 },
  seconds: 7,
  controls: [
    { slider: "top", label: "Extra leavers when rates are low, a year", min: 0, max: 90, step: 5, text: (v) => `${num(v, 0)}%` },
    { slider: "hurdle", label: "Gain at which half of them act", min: 0, max: 2.5, step: 0.25, text: (v) => `${num(v, 2)} points` },
  ],
  steps: [
    {
      from: 0.5,
      to: 5 / 6,
      guess: {
        question: "You own a pool of loans at 6%, and it is worth 100. The rate for new loans falls to 4%. If nobody could repay early, your loans would now be worth 126.8. What is the pool worth?",
        min: 80,
        max: 140,
        step: 0.1,
        start: 126.8,
        truth: 102.9,
        format: (v) => num(v, 1),
        why: "Half of the borrowers leave each year and take a new loan at 4%. You get your 100 back, and you can lend it out again only at the new low rate.",
      },
      caption: "**The gain belongs to the borrowers.** They hold an option: to pay you back 100, whatever the loan is worth.",
    },
    { from: 0, to: 0.5, caption: "Now the other side, from 9% down to 6%. When new loans are dear, nobody leaves a cheap one. You are stuck with a low rate for long. **The money comes back when you do not want it, and stays away when you do.**" },
    { from: 0, to: 5 / 6, params: { top: 0 }, caption: "Without quick leavers the pool behaves like an ordinary bond with a life of its own, and it gains when rates fall. All the difference is made by what people do when they can save money." },
  ],
  time: { name: "Rate for new loans", text: (t) => `${num(rateAt(t), 2)}%` },
  world: ({ top, hurdle }) => {
    const m = range(0, 1, N).map(rateAt);
    const speed = m.map((v) => yearlySpeed(OWN - v, top / 100, hurdle));
    return { m, speed, pool: m.map((v, i) => poolPrice(v, speed[i])), fixed: m.map((v) => poolPrice(v, 0)) };
  },
  panels: ({ m, pool, fixed, speed }) => {
    const at = (t: number) => Math.round(t * N);
    const x = { min: LOW, max: HIGH, ticks: [3, 4, 5, 6, 7, 8, 9], format: (v: number) => `${num(v, 0)}%`, label: "Rate for new loans" };
    return [
      chart({
        id: "value",
        label: "Value of 100 owed at 6%",
        height: 340,
        span: 8,
        x,
        y: { min: 70, max: 145, ticks: [80, 100, 120, 140], label: "Value" },
        still: (p, ink) => p.rule("y", 100, { color: ink.theory }),
        draw: (p, t, ink) => {
          p.line(m, fixed, { color: ink.random, width: 2, alpha: 0.75, count: at(t) + 1 });
          p.line(m, pool, { color: ink.drift, width: 3, count: at(t) + 1 });
        },
        over: (p, t, ink) => {
          p.dot(m[at(t)], fixed[at(t)], ink.random);
          p.dot(m[at(t)], pool[at(t)], ink.drift, 6);
        },
      }),
      chart({
        id: "speed",
        label: "Share of the borrowers that leave in a year",
        height: 340,
        span: 4,
        x: { ...x, ticks: [3, 6, 9] },
        y: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], format: (v) => pct(v, 0), label: "Leave in a year" },
        still: (p, ink) => p.line(m, speed, { color: ink.ink3, width: 2 }),
        over: (p, t, ink) => p.dot(m[at(t)], speed[at(t)], ink.drift, 6),
      }),
    ];
  },
  readouts: ({ pool, fixed }, { top, hurdle }, t) => {
    const i = Math.round(t * N);
    return [
      { label: "The pool", value: num(pool[i], 1), ink: "drift" },
      { label: "If nobody could leave", value: num(fixed[i], 1), ink: "random" },
      { label: "Pool gains for one point less", value: `${num(durationOf((v) => poolPrice(v, yearlySpeed(OWN - v, top / 100, hurdle)), rateAt(t)), 1)}%`, ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "The pool" },
    { mark: "line", ink: "random", label: "If nobody could leave" },
    { mark: "dash", ink: "theory", label: "What the borrowers owe" },
  ],
});

const SHOWN = 400;
const SIDE = 20;
const tires = scene<{ depth: number; never: number; seed: number }, Borrowers & { rate: Float64Array; order: number[]; quarters: Float64Array }>({
  title: "A pool that tires",
  description:
    "The rate for new loans falls from 5.8 to 4.3 percent and comes back, three times, once every two years. Four hundred dots stand for borrowers, the quick ones at the top. In the first wave most of the quick ones disappear. In the second and third wave the same low rate moves fewer and fewer of those who are left. Bars show the share that leaves, as a yearly speed for each quarter: high in the first wave and lower in each later one.",
  initial: { depth: 1.7, never: 0.25, seed: 7 },
  seconds: 10,
  controls: [
    { slider: "depth", label: "Gain at the lowest rate", min: 0.4, max: 2.6, step: 0.1, text: (v) => `${num(v, 1)} points` },
    { slider: "never", label: "Borrowers who never act", min: 0, max: 0.6, step: 0.05, text: (v) => pct(v, 0) },
    { seed: true },
  ],
  steps: [
    { from: 0, to: 1 / 3, caption: "Rates fall by a point and a half and come back. The borrowers are sorted by how much they must gain before they act. **The quick ones leave first**, in the order of the rows." },
    {
      from: 1 / 3,
      to: 1,
      predict: {
        question: "Rates now fall to the same low level a second time. How many of those who are left will go?",
        options: ["The same share as the first time", "A smaller share", "A larger share, because they have learned"],
        answer: 1,
        reveal: "The quick ones are gone. Those who are left did not act the first time, and most of them will not act now.",
      },
      caption: "The speed at the lowest rate falls from wave to wave. So **a curve that knows only today's rate cannot be right**. It must also know what the pool has been through.",
    },
    { from: 0, to: 1, params: { never: 0 }, caption: "If everybody acts in the end, fewer than one in ten are left after three waves. The share of people who never act decides how long your money stays out. You can only learn it by waiting." },
  ],
  time: { name: "Time", text: (t) => `month ${num(Math.min(3 * WAVE, Math.floor(t * 3 * WAVE) + 1), 0)}` },
  world: ({ depth, never, seed }) => {
    const b = borrowers(depth, never, seed);
    const order = Array.from({ length: SHOWN }, (_, i) => i).sort((i, j) => b.hurdle[i] - b.hurdle[j]);
    return { ...b, rate: b.gain.map((g) => OWN - g), order, quarters: Float64Array.from({ length: WAVE }, (_, q) => mean(b.speed.subarray(3 * q, 3 * q + 3))) };
  },
  panels: ({ rate, order, left, quarters }) => {
    const months = range(0, 3 * WAVE - 1, 3 * WAVE - 1);
    const at = (t: number) => Math.min(3 * WAVE - 1, Math.floor(t * 3 * WAVE));
    return [
      chart({
        id: "rate",
        label: "Rate for new loans",
        height: 320,
        span: 4,
        scrub: true,
        x: { min: 0, max: 3 * WAVE, ticks: [0, 24, 48, 72], label: "Months" },
        y: { min: 3, max: 6.4, ticks: [3, 4, 5, 6], format: (v) => `${v}%`, label: "Rate" },
        still: (p, ink) => p.rule("y", OWN, { color: ink.theory }),
        draw: (p, t, ink) => p.line(months, rate, { color: ink.random, width: 2.5, count: at(t) + 1 }),
        over: (p, t, ink) => {
          p.dot(at(t), rate[at(t)], ink.random);
          p.note("their own rate", 0, OWN, { dx: 4, dy: -6 });
        },
      }),
      chart({
        id: "people",
        label: "400 borrowers, the quick ones at the top",
        height: 320,
        span: 4,
        x: { min: -0.7, max: SIDE - 0.3, ticks: [], label: "Each dot is a borrower" },
        y: { min: -0.7, max: SIDE - 0.3, ticks: [], label: "Quick at the top, slow below" },
        draw: (p, t, ink) => {
          order.forEach((who, i) => {
            const gone = left[who] <= at(t);
            p.dot(i % SIDE, SIDE - 1 - Math.floor(i / SIDE), gone ? ink.ink3 : ink.drift, gone ? 1.2 : 4);
          });
        },
      }),
      chart({
        id: "speed",
        label: "How fast they leave, as a yearly share",
        height: 320,
        span: 4,
        x: { min: 0, max: 3 * WAVE, ticks: [0, 24, 48, 72], label: "Months" },
        y: { min: 0, max: Math.max(0.3, ...quarters) * 1.1, format: (v) => pct(v, 0), label: "Leave in a year" },
        draw: (p, t, ink) => {
          const n = Math.floor((at(t) + 1) / 3);
          p.bars(Array.from({ length: n }, (_, q) => 3 * q), 3, quarters.subarray(0, n), ink.drift, { alpha: 0.75 });
        },
      }),
    ];
  },
  readouts: ({ rate, left, speed }, _, t) => {
    const m = Math.min(3 * WAVE - 1, Math.floor(t * 3 * WAVE));
    return [
      { label: "Rate for new loans", value: `${num(rate[m], 2)}%`, ink: "random" },
      { label: "Still in the pool", value: pct(left.filter((v) => v > m).length / PEOPLE, 0), ink: "drift" },
      { label: "Leave in a year, at this speed", value: pct(speed[m], 0), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Rate for new loans" },
    { mark: "dot", ink: "drift", label: "Still pays" },
    { mark: "dot", ink: "ink3", label: "Has left" },
  ],
});

export const scenes = { "where-the-payment-goes": goes, "the-price-that-stops-rising": stops, "a-pool-that-tires": tires };
