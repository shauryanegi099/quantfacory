import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { partition } from "@/lib/engine/sims";
import { int, num } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { FINE, followers, LAST_LEVEL, MAX, moves, onePath, PER_UNIT, SCALE, SHARE, SPREAD, sums, WEEK, type Rule } from "./maths";

const NIGHTS = WEEK.length - 1;
const signed = (v: number, digits = 0) => (v > 0 ? "+" : "") + num(v, digits);

/** A farmer decides each evening how much grain to keep. The price moves overnight. */
const grain = scene<{ rule: string }, ReturnType<typeof moves>>({
  title: "Decide first, then the price moves",
  description:
    "On the left, the price of grain moves on five nights, and a horizontal bar shows how many tonnes are held during each night. In the middle, the gain of the present night is drawn as a rectangle: the tonnes held times the move of the price. A small triangle is left between the rectangle and the slanted line of the farmer's rule. On the right, the gains of the nights are stacked up. If the amount is fixed in the evening, the week ends at minus 5. If it were read off in the morning, it would end at plus 14.",
  initial: { rule: "left" },
  seconds: 12,
  controls: [
    {
      choice: "rule",
      label: "The tonnes are set by the price",
      options: [
        { value: "left", label: "in the evening, before the move" },
        { value: "middle", label: "halfway between evening and morning" },
        { value: "right", label: "in the morning, after the move" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Each evening a farmer decides how many tonnes of grain to keep for the night: one tonne for every coin the price stands above Monday's. The price then moves by +2, −1, +3, −2 and +1. It ends 3 higher. What has the farmer earned with this rule?",
        min: -15,
        max: 15,
        start: 5,
        truth: -5,
        format: (v) => `${signed(v)} coins`,
        why: "The amount always lags one night behind. After a rise the farmer holds more, and it is the larger amount that suffers the next fall: $0 - 2 + 3 - 8 + 2 = -5$.",
      },
      caption: "The rectangle is the gain of one night: tonnes held times the move. The price went up, and the rule still lost.",
    },
    {
      from: 0,
      to: 1,
      params: { rule: "right" },
      caption: "Suppose the farmer could set the tonnes **after** seeing the morning price. Same nights, same rule, and now the week earns 14. The blue triangle is always on the good side.",
    },
    {
      from: 0,
      to: 1,
      params: { rule: "middle" },
      caption: "Halfway between the two, the triangles cancel and the week earns 4.5. That is $3^2/2$, the area under the slanted line up to 3, and exactly what school calculus says for $\\int x\\,dx$.",
    },
    {
      from: 0,
      to: 1,
      params: { rule: "left" },
      predict: {
        question: "Three rules, three results: −5, 4.5 and 14. Which of them can somebody really earn?",
        options: ["All three, with enough care", "The one with 4.5, because it is fair", "Only −5"],
        answer: 2,
        reveal: "The other two need the morning price in the evening.",
      },
      caption: "Money is made with the amount you hold **when the move begins**. The other two sums are correct arithmetic about something nobody can do.",
    },
  ],
  time: { name: "Nights", text: (t) => (t >= 1 ? "after 5 nights" : `night ${Math.floor(t * NIGHTS + 1e-9) + 1}`) },
  world: ({ rule }) => moves(WEEK, SHARE[rule as Rule]),
  panels: ({ held, gain, total }) => {
    const night = (t: number) => Math.min(Math.floor(t * NIGHTS + 1e-9), NIGHTS - 1);
    const part = (t: number) => (t >= 1 ? 1 : Math.min((t * NIGHTS - night(t)) / 0.7, 1));
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return [
      chart({
        id: "price",
        label: "Price of grain above Monday's price, and tonnes held each night",
        height: 320,
        span: 4,
        margin: { left: 30 },
        x: { min: 0, max: NIGHTS, ticks: range(0, NIGHTS, NIGHTS) as unknown as number[], format: (v) => days[Math.round(v)] },
        y: { min: -0.4, max: 5, ticks: [0, 1, 2, 3, 4], label: "Price above Monday, tonnes held" },
        draw: (p, t, ink) => {
          const k = night(t);
          for (let i = 0; i <= k; i++) {
            const to = i < k ? i + 1 : i + part(t);
            p.bars([i], to - i, [held[i]], ink.drift, { alpha: 0.18, gap: 0 });
            p.line([i, to], [held[i], held[i]], { color: ink.drift, width: 3 });
          }
          const now = WEEK[k] + part(t) * (WEEK[k + 1] - WEEK[k]);
          p.line([...range(0, k, Math.max(k, 1)).filter((_, i) => i <= k), k + part(t)], [...WEEK.slice(0, k + 1), now], { color: ink.random, width: 2.5 });
        },
        over: (p, t, ink) => {
          const k = night(t);
          for (let i = 0; i <= k; i++) p.dot(i, WEEK[i], ink.random, 4);
          p.dot(k + part(t), WEEK[k] + part(t) * (WEEK[k + 1] - WEEK[k]), ink.random, 5);
        },
      }),
      chart({
        id: "area",
        label: "The gain of this night as a rectangle: tonnes held times the move of the price",
        height: 320,
        span: 4,
        margin: { left: 30 },
        x: { min: -0.3, max: 5, ticks: [0, 1, 2, 3, 4, 5], label: "Price above Monday" },
        y: { min: -0.4, max: 5, ticks: [0, 1, 2, 3, 4], label: "Tonnes held" },
        draw: (p, t, ink) => {
          const k = night(t);
          const [a, b] = [WEEK[k], WEEK[k + 1]];
          const now = a + part(t) * (b - a);
          p.line([0, 5], [0, 5], { color: ink.ink3, width: 1.75 });
          p.band([Math.min(a, now), Math.max(a, now)], [0, 0], [held[k], held[k]], ink.random, b > a ? 0.6 : 0.28);
          p.band([Math.min(a, now), Math.max(a, now)], [held[k], held[k]], [Math.min(a, now), Math.max(a, now)], ink.drift, 0.75);
          p.line([a, a], [0, held[k]], { color: ink.random, width: 1.5 });
          p.line([a, now], [held[k], held[k]], { color: ink.random, width: 2.5 });
        },
        over: (p, t, ink) => {
          const k = night(t);
          p.dot(WEEK[k] + part(t) * (WEEK[k + 1] - WEEK[k]), held[k], ink.random, 4.5);
          p.text(`${num(held[k], held[k] % 1 ? 1 : 0)} t × ${signed(WEEK[k + 1] - WEEK[k])} = ${signed(gain[k], gain[k] % 1 ? 1 : 0)}`, p.box.left + 8, p.box.top + 14);
        },
      }),
      chart({
        id: "total",
        label: "What the nights have earned so far",
        height: 320,
        span: 4,
        margin: { left: 36 },
        x: { min: 0, max: NIGHTS, ticks: [0.5, 1.5, 2.5, 3.5, 4.5], format: (v) => String(Math.ceil(v)), label: "Night" },
        y: { min: -9, max: 15.5, ticks: [-5, 0, 5, 10, 15], label: "Coins earned so far" },
        draw: (p, t, ink) => {
          const k = night(t);
          p.rule("y", 0, { color: ink.ink3, dash: [] });
          for (let i = 0; i <= k; i++) {
            const end = i < k ? total[i + 1] : total[i] + part(t) * gain[i];
            p.bars([i + 0.12], 0.76, [end], ink.random, { base: total[i], alpha: gain[i] < 0 ? 0.4 : 0.85 });
            p.line([i + 0.12, Math.min(i + 1.12, NIGHTS)], [end, end], { color: ink.ink, width: 1.5 });
          }
        },
        over: (p, t, ink) => {
          if (t >= 0.995) p.note(signed(total[NIGHTS], total[NIGHTS] % 1 ? 1 : 0), NIGHTS, total[NIGHTS], { dx: -2, dy: -8, align: "right", color: ink.ink });
        },
      }),
    ];
  },
  readouts: ({ held, total }, _, t) => {
    const k = Math.min(Math.floor(t * NIGHTS + 1e-9), NIGHTS - 1);
    const done = t >= 1 ? NIGHTS : k;
    return [
      { label: "Tonnes held this night", value: num(held[k], held[k] % 1 ? 1 : 0), ink: "drift" },
      { label: "Move of the price", value: signed(WEEK[k + 1] - WEEK[k]), ink: "random" },
      { label: "Earned in finished nights", value: `${signed(total[done], total[done] % 1 ? 1 : 0)} coins`, ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Price, and what the move earns" },
    { mark: "line", ink: "drift", label: "Tonnes held" },
    { mark: "band", ink: "drift", label: "Between the rectangle and the rule" },
  ],
});

const levelAt = (t: number) => 1 + (LAST_LEVEL - 1) * t;
const QUARTERS = Array.from({ length: (LAST_LEVEL - 1) * 4 + 1 }, (_, i) => 1 + i / 4);
const NAMES: Record<Rule, string> = { left: "start of each piece", middle: "middle of each piece", right: "end of each piece" };

/** The signature scene: rectangles under a Brownian path, and three totals that never meet. */
const threePoints = scene<{ rule: string; seed: number }, { path: Float64Array; history: ReturnType<typeof sums>[] }>({
  title: "Left, middle, right",
  description:
    "On the left, a Brownian path is covered with bars. The height of each bar is the value of the path at the start, the middle or the end of its piece of time. The pieces become finer and finer until the bars fill the shape under the path and the three choices look the same. On the right, three totals of height times move are drawn against the number of pieces. They settle at three different levels, one half apart from each other.",
  initial: { rule: "left", seed: 6 },
  seconds: 11,
  controls: [{ choice: "rule", label: "Height of a bar: the path at the", options: (Object.keys(NAMES) as Rule[]).map((value) => ({ value, label: NAMES[value] })) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Cut one unit of time into thousands of pieces. Multiply the height of a Brownian path by its move over each piece, and add up. Do it once with the height at the *start* of each piece and once with the height at the *end*. By how much do the two totals differ in the end?",
        min: 0,
        max: 5,
        step: 0.1,
        start: 0,
        truth: 1,
        format: (v) => num(v, 1),
        why: "End minus start is one move. So the two totals differ by the sum of the *squared* moves, and that is the time that has passed.",
      },
      caption: "Bars from the start of each piece. The pieces get finer, and the totals on the right begin to settle.",
    },
    { from: 0, to: 1, params: { rule: "middle" }, caption: "Bars from the middle of each piece. The picture on the left is hardly different. The total on the right settles half a unit higher." },
    {
      from: 0.5,
      to: 1,
      params: { rule: "right" },
      caption: "With 2,048 pieces nobody can see where in a piece the height was read. The totals still know. **There is not one integral here. There are several**, and you must say which one you mean.",
    },
  ],
  time: { name: "Pieces", text: (t) => `${int(partition(levelAt(t), MAX).length - 1)} pieces` },
  world: ({ seed }) => {
    const path = onePath(seed);
    return { path, history: QUARTERS.map((level) => sums(path, level)) };
  },
  panels: ({ path, history }, { rule }) => {
    const end = path[FINE];
    const reach = [Math.min(...path), Math.max(...path)];
    const pad = 0.1 * (reach[1] - reach[0]);
    const limits: Record<Rule, number> = { left: (end * end - 1) / 2, middle: (end * end) / 2, right: (end * end + 1) / 2 };
    const fine = range(0, 1, FINE / 8);
    return [
      chart({
        id: "bars",
        label: "A Brownian path covered with bars",
        height: 340,
        span: 6,
        x: { min: 0, max: 1, label: "Time" },
        y: { min: reach[0] - pad, max: reach[1] + pad, label: "Brownian path, and the height that is used", format: (v) => num(v, 1) },
        draw: (p, t, ink) => {
          const cuts = partition(levelAt(t), MAX);
          const share = SHARE[rule as Rule];
          const heights = cuts.slice(1).map((b, i) => path[share === 0.5 ? (cuts[i] + b) / 2 : share ? b : cuts[i]]);
          const thin = cuts.length > 260;
          for (let i = 0; i < heights.length; i++) p.bars([cuts[i] / FINE], (cuts[i + 1] - cuts[i]) / FINE, [heights[i]], ink.drift, { alpha: 0.4, gap: thin ? 0 : 1 });
          p.rule("y", 0, { color: ink.ink3, dash: [] });
          p.line(fine, fine.map((_, i) => path[i * 8]), { color: ink.random, width: 1.5 });
          if (cuts.length <= 34) heights.forEach((v, i) => p.dot((cuts[i] + share * (cuts[i + 1] - cuts[i])) / FINE, v, ink.drift, 3.5));
        },
      }),
      chart({
        id: "totals",
        label: "Three totals of height times move, against the number of pieces",
        height: 340,
        span: 6,
        scrub: true,
        x: { min: 2, max: 2 ** LAST_LEVEL, log: true, ticks: [2, 16, 128, 1024], format: int, label: "Number of pieces (log scale)" },
        y: { min: limits.left - 0.55, max: limits.right + 0.55, label: "Total of height × move", format: (v) => num(v, 1) },
        draw: (p, t, ink) => {
          const now = 2 ** levelAt(t) * 1.001;
          const shown = history.filter((h) => h.pieces <= now);
          for (const r of ["left", "middle", "right"] as Rule[]) {
            p.rule("y", limits[r], { color: ink.theory, width: 1.75 });
            p.line(shown.map((h) => h.pieces), shown.map((h) => h[r]), { color: ink.random, width: r === rule ? 3 : 1.75, alpha: r === rule ? 1 : 0.6 });
          }
        },
        over: (p, t, ink) => {
          const now = 2 ** levelAt(t) * 1.001;
          const last = history.findLast((h) => h.pieces <= now) ?? history[0];
          for (const r of ["left", "middle", "right"] as Rule[]) {
            if (last[r] > p.ys.min && last[r] < p.ys.max) p.dot(last.pieces, last[r], ink.random, r === rule ? 5.5 : 3.5);
            p.note(r === "left" ? "start: (B² − 1)/2" : r === "middle" ? "middle: B²/2" : "end: (B² + 1)/2", 2 ** LAST_LEVEL, limits[r], { dx: -4, dy: -7, align: "right", color: ink.theory });
          }
        },
      }),
    ];
  },
  readouts: ({ path, history }, _, t) => {
    const last = history.findLast((h) => h.pieces <= 2 ** levelAt(t) * 1.001) ?? history[0];
    const square = path[FINE] ** 2;
    return [
      { label: "Total from the starts", value: num(last.left, 3), theory: num((square - 1) / 2, 3), ink: "random" },
      { label: "Total from the middles", value: num(last.middle, 3), theory: num(square / 2, 3), ink: "random" },
      { label: "Total from the ends", value: num(last.right, 3), theory: num((square + 1) / 2, 3), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Brownian path, and the three totals" },
    { mark: "bar", ink: "drift", label: "Height used in each piece" },
    { mark: "dash", ink: "theory", label: "Exact limits" },
  ],
});

const LEVELS = 9;
const COUNT = 1000;
const tradeLevel = (t: number) => Math.min(LEVELS, Math.floor(t * (LEVELS + 0.999)));

/** Step strategies close in on the strategy that trades all the time. */
const closer = scene<{ seed: number }, ReturnType<typeof followers>>({
  title: "Steps that close in on a strategy",
  description:
    "On the left, a trader wants to hold a number of shares that follows a random path, but changes the position only a few times a year. The wish is a rough line, the real position a staircase, and the space between them is shaded. With more trades the staircase hugs the line. On the right, a histogram shows for a thousand such years how far the gain is from the gain of someone who trades all the time. It narrows to half its width each time the number of trades is multiplied by four.",
  initial: { seed: 14 },
  seconds: 11,
  controls: [{ seed: true }],
  steps: [
    {
      from: 0,
      to: 0.45,
      guess: {
        question: "A trader adjusts a position 16 times a year and typically ends 707 away from someone who does the same all the time. How many trades a year does it take to bring the 707 down to half?",
        min: 16,
        max: 160,
        step: 2,
        start: 32,
        truth: 64,
        format: (v) => `${num(v, 0)} trades`,
        why: "The gap between staircase and wish is about $\\sqrt h$ wide for a waiting time $h$. Half the gap needs a quarter of the time.",
      },
      caption: "On the left the staircase lags behind the wish. On the right, each lag has cost or earned something. The errors have no direction, only a size.",
    },
    {
      from: 0.45,
      to: 1,
      caption: "More trades, a tighter staircase, a narrower histogram. **When the positions come together, the gains come together.** That is how the integral is built: it is where the gains of the staircases go.",
    },
    { from: 1, to: 1, params: { seed: 3 }, caption: "Another thousand years. The histogram has the same width. The width depends on the distance between the positions, averaged over time and over paths, and on nothing else." },
  ],
  time: { name: "Trades", text: (t) => (tradeLevel(t) ? `${int(2 ** tradeLevel(t))} trades a year` : "1 trade a year") },
  world: ({ seed }) => followers(COUNT, LEVELS, seed),
  panels: ({ first, errors }) => {
    const n = first.length - 1;
    const wish = first.map((b) => PER_UNIT * SPREAD * b);
    const times = range(0, 1, n);
    const [lo, hi] = [Math.min(...wish), Math.max(...wish)];
    return [
      chart({
        id: "positions",
        label: "Shares the trader wants, and shares held in steps",
        height: 340,
        span: 6,
        x: { min: 0, max: 1, label: "Part of the year" },
        y: { min: lo - 0.1 * (hi - lo), max: hi + 0.1 * (hi - lo), label: "Shares", format: (v) => num(v, 0) },
        draw: (p, t, ink) => {
          const stride = 2 ** (LEVELS - tradeLevel(t));
          const held = wish.map((_, i) => wish[Math.min(Math.floor(i / stride), 2 ** tradeLevel(t) - 1) * stride]);
          p.band(times, held, wish, ink.random, 0.28);
          p.line(times, wish, { color: ink.random, width: 1.5 });
          p.line(times, held, { color: ink.drift, width: 2.5 });
        },
      }),
      chart({
        id: "errors",
        label: "Gain in steps minus gain when trading all the time, for a thousand years",
        height: 340,
        span: 6,
        margin: { left: 14 },
        x: { min: -3000, max: 3000, ticks: [-2000, -1000, 0, 1000, 2000], format: (v) => num(v, 0), label: "Difference in the gain of a year" },
        y: { min: 0, max: 1.15, ticks: [], label: "1,000 years" },
        draw: (p, t, ink) => {
          const level = tradeLevel(t);
          const sd = SCALE / Math.sqrt(2 * 2 ** level);
          const { left, width, density } = histogram(errors[level], -3000, 3000, 60);
          const top = Math.max(...density, normPdf(0) / sd);
          p.bars(left, width, density.map((d) => d / top), ink.random, { alpha: 0.7 });
          if (level >= 4) p.curve((x) => normPdf(x / sd) / sd / top, { color: ink.theory, width: 2.25, points: 500 });
          p.rule("x", 0, { color: ink.ink3 });
        },
      }),
    ];
  },
  readouts: ({ errors }, _, t) => {
    const level = tradeLevel(t);
    const x = errors[level];
    const mean = x.reduce((a, b) => a + b, 0) / COUNT;
    const size = Math.sqrt(x.reduce((a, b) => a + b * b, 0) / COUNT);
    return [
      { label: "Typical difference in the gain", value: num(size, 0), theory: num(SCALE / Math.sqrt(2 * 2 ** level), 0), ink: "random" },
      { label: "Average difference", value: num(mean, 0), theory: "0", ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Shares wanted" },
    { mark: "line", ink: "drift", label: "Shares held, in steps" },
    { mark: "bar", ink: "random", label: "Difference in the gain" },
    { mark: "line", ink: "theory", label: "Normal curve with the exact width" },
  ],
});

export const scenes = { "decide-then-move": grain, "left-middle-right": threePoints, "steps-close-in": closer };
