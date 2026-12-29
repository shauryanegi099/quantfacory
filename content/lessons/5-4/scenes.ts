import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { averageBurnt, BET, betSlope, callSlope, lidAverage } from "./maths";

const LAST = 32;
/** The marked future: it has a fire as long as 1/n is above this number. */
const MARK = 0.15;
const yearsOf = (t: number) => Math.min(LAST, Math.floor(LAST ** t + 1e-9));

/** A block of area 1 that gets thinner and taller, and disappears into a corner. */
const escapes = scene<{ power: number; lid: boolean }, { n: Float64Array; average: Float64Array; lid: Float64Array; mark: Float64Array }>({
  title: "The chance vanishes, the average stays",
  description:
    "All possible futures are lined up from 0 to 1. A fraction 1/n of them has a fire, drawn as a block that is 1/n wide and as tall as the amount that burns. As n grows, the block becomes thinner and taller and moves into the left corner. On the right, the average over all futures stays at 1, although in one marked future the amount drops to 0 and stays there. A lid that covers every block has an area that grows without end. If the amount grows only like the square root of n, the area of the lid stays limited, and the averages sink to 0.",
  initial: { power: 1, lid: false },
  seconds: 9,
  controls: [
    { slider: "power", label: "A fire burns n to the power", min: 0, max: 1.2, step: 0.1, text: (v) => num(v, 1) },
    { toggle: "lid", label: "Show the lowest lid over all blocks" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A park has a fire in one year out of $n$, and the fire then finds $n$ years of dry wood to burn. Let $n$ grow. In every single future, there is no fire this year from some $n$ on. What does the average amount burnt in a year tend to?",
        min: 0,
        max: 10,
        step: 0.1,
        start: 4,
        truth: 1,
        format: (v) => num(v, 1),
        why: "A fraction $1/n$ of the futures burns $n$. That makes **1**, for every $n$. Fires become rare, and what a fire burns grows just as fast.",
      },
      caption: "The block is $1/n$ wide and $n$ tall. Its area, the average, is always 1.",
    },
    { from: 0, to: 1, caption: "Follow the marked future, the orange line. It has a fire up to $n = 6$ and never again. **Every** future ends like this, some later than others. So the limit is 0 in every future, and the blue average has not moved." },
    { from: 0, to: 1, params: { lid: true }, caption: "The shaded shape covers all blocks so far. No lower lid does. Its area grows and grows, like the sum $1 + \\frac12 + \\frac13 + \\cdots$. **No lid with a finite average covers all blocks.** That is how the mass escapes." },
    { from: 0, to: 1, params: { power: 0.5, lid: true }, caption: "Now a fire burns only $\\sqrt n$. The area of the lid stays below 1.9, however large $n$ gets. There is no way out under such a lid, and the averages must follow the single futures down to 0." },
  ],
  time: { name: "One fire in", text: (t) => `n = ${yearsOf(t)} ${yearsOf(t) === 1 ? "year" : "years"}` },
  world: ({ power }) => {
    const n = range(1, LAST, LAST - 1);
    return { n, average: n.map((k) => averageBurnt(k, power)), lid: n.map((k) => lidAverage(k, power)), mark: n.map((k) => (MARK < 1 / k ? k ** power : 0)) };
  },
  panels: ({ n, average, lid, mark }, { power, lid: covered }) => {
    const top = Math.max(LAST ** power, 1.4) * 1.05;
    return [
      chart({
        id: "futures",
        label: "How much burns in each future",
        height: 330,
        span: 6,
        x: { min: 0, max: 1, label: "All futures, lined up", format: (v) => num(v, v % 1 ? 2 : 0), ticks: [0, 0.25, 0.5, 0.75, 1] },
        y: { min: 0, max: top, label: "Burnt this year" },
        draw: (p, t, ink) => {
          const now = yearsOf(t);
          if (covered) for (let k = now; k >= 1; k--) p.band([k === now ? 0 : 1 / (k + 1), 1 / k], [0, 0], [k ** power, k ** power], ink.theory, 0.28);
          p.rule("x", MARK, { color: ink.random, width: 1.5 });
          p.band([0, 1 / now], [0, 0], [now ** power, now ** power], ink.drift, 0.55);
          p.line([0, 1 / now, 1 / now], [now ** power, now ** power, 0], { color: ink.drift, width: 2 });
        },
        over: (p, t, ink) => {
          p.dot(MARK, mark[yearsOf(t) - 1], ink.random, 5);
          p.note("marked future", MARK, top * 0.93, { dx: 7, color: ink.random });
        },
      }),
      chart({
        id: "averages",
        label: "Average over all futures, and the amount in the marked future",
        height: 330,
        span: 6,
        scrub: true,
        x: { min: 1, max: LAST, log: true, ticks: [1, 2, 4, 8, 16, 32], format: (v) => num(v, 0), label: "n, one fire in n years" },
        y: { min: 0, max: Math.max(2.2, Math.max(...mark) * 1.12, covered ? lid[LAST - 1] * 1.12 : 0), label: "Burnt this year" },
        draw: (p, t, ink) => {
          const count = yearsOf(t);
          p.line(n, mark, { color: ink.random, width: 2, count });
          if (covered) p.line(n, lid, { color: ink.theory, width: 2, dash: [6, 4], count });
          p.line(n, average, { color: ink.drift, width: 3, count });
        },
        over: (p, t, ink) => {
          const k = yearsOf(t) - 1;
          p.dot(n[k], mark[k], ink.random);
          if (covered) p.dot(n[k], lid[k], ink.theory);
          p.dot(n[k], average[k], ink.drift, 5);
        },
      }),
    ];
  },
  readouts: ({ average, lid }, { lid: covered }, t) => {
    const k = yearsOf(t);
    return [
      { label: "Futures with a fire", value: pct(1 / k, k > 9 ? 1 : 0) },
      { label: "Average over all futures", value: num(average[k - 1], 2), ink: "drift" },
      { label: "Average of the lid so far", value: covered ? num(lid[k - 1], 2) : "not shown", ink: "theory" },
    ];
  },
  legend: ({ lid }) => [
    { mark: "band", ink: "drift", label: "What burns, and its average" },
    { mark: "line", ink: "random", label: "One marked future" },
    ...(lid ? [{ mark: "band" as const, ink: "theory" as const, label: "The lowest lid, and its average" }] : []),
  ],
});

const ROUNDS = 7;
const NIGHTS = 2 ** ROUNDS - 1;
const nightOf = (t: number) => Math.max(1, Math.round(t * NIGHTS));

/** A cleaning machine that covers less and less of the street each night. */
const cleaner = scene<{ plan: string; house: number; seed: number }, { from: Float64Array; width: Float64Array; night: Float64Array; hit: Uint8Array; expected: Float64Array }>({
  title: "Ever rarer, and never over",
  description:
    "Each row is a night, and a block shows which part of a street a cleaning machine covers. In the first round it cleans the whole street in one night, in the second round half of it each night, then a quarter, and so on. A line marks one house. The chance that a given house is cleaned tonight shrinks to 0, but the machine passes the marked house once in every round, for ever. With another plan, where the machine picks a random stretch whose width shrinks much faster, the visits stop after a few nights.",
  initial: { plan: "rounds", house: 0.36, seed: 4 },
  seconds: 11,
  controls: [
    {
      choice: "plan",
      label: "The machine cleans",
      options: [
        { value: "rounds", label: "stretch by stretch, in longer and longer rounds" },
        { value: "square", label: "a random stretch of width 1/n²" },
        { value: "harmonic", label: "a random stretch of width 1/n" },
      ],
    },
    { slider: "house", label: "Your house", min: 0.02, max: 0.98, step: 0.02, text: (v) => num(v, 2) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      predict: {
        question: "The chance that the machine passes your house tonight sinks to 0. Will there be a last visit?",
        options: ["Yes, after some night it is over", "That depends on where you live", "No, it comes back in every round"],
        answer: 2,
        reveal: "Every round covers the whole street, so every round includes your house. The rounds only get longer.",
      },
      caption: "Each row is one night. In round 1 the machine cleans the whole street, in round 2 half of it each night, then a quarter. The dots are the visits to your house.",
    },
    { from: 0, to: 1, caption: "On the right, the blue line is the chance that a house picked at random is cleaned on that night. It goes to 0. The orange spikes are *your* visits. They get rarer and **never stop**, so in your future the sequence of 0s and 1s has no limit." },
    { from: 0, to: 1, params: { plan: "square" }, caption: "Another machine picks a random stretch of width $1/n^2$. All chances together add up to 1.64 visits. A house with infinitely many visits would not fit into that average, so for almost every house there is a last one." },
    { from: 0, to: 1, params: { plan: "harmonic" }, caption: "With a width of $1/n$ the chances on each night still go to 0, but their sum has no limit. If the nights are independent, almost every house is visited again and again, for ever." },
  ],
  time: { name: "Night", text: (t) => `night ${nightOf(t)}` },
  world: ({ plan, house, seed }) => {
    const rng = createRng(seed);
    const night = range(1, NIGHTS, NIGHTS - 1);
    const width = night.map((n) => (plan === "rounds" ? 0.5 ** Math.floor(Math.log2(n) + 1e-9) : plan === "square" ? 1 / (n * n) : 1 / n));
    const from = night.map((n, i) => (plan === "rounds" ? (n - 1 / width[i]) * width[i] : rng.uniform()));
    const hit = Uint8Array.from(night, (_, i) => ((house - from[i] + 1) % 1 < width[i] ? 1 : 0));
    let sum = 0;
    const expected = width.map((w) => (sum += w));
    return { from, width, night, hit, expected };
  },
  panels: ({ from, width, night, hit }, { house }) => [
    {
      id: "street",
      label: "Which part of the street is cleaned on each night",
      height: 340,
      span: 6,
      draw: (p, t) => {
        const { ctx, w, h, ink } = p;
        const [left, right, top, bottom] = [12, w - 12, 30, h - 30];
        const row = (bottom - top) / NIGHTS;
        const x = (v: number) => left + v * (right - left);
        const now = nightOf(t);
        ctx.save();
        ctx.fillStyle = ink.wash;
        ctx.fillRect(left, top, right - left, bottom - top);
        ctx.fillStyle = ink.drift;
        for (let i = 0; i < now; i++) {
          const y = top + i * row;
          const end = from[i] + width[i];
          const size = Math.max(row, 1.2);
          ctx.fillRect(x(from[i]), y, Math.max(x(Math.min(end, 1)) - x(from[i]), 1.5), size);
          if (end > 1) ctx.fillRect(left, y, Math.max(x(end - 1) - left, 1.5), size);
        }
        ctx.strokeStyle = ink.random;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x(house), top);
        ctx.lineTo(x(house), bottom);
        ctx.stroke();
        for (let i = 0; i < now; i++) {
          if (!hit[i]) continue;
          ctx.beginPath();
          ctx.arc(x(house), top + (i + 0.5) * row, 4.5, 0, 7);
          ctx.fillStyle = ink.random;
          ctx.strokeStyle = ink.sheet;
          ctx.fill();
          ctx.stroke();
        }
        ctx.font = `600 12.5px ${ink.font}`;
        ctx.fillStyle = ink.random;
        ctx.textAlign = house < 0.15 ? "left" : house > 0.85 ? "right" : "center";
        ctx.fillText("your house", x(house), top - 9);
        ctx.fillStyle = ink.ink2;
        ctx.textAlign = "left";
        ctx.fillText("The street", left, h - 10);
        ctx.textAlign = "right";
        ctx.fillText(`night 1 at the top, ${NIGHTS} below`, right, h - 10);
        ctx.restore();
      },
    },
    chart({
      id: "nights",
      label: "The chance of a visit on each night, and the visits to your house",
      height: 340,
      span: 6,
      x: { min: 1, max: NIGHTS + 1, log: true, ticks: [1, 2, 4, 8, 16, 32, 64, 128], format: (v) => num(v, 0), label: "Night" },
      y: { min: 0, max: 1.1, ticks: [0, 0.25, 0.5, 0.75, 1], format: (v) => num(v, v % 1 ? 2 : 0), label: "Chance of a visit, and visits" },
      draw: (p, t, ink) => {
        const now = nightOf(t);
        for (let i = 0; i < now; i++) if (hit[i]) p.line([night[i], night[i]], [0, 1], { color: ink.random, width: 2 });
        const xs: number[] = [];
        const ys: number[] = [];
        for (let i = 0; i < now; i++) {
          xs.push(night[i], night[i] + 1);
          ys.push(width[i], width[i]);
        }
        p.line(xs, ys, { color: ink.drift, width: 3 });
      },
      over: (p, t, ink) => {
        const now = nightOf(t);
        for (let i = 0; i < now; i++) if (hit[i]) p.dot(night[i], 1, ink.random, 4.5);
      },
    }),
  ],
  readouts: ({ width, hit, expected }, _, t) => {
    const now = nightOf(t);
    return [
      { label: "Chance of a visit tonight", value: pct(width[now - 1], width[now - 1] < 0.1 ? 2 : 0), ink: "drift" },
      { label: "Visits to your house so far", value: int(hit.subarray(0, now).reduce((a, b) => a + b, 0)), ink: "random" },
      { label: "Chances added up", value: num(expected[now - 1], 2), ink: "drift" },
    ];
  },
  legend: [
    { mark: "band", ink: "drift", label: "Cleaned tonight, and its chance" },
    { mark: "dot", ink: "random", label: "A visit to your house" },
  ],
});

const PATHS = 100_000;
const WIDE = 5;
const THIN = 0.01;
const STEPS = 60;
const bumpOf = (t: number) => WIDE * (THIN / WIDE) ** t;
const shortBump = (h: number) => num(h, h < 0.095 ? 3 : h < 1 ? 2 : 1);

/** Move the starting price by less and less. Fewer paths notice, and each of them counts for more. */
const lastPaths = scene<{ product: string; seed: number }, { near: Float64Array; high: Float64Array; bump: Float64Array; slope: Float64Array; count: Float64Array }>({
  title: "The last paths that react",
  description:
    "A hundred thousand simulated final prices around the strike. Raising the starting price a little changes the payout of a bet only for the paths that end just below the strike. As the rise gets smaller, the coloured group shrinks to a handful, but each of them counts for more. On the right, the estimated slope of the price stays around the exact value while it gets noisier. For a call, about half of all paths react, whatever the size of the rise, and the estimate is steady.",
  initial: { product: "bet", seed: 11 },
  seconds: 10,
  controls: [
    {
      choice: "product",
      label: "The contract pays, after one year",
      options: [
        { value: "bet", label: "1 if the price is above 100" },
        { value: "call", label: "the price minus 100, if positive" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You simulate 100,000 prices one year ahead, starting at 100. Then you start 0.01 higher, with the same random numbers. A contract pays 1 if the price ends above 100. For how many of the 100,000 futures does the payout change?",
        min: 0,
        max: 1000,
        step: 5,
        start: 500,
        truth: 20,
        format: (v) => int(v),
        why: "Only those that ended less than about 0.01 below 100. The other 99,980 say that the starting price does not matter at all.",
      },
      caption: "Each dot is a simulated final price. Orange dots cross the strike when the start is raised.",
    },
    { from: 0, to: 1, caption: "On the right is the slope that you would hedge with: the average change of the payout, divided by the rise. **Fewer and fewer paths carry it, and it does not go to 0.** It stays near 0.0188, with more and more noise." },
    { from: 0, to: 1, params: { product: "call" }, caption: "The call is different. Every path that ends above 100 reacts, however small the rise, and each by a moderate amount. The slope for the average is the average of the slopes, 0.637." },
  ],
  time: { name: "Start raised by", text: (t) => shortBump(bumpOf(t)) },
  world: ({ product, seed }) => {
    const { S, K, r, sigma, T } = BET;
    const rng = createRng(seed);
    const drift = (r - sigma ** 2 / 2) * T;
    const vol = sigma * Math.sqrt(T);
    const lowest = K / (1 + WIDE / S);
    const growth = new Float64Array(PATHS);
    let used = 0;
    // Paths that end below this never react.
    for (let i = 0; i < PATHS; i++) {
      const g = Math.exp(drift + vol * rng.normal());
      if (S * g > lowest) growth[used++] = g;
    }
    const near = growth.subarray(0, used).filter((g) => S * g < K + 6);
    const high = near.map(() => rng.uniform());
    const bump = Float64Array.from({ length: STEPS + 1 }, (_, i) => bumpOf(i / STEPS));
    const slope = new Float64Array(STEPS + 1);
    const count = new Float64Array(STEPS + 1);
    const D = Math.exp(-r * T);
    let above = 0;
    let sum = 0;
    for (let i = 0; i < used; i++)
      if (S * growth[i] > K) {
        above++;
        sum += growth[i];
      }
    for (let j = 0; j <= STEPS; j++) {
      const h = bump[j];
      let crossed = 0;
      let gained = 0;
      for (let i = 0; i < near.length; i++) {
        const end = S * near[i];
        if (end <= K && (S + h) * near[i] > K) {
          crossed++;
          gained += (S + h) * near[i] - K;
        }
      }
      count[j] = product === "bet" ? crossed : crossed + above;
      slope[j] = (D * (product === "bet" ? crossed / h : gained / h + sum)) / PATHS;
    }
    return { near: near.map((g) => S * g), high, bump, slope, count };
  },
  panels: ({ near, high, bump, slope }, { product }) => {
    const bet = product === "bet";
    const exact = bet ? betSlope() : callSlope();
    const y = (v: number) => 0.04 + 0.92 * v;
    const dots = (p: import("@/lib/engine/draw").Plot, color: string, alpha: number, size: number, keep: (end: number) => boolean) => {
      const { ctx } = p.p;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      for (let i = 0; i < near.length; i++) if (keep(near[i])) ctx.fillRect(p.x(near[i]) - size / 2, p.y(y(high[i])) - size / 2, size, size);
      ctx.restore();
    };
    return [
      chart({
        id: "ends",
        label: "Simulated final prices near the strike",
        height: 330,
        span: 6,
        margin: { left: 14 },
        x: { min: 94, max: 106, ticks: [94, 96, 98, 100, 102, 104, 106], label: "Price after one year" },
        y: { min: 0, max: 1, ticks: [], label: "Simulated futures (their height means nothing)" },
        still: (p, ink) => dots(p, ink.ink3, 0.4, 1.4, () => true),
        draw: (p, t, ink) => {
          const h = bumpOf(t);
          const low = BET.K / (1 + h / BET.S);
          p.band([low, BET.K], [0, 0], [1, 1], ink.random, 0.14);
          dots(p, ink.random, 0.95, h > 1 ? 2.2 : h > 0.15 ? 3 : 4.5, (end) => end > low && (end <= BET.K || !bet));
          p.rule("x", BET.K, { color: ink.ink2 });
        },
      }),
      chart({
        id: "slope",
        label: "Estimated slope for each size of the rise",
        height: 330,
        span: 6,
        scrub: true,
        x: { min: WIDE, max: THIN, log: true, ticks: [5, 1, 0.1, 0.01], format: (v) => num(v, v < 0.05 ? 2 : v < 1 ? 1 : 0), label: "Start raised by" },
        y: { min: 0, max: bet ? 0.036 : 1, format: (v) => num(v, 2), label: "Estimated slope" },
        draw: (p, t, ink) => {
          p.rule("y", exact, { color: ink.theory, width: 2 });
          p.line(bump, slope, { color: ink.random, width: 2.25, count: Math.round(t * STEPS) + 1 });
        },
        over: (p, t, ink) => p.dot(bump[Math.round(t * STEPS)], slope[Math.round(t * STEPS)], ink.random),
      }),
    ];
  },
  readouts: ({ slope, count }, { product }, t) => {
    const j = Math.round(t * STEPS);
    return [
      { label: "Futures that react", value: `${int(count[j])} of 100,000`, ink: "random" },
      { label: "Estimated slope", value: num(slope[j], 4), theory: num(product === "bet" ? betSlope() : callSlope(), 4), ink: "random" },
      { label: "Slope in a typical future", value: product === "bet" ? "0" : "0 or the growth", ink: "drift" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Futures that react, and the estimate" },
    { mark: "dash", ink: "theory", label: "Exact slope" },
  ],
});

export const scenes = { "mass-escapes": escapes, "slower-cleaner": cleaner, "last-paths": lastPaths };
