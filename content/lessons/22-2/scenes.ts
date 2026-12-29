import { chart, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { mean } from "@/lib/quant/stats";
import { earned, future, HOURS, LEVEL, market, otherYears, powerYear, SPOT, storePrice, VOL, type Market, type Store } from "./maths";

const MONTHS = 120;
const tank = scene<{ store: string; cost: number; luck: number; seed: number }, { store: Store; m: Market; months: Float64Array }>({
  title: "The price and the tank",
  description:
    "Ten years of a made-up good, month by month. Without a store the price swings as far down as up, between about 60 and 190. With a store the low prices disappear, because people buy and keep the good. The peaks become rare but do not disappear: they come in the months in which the tank is empty. A second drawing shows the price for each amount on offer. The curve is steep on the left, where the tank is empty, and flat on the right.",
  initial: { store: "none", cost: 1, luck: 12, seed: 6 },
  seconds: 10,
  controls: [
    { choice: "store", label: "Store", options: [{ value: "none", label: "nobody can store" }, { value: "open", label: "anybody can store" }] },
    { slider: "cost", label: "Cost of keeping, a month", min: 0.5, max: 5, step: 0.5, text: (v) => `${num(v, 1)}%`, when: (p) => p.store === "open" },
    { slider: "luck", label: "Luck in the harvest", min: 4, max: 16, step: 2, text: (v) => `${num(v, 0)}%` },
    { seed: true },
  ],
  steps: [
    { from: 0, to: 1, caption: "Every month brings a harvest that may be 12% better or worse. All of it must be sold at once, like fresh fish or electric power. The price swings widely, **down and up**." },
    {
      from: 0,
      to: 1,
      params: { store: "open" },
      predict: {
        question: "Same harvests. Now anybody can buy the good, keep it for 1% a month, and sell it later. What happens to the price?",
        options: ["It swings less, up and down alike", "The low prices disappear, and some peaks stay", "It hardly moves any more"],
        answer: 1,
        reveal: "At a low price people fill the tank, and that stops the fall. At a high price they empty it. Then it is empty, and nothing stops the next rise.",
      },
      caption: "The store works in one direction only. You can keep goods for later, but **you cannot fetch goods from the future**. So the peaks stay, for the months with an empty tank.",
    },
    { from: 0, to: 1, params: { store: "open", cost: 4 }, caption: "If keeping costs 4% a month, the tank is small and often empty. The price jumps more. This is the difference between metal in a hall and gas under pressure." },
  ],
  time: { name: "Time", text: (t) => `${num(t * 10, 1)} years` },
  world: ({ cost, luck, seed }) => {
    const store = storePrice(luck / 100, cost / 100);
    return { store, m: market(store, luck / 100, cost / 100, MONTHS, seed), months: range(1, MONTHS, MONTHS - 1) };
  },
  panels: ({ store, m, months }, { store: mode }) => {
    const open = mode === "open";
    const at = (t: number) => Math.max(1, Math.round(t * MONTHS));
    const biggest = Math.max(1, ...m.tank) * 1.1;
    return [
      chart({
        id: "path",
        label: "Price, month by month",
        height: 250,
        span: 7,
        scrub: true,
        x: { min: 0, max: MONTHS, ticks: [0, 24, 48, 72, 96, 120], label: "Months" },
        y: { min: 40, max: 240, ticks: [50, 100, 150, 200], label: "Price" },
        draw: (p, t, ink) => {
          p.line(months, m.without, { color: open ? ink.ink3 : ink.random, width: open ? 1.2 : 2, alpha: open ? 0.6 : 1, count: at(t) });
          if (open) p.line(months, m.price, { color: ink.drift, width: 2.5, count: at(t) });
        },
        over: (p, t, ink) => p.dot(at(t), (open ? m.price : m.without)[at(t) - 1], open ? ink.drift : ink.random),
      }),
      chart({
        id: "function",
        label: "Price for each amount on offer",
        height: 250,
        span: 5,
        x: { min: 0.6, max: 2.2, ticks: [0.75, 1, 1.5, 2], label: "On offer: harvest and tank" },
        y: { min: 40, max: 240, ticks: [50, 100, 150, 200], label: "Price" },
        still: (p, ink) => {
          p.line(store.amount, store.amount.map((q) => 100 / (q * q)), { color: ink.theory, width: 2, dash: [6, 4] });
          if (open) p.line(store.amount, store.price, { color: ink.drift, width: 2.5 });
        },
        over: (p, t, ink) => {
          const i = at(t) - 1;
          if (open) p.dot(m.offer[i], m.price[i], ink.drift, 6);
          else p.dot(Math.sqrt(100 / m.without[i]), m.without[i], ink.random, 6);
        },
      }),
      chart({
        id: "tank",
        label: "What is in the tank at the end of each month",
        height: 130,
        span: 12,
        x: { min: 0, max: MONTHS, ticks: [0, 24, 48, 72, 96, 120], label: "Months" },
        y: { min: 0, max: biggest, ticks: [0, 0.5, 1], label: "Tank, in monthly harvests" },
        draw: (p, t, ink) => {
          if (open) p.bars(months.subarray(0, at(t)).map((v) => v - 1), 1, m.tank.subarray(0, at(t)), ink.drift, { alpha: 0.5 });
        },
      }),
    ];
  },
  readouts: ({ m }, { store: mode }, t) => {
    const n = Math.max(1, Math.round(t * MONTHS));
    const shown = (mode === "open" ? m.price : m.without).subarray(0, n);
    const i = n - 1;
    return [
      { label: "Price now", value: num(shown[i], 0), ink: mode === "open" ? "drift" : "random" },
      { label: "Lowest and highest so far", value: `${num(Math.min(...shown), 0)} and ${num(Math.max(...shown), 0)}` },
      { label: "Expected price next month", value: mode === "open" ? num(m.next[i], 0) : "105, always", theory: mode === "open" ? (m.tank[i] > 0.001 ? "today's price and the cost" : "lower: the tank is empty") : undefined },
    ];
  },
  legend: ({ store }) =>
    store === "open"
      ? [
          { mark: "line", ink: "drift", label: "Price with a store" },
          { mark: "line", ink: "ink3", label: "Price without one" },
          { mark: "dash", ink: "theory", label: "If all on offer is sold now" },
        ]
      : [
          { mark: "line", ink: "random", label: "Price" },
          { mark: "dash", ink: "theory", label: "Price for each amount sold" },
        ],
});

const WEEKS = 104;
interface Shock {
  spot: Float64Array;
  contracts: { due: number; path: Float64Array }[];
  taus: Float64Array;
}
const DUE = [1, 2, 3];
const shock = scene<{ mode: string; pull: number; seed: number }, Shock>({
  title: "A shock along the curve",
  description:
    "The curve of futures prices rises from 60 for delivery now to about 80 for delivery in two years. When the spot price falls by 30 percent, the near end of the curve falls with it, and the far end stays almost where it was: the two-year price falls by 3.2 percent. In a second view one year passes. The future for delivery after one year moves little at first and more and more as its date comes near, until it meets the spot price. The futures for later years stay calm.",
  initial: { mode: "fall", pull: 1.2, seed: 8 },
  seconds: 8,
  controls: [
    { choice: "mode", label: "Show", options: [{ value: "fall", label: "one bad night" }, { value: "year", label: "a whole year" }] },
    { slider: "pull", label: "Pull back to the usual level, a year", min: 0, max: 3, step: 0.2, text: (v) => num(v, 1) },
    { seed: true, when: (p) => p.mode === "year" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The price for delivery now falls by 30% in one night, from 60 to 42. Half of such a gap is usually gone after seven months. By how much does the price for delivery in two years fall?",
        min: -40,
        max: 0,
        step: 0.5,
        start: -30,
        truth: -3.2,
        format: (v) => `${v < 0 ? "−" : ""}${num(Math.abs(v), 1)}%`,
        why: "After two years only the share $e^{-1.2 \\times 2} = 9\\%$ of the shock is left. On the log scale 9% of a fall by 30% is a fall by 3.2%.",
      },
      caption: "The market does not believe that the shock lasts. **The near end of the curve falls, and the far end hardly moves.**",
    },
    { from: 0, to: 1, params: { pull: 0 }, caption: "Without any pull a shock is for ever, as for a share. Then the whole curve moves by the same 30%. This is what a hedge of one near future for each unit silently assumes." },
    { from: 0, to: 1, params: { mode: "year", pull: 1.2 }, caption: "Now a year goes by. Watch the future for delivery after one year. At the start it is calm. The closer its date comes, the more it moves, until it is the spot price itself. This is called the Samuelson effect." },
  ],
  time: { name: "Time", text: (t, _, { mode }) => (mode === "fall" ? `${pct(t, 0)} of the fall` : `${num(t * 12, 0)} months`) },
  world: ({ mode, pull, seed }) => {
    const taus = range(0, 3, 72);
    const spot = new Float64Array(WEEKS + 1);
    const rng = createRng(seed);
    let x = Math.log(SPOT);
    spot[0] = SPOT;
    const dt = 1 / WEEKS;
    for (let i = 1; i <= WEEKS; i++) {
      if (mode === "fall") x = Math.log(SPOT) + (Math.log(0.7) * i) / WEEKS;
      else x += pull * (LEVEL - x) * dt + VOL * Math.sqrt(dt) * rng.normal();
      spot[i] = Math.exp(x);
    }
    const f = (T: number, s: number) => (pull === 0 ? s : future(T, s, pull));
    return { spot, taus, contracts: DUE.map((due) => ({ due, path: spot.map((s, i) => f(due - i / WEEKS, s)) })) };
  },
  panels: ({ spot, contracts, taus }, { mode, pull }) => {
    const f = (T: number, s: number) => (pull === 0 ? s : future(T, s, pull));
    const at = (t: number) => Math.round(t * WEEKS);
    const curve = (s: number) => taus.map((T) => f(T, s));
    const before = curve(SPOT);
    const time = range(0, 12, WEEKS);
    const share = chart({
      id: "share",
      label: mode === "fall" ? "How far each price has fallen" : "Where each future stands on the curve of volatility",
      height: 320,
      span: 5,
      x: { min: 0, max: 3, ticks: [0, 1, 2, 3], label: "Years to delivery" },
      y: mode === "fall" ? { min: -35, max: 0, ticks: [-30, -20, -10, 0], format: (v) => `${v < 0 ? "−" : ""}${Math.abs(v)}%`, label: "Change of the price" } : { min: 0, max: 50, ticks: [0, 15, 30, 45], format: (v) => `${v}%`, label: "Volatility of the future" },
      still: (p, ink) => {
        if (mode === "year") p.line(taus, taus.map((T) => 100 * VOL * Math.exp(-pull * T)), { color: ink.theory, width: 2.5 });
      },
      draw: (p, t, ink) => {
        if (mode !== "fall") return;
        const now = curve(spot[at(t)]);
        p.line(taus, now.map((v, i) => 100 * (v / before[i] - 1)), { color: ink.drift, width: 2.5 });
      },
      over: (p, t, ink) => {
        if (mode === "fall") {
          p.dot(2, 100 * (f(2, spot[at(t)]) / f(2, SPOT) - 1), ink.random, 6);
          return;
        }
        contracts.forEach(({ due }, k) => p.dot(due - t, 100 * VOL * Math.exp(-pull * (due - t)), k === 0 ? ink.drift : ink.ink, 6));
      },
    });
    if (mode === "fall")
      return [
        chart({
          id: "curve",
          label: "Prices for delivery now and later",
          height: 320,
          span: 7,
          x: { min: 0, max: 3, ticks: [0, 1, 2, 3], label: "Years to delivery" },
          y: { min: 35, max: 95, ticks: [40, 60, 80], label: "Price today" },
          still: (p, ink) => p.line(taus, before, { color: ink.theory, width: 2, dash: [6, 4] }),
          draw: (p, t, ink) => p.line(taus, curve(spot[at(t)]), { color: ink.drift, width: 3 }),
          over: (p, t, ink) => {
            p.dot(0, spot[at(t)], ink.drift, 6);
            p.dot(2, f(2, spot[at(t)]), ink.random, 6);
          },
        }),
        share,
      ];
    const all = [...spot, ...contracts[0].path, ...contracts[2].path];
    return [
      chart({
        id: "year",
        label: "Spot price and three futures over one year",
        height: 320,
        span: 7,
        scrub: true,
        reveal: true,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months" },
        y: { min: Math.min(35, ...all) - 3, max: Math.max(100, ...all) + 5, label: "Price" },
        still: (p, ink) => {
          p.line(time, spot, { color: ink.random, width: 1.8 });
          p.line(time, contracts[1].path, { color: ink.ink, width: 2 });
          p.line(time, contracts[2].path, { color: ink.ink, width: 2, dash: [5, 4] });
          p.line(time, contracts[0].path, { color: ink.drift, width: 2.8 });
        },
        over: (p, t, ink) => {
          p.dot(time[at(t)], spot[at(t)], ink.random);
          p.dot(time[at(t)], contracts[0].path[at(t)], ink.drift);
        },
      }),
      share,
    ];
  },
  readouts: ({ spot, contracts }, { mode, pull }, t) => {
    const i = Math.round(t * WEEKS);
    if (mode === "fall") {
      const far = pull === 0 ? spot[i] / SPOT : future(2, spot[i], pull) / future(2, SPOT, pull);
      return [
        { label: "Price now", value: num(spot[i], 1), ink: "drift" },
        { label: "It has fallen by", value: pct(1 - spot[i] / SPOT, 1), ink: "drift" },
        { label: "The two-year price has fallen by", value: pct(1 - far, 1), theory: `${pct(Math.exp(-pull * 2), 0)} of the shock`, ink: "random" },
      ];
    }
    return [
      { label: "Spot price", value: num(spot[i], 1), ink: "random" },
      { label: "Future for month 12", value: num(contracts[0].path[i], 1), ink: "drift" },
      { label: "Its volatility", value: pct(VOL * Math.exp(-pull * (1 - t)), 0), ink: "drift" },
    ];
  },
  legend: ({ mode }) =>
    mode === "fall"
      ? [
          { mark: "line", ink: "drift", label: "Curve now" },
          { mark: "dash", ink: "theory", label: "Curve before the fall" },
          { mark: "dot", ink: "random", label: "Delivery in two years" },
        ]
      : [
          { mark: "line", ink: "random", label: "Spot price" },
          { mark: "line", ink: "drift", label: "Delivery in month 12" },
          { mark: "line", ink: "ink", label: "Delivery in months 24 and 36 (dashed)" },
        ],
});

const YEARS = 30;
const hours = scene<{ cost: number; spikes: number; seed: number }, { prices: Float64Array; sum: Float64Array; others: Float64Array[]; hours: Float64Array; days: Float64Array; peaks: Float64Array; daily: Float64Array }>({
  title: "A few hours a year",
  description:
    "The price of power for each hour of a year stays near 50 for most of the time. About a dozen times it jumps to several hundred and is back within hours. A plant that costs 90 to run stands still in almost every hour. Its earnings over the year are a staircase with a few high steps, one for each spike. Thirty other years with the same odds end at very different heights.",
  initial: { cost: 90, spikes: 12, seed: 6 },
  seconds: 10,
  controls: [
    { slider: "cost", label: "Cost of running the plant", min: 40, max: 150, step: 10, text: (v) => num(v, 0) },
    { slider: "spikes", label: "Spikes a year, on average", min: 0, max: 24, step: 2, text: (v) => num(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Power costs 51 on average. A plant costs 90 for each unit that it makes, and it runs only when that pays. How much does it earn in the year shown, for each unit that it could make per hour?",
        min: 0,
        max: 12000,
        step: 100,
        start: 0,
        truth: 4400,
        format: (v) => num(v, 0),
        why: "The average price says that the plant is useless. But the plant is a row of 8,760 options, one for each hour, and a few of them end far in the money.",
      },
      caption: "It stands still for 99.5% of the year. **A few hours pay for all the others.** The average price tells you nothing about it.",
    },
    {
      from: 0,
      to: 1,
      params: { seed: 9 },
      predict: {
        question: "Another year with exactly the same odds. What will the same plant earn?",
        options: ["About the same, because a year has 8,760 hours", "Nobody can say: half, double, or further off", "Nothing, because the luck is used up"],
        answer: 1,
        reveal: "The hours are many, but the ones that count are few: about twelve spikes a year. So the luck does not average out. This year brings three times as much.",
      },
      caption: "The faint lines are thirty other years. The best of them earn about six times as much as the worst. **What counts is how many spikes come and how high they are.** The number of hours does not help.",
    },
    { from: 0, to: 1, params: { spikes: 0 }, caption: "Without spikes the plant earns nothing at all, while the average price falls only from 51 to 50. A model that is fitted to the usual hours gets the mean right and the plant wrong." },
  ],
  time: { name: "Time", text: (t) => `day ${num(Math.max(1, Math.round(t * 365)), 0)}` },
  world: ({ cost, spikes, seed }) => {
    const prices = powerYear(spikes, seed);
    const days = range(1, 365, 364);
    const peaks = days.map((d) => Math.max(...prices.subarray((d - 1) * 24, d * 24)));
    const sum = earned(prices, cost);
    const daily = (s: Float64Array) => days.map((d) => s[d * 24 - 1]);
    return { prices, sum, hours: range(0, 365, HOURS - 1), days, peaks, daily: daily(sum), others: otherYears(YEARS, spikes, cost, seed).map(daily) };
  },
  panels: ({ prices, hours: x, days, daily, others, peaks }, { cost }) => {
    const n = (t: number) => Math.max(1, Math.round(t * 365));
    const top = Math.max(200, ...peaks) * 1.05;
    const high = Math.max(1000, ...daily, ...others.map((o) => o[364])) * 1.05;
    return [
      chart({
        id: "prices",
        label: "Price of power in each hour of the year",
        height: 320,
        span: 7,
        scrub: true,
        x: { min: 0, max: 365, ticks: [0, 90, 180, 270, 360], label: "Days" },
        y: { min: 0, max: top, label: "Price of the hour" },
        still: (p, ink) => p.rule("y", cost, { color: ink.theory, width: 2 }),
        draw: (p, t, ink) => p.line(x, prices, { color: ink.random, width: 1.4, count: n(t) * 24 }),
      }),
      chart({
        id: "earned",
        label: "What the plant has earned, this year and in thirty others",
        height: 320,
        span: 5,
        x: { min: 0, max: 365, ticks: [0, 180, 360], label: "Days" },
        y: { min: 0, max: high, format: (v) => num(v / 1000, v % 1000 ? 1 : 0), label: "Earned so far, thousands" },
        draw: (p, t, ink) => {
          for (const o of others) p.line(days, o, { color: ink.ink3, width: 1, alpha: 0.45, count: n(t) });
          p.line(days, daily, { color: ink.drift, width: 3, count: n(t) });
        },
        over: (p, t, ink) => p.dot(days[n(t) - 1], daily[n(t) - 1], ink.drift),
      }),
    ];
  },
  readouts: ({ prices, sum }, { cost }, t) => {
    const n = Math.max(1, Math.round(t * 365)) * 24;
    const past = prices.subarray(0, n);
    return [
      { label: "Average price", value: num(mean(past), 1), ink: "random" },
      { label: "Hours in which it runs", value: `${num(past.filter((p) => p > cost).length, 0)} of ${num(n, 0)}` },
      { label: "Earned", value: num(sum[n - 1], 0), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Price of power" },
    { mark: "dash", ink: "theory", label: "Cost of running" },
    { mark: "line", ink: "drift", label: "Earned" },
    { mark: "line", ink: "ink3", label: "Other years" },
  ],
});

export const scenes = { "price-and-tank": tank, "shock-along-the-curve": shock, "a-few-hours-a-year": hours };
