import { chart, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { BASE, chanceOnRamp, cliff, DAY, extra, futures, lastDay, onRamp, PAYS, type Point, ramp, STEPS } from "./maths";

const thousand = (v: number) => (v ? `${int(v / 1000)}K` : "0");

const lastDayAtTheStrike = scene<{ start: number; width: number; both: boolean; seed: number }, ReturnType<typeof lastDay>>({
  title: "The last day at the strike",
  description:
    "The last trading day of a claim that pays 1,000,000 if the share ends above 100. On the left the share price wanders around 100. On the right is the number of shares that hedge the claim at each moment. It swings up and down, and the swings grow as the end comes closer, up to more than a million shares. A second line shows the hedge of a claim that pays on a ramp from 95 to 100. It never needs more than 200,000 shares.",
  initial: { start: 100, width: 5, both: true, seed: 151 },
  seconds: 12,
  controls: [
    { slider: "start", label: "Share price in the morning", min: 95, max: 105, step: 0.5, text: (v) => num(v, 1) },
    { toggle: "both", label: "Show the hedge of the ramp" },
    { slider: "width", label: "Width of the ramp", min: 1, max: 10, step: 1, text: (v) => num(v, 0), when: (p) => p.both },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.5,
      params: { both: false },
      guess: {
        question: "A claim pays **1,000,000** if the share ends above 100, and nothing if it does not. One trading day is left, and the share stands at exactly 100. The volatility is 20%. How many **thousand** shares does the seller hold to be hedged?",
        min: 0,
        max: 500,
        step: 1,
        start: 10,
        truth: 317,
        format: (v) => num(v, 0),
        why: "In one day the share moves by about 1.26. So 1 more in the price changes the claim by about 317,000. The shares are worth 31.7 million, to hedge a claim that never pays more than one.",
      },
      caption: "Each time the share comes near 100, the holding rises. Each time it leaves, the shares are sold again.",
    },
    {
      from: 0.5,
      to: 1,
      params: { both: false },
      predict: {
        question: "Half of the day is over. What will the number of shares do in the other half?",
        options: ["Settle down, since little can still happen", "Swing more and more widely", "Move towards half a million"],
        answer: 1,
        reveal: "We picked a path on which the share stays near the strike. The less time is left, the narrower the range of prices in which the claim is still open. All of the change has to happen inside it.",
      },
      caption: "As long as the share stays near 100, the holding swings **more** widely with every hour. In the end a few cents decide about a million shares, and no hedge can follow that.",
    },
    {
      from: 0,
      to: 1,
      caption: "The same day, for a claim that pays on a ramp from 95 to 100 (blue). It needs at most 200,000 shares at any moment, because it can gain at most 1,000,000 over 5 units of price.",
    },
    { from: 0, to: 1, params: { start: 96 }, caption: "The share begins four units below the strike. Now the last day is quiet for the claim. The trouble belongs to a place **and** a time." },
  ],
  time: { name: "Part of the last day", text: (t) => `${int(100 * t)}% of the day` },
  world: ({ seed, start, width }) => lastDay(seed, start, width),
  panels: ({ S, claim, cover }, { both, width }) => {
    const day = range(0, 100, STEPS);
    const at = (t: number) => Math.round(t * STEPS);
    return [
      chart({
        id: "share",
        label: "The share price during the last trading day",
        height: 330,
        span: 6,
        scrub: true,
        x: { min: 0, max: 100, format: (v) => `${v}%`, label: "Part of the last day" },
        y: { min: Math.min(97, ...S) - 0.3, max: Math.max(103, ...S) + 0.3, label: "Share price" },
        reveal: true,
        still: (p, ink) => p.line(day, S, { color: ink.random, width: 2 }),
        draw: (p, _, ink) => p.rule("y", BASE.K, { color: ink.theory, width: 2 }),
        over: (p, t, ink) => {
          p.dot(day[at(t)], S[at(t)], ink.random, 5);
          p.note("strike", 100, BASE.K, { dx: -4, dy: -7, align: "right", color: ink.theory });
        },
      }),
      chart({
        id: "holding",
        label: "Shares held against the claim, and against the ramp",
        height: 330,
        span: 6,
        scrub: true,
        x: { min: 0, max: 100, format: (v) => `${v}%`, label: "Part of the last day" },
        y: { min: 0, max: 2_000_000, ticks: [0, 500_000, 1_000_000, 1_500_000, 2_000_000], format: thousand, label: "Shares held" },
        margin: { left: 54 },
        draw: (p, t, ink) => {
          if (t < 0.002) return;
          const count = at(t) + 1;
          if (both) p.rule("y", PAYS / width, { color: ink.drift, width: 1.25 });
          p.line(day, claim, { color: ink.random, width: 2.25, count });
          if (both) p.line(day, cover, { color: ink.drift, width: 2.75, count });
        },
      }),
    ];
  },
  readouts: ({ S, claim, cover }, { both, width }, t) => {
    const k = Math.round(t * STEPS);
    const before = t < 0.002;
    return [
      { label: "Share price", value: num(S[k], 2), ink: "random" },
      { label: "Shares held for the claim", value: before ? "not yet" : int(claim[k]), ink: "random" },
      { label: "Shares held for the ramp", value: both && !before ? int(cover[k]) : "not shown", ...(both ? { theory: `at most ${int(PAYS / width)}` } : {}), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Share price, and shares held for the claim" },
    { mark: "line", ink: "drift", label: "Shares held for the ramp, and their limit" },
    { mark: "dash", ink: "theory", label: "Strike" },
  ],
});

const leftAt = (t: number) => 252 ** -t;
const PRICES = range(78, 122, 220);
const timeLeft = (T: number) => (T > 0.09 ? `${num(12 * T, 1)} months` : T > 1.5 * DAY ? `${num(T / DAY, 1)} days` : "1 day");

const cliffMelts = scene<{ claim: string; width: number; right: string }, { at: (S: number, T: number) => Point }>({
  title: "A curve that wants to be a cliff",
  description:
    "On the left, the value of a claim that pays 1 above a strike of 100, against the share price. With a year left it is a gentle slope. As the time runs out it becomes steeper, until it is almost a cliff. On the right, its slope, which is the number of shares in the hedge. It becomes a narrow and high spike at the strike, but the area under it stays about 1. A claim with a ramp has a slope that never passes a fixed limit. The bend of the cliff is positive below the strike and negative above it.",
  initial: { claim: "cliff", width: 5, right: "delta" },
  seconds: 9,
  controls: [
    { choice: "claim", label: "The claim pays", options: [{ value: "cliff", label: "1 above 100, else nothing" }, { value: "ramp", label: "on a ramp that ends at 100" }] },
    { slider: "width", label: "Width of the ramp", min: 2, max: 15, step: 1, text: (v) => num(v, 0), when: (p) => p.claim === "ramp" },
    { choice: "right", label: "Right picture", options: [{ value: "delta", label: "slope (delta)" }, { value: "gamma", label: "bend (gamma)" }] },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      predict: {
        question: "The time left goes from one year to one day, and the value turns into a cliff. What happens to the area under the slope on the right?",
        options: ["It grows, because the slope grows", "It shrinks, because the hill gets narrow", "It stays about the same"],
        answer: 2,
        reveal: "The slopes add up to the whole climb of the value, from nothing to the discounted payment of 1. Only the width of the hill can change, so the height has to make up for it.",
      },
      caption: "The hill is squeezed into a few units of price. The same area, on a 16 times narrower foot, needs about 16 times the height.",
    },
    {
      from: 0,
      to: 1,
      params: { claim: "ramp" },
      caption: "Now the claim pays on a ramp from 95 to 100. Its slope also becomes sharper, but it stops at **1/5**. The width of the ramp is a limit that no clock can break.",
    },
    {
      from: 0,
      to: 1,
      params: { right: "gamma" },
      caption: "The bend of the cliff. Below the strike it is positive, above it negative, and the change of sign sits almost on the strike. The seller buys into every rise below 100 and sells into every rise above.",
    },
  ],
  time: { name: "Time left", text: (t) => timeLeft(leftAt(t)) },
  world: ({ claim, width }) => ({ at: (S, T) => (claim === "cliff" ? cliff(S, T) : ramp(S, T, width)) }),
  panels: ({ at }, { claim, width, right }) => {
    const bend = right === "gamma";
    return [
      chart({
        id: "value",
        label: "Value of the claim against the share price",
        height: 330,
        span: 6,
        x: { min: 78, max: 122, label: "Share price" },
        y: { min: 0, max: 1.05, label: "Value, for 1 paid" },
        draw: (p, t, ink) => {
          if (claim === "cliff") {
            p.line([78, 100], [0, 0], { color: ink.theory, width: 2, dash: [6, 4] });
            p.line([100, 100, 122], [0, 1, 1], { color: ink.theory, width: 2, dash: [6, 4] });
          } else p.line([78, 100 - width, 100, 122], [0, 0, 1, 1], { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(PRICES, PRICES.map((S) => at(S, leftAt(t)).value), { color: ink.drift, width: 3 });
        },
      }),
      chart({
        id: "slope",
        label: bend ? "Bend of the value against the share price" : "Slope of the value against the share price",
        height: 330,
        span: 6,
        x: { min: 78, max: 122, label: "Share price" },
        y: bend ? { min: -0.17, max: 0.17, label: "Bend: change of the slope per unit", format: (v) => num(v, 2) } : { min: 0, max: 0.36, label: "Slope: shares for 1 paid", format: (v) => num(v, 1) },
        draw: (p, t, ink) => {
          const line = PRICES.map((S) => at(S, leftAt(t))[bend ? "gamma" : "delta"]);
          if (bend) p.rule("y", 0, { color: ink.ink3, dash: [] });
          else if (claim === "ramp") p.rule("y", 1 / width, { color: ink.theory, width: 1.75 });
          p.area(PRICES, line, ink.drift, 0.18);
          p.line(PRICES, line, { color: ink.drift, width: 3 });
        },
      }),
    ];
  },
  readouts: ({ at }, { claim, width, right }, t) => {
    const T = leftAt(t);
    const slopes = PRICES.map((S) => at(S, T)[right === "gamma" ? "gamma" : "delta"]);
    return [
      { label: "Value at 100", value: num(at(100, T).value, 3), ink: "drift" },
      right === "gamma"
        ? { label: "Largest bend", value: num(Math.max(...slopes), 4), ink: "drift" }
        : { label: "Largest slope", value: num(Math.max(...slopes), 3), ...(claim === "ramp" ? { theory: `at most ${num(1 / width, 3)}` } : {}), ink: "drift" },
      right === "gamma"
        ? { label: "Smallest bend", value: num(Math.min(...slopes), 4), ink: "drift" }
        : { label: "Area under the slope, all prices", value: num(at(1e6, T).value, 2), ink: "drift" },
    ];
  },
  legend: [
    { mark: "dash", ink: "theory", label: "What it pays, and the limit of the slope" },
    { mark: "line", ink: "drift", label: "Value on the left, slope or bend on the right" },
  ],
});

const DRAWS = 1500;
const dropped = (t: number) => Math.max(1, Math.round(t * DRAWS));

const whoGetsTheExtra = scene<{ width: number; seed: number }, ReturnType<typeof futures>>({
  title: "Who gets the extra money?",
  description:
    "A thousand five hundred futures of a share, drawn with the pricing probabilities, land one after another. On the left are two payoffs: the claim, which jumps from nothing to 1,000,000 at 100, and a cover that climbs on a ramp below 100. Futures that end on the ramp leave money in the hands of whoever holds the cover. On the right, the average of this money settles on what the cover cost more than the claim.",
  initial: { width: 5, seed: 3 },
  seconds: 11,
  controls: [{ slider: "width", label: "Width of the ramp", min: 1, max: 15, step: 1, text: (v) => num(v, 0) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.4,
      guess: {
        question: "A desk has sold the claim. It pays 46,900 more for a cover that climbs from 0 at 95 to 1,000,000 at 100. One year is left, the share stands at 100. In how many of 100 futures does the cover pay something when the claim pays nothing?",
        min: 0,
        max: 60,
        step: 0.1,
        start: 25,
        truth: 9.8,
        format: (v) => num(v, v % 1 ? 1 : 0),
        why: "The final price spreads over a wide range, and only a slice of 5 units counts. In these few futures the cover pays half a million on average.",
      },
      caption: "Orange dots ended on the ramp. The claim pays nothing there, and the desk keeps what its cover pays.",
    },
    { from: 0.4, to: 1, caption: "The average of the kept money settles near 46,900, the price that was paid for it. **The extra is not a loss. It buys a ticket that wins when the share ends just below the strike.**" },
    { from: 0, to: 1, params: { width: 1 }, caption: "A ramp of width 1. It costs only 9,400 more, and 2 of 100 futures end on it. But now the hedge may need up to 1,000,000 shares." },
  ],
  time: { name: "Futures", text: (t) => `${int(dropped(t))} futures` },
  world: ({ width, seed }) => futures(seed, DRAWS, width),
  panels: ({ end, mean, spread }, { width }) => {
    const exact = PAYS * extra(width);
    const n = range(0, DRAWS, DRAWS);
    return [
      chart({
        id: "payoffs",
        label: "What the claim and the cover pay, and where the futures end",
        height: 340,
        span: 6,
        x: { min: 80, max: 120, label: "Final share price" },
        y: { min: -60_000, max: 1_120_000, ticks: [0, 250_000, 500_000, 750_000, 1_000_000], format: thousand, label: "Paid at the end" },
        margin: { left: 54 },
        draw: (p, t, ink) => {
          p.band([100 - width, 100], [0, 0], [0, PAYS], ink.random, 0.22);
          for (let i = 0; i < dropped(t); i++) {
            const S = end[i];
            const kept = S <= 100 && S > 100 - width;
            p.dot(S, PAYS * (kept ? onRamp(S, width) : S > 100 ? 1 : 0), kept ? ink.random : ink.ink3, kept ? 4 : 2.5);
          }
          p.line([80, 100 - width, 100, 120], [0, 0, PAYS, PAYS], { color: ink.drift, width: 3 });
          p.line([80, 100, 100, 120], [0, 0, PAYS, PAYS], { color: ink.theory, width: 2, dash: [6, 4] });
        },
      }),
      chart({
        id: "average",
        label: "Average of the money that the desk keeps, against the number of futures",
        height: 340,
        span: 6,
        scrub: true,
        x: { min: 0, max: DRAWS, label: "Number of futures" },
        y: { min: 0, max: 2.4 * exact, format: thousand, label: "Kept on average, today's money" },
        margin: { left: 54 },
        draw: (p, t, ink) => {
          const at = n.subarray(20);
          p.band(at, at.map((k) => exact - 1.96 * spread[DRAWS] * Math.sqrt(DRAWS / k)), at.map((k) => exact + 1.96 * spread[DRAWS] * Math.sqrt(DRAWS / k)), ink.theory, 0.12);
          p.rule("y", exact, { color: ink.theory, width: 2 });
          p.line(n.subarray(1), mean.subarray(1), { color: ink.random, width: 2.5, count: dropped(t) });
        },
      }),
    ];
  },
  readouts: ({ end, mean }, { width }, t) => {
    const k = dropped(t);
    const kept = end.subarray(0, k).filter((S) => S <= 100 && S > 100 - width).length;
    return [
      { label: "Futures on the ramp", value: `${num((100 * kept) / k, 1)}%`, theory: `${num(100 * chanceOnRamp(width), 1)}%`, ink: "random" },
      { label: "Kept on average", value: int(mean[k]), theory: int(PAYS * extra(width)), ink: "random" },
      { label: "Most shares in the hedge", value: int(PAYS / width), ink: "drift" },
    ];
  },
  legend: [
    { mark: "dash", ink: "theory", label: "The claim, and the exact average" },
    { mark: "line", ink: "drift", label: "The cover" },
    { mark: "dot", ink: "random", label: "Futures that leave money to the desk" },
    { mark: "dot", ink: "ink3", label: "All other futures" },
  ],
});

export const scenes = { "last-day-at-the-strike": lastDayAtTheStrike, "cliff-out-of-a-slope": cliffMelts, "who-gets-the-extra": whoGetsTheExtra };
