import { chart, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { abroad, COMPANIES, harvest, indexMove, sharesAfter, weights, type Abroad, type Harvest, type Rule } from "./maths";

/** The last index whose time is not after x. */
function seen(time: Float64Array, x: number): number {
  let i = 0;
  while (i + 1 < time.length && time[i + 1] <= x + 1e-9) i++;
  return i;
}
const signed = (v: number, digits = 1) => `${v > 0 ? "+" : ""}${pct(v, digits)}`;

/** The price drops at every payment, and the number of shares goes up. */
const harvestDay = scene<{ years: number; part: number; seed: number }, { h: Harvest; total: Float64Array }>({
  title: "The price drops, the owner does not",
  description: "An orange line is the price of one share. It wanders at random, and once a year it drops sharply, on the day a payment goes out to the owners. A blue line above it is the wealth of somebody who spends every payment on more shares. It does not drop on those days. A second chart shows the number of shares this person owns, a staircase that climbs one step a year.",
  initial: { years: 30, part: 0.04, seed: 6 },
  seconds: 11,
  controls: [
    { slider: "years", label: "Years", min: 1, max: 40 },
    { slider: "part", label: "Payment once a year, part of the price", min: 0, max: 0.08, step: 0.005, text: (v) => pct(v, 1) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You own 100 shares. Once a year each pays 4% of its price, and you spend all of it on more shares. The price wanders at random. How many shares do you own after 30 years?",
        min: 100,
        max: 500,
        start: 220,
        truth: 340,
        format: int,
        why: "Each payment makes $1/0.96 = 1.0417$ shares out of one, and new shares pay as well: $100/0.96^{30} = 340$. **The price does not appear in this at all.** If it is low, the payment is small, and so is the cost of a new share.",
      },
      caption: "The staircase climbs to 340 shares, whatever the price does.",
    },
    {
      from: 0,
      to: 0.503,
      params: { years: 1 },
      predict: { question: "One of those evenings. The share costs 108.55. Overnight, 4.34 is paid to everybody who owns it now. There is no other news. What does it cost in the morning?", options: ["108.55, as nothing has happened", "104.21", "More, because it pays so well"], answer: 1, reveal: "Whoever buys in the morning does not get the payment. So they pay 4.34 less." },
      caption: "The orange price drops, and the blue line does not notice. The owner has 104.21 in the share and 4.34 in cash.",
    },
    { from: 0, to: 1, caption: "30 years. The price goes from 100 to 126, and somebody who reads only the price calls that a poor investment. The owner's wealth went from 100 to **430**. Both come from the same share." },
    { from: 0, to: 1, params: { seed: 3 }, caption: "A different future for the price. It ends at 226 instead of 126. Look at the staircase: it is exactly the same." },
  ],
  time: { name: "Years since the start", text: (t, _, { years }) => `${num(t * years, years > 2 ? 1 : 2)} years` },
  world: ({ years, part, seed }) => {
    const h = harvest(years, part, seed);
    return { h, total: h.price.map((p, i) => (p * h.shares[i]) / 100) };
  },
  panels: ({ h, total }, { years, part }) => {
    const long = years > 2;
    const top = Math.max(...total);
    const low = long ? 0 : Math.min(...h.price);
    const gap = top - low;
    const most = 100 * sharesAfter(part, years);
    const x = { min: 0, max: years, label: "Years since the start", format: (v: number) => num(v, v % 1 ? 1 : 0) };
    return [
      chart({
        id: "price",
        label: "Price of one share, and wealth with payments reinvested",
        height: 330,
        span: 7,
        scrub: true,
        x,
        y: { min: low - (long ? 0 : 0.12 * gap), max: top + 0.08 * gap, label: "Value, starting at 100", format: int },
        reveal: true,
        still: (p, ink) => {
          p.line(h.time, total, { color: ink.drift, width: 2.25 });
          p.line(h.time, h.price, { color: ink.random, width: 2.25 });
        },
        over: (p, t, ink) => {
          const i = seen(h.time, t * years);
          const side = t > 0.8 ? { dx: -10, align: "right" as const } : { dx: 10, align: "left" as const };
          const digits = long ? 0 : 2;
          const apart = Math.abs(p.y(total[i]) - p.y(h.price[i])) > 14;
          p.dot(h.time[i], total[i], ink.drift);
          p.dot(h.time[i], h.price[i], ink.random);
          if (apart) p.note(num(total[i], digits), h.time[i], total[i], { ...side, dy: -10, color: ink.drift });
          p.note(num(h.price[i], digits), h.time[i], h.price[i], { ...side, dy: 18, color: ink.random });
        },
      }),
      chart({
        id: "shares",
        label: "Number of shares owned",
        height: 330,
        span: 5,
        scrub: true,
        x,
        y: { min: long ? 0 : 99, max: long ? 1.1 * Math.max(most, 110) : Math.max(1.02 * most, 101), label: "Shares owned", format: (v) => num(v, long ? 0 : 1) },
        margin: { left: 44 },
        reveal: true,
        still: (p, ink) => p.line(h.time, h.shares, { color: ink.theory, width: 2.5 }),
        over: (p, t, ink) => {
          const i = seen(h.time, t * years);
          p.dot(h.time[i], h.shares[i], ink.theory);
          p.note(num(h.shares[i], long ? 0 : 2), h.time[i], h.shares[i], { dx: t > 0.7 ? -8 : 8, dy: -10, align: t > 0.7 ? "right" : "left", color: ink.theory });
        },
      }),
    ];
  },
  readouts: ({ h, total }, { years, part }, t) => {
    const i = seen(h.time, t * years);
    return [
      { label: "Price of one share", value: num(h.price[i], 2), ink: "random" },
      { label: "Shares owned", value: num(h.shares[i], 1), theory: `${num(100 * sharesAfter(part, years), 1)} at the end`, ink: "theory" },
      { label: "Owner's wealth", value: num(total[i], 2), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Price of one share" },
    { mark: "line", ink: "drift", label: "Wealth, payments reinvested" },
    { mark: "line", ink: "theory", label: "Shares owned" },
  ],
});

const COUNT = COMPANIES.length;

/** One bar for each company. Its width is the weight, its height the move, its area the effect on the index. */
const indexWeights = scene<{ rule: string; big: number }, { w: number[]; moves: number[]; left: number[]; sums: number[] }>({
  title: "Adding up an index",
  description: "Six companies stand side by side as bars. The width of a bar is the weight of the company in the index, and its height is how much its price moved today. Five bars point up and are short. One points down, and it is by far the widest. One after another the areas are added up in a second chart, where the total first falls far below zero and then climbs back part of the way.",
  initial: { rule: "size", big: -0.04 },
  seconds: 8,
  controls: [
    {
      choice: "rule",
      label: "Weights",
      options: [
        { value: "size", label: "By size of the company" },
        { value: "equal", label: "All the same" },
        { value: "price", label: "By price of one share" },
      ],
    },
    { slider: "big", label: "Move of company A", min: -0.06, max: 0.06, step: 0.005, text: (v) => signed(v) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "An index of six companies. The largest, A, makes up 45% of it and falls by 4% today. By how many percent would all five others have to rise to hold the index where it is?",
        min: 0,
        max: 6,
        step: 0.1,
        start: 0.8,
        truth: 3.3,
        format: (v) => `${num(v, 1)}%`,
        why: "A takes away $0.45 \\times 4\\% = 1.8\\%$, and the others have only 55% of the weight to win it back. Today they rose by 1% to 3%, which brings back 0.9%. So five of six companies rose, and the index fell by 0.9%. **An index counts money, not companies.**",
      },
      caption: "Width times height is what a company does to the index. The bar of A is the widest.",
    },
    { from: 0, to: 1, params: { rule: "equal" }, caption: "The same six companies on the same day, now with equal weights. The index **rises** by 0.83%. Neither number is wrong. They answer different questions." },
    { from: 0, to: 1, params: { rule: "price" }, caption: "Some indices weigh by the price of one share. Now F counts most, with 41%, only because one share costs 500. If F cut each share into five, its weight would fall to 12%, and nothing about the company would have changed." },
  ],
  time: { name: "Companies added", text: (t) => `${int(Math.floor(t * COUNT + 1e-9))} of ${COUNT}` },
  world: ({ rule, big }) => {
    const w = weights(rule as Rule);
    const moves = COMPANIES.map((c) => (c.name === "A" ? big : c.move));
    const left = w.map((_, i) => w.slice(0, i).reduce((s, v) => s + v, 0));
    const sums = [0];
    w.forEach((v, i) => sums.push(sums[i] + v * moves[i]));
    return { w, moves, left, sums };
  },
  panels: ({ w, moves, left, sums }) => {
    const part = (t: number, i: number) => Math.min(Math.max(t * COUNT - i, 0), 1);
    const reach = Math.max(...sums.map(Math.abs), 0.012);
    return [
      chart({
        id: "bars",
        label: "Weight and move of each company",
        height: 330,
        span: 7,
        x: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], format: (v) => pct(v, 0), label: "Weight in the index" },
        y: { min: -0.068, max: 0.068, ticks: [-0.06, -0.04, -0.02, 0, 0.02, 0.04, 0.06], label: "Move of the price today", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const { ctx } = p.p;
          w.forEach((v, i) => {
            const color = moves[i] < 0 ? ink.random : ink.drift;
            const x = p.x(left[i]) + 1;
            const wide = Math.max(p.x(left[i] + v) - x - 1, 1);
            const y = Math.min(p.y(moves[i]), p.y(0));
            const tall = Math.abs(p.y(moves[i]) - p.y(0));
            ctx.fillStyle = color;
            ctx.globalAlpha = 0.25;
            ctx.fillRect(x, y, wide, tall);
            ctx.globalAlpha = 0.9;
            ctx.fillRect(x, y, wide * part(t, i), tall);
            ctx.globalAlpha = 1;
          });
          p.rule("y", 0, { color: ink.ink3, dash: [] });
        },
        over: (p, _, ink) => w.forEach((v, i) => p.note(COMPANIES[i].name, left[i] + v / 2, 0, { align: "center", dy: moves[i] < 0 ? -8 : 18, color: ink.ink })),
      }),
      chart({
        id: "sum",
        label: "The effects added up, one company after another",
        height: 330,
        span: 5,
        x: { min: 0, max: COUNT, ticks: [] },
        y: { min: -1.25 * reach, max: 1.25 * reach, label: "Move of the index so far", format: (v) => pct(v, 1) },
        margin: { left: 48, bottom: 42 },
        draw: (p, t, ink) => {
          const { ctx } = p.p;
          for (let i = 0; i < COUNT; i++) {
            const now = sums[i] + part(t, i) * (sums[i + 1] - sums[i]);
            if (part(t, i) === 0) continue;
            ctx.globalAlpha = 0.85;
            ctx.fillStyle = moves[i] < 0 ? ink.random : ink.drift;
            ctx.fillRect(p.x(i + 0.12), Math.min(p.y(sums[i]), p.y(now)), p.x(i + 0.88) - p.x(i + 0.12), Math.max(Math.abs(p.y(now) - p.y(sums[i])), 1));
            ctx.globalAlpha = 1;
            if (part(t, i) === 1 && i + 1 < COUNT) p.line([i + 0.12, i + 1.88], [now, now], { color: ink.ink3, width: 1 });
          }
          p.rule("y", 0, { color: ink.ink3, dash: [] });
          if (t === 1) p.rule("y", sums[COUNT], { color: ink.theory });
        },
        over: (p, t, ink) => {
          for (let i = 0; i < COUNT; i++) if (part(t, i) > 0) p.note(COMPANIES[i].name, i + 0.5, Math.min(sums[i], sums[i + 1]), { align: "center", dy: 15, color: ink.ink2 });
          if (t === 1) p.note(`index ${signed(sums[COUNT], 2)}`, COUNT, sums[COUNT], { align: "right", dy: sums[COUNT] < 0 ? 32 : -8, color: ink.theory });
        },
      }),
    ];
  },
  readouts: ({ w, moves, sums }, _, t) => {
    const done = t * COUNT;
    const i = Math.min(Math.floor(done), COUNT - 1);
    return [
      { label: "Index so far", value: signed(sums[i] + (done - i) * (sums[i + 1] - sums[i]), 2), theory: signed(indexMove(w, moves), 2), ink: "theory" },
      { label: "Effect of A alone", value: signed(w[0] * moves[0], 2), ink: moves[0] < 0 ? "random" : "drift" },
      { label: "Companies that rose", value: `${moves.filter((v) => v > 0).length} of ${COUNT}` },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Company that rose" },
    { mark: "bar", ink: "random", label: "Company that fell" },
    { mark: "dash", ink: "theory", label: "Move of the index" },
  ],
});

/** The value at home is an area: price abroad times exchange rate. */
const twoCurrencies = scene<{ share: number; rate: number; seed: number }, Abroad & { home: Float64Array; most: number }>({
  title: "Two prices at once",
  description: "A rectangle has the price of a foreign share as its width and the price of the foreign currency as its height. Its area is what the share is worth at home. It starts as a square. As both prices wander, the corner moves about, and the square becomes wider and flatter. A second chart shows the two prices over time and the value at home, their product.",
  initial: { share: 0.5, rate: -0.5, seed: 4 },
  seconds: 8,
  controls: [
    { slider: "share", label: "The share, in its own currency", min: -0.5, max: 0.5, step: 0.05, text: (v) => signed(v, 0) },
    { slider: "rate", label: "The foreign currency, in yours", min: -0.5, max: 0.5, step: 0.05, text: (v) => signed(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You put 100 of your own money into a foreign share. In a year it rises by 50% in its own currency, and that currency loses 50% against yours. What is it worth to you?",
        min: 50,
        max: 150,
        start: 100,
        truth: 75,
        format: int,
        why: "$1.5 \\times 0.5 = 0.75$. The currency takes half of everything, and that includes half of the gain. The rectangle is wider and flatter, and its area is smaller.",
      },
      caption: "Width times height is the value at home. It ends at 0.75.",
    },
    {
      from: 0,
      to: 1,
      params: { share: 0.2, rate: 0.2 },
      predict: { question: "Now both rise by 20%. What do you gain?", options: ["20%", "40%", "44%"], answer: 2, reveal: "$1.2 \\times 1.2 = 1.44$. The gain of the share is in the foreign currency, so it rises as well." },
      caption: "Beside the two strips of 20% there is a small corner piece of 4%. For the small moves of one day the corner is tiny, and you may add the two moves.",
    },
    { from: 0, to: 1, params: { share: 0, rate: -0.2 }, caption: "The share ends the year where it started, and you are down 20%. **Whoever buys abroad makes two bets**, one on the share and one on the currency, whether they want to or not." },
  ],
  time: { name: "Part of the year", text: (t) => pct(t, 0) },
  world: ({ share, rate, seed }) => {
    const path = abroad(share, rate, seed);
    const home = path.share.map((v, i) => v * path.rate[i]);
    return { ...path, home, most: 1.06 * Math.max(...path.share, ...path.rate, 1.1) };
  },
  panels: ({ time, share, rate, home, most }) => {
    const all = [...share, ...rate, ...home];
    const low = Math.min(...all);
    const high = Math.max(...all);
    return [
      chart({
        id: "area",
        label: "Value at home as an area",
        height: 340,
        span: 6,
        x: { min: 0, max: most, ticks: [0, 0.5, 1], label: "Price of the share, abroad", format: (v) => num(v, 1) },
        y: { min: 0, max: most, ticks: [0, 0.5, 1], label: "Price of the foreign currency, at home", format: (v) => num(v, 1) },
        draw: (p, t, ink) => {
          const { ctx } = p.p;
          const i = seen(time, t);
          ctx.fillStyle = ink.theory;
          ctx.globalAlpha = 0.4;
          ctx.fillRect(p.x(0), p.y(rate[i]), p.x(share[i]) - p.x(0), p.y(0) - p.y(rate[i]));
          ctx.globalAlpha = 1;
          p.line([0, 1, 1], [1, 1, 0], { color: ink.ink2, width: 1.5, dash: [5, 4] });
          p.line([0, share[i]], [rate[i], rate[i]], { color: ink.random, width: 3 });
          p.line([share[i], share[i]], [0, rate[i]], { color: ink.drift, width: 3 });
          p.line(share.subarray(0, i + 1), rate.subarray(0, i + 1), { color: ink.ink3, width: 1, alpha: 0.7 });
        },
        over: (p, t, ink) => {
          const i = seen(time, t);
          p.dot(share[i], rate[i], ink.ink, 5);
          p.note(`worth ${num(home[i], 2)}`, share[i] / 2, rate[i] / 2, { align: "center", color: ink.ink });
        },
      }),
      chart({
        id: "paths",
        label: "Both prices and the value at home over the year",
        height: 340,
        span: 6,
        scrub: true,
        x: { min: 0, max: 1, ticks: [0, 0.5, 1], label: "Part of the year", format: (v) => pct(v, 0) },
        y: { min: low - 0.08 * (high - low), max: high + 0.08 * (high - low), label: "Value, starting at 1", format: (v) => num(v, 2) },
        margin: { left: 46 },
        reveal: true,
        still: (p, ink) => {
          p.line(time, share, { color: ink.random, width: 2 });
          p.line(time, rate, { color: ink.drift, width: 2 });
          p.line(time, home, { color: ink.theory, width: 3 });
        },
        draw: (p, _, ink) => p.rule("y", 1, { color: ink.ink3, dash: [3, 4] }),
        over: (p, t, ink) => {
          const i = seen(time, t);
          p.dot(time[i], share[i], ink.random, 4);
          p.dot(time[i], rate[i], ink.drift, 4);
          p.dot(time[i], home[i], ink.theory, 5);
        },
      }),
    ];
  },
  readouts: ({ time, share, rate, home }, _, t) => {
    const i = seen(time, t);
    return [
      { label: "The share, abroad", value: signed(share[i] - 1), ink: "random" },
      { label: "The foreign currency", value: signed(rate[i] - 1), ink: "drift" },
      { label: "Value at home", value: signed(home[i] - 1), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Price of the share, abroad" },
    { mark: "line", ink: "drift", label: "Price of the foreign currency" },
    { mark: "bar", ink: "theory", label: "Value at home" },
  ],
});

export const scenes = { "harvest-day": harvestDay, "index-weights": indexWeights, "two-currencies": twoCurrencies };
