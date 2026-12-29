import { chart, ease, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { airAt, formulaPrice, ground, marketPrice, oneYear, PEAK, quoteOf, realHeight, STRIKES, type Fault } from "./maths";

const ROUTE = range(0, 1, 160);
const KM = 400;
const degrees = (v: number) => `${num(v, 0)} °C`;

/** Two planes whose instruments are wrong in the same way. */
const instruments = scene<{ cold: number }, { low: Float64Array; high: Float64Array; land: Float64Array }>({
  title: "Two planes, one wrong formula",
  description:
    "Two planes fly along a route. Their instruments turn air pressure into metres with one formula and show 3,000 and 3,300 metres all the way. At the start the air is as the formula assumes. Towards the end it gets colder and the pressure at the sea falls, and both planes sink by several hundred metres. The distance between them hardly changes. A mountain near the end of the route is higher than the real height of the lower plane.",
  initial: { cold: -10 },
  seconds: 9,
  controls: [{ slider: "cold", label: "Temperature at the sea at the end of the route", min: -30, max: 15, step: 5, text: degrees }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Both instruments show the same all the way, 3,000 m and 3,300 m. At the end of the route it is −10 °C at the sea and not +15 °C, and the pressure is lower too. How high is the lower plane there, really?",
        min: 2000,
        max: 3400,
        step: 10,
        start: 3000,
        truth: 2573,
        format: (v) => `${int(v)} m`,
        why: "Cold air is dense, so the pressure that the formula calls 3,000 m lies lower. The instrument measures pressure and never height.",
      },
      caption: "The dashed lines are what the pilots read. The solid lines are where they are. Nothing in the cockpit moves.",
    },
    {
      from: 0,
      to: 1,
      predict: {
        question: "The lower plane is 427 m too low at the end. How has the distance between the planes changed? The instruments say 300 m.",
        options: ["It is 25 m smaller", "It is 427 m smaller", "It is exactly the same"],
        answer: 0,
        reveal: "It is 275 m. Both instruments make nearly the same mistake, so it nearly cancels in the difference.",
      },
      caption: "Look at the gap between the solid lines. For the question \"Will they hit each other?\" the wrong formula is good enough, **as long as both use the same one**.",
    },
    {
      from: 0.5,
      to: PEAK.at,
      caption: "Now the mountain. Its top is at 2,700 m, and the lower instrument shows 300 m of room. The plane is at 2,631 m. A mountain does not use the formula, so nothing cancels.",
    },
  ],
  time: { name: "Distance flown", text: (t) => `${int(t * KM)} km` },
  world: ({ cold }) => ({
    low: ROUTE.map((x) => realHeight(3000, airAt(x, cold))),
    high: ROUTE.map((x) => realHeight(3300, airAt(x, cold))),
    land: ROUTE.map((x) => ground(x)),
  }),
  panels: ({ low, high, land }, { cold }) => [
    chart({
      id: "route",
      label: "Heights of two planes and of the ground along the route",
      height: 340,
      span: 12,
      scrub: true,
      x: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], format: (v) => int(v * KM), label: "Kilometres" },
      y: { min: 1000, max: 3600, label: "Height, m", format: int, ticks: [1000, 1500, 2000, 2500, 3000] },
      still: (p, ink) => p.area(ROUTE, land, ink.ink3, 0.35, 1000),
      draw: (p, t, ink) => {
        const n = Math.round(t * 160) + 1;
        for (const shown of [3000, 3300]) p.rule("y", shown, { color: ink.drift, dash: [6, 4], width: 1.5 });
        p.line(ROUTE, low, { color: ink.random, width: 2.5, count: n });
        p.line(ROUTE, high, { color: ink.random, width: 2.5, count: n });
      },
      over: (p, t, ink) => {
        const air = airAt(t, cold);
        p.dot(t, realHeight(3000, air), ink.random, 6);
        p.dot(t, realHeight(3300, air), ink.random, 6);
        p.note("top 2,700 m", PEAK.at, 1700, { align: "center", color: ink.ink2 });
      },
    }),
  ],
  readouts: (_, { cold }, t) => {
    const air = airAt(t, cold);
    const [a, b] = [realHeight(3000, air), realHeight(3300, air)];
    return [
      { label: "Lower plane, real height", value: `${int(a)} m`, ink: "random" },
      { label: "Its instrument is wrong by", value: `${int(3000 - a)} m`, ink: "drift" },
      { label: "Real gap between the planes", value: `${int(b - a)} m`, ink: "random" },
    ];
  },
  legend: [
    { mark: "dash", ink: "drift", label: "What the instruments show" },
    { mark: "line", ink: "random", label: "Where the planes are" },
    { mark: "band", ink: "ink3", label: "The ground" },
  ],
});

const FAULTS: { value: Fault; label: string }[] = [
  { value: "one", label: "one jump of +10%" },
  { value: "volatility", label: "calm and wild times" },
  { value: "interest", label: "an interest rate that wanders" },
  { value: "all", label: "all three, with jumps down" },
];
const DAY = range(0, 252, 252);
const ROWS = ["Volatility", "Jumps", "Interest", "Between trades"];

/** The seller's account, taken apart. */
const ledger = scene<{ fault: string; seed: number }, ReturnType<typeof oneYear> & { sum: Float64Array }>({
  title: "The seller's ledger",
  description:
    "Three linked pictures of one year. The first shows a share price, with wild times shaded and jumps marked. The second shows the account of somebody who has sold a call for 10.45 and holds the shares that the formula asks for. The third splits the account into four bars: volatility, jumps, interest, and what comes from trading only once a day. The first three bars together explain nearly the whole account.",
  initial: { fault: "one", seed: 238 },
  seconds: 11,
  controls: [{ choice: "fault", label: "What differs from the formula", options: FAULTS }, { seed: true }],
  steps: [
    {
      from: 0.2,
      to: 1,
      guess: {
        question: "A seller of one call holds exactly the shares that the formula asks for. In the middle of the year the share jumps **up** by 10% within a moment. By how much does this change the seller's account, in today's money?",
        min: -4,
        max: 4,
        step: 0.1,
        start: 0,
        truth: -1.2,
        format: (v) => num(v, 1),
        why: "The option gains along a curve, the shares along a straight line below it. A jump leaves the seller short of the gap, and a jump down does the same.",
      },
      caption: "Everything else obeys the formula here. The account wobbles around zero, falls at the jump, and does not come back.",
    },
    {
      from: 0,
      to: 1,
      params: { fault: "volatility", seed: 44 },
      caption: "Now the volatility changes between 14% and 30% (shaded), and the seller was paid for 20%. In calm times the first bar grows to the right, in wild times to the left. By the end this seller has lost 1.87 to it.",
    },
    {
      from: 0,
      to: 1,
      params: { fault: "all", seed: 328 },
      predict: {
        question: "Next, all three faults at once. The share price ends at 109. Which line will cost this seller the most?",
        options: ["The volatility", "The jumps", "The interest rate"],
        answer: 1,
        reveal: "Two jumps, of 17% and 15%, cost 3.37 of the 4.65 that are lost. The volatility cost 0.97 and the interest 0.43.",
      },
      caption: "The dashed line adds up the first three bars. The account follows it all year. The formula is wrong three times over, and still says **where** the money went.",
    },
  ],
  time: { name: "Day", text: (t) => `day ${int(t * 252)}` },
  world: ({ fault, seed }) => {
    const y = oneYear(fault as Fault, seed);
    return { ...y, sum: y.account.map((_, i) => y.volatility[i] + y.jump[i] + y.interest[i]) };
  },
  panels: (y) => {
    const lowest = Math.min(80, ...y.price) - 4;
    const highest = Math.max(120, ...y.price) + 4;
    const reach = Math.max(2, ...y.account.map(Math.abs), ...y.sum.map(Math.abs), ...y.volatility.map(Math.abs), ...y.jump.map(Math.abs)) * 1.12;
    const x = { min: 0, max: 252, label: "Trading day" };
    const wide = Math.max(3, reach) * 1.3;
    return [
      chart({
        id: "share",
        label: "Price of the share over the year",
        height: 230,
        span: 6,
        scrub: true,
        x,
        y: { min: lowest, max: highest, label: "Share price" },
        reveal: true,
        still: (p, ink) => {
          let from = -1;
          for (let i = 0; i <= 252; i++) {
            if (y.wild[i] && from < 0) from = i;
            if (!y.wild[i] && from >= 0) {
              p.band([from, i], [lowest, lowest], [highest, highest], ink.ink3, 0.2);
              from = -1;
            }
          }
          p.line(DAY, y.price, { color: ink.random, width: 2 });
          for (const j of y.jumps) p.line([j.day, j.day], [j.from, j.to], { color: ink.ink, width: 3 });
        },
        draw: (p, _, ink) => p.rule("y", 100, { color: ink.ink3, width: 1 }),
        over: (p, t, ink) => p.dot(Math.round(t * 252), y.price[Math.round(t * 252)], ink.random),
      }),
      chart({
        id: "account",
        label: "Account of the seller against the sum of the ledger",
        height: 230,
        span: 6,
        scrub: true,
        x,
        y: { min: -reach, max: reach, label: "Account of the seller, per call" },
        reveal: true,
        still: (p, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          p.line(DAY, y.account, { color: ink.random, width: 2 });
          p.line(DAY, y.sum, { color: ink.theory, width: 2, dash: [6, 4] });
        },
        over: (p, t, ink) => p.dot(Math.round(t * 252), y.account[Math.round(t * 252)], ink.random),
      }),
      chart({
        id: "bars",
        label: "The four lines of the ledger as bars to the left for a loss and to the right for a gain",
        height: 170,
        span: 12,
        margin: { left: 104, right: 14 },
        x: { min: -wide, max: wide, label: "Added up since the first day" },
        y: { min: 0, max: 4, ticks: [] },
        draw: (p, t, ink) => {
          p.rule("x", 0, { color: ink.ink3, width: 1, dash: [] });
          rows(y, Math.round(t * 252)).forEach((v, k) => p.band([Math.min(0, v), Math.max(0, v)], [3.2 - k, 3.2 - k], [3.8 - k, 3.8 - k], k < 3 ? ink.theory : ink.random, 0.8));
        },
        over: (p, t, ink) =>
          rows(y, Math.round(t * 252)).forEach((v, k) => {
            p.text(ROWS[k], p.box.left - 8, p.y(3.5 - k) + 4, { align: "right", color: ink.ink2, weight: 500 });
            p.note(num(v, 2), v, 3.5 - k, { dx: v < 0 ? -6 : 6, dy: 4, align: v < 0 ? "right" : "left" });
          }),
      }),
    ];
  },
  readouts: (y, _, t) => {
    const i = Math.round(t * 252);
    return [
      { label: "Account of the seller", value: num(y.account[i], 2), theory: num(y.sum[i], 2), ink: "random" },
      { label: "Jumps so far", value: int(y.jumps.filter((j) => j.day <= i).length), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Share price, and the account" },
    { mark: "dash", ink: "theory", label: "Sum of the first three bars" },
    { mark: "band", ink: "ink3", label: "Wild times" },
    { mark: "line", ink: "ink", label: "A jump" },
  ],
});

/** The four lines of the ledger on one day. */
function rows(y: ReturnType<typeof oneYear>, i: number): number[] {
  const known = y.volatility[i] + y.jump[i] + y.interest[i];
  return [y.volatility[i], y.jump[i], y.interest[i], y.account[i] - known];
}

const LOT = 1000;
/** How far the volatility of strike k has moved from 20% to its own number at time t. */
const settled = (k: number, t: number) => ease(Math.min(Math.max(t * (STRIKES.length + 1.5) - k, 0), 1));

/** One number per strike repairs the formula. */
const repaired = scene<{ start: number }, { price: number[]; own: number[] }>({
  title: "One number for each strike",
  description:
    "Thirteen options with one month to run in a made-up market with crashes. On the left, bars show how far the formula with one volatility misses each market price, in money for 1,000 options. Strike by strike, the volatility in the formula is changed until its price agrees, and the bar disappears. On the right, the volatilities that were needed form a curve that is high for low strikes.",
  initial: { start: 0.2 },
  seconds: 10,
  controls: [{ slider: "start", label: "One volatility for all strikes", min: 0.15, max: 0.3, step: 0.01, text: (v) => pct(v, 0) }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The put at 90 costs 145 for 1,000 options. With a volatility of 20% the formula says 61. Which volatility must you put in to get 145?",
        min: 15,
        max: 50,
        step: 0.5,
        start: 20,
        truth: 23.5,
        format: (v) => `${num(v, 1)}%`,
        why: "Far from the forward price a little volatility changes the price a lot, so a price that is wrong by more than half looks like a small step in volatility.",
      },
      caption: "Each strike gets its own number, and its error disappears. At the end the wrong formula gives **every** price exactly.",
    },
    {
      from: 1,
      to: 1,
      caption: "What is left is the curve on the right. The formula says it should be flat. How far it is from flat is what the market knows and the formula does not: here, crashes.",
    },
    {
      from: 0,
      to: 0,
      params: { start: 0.23 },
      predict: {
        question: "Could one better volatility for all strikes do the job, say 23%?",
        options: ["Yes, nearly", "No, others get worse"],
        answer: 1,
        reveal: "The low strikes improve. The options near the forward price are now too dear by more than 400 for 1,000 options.",
      },
      caption: "Slide the one volatility up and down. You can repair any strike you like, and never all of them.",
    },
  ],
  time: { name: "Strikes repaired", text: (t) => `${STRIKES.filter((_, k) => settled(k, t) > 0.999).length} of ${STRIKES.length}` },
  world: () => ({ price: STRIKES.map(marketPrice), own: STRIKES.map(quoteOf) }),
  panels: ({ price, own }, { start }) => {
    const x = { min: 80, max: 110, label: "Strike" };
    const typed = (k: number, t: number) => start + (own[k] - start) * settled(k, t);
    return [
      chart({
        id: "errors",
        label: "Error of the formula at each strike, in money for 1,000 options",
        height: 300,
        span: 6,
        x,
        y: { min: -200, max: 500, label: "Formula less market, 1,000 options" },
        margin: { left: 50 },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          STRIKES.forEach((K, k) => p.bars([K - 0.75], 1.5, [LOT * (formulaPrice(K, typed(k, t)) - price[k])], ink.random, { gap: 0 }));
        },
      }),
      chart({
        id: "typed",
        label: "Volatility that is put into the formula at each strike",
        height: 300,
        span: 6,
        x,
        y: { min: 0.14, max: 0.31, label: "Volatility put into the formula", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          p.rule("y", start, { color: ink.drift });
          p.line(
            STRIKES,
            STRIKES.map((_, k) => typed(k, t)),
            { color: ink.theory, width: 2 },
          );
        },
        over: (p, t, ink) => STRIKES.forEach((K, k) => p.dot(K, typed(k, t), ink.theory, 4)),
      }),
    ];
  },
  readouts: ({ price, own }, { start }, t) => {
    const miss = STRIKES.reduce((a, K, k) => a + LOT * Math.abs(formulaPrice(K, start + (own[k] - start) * settled(k, t)) - price[k]), 0);
    const k = STRIKES.indexOf(90);
    return [
      { label: "All errors together", value: int(miss), ink: "random" },
      { label: "Put at 90 with its volatility", value: int(LOT * formulaPrice(90, start + (own[k] - start) * settled(k, t))), theory: int(LOT * price[k]), ink: "theory" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Error of the formula" },
    { mark: "dash", ink: "drift", label: "One volatility for all" },
    { mark: "line", ink: "theory", label: "One volatility for each strike" },
  ],
});

export const scenes = { "one-formula-two-planes": instruments, "ledger-of-a-seller": ledger, "wrong-formula-right-price": repaired };
