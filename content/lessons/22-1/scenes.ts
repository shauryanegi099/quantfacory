import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { mean as average } from "@/lib/quant/stats";
import { floorPays, indexPaths, LUCK, NOMINAL, REAL, SEASON, seasonEffect, spread } from "./maths";

const YEARS = 10;
const MONTHS = YEARS * 12;

const twoWays = scene<{ unit: string; inflation: number; luck: number; seed: number }, { logs: Float64Array[]; years: Float64Array; share: number }>({
  title: "Two ways to be paid",
  description:
    "Two bonds grow over ten years from 100. The ordinary bond grows at 4 percent in money. The linked bond grows at 1.5 percent plus the rise in prices. Measured in money, the ordinary bond is one smooth line and the linked bond is a fan of possible paths. Measured in baskets of goods, the linked bond is the smooth line and the ordinary bond is the fan. If prices rise by 2.5 percent a year, the two are level.",
  initial: { unit: "money", inflation: 2.5, luck: 1.2, seed: 5 },
  seconds: 8,
  controls: [
    { choice: "unit", label: "Measured in", options: [{ value: "money", label: "money" }, { value: "goods", label: "baskets of goods" }] },
    { slider: "inflation", label: "Usual rise in prices, a year", min: 0, max: 6, step: 0.5, text: (v) => `${num(v, 1)}%` },
    { slider: "luck", label: "Luck in inflation", min: 0, max: 2.4, step: 0.2, text: (v) => `${num(v, 1)} points` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      params: { inflation: 3.5, luck: 0 },
      guess: {
        question: "You put 100 into each of two bonds for ten years. One grows by 4% a year. The other one grows by 1.5% a year plus the rise in prices, and prices rise by 3.5% every year. By how much is the second bond ahead at the end?",
        min: -40,
        max: 40,
        step: 0.5,
        start: -25,
        truth: 15.7,
        format: (v) => `${v < 0 ? "−" : "+"}${num(Math.abs(v), 1)}`,
        why: "1.5% and 3.5% make 5% a year. That is $100\\,e^{0.5} = 164.9$ against $100\\,e^{0.4} = 149.2$. The small number on the bond is not its return.",
      },
      caption: "The linked bond looks poor on paper, with 1.5% against 4%. **What decides is the rise in prices.** Above 2.5% a year it wins.",
    },
    { from: 0, to: 1, caption: "Now nobody knows the rise in prices. It wanders around 2.5% a year. In money, the ordinary bond is a sure thing and the linked bond is a gamble. On average the two are nearly level." },
    {
      from: 0,
      to: 1,
      params: { unit: "goods" },
      predict: {
        question: "Same bonds, same futures. This time we count baskets of goods and not money. Which bond is the sure thing?",
        options: ["Still the ordinary bond", "The linked bond", "Neither of them"],
        answer: 1,
        reveal: "The rise in prices is divided out, and 1.5% a year in goods is left. The promise in money has turned into the gamble.",
      },
      caption: "**There is no safe bond as such.** There is a bond that is safe for people who owe money, and one that is safe for people who must buy goods.",
    },
  ],
  time: { name: "Time", text: (t) => `${num(t * YEARS, 1)} years` },
  world: ({ inflation, luck, seed }) => {
    const logs = indexPaths(luck === 0 ? 1 : 160, YEARS, inflation / 100, luck / 100, seed);
    const share = logs.filter((l) => REAL * YEARS + l[MONTHS] > NOMINAL * YEARS).length / logs.length;
    return { logs, years: range(0, YEARS, MONTHS), share };
  },
  panels: ({ logs, years, share }, { unit }) => {
    const goods = unit === "goods";
    const linked = (l: Float64Array) => l.map((v, i) => 100 * Math.exp(REAL * years[i] + (goods ? 0 : v)));
    const plain = (l: Float64Array) => l.map((v, i) => 100 * Math.exp(NOMINAL * years[i] - (goods ? v : 0)));
    const fan = logs.map(goods ? plain : linked);
    const sure = goods ? linked(logs[0]) : plain(logs[0]);
    const [low, high] = goods ? [80, 150] : [80, 220];
    const ends = histogram(fan.map((f) => f[MONTHS]), low, high, 28);
    const tallest = Math.max(...ends.density);
    return [
      chart({
        id: "growth",
        label: `Worth of 100 put into each bond, in ${goods ? "baskets of goods" : "money"}`,
        height: 330,
        span: 8,
        scrub: true,
        reveal: true,
        x: { min: 0, max: YEARS, label: "Years" },
        y: { min: low, max: high, label: goods ? "Worth in goods, start 100" : "Worth in money, start 100" },
        still: (p, ink) => {
          for (const f of fan) p.line(years, f, { color: ink.random, width: fan.length > 1 ? 1 : 2.5, alpha: fan.length > 1 ? 0.3 : 1 });
          p.line(years, sure, { color: ink.drift, width: 3 });
        },
        over: (p, t, ink) => {
          const i = Math.round(t * MONTHS);
          p.dot(years[i], sure[i], ink.drift);
          if (fan.length === 1) p.dot(years[i], fan[0][i], ink.random);
        },
      }),
      chart({
        id: "ends",
        label: "Where the uncertain bond ends after ten years",
        height: 330,
        span: 4,
        x: { min: low, max: high, ticks: goods ? [80, 115, 150] : [80, 150, 220], label: "After ten years" },
        y: { min: 0, max: tallest * 1.2, ticks: [], label: "How often" },
        draw: (p, t, ink) => {
          const grown = Math.max(0, (t - 0.75) / 0.25);
          p.bars(ends.left, ends.width, ends.density.map((d) => d * grown), ink.random, { alpha: 0.75 });
          p.rule("x", sure[MONTHS], { color: ink.drift, width: 2.5, dash: [] });
        },
        over: (p, t) => {
          if (t > 0.97 && fan.length > 1) p.text(`linked wins: ${pct(share, 0)}`, p.box.right, p.box.top + 12, { align: "right" });
        },
      }),
    ];
  },
  readouts: ({ logs, years }, { unit }, t) => {
    const i = Math.round(t * MONTHS);
    const goods = unit === "goods";
    const inflation = average(logs.map((l) => l[i]));
    return [
      { label: "Ordinary bond, on average", value: num(average(logs.map((l) => 100 * Math.exp(NOMINAL * years[i] - (goods ? l[i] : 0)))), 1), ink: goods ? "random" : "drift" },
      { label: "Linked bond, on average", value: num(average(logs.map((l) => 100 * Math.exp(REAL * years[i] + (goods ? 0 : l[i])))), 1), ink: goods ? "drift" : "random" },
      { label: "Rise in prices so far, a year", value: i === 0 ? "not yet" : pct(inflation / years[i], 2), theory: "2.50% to be level" },
    ];
  },
  legend: ({ unit }) => [
    { mark: "line", ink: "drift", label: unit === "goods" ? "Linked bond: sure in goods" : "Ordinary bond: sure in money" },
    { mark: "line", ink: "random", label: unit === "goods" ? "Ordinary bond" : "Linked bond" },
  ],
});

const NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const season = scene<{ last: number; size: number }, { months: Float64Array; level: Float64Array; smooth: Float64Array; breakeven: Float64Array }>({
  title: "A season in the breakeven",
  description:
    "On the left, a made-up price index over two years rises along a straight line and swings around it in the same way every year. A window runs from a fixed first month to a later last month. On the right, the yearly rise over that window is drawn against its length. For short windows it swings far above and below two and a half percent, and for windows of exactly one or two years it comes back to it.",
  initial: { last: 4, size: 1 },
  seconds: 9,
  controls: [
    { slider: "last", label: "The window begins at the end of", min: 1, max: 12, step: 1, text: (v) => NAMES[v - 1] },
    { slider: "size", label: "Size of the season", min: 0, max: 2, step: 0.25, text: (v) => `${num(v, 2)}×` },
  ],
  steps: [
    {
      from: 0,
      to: 9 / 24,
      guess: {
        question: "Everybody expects prices to rise by 2.5% a year. In January there are sales, and prices fall a little, as they do every year. A bond runs from the end of April to the end of January. Which yearly rise will the index show over these nine months?",
        min: 0,
        max: 5,
        step: 0.1,
        start: 2.5,
        truth: 1.3,
        format: (v) => `${num(v, 1)}%`,
        why: "In this example the months from May to January take away 0.9% together. Spread over nine months that is 1.2 points a year, and $2.5 - 1.2 = 1.3$.",
      },
      caption: "The window ends just after the sales. Its yearly rise is 1.3%, and **nobody has changed their mind about inflation**.",
    },
    { from: 9 / 24, to: 1, caption: "Move the end on. After twelve months the season has gone round once and cancels, and again after twenty-four. In between, the same swing is spread over more time, so it counts for less." },
    {
      from: 0,
      to: 0.5,
      params: { last: 1 },
      predict: {
        question: "Now the window begins at the end of January, just after the sales. What will the first few months show?",
        options: ["Again less than 2.5%", "Much more than 2.5%", "2.5%, because the sales are over"],
        answer: 1,
        reveal: "Prices climb back from February to April, on top of the usual rise. The first three months run at 6.1% a year.",
      },
      caption: "The same prices, the same expectation, and a breakeven that looks alarming. **Compare it with the same months of other years**, and not with the breakeven of last week.",
    },
  ],
  time: { name: "Length of the window", text: (t) => (t < 1 / 24 ? "1 month" : `${num(Math.max(1, Math.round(t * 24)), 0)} months`) },
  world: ({ last, size }) => {
    const months = range(0, 24, 24);
    const level = new Float64Array(25);
    for (let i = 1; i <= 24; i++) level[i] = level[i - 1] + 0.025 / 12 + size * SEASON[(last + i - 1) % 12];
    return {
      months,
      level: level.map((v) => 100 * Math.exp(v)),
      smooth: months.map((m) => 100 * Math.exp((0.025 * m) / 12)),
      breakeven: months.map((m) => (m === 0 ? 0 : 2.5 + 100 * size * seasonEffect(last, m))),
    };
  },
  panels: ({ months, level, smooth, breakeven }, { last }) => {
    const label = (m: number) => NAMES[(last - 1 + Math.round(m)) % 12];
    const at = (t: number) => Math.max(1, Math.round(t * 24));
    const low = Math.min(98, ...level);
    return [
      chart({
        id: "index",
        label: "The price index and the window that the bond covers",
        height: 320,
        span: 6,
        scrub: true,
        x: { min: 0, max: 24, ticks: [0, 6, 12, 18, 24], format: label, label: "Two years, by month" },
        y: { min: Math.floor(low), max: 107, label: "Price index, start 100" },
        still: (p, ink) => p.line(months, smooth, { color: ink.theory, width: 2, dash: [6, 4] }),
        draw: (p, t, ink) => {
          const n = at(t);
          p.band([0, n], [90, 90], [120, 120], ink.drift, 0.1);
          p.line(months, level, { color: ink.random, width: 2.5, count: n + 1 });
          p.line([0, n], [level[0], level[n]], { color: ink.drift, width: 2.5 });
        },
        over: (p, t, ink) => p.dot(at(t), level[at(t)], ink.random),
      }),
      chart({
        id: "yearly",
        label: "Yearly rise over the window, by its length",
        height: 320,
        span: 6,
        scrub: true,
        x: { min: 0, max: 24, ticks: [0, 6, 12, 18, 24], label: "Months in the window" },
        y: { min: -7, max: 12, ticks: [-5, 0, 5, 10], format: (v) => `${v < 0 ? "−" : ""}${Math.abs(v)}%`, label: "Rise over the window, a year" },
        still: (p, ink) => p.rule("y", 2.5, { color: ink.theory, width: 2 }),
        draw: (p, t, ink) => {
          const n = at(t);
          p.line(months.subarray(1), breakeven.subarray(1), { color: ink.drift, width: 2.5, count: n });
        },
        over: (p, t, ink) => p.dot(at(t), breakeven[at(t)], ink.drift),
      }),
    ];
  },
  readouts: ({ level, breakeven }, _, t) => {
    const n = Math.max(1, Math.round(t * 24));
    return [
      { label: "Rise of the index in the window", value: `${num(100 * Math.log(level[n] / level[0]), 2)}%`, ink: "random" },
      { label: "As a yearly rate", value: `${num(breakeven[n], 1)}%`, theory: "2.5%", ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Price index" },
    { mark: "line", ink: "drift", label: "Average rise over the window" },
    { mark: "dash", ink: "theory", label: "Without a season" },
  ],
});

const FUTURES = 400;
const floor = scene<{ mean: number; grown: number; seed: number }, { ends: Float64Array; order: Float64Array; sums: Float64Array; exact: number }>({
  title: "A floor that fades",
  description:
    "Four hundred possible ends of a five-year linked bond appear one after another as dots, by how much the price index has grown. The bond pays back at least 100, so dots below 100 are lifted to the floor, and the gap that is filled is drawn as a line. A running average shows what the promise is worth. For a new bond it pays about 0.22 on average if prices rise by one percent a year. For a bond whose index has already grown by ten percent it pays almost nothing.",
  initial: { mean: 1, grown: 0, seed: 3 },
  seconds: 9,
  controls: [
    { slider: "mean", label: "Usual rise in prices, a year", min: -2, max: 3, step: 0.5, text: (v) => `${num(v, 1)}%` },
    { slider: "grown", label: "The index has already grown by", min: 0, max: 20, step: 5, text: (v) => `${num(v, 0)}%` },
    { seed: true },
  ],
  steps: [
    { from: 0, to: 1, caption: "A new bond. Prices are expected to rise by 1% a year, with luck around it. About one future in nine ends below 100, and there the issuer must add the missing money." },
    {
      from: 0,
      to: 1,
      params: { grown: 10 },
      predict: {
        question: "The same promise in an older bond: prices have already gone up by 10% since it was issued. What is the promise worth now?",
        options: ["The same, because the text of the promise is the same", "Almost nothing", "More, because there is more to lose"],
        answer: 1,
        reveal: "The floor stands at 100, and the bond is at 110 before it begins. Prices would have to fall by 9% in five years.",
      },
      caption: "Two bonds of the same issuer that end on the same day, and one of them carries an insurance that the other one has lost. **They must not have the same price.**",
    },
    { from: 0, to: 1, params: { mean: -1 }, caption: "When falling prices are expected, the new bond collects on its insurance in most futures. Then it is worth about 5 per 100, more than a year of the ordinary bond's 4% in our example." },
  ],
  time: { name: "Futures drawn", text: (t) => num(Math.max(1, Math.round(t * FUTURES)), 0) },
  world: ({ mean, grown, seed }) => {
    const a = 1 + grown / 100;
    const logs = indexPaths(FUTURES, 5, mean / 100, LUCK, seed);
    const ends = Float64Array.from(logs, (l) => 100 * a * Math.exp(l[60]));
    const sums = new Float64Array(FUTURES + 1);
    for (let i = 0; i < FUTURES; i++) sums[i + 1] = sums[i] + Math.max(100 - ends[i], 0);
    return { ends, order: range(1, FUTURES, FUTURES - 1), sums, exact: floorPays(a, (5 * mean) / 100, spread(5)) };
  },
  panels: ({ ends, order, sums, exact }) => {
    const at = (t: number) => Math.max(1, Math.round(t * FUTURES));
    const averages = sums.map((s, i) => (i ? s / i : 0));
    return [
      chart({
        id: "futures",
        label: "What each future pays back, with the floor at 100",
        height: 330,
        span: 7,
        x: { min: 0, max: FUTURES, ticks: [0, 100, 200, 300, 400], label: "Possible futures, one after another" },
        y: { min: 75, max: 145, ticks: [80, 100, 120, 140], label: "100, grown with the price index" },
        draw: (p, t, ink) => {
          p.rule("y", 100, { color: ink.theory, width: 2, dash: [] });
          for (let i = 0; i < at(t); i++) {
            if (ends[i] < 100) p.line([i, i], [ends[i], 100], { color: ink.drift, width: 1.6 });
            p.dot(i, ends[i], ends[i] < 100 ? ink.drift : ink.random, 1.8);
          }
        },
        over: (p) => p.note("floor", FUTURES, 100, { dx: -2, dy: 15, align: "right" }),
      }),
      chart({
        id: "worth",
        label: "Average that the floor has added so far",
        height: 330,
        span: 5,
        x: { min: 0, max: FUTURES, ticks: [0, 200, 400], label: "Futures drawn" },
        y: { min: 0, max: Math.max(exact * 1.8, 0.6), label: "Added by the floor, on average" },
        still: (p, ink) => p.rule("y", exact, { color: ink.theory, width: 2 }),
        draw: (p, t, ink) => p.line(order, averages.subarray(1), { color: ink.drift, width: 2.5, count: at(t) }),
      }),
    ];
  },
  readouts: ({ ends, sums, exact }, _, t) => {
    const n = Math.max(1, Math.round(t * FUTURES));
    return [
      { label: "Futures that end below 100", value: `${ends.subarray(0, n).filter((e) => e < 100).length} of ${n}`, ink: "drift" },
      { label: "Added by the floor, on average", value: num(sums[n] / n, 2), theory: num(exact, 2), ink: "drift" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Grown with prices" },
    { mark: "bar", ink: "drift", label: "Filled up to 100" },
    { mark: "line", ink: "theory", label: "Floor, and its exact average" },
  ],
});

export const scenes = { "two-ways-to-be-paid": twoWays, "season-in-the-breakeven": season, "a-floor-that-fades": floor };
