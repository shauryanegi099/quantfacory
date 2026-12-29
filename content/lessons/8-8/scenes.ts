import { chart, ease, histogram, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { mean, std, variance } from "@/lib/quant/stats";
import { call, DELTA, evenings, giftMean, giftSquare, GIVERS, HOURS, monthBelow, monthDensity, monthly, MONTHS, sellerAtJump, shares, SPREAD, STEPS, takings, WEEKS, YEARS, type Evening, type Share } from "./maths";

const SHARES = 200;
const time = range(0, YEARS, STEPS);
const EDGE = 0.45;
/** lowest density on the logarithmic scale */
const FLOOR = -2.5;
const log10 = (v: number) => (v > 0 ? Math.max(Math.log10(v), FLOOR) : FLOOR);

/** The signature scene: jumps drop onto a wandering price, and the monthly returns pile up. */
const jumps = scene<{ rate: number; size: number; seed: number }, { all: Share[]; months: Float64Array; counts: Float64Array[] }>({
  title: "Jumps",
  description:
    "On the left the price of a share wanders over ten years, with a few other shares behind it. Now and then a drop falls from the top of the picture, hits the path, and throws it to another level in one moment. On the right the monthly returns of two hundred such shares pile up on a scale where each line is ten times rarer than the one above it. A bell curve with the same mean and the same standard deviation is drawn beside them. In the middle the pile follows it. Far out, above all on the left, the pile stays high where the bell curve has long fallen to nothing.",
  initial: { rate: 0.5, size: -0.1, seed: 4 },
  seconds: 12,
  controls: [
    { slider: "rate", label: "Jumps a year", min: 0, max: 4, step: 0.5, text: (v) => num(v, 1) },
    { slider: "size", label: "Average log jump", min: -0.3, max: 0.1, step: 0.05, text: (v) => num(v, 2) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "With a bell curve, a month that is four standard deviations below the average comes once in 2,600 years. This share jumps once in two years on average, and between the jumps it wanders. Mean and standard deviation of its months are the same as for the bell curve. Once in how many years does it have such a month?",
        min: 1,
        max: 2600,
        step: 1,
        start: 2000,
        truth: 15,
        format: int,
        why: "One jump is enough. Look at the far left of the pile, where the bell curve has long left the picture.",
      },
      caption: "Drops fall onto the path. Most months know nothing of them, and the pile follows the bell curve in the middle.",
    },
    { from: 0, to: 1, params: { rate: 2 }, caption: "Four times as many jumps. The path takes one step after another, and the shoulders of the pile rise. The number of jumps so far has **mean and variance** $\\lambda t$, here $2t$." },
    {
      from: 0,
      to: 1,
      params: { size: -0.25 },
      predict: {
        question: "Back to one jump in two years, but larger: 21% down on average. What happens to the *smooth* part between the jumps, if the average price is to stay the same?",
        options: ["Nothing, it is the same share", "It must rise faster", "It must rise more slowly"],
        answer: 1,
        reveal: "What the jumps take away on average must come back in the quiet times.",
      },
      caption: "Between the jumps the price climbs. In the pile a long shelf grows, far to the left.",
    },
    { from: 0, to: 1, params: { rate: 0 }, caption: "No jumps. Pile and bell curve agree out to the edge, and nothing lies at the far left any more." },
  ],
  time: { name: "Years", text: (t) => `year ${num(t * YEARS, 1)}` },
  world: ({ rate, size, seed }) => {
    const all = shares(rate, size, SPREAD, seed, SHARES);
    // month after month, so that the first months of all shares come first
    const months = new Float64Array(SHARES * MONTHS);
    const every = WEEKS / 12;
    for (let k = 0; k < MONTHS; k++) for (let j = 0; j < SHARES; j++) months[k * SHARES + j] = all[j].x[(k + 1) * every] - all[j].x[k * every];
    return { all, months, counts: Array.from({ length: STEPS + 1 }, (_, i) => Float64Array.from(all, (s) => s.count[i])) };
  },
  panels: ({ all, months }, { rate, size }) => {
    const { x, count } = all[0];
    const tick = (t: number) => Math.round(t * STEPS);
    const landings = Array.from({ length: STEPS }, (_, i) => i + 1).filter((i) => count[i] > count[i - 1]);
    const { mean: m, sd } = monthly(rate, size, SPREAD);
    const low = Math.min(Math.log(0.5), ...x) - 0.1;
    const high = Math.max(Math.log(2), ...x) + 0.15;
    return [
      chart({
        id: "path",
        label: "Ten years of a share price that jumps now and then",
        height: 340,
        span: 6,
        scrub: true,
        x: { min: 0, max: YEARS, ticks: [0, 2, 4, 6, 8, 10], label: "Years" },
        y: { min: low, max: high, ticks: [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10].map(Math.log).filter((v) => v > low && v < high), label: "Price, 100 at the start", format: (v) => int(100 * Math.exp(v)) },
        reveal: true,
        still: (p, ink) => {
          for (const s of all.slice(1, 7)) p.line(time, s.x, { color: ink.random, width: 1, alpha: 0.2 });
          // the smooth stretches in blue, broken at each jump
          let from = 0;
          for (const i of [...landings, STEPS + 1]) {
            p.line(time.subarray(from, i), x.subarray(from, i), { color: ink.drift, width: 2 });
            if (i <= STEPS) p.line([time[i], time[i]], [x[i - 1], x[i]], { color: ink.random, width: 3 });
            from = i;
          }
        },
        over: (p, t, ink) => {
          const now = tick(t);
          for (const i of landings) {
            const lead = 30;
            if (i <= now) p.dot(time[i], x[i], ink.random, 4.5);
            else if (i - now < lead) p.dot(time[i], high + (x[i - 1] - high) * ease(1 - (i - now) / lead), ink.random, 5.5);
          }
        },
      }),
      chart({
        id: "months",
        label: "Monthly log returns of 200 shares on a logarithmic scale, with a bell curve of the same mean and standard deviation",
        height: 340,
        span: 6,
        x: { min: -EDGE, max: EDGE, ticks: [-0.4, -0.2, 0, 0.2, 0.4], label: "Log return of a month", format: (v) => num(v, 1) },
        y: { min: FLOOR, max: 1.2, ticks: [-2, -1, 0, 1], label: "How often: each line is ten times rarer", format: (v) => ["0.01", "0.1", "1", "10"][v + 2] },
        draw: (p, t, ink) => {
          const seen = months.subarray(0, SHARES * Math.max(1, Math.round(t * MONTHS)));
          const bars = histogram(seen, -EDGE, EDGE, 45);
          p.bars(bars.left, bars.width, bars.density.map(log10), ink.random, { alpha: 0.6, gap: 1, base: FLOOR });
          p.curve((r) => log10(normPdf((r - m) / sd) / sd), { color: ink.drift, width: 2, dash: [6, 4] });
          p.curve((r) => log10(monthDensity(r, rate, size, SPREAD)), { color: ink.theory, width: 2.5 });
          p.rule("x", m - 4 * sd, { color: ink.ink3, width: 1.5 });
        },
      }),
    ];
  },
  readouts: ({ months, counts }, { rate, size }, t) => {
    const n = counts[Math.round(t * STEPS)];
    const { mean: m, sd } = monthly(rate, size, SPREAD);
    const seen = months.subarray(0, SHARES * Math.max(1, Math.round(t * MONTHS)));
    let bad = 0;
    for (const r of seen) if (r < m - 4 * sd) bad++;
    return [
      { label: "Jumps so far, average", value: num(mean(n), 1), theory: num(rate * t * YEARS, 1), ink: "random" },
      { label: "Variance of the count", value: num(variance(n), 1), theory: num(rate * t * YEARS, 1), ink: "random" },
      { label: "Months beyond 4 deviations", value: pct(bad / seen.length, 2), theory: pct(monthBelow(m - 4 * sd, rate, size, SPREAD), 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Jumps, and the months of 200 shares" },
    { mark: "line", ink: "drift", label: "Smooth part, and the bell curve (dashed)" },
    { mark: "line", ink: "theory", label: "Exact distribution" },
  ],
});

const NIGHTS = 600;

const pitch = scene<{ rent: number; seed: number }, { all: Evening[] }>({
  title: "Rent against gifts",
  description:
    "The account of a street musician over an evening of four hours. The rent for the place runs all the time, so the account slides down steadily. At random moments somebody gives something, and the account jumps up. One evening is drawn boldly, twenty-four others faintly. On the right the accounts of six hundred evenings are piled up. When the rent is exactly the average gift times the average number of givers, the pile grows wider and its middle stays at zero.",
  initial: { rent: 16, seed: 9 },
  seconds: 11,
  controls: [{ slider: "rent", label: "Rent an hour", min: 8, max: 24, step: 1, text: int }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "Ten people an hour put something into the guitar case of a street musician, at random moments. Seven of ten give 1, two give 2, and one gives 5. Which fixed rent an hour makes this a fair game?",
        min: 0,
        max: 30,
        start: 10,
        truth: 16,
        format: int,
        why: "The average gift is $0.7 + 0.4 + 0.5 = 1.6$, and ten people come. The rent slides down as fast as the gifts lift, on average.",
      },
      caption: "Down at a steady pace, up in jumps. The middle of the pile stays at zero.",
    },
    {
      from: 0,
      to: 1,
      predict: {
        question: "An evening begins badly: half an hour without one gift, and the account stands at −8. What do you expect for the *next* half hour?",
        options: ["About +8, luck evens out", "0", "Another −8"],
        answer: 1,
        reveal: "The givers know nothing of the past. From any moment on, the expected change is zero. That is what makes it a martingale.",
      },
      caption: "The spread grows with the root of the time: 6.3 after one hour, 12.6 after four.",
    },
    { from: 0, to: 1, params: { rent: 10 }, caption: "A rent of 10 leaves 6 an hour on average. The paths still look wild, but the game is no longer fair." },
  ],
  time: { name: "Hours", text: (t) => `hour ${num(t * HOURS, 1)}` },
  world: ({ seed }) => ({ all: evenings(seed, NIGHTS) }),
  panels: ({ all }, { rent }) => {
    const middle = (GIVERS * giftMean - rent) * HOURS;
    const bottom = Math.floor((Math.min(0, middle) - 38) / 20) * 20;
    const top = Math.ceil((Math.max(0, middle) + 38) / 20) * 20;
    const ticks = Array.from({ length: (top - bottom) / 20 + 1 }, (_, i) => bottom + 20 * i);
    const track = ({ when, after }: Evening) => {
      const [xs, ys] = [[0], [0]];
      when.forEach((h, i) => {
        xs.push(h, h);
        ys.push((i ? after[i - 1] : 0) - rent * h, after[i] - rent * h);
      });
      xs.push(HOURS);
      ys.push((after[after.length - 1] ?? 0) - rent * HOURS);
      return [xs, ys] as const;
    };
    return [
      chart({
        id: "account",
        label: "Gifts minus rent over an evening of four hours",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: HOURS, ticks: [0, 1, 2, 3, 4], label: "Hours" },
        y: { min: bottom, max: top, ticks, label: "Gifts minus rent" },
        reveal: true,
        still: (p, ink) => {
          for (const e of all.slice(1, 25)) p.line(...track(e), { color: ink.random, width: 1, alpha: 0.22 });
          p.line(...track(all[0]), { color: ink.random, width: 2.5 });
        },
        draw: (p, _, ink) => p.curve((h) => (GIVERS * giftMean - rent) * h, { color: ink.drift, width: 3 }),
      }),
      chart({
        id: "nights",
        label: "The accounts of 600 evenings at this hour",
        height: 330,
        span: 5,
        x: { min: bottom, max: top, ticks: ticks.filter((v) => v % 40 === 0), label: "Gifts minus rent" },
        y: { min: 0, max: 0.1, ticks: [], label: "600 evenings now" },
        draw: (p, t, ink) => {
          const hour = Math.max(t * HOURS, 0.02);
          const bars = histogram(all.map((e) => takings(e, hour) - rent * hour), bottom, top, (top - bottom) / 2.5);
          p.bars(bars.left, bars.width, bars.density, ink.random, { alpha: 0.7, gap: 0.5 });
          p.rule("x", (GIVERS * giftMean - rent) * hour, { color: ink.drift, width: 3, dash: [] });
        },
      }),
    ];
  },
  readouts: ({ all }, { rent }, t) => {
    const hour = t * HOURS;
    const now = all.map((e) => takings(e, hour) - rent * hour);
    return [
      { label: "Average of 600 evenings", value: num(mean(now), 1), theory: num((GIVERS * giftMean - rent) * hour, 1), ink: "drift" },
      { label: "Their standard deviation", value: num(std(now), 1), theory: num(Math.sqrt(GIVERS * giftSquare * hour), 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "One evening, and 600 of them" },
    { mark: "line", ink: "drift", label: "What can be expected in advance" },
  ],
});

const V0 = call(100);
const tangent = (S: number) => V0 + DELTA * (S - 100);

const missed = scene<{ jump: number }, { path: Float64Array; results: Float64Array }>({
  title: "The tangent misses the jump",
  description:
    "On the left the value of a call option is drawn as a curve over the share price, with the straight tangent at 100. The tangent is what a hedger with a fixed number of shares holds. The share jumps, shown in slow motion: a ball moves along the curve and a second one along the tangent, and a gap opens between them. On the right the result of the hedged seller is drawn against the size of the jump. It is zero for no jump and falls on both sides, faster and faster.",
  initial: { jump: -0.2 },
  seconds: 7,
  controls: [{ slider: "jump", label: "Size of the jump", min: -0.4, max: 0.4, step: 0.05, text: (v) => pct(v, 0) }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "Somebody has sold a call for 10.45 and holds 0.637 shares against it, exactly the slope. A small move of the share does no harm. Now the share jumps from 100 to 80 before anybody can trade. How much money does the hedged seller lose?",
        min: 0,
        max: 20,
        step: 0.1,
        start: 0,
        truth: 4.1,
        format: (v) => num(v, 1),
        why: "The shares lose $0.637 \\times 20 = 12.7$. The option can only get cheaper by 8.6, because its curve flattens out on the way down.",
      },
      caption: "The curve bends, the hedge is straight. The orange gap is the loss.",
    },
    {
      from: 0,
      to: 1,
      params: { jump: 0.2 },
      predict: {
        question: "And a jump up, from 100 to 120?",
        options: ["The seller wins about 3", "Nothing happens, the shares pay for it", "The seller loses about 3"],
        answer: 2,
        reveal: "The curve lies above its tangent on both sides. The option gains 15.7, the shares only 12.7.",
      },
      caption: "A curve that bends upwards lies above its tangent everywhere. **For the seller every jump is a loss, whatever its direction.**",
    },
    { from: 0, to: 1, params: { jump: -0.1 }, caption: "Half the first jump, and the loss is about a quarter: 1.0. For a move of 1% it is 0.01. Small moves hardly hurt, and that is why hedging works between the jumps." },
  ],
  time: { name: "Jump", text: (t, _, { jump }) => `jump ${pct(jump * ease(phase(t, 0.1, 0.9)), 0)}` },
  world: ({ jump }) => {
    const path = range(0, jump, 60);
    return { path, results: path.map(sellerAtJump) };
  },
  panels: ({ path, results }, { jump }) => {
    const now = (t: number) => ease(phase(t, 0.1, 0.9));
    return [
      chart({
        id: "curve",
        label: "Value of the option over the share price, with the tangent at 100",
        height: 330,
        span: 7,
        x: { min: 55, max: 145, ticks: [60, 80, 100, 120, 140], label: "Share price" },
        y: { min: -18, max: 50, ticks: [0, 10, 20, 30, 40, 50], label: "Value of the option" },
        draw: (p, t, ink) => {
          const S = 100 * (1 + jump * now(t));
          p.curve(tangent, { color: ink.drift, width: 2.5 });
          p.curve((s) => call(s), { color: ink.theory, width: 3 });
          p.line([S, S], [tangent(S), call(S)], { color: ink.random, width: 5 });
        },
        over: (p, t, ink) => {
          const S = 100 * (1 + jump * now(t));
          p.dot(S, tangent(S), ink.drift, 5.5);
          p.dot(S, call(S), ink.random, 7);
        },
      }),
      chart({
        id: "result",
        label: "Result of the hedged seller against the size of the jump",
        height: 330,
        span: 5,
        x: { min: -0.42, max: 0.42, ticks: [-0.4, -0.2, 0, 0.2, 0.4], label: "Size of the jump", format: (v) => pct(v, 0) },
        y: { min: -16, max: 2, ticks: [-15, -10, -5, 0], label: "Hedged seller, result" },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1.5, dash: [] });
          p.line(path, results, { color: ink.random, width: 3, count: Math.round(60 * now(t)) + 1 });
        },
        over: (p, t, ink) => p.dot(jump * now(t), sellerAtJump(jump * now(t)), ink.random, 6),
      }),
    ];
  },
  readouts: (_, { jump }, t) => {
    const j = jump * ease(phase(t, 0.1, 0.9));
    return [
      { label: "Option", value: num(call(100 * (1 + j)) - V0, 2), ink: "theory" },
      { label: "Shares held", value: num(DELTA * 100 * j, 2), ink: "drift" },
      { label: "Hedged seller", value: num(sellerAtJump(j), 2), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Value of the option" },
    { mark: "line", ink: "drift", label: "Tangent: the shares held against it" },
    { mark: "line", ink: "random", label: "Loss of the seller" },
  ],
});

export const scenes = { jumps, "rent-against-gifts": pitch, "tangent-misses-the-jump": missed };
