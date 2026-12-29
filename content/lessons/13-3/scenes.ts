import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { normCdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { std } from "@/lib/quant/stats";
import { BASE, even, geometric, lastMonths, law, monthEnds } from "./maths";

const STEPS = 120;
const PATHS = 800;
const MONTHS = range(0, 12, STEPS);
const stepAt = (t: number) => Math.round(t * STEPS);
const NU = BASE.r - BASE.sigma ** 2 / 2;

interface Fan {
  /** price at each step and average of the fixed prices so far, one row of STEPS + 1 per path */
  price: Float64Array;
  average: Float64Array;
  dates: number[];
}

const fans = scene<{ dates: string; seed: number }, Fan>({
  title: "The average swings less than the price",
  description:
    "Eight hundred futures of a share that starts at 100. Orange lines are prices over one year. Blue lines are the averages of the prices fixed so far, for the same futures. The orange fan opens steadily, the blue one opens more slowly. On the right are the heaps of all prices and of all averages at the same moment. At the end of the year the prices have a spread of about 20 percent and the averages of the twelve month ends about 12 percent.",
  initial: { dates: "12", seed: 11 },
  seconds: 10,
  controls: [
    {
      choice: "dates",
      label: "The average takes",
      options: [
        { value: "2", label: "2 prices" },
        { value: "4", label: "4 prices" },
        { value: "12", label: "12 month ends" },
        { value: "120", label: "120 prices" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "After a year, the price of a share has a typical spread of **20%**. You take the average of its twelve month-end prices. How large is the typical spread of that average, in percent?",
        min: 0,
        max: 20,
        step: 0.1,
        start: 10,
        truth: 12.3,
        format: (v) => `${num(v, 1)}%`,
        why: "Twelve numbers without any connection would give 20/√12 = 5.8%. But the twelve prices share a past: a rise in January is in all of them.",
      },
      caption: "The same futures, twice. Prices in orange, averages in blue.",
    },
    {
      from: 0.3,
      to: 1,
      params: { dates: "120" },
      predict: {
        question: "Now the average takes 120 prices in place of 12. What happens to its spread?",
        options: ["It falls to about a third, since there are ten times as many prices", "It falls by less than one point", "It rises"],
        answer: 1,
        reveal: "From 12.3% to 11.6%. New prices between two old ones bring hardly any news. The limit for an average over every moment is 20%/√3 = 11.5%.",
      },
      caption: "Ten times as many prices, and almost the same heap. **More dates do not make the average quiet.** Later dates would make it louder.",
    },
    { from: 0, to: 1, params: { dates: "2" }, caption: "Only two prices, after six months and at the end. In the second half the blue lines stand still, then half of the late move comes in at once." },
  ],
  time: { name: "Months", text: (t) => `${num(12 * t, 1)} months` },
  world: ({ dates, seed }) => {
    const rng = createRng(seed);
    const every = STEPS / Number(dates);
    const price = new Float64Array(PATHS * (STEPS + 1));
    const average = new Float64Array(PATHS * (STEPS + 1));
    const [drift, step] = [NU / STEPS, BASE.sigma / Math.sqrt(STEPS)];
    for (let p = 0, at = 0; p < PATHS; p++) {
      let [x, sum, n, mean] = [0, 0, 0, BASE.S];
      for (let k = 0; k <= STEPS; k++, at++) {
        if (k) x += drift + step * rng.normal();
        price[at] = BASE.S * Math.exp(x);
        if (k && k % every === 0) mean = (sum += price[at]) / ++n;
        average[at] = mean;
      }
    }
    return { price, average, dates: even(Number(dates)) };
  },
  panels: ({ price, average, dates }) => {
    const y = { min: 55, max: 165, ticks: [60, 80, 100, 120, 140, 160], label: "Price, average" };
    const line = (x: Float64Array, p: number) => x.subarray(p * (STEPS + 1), (p + 1) * (STEPS + 1));
    return [
      chart({
        id: "fans",
        label: "Fifty prices and their averages so far",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months" },
        y,
        draw: (p, t, ink) => {
          const count = stepAt(t) + 1;
          for (let i = 0; i < 50; i++) p.line(MONTHS, line(price, i), { color: ink.random, width: 1, alpha: 0.35, count });
          for (let i = 0; i < 50; i++) p.line(MONTHS, line(average, i), { color: ink.drift, width: 1.25, alpha: 0.75, count });
        },
      }),
      chart({
        id: "heaps",
        label: "All prices and all averages at this moment",
        height: 330,
        span: 5,
        x: { min: 0, max: 0.05, ticks: [0, 0.02, 0.04], label: "Density" },
        y,
        draw: (p, t, ink) => {
          const k = Math.max(stepAt(t), 6);
          for (const [x, color, alpha] of [[price, ink.random, 0.4], [average, ink.drift, 0.55]] as const) {
            const now = Array.from({ length: PATHS }, (_, i) => x[i * (STEPS + 1) + k]);
            const h = histogram(now, 55, 165, 33);
            for (let b = 0; b < 33; b++) if (h.density[b]) p.band([0, Math.min(h.density[b], 0.05)], [h.left[b], h.left[b]], [h.left[b] + h.width, h.left[b] + h.width], color, alpha);
          }
          p.rule("x", 0, { color: ink.ink3, width: 1, dash: [] });
        },
        over: (p, t, ink) => {
          if (t > 0.99) p.note(`${dates.length} prices in each average`, 0.05, 160, { align: "right", dx: -4, color: ink.ink2 });
        },
      }),
    ];
  },
  readouts: ({ price, average, dates }, _, t) => {
    const k = stepAt(t);
    const spread = (x: Float64Array) => (k ? std(Array.from({ length: PATHS }, (_, i) => Math.log(x[i * (STEPS + 1) + k]))) : 0);
    const past = dates.filter((d) => d <= k / STEPS + 1e-9);
    return [
      { label: "Spread of the price", value: pct(spread(price), 1), theory: pct(BASE.sigma * Math.sqrt(k / STEPS), 1), ink: "random" },
      { label: "Spread of the average so far", value: pct(spread(average), 1), theory: pct(past.length ? law(past).sd : 0, 1), ink: "drift" },
      { label: "Prices fixed", value: `${past.length} of ${dates.length}` },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Price" },
    { mark: "line", ink: "drift", label: "Average of the prices fixed so far" },
  ],
});

interface Counting {
  weight: number[];
  counted: number[];
}

const counting = scene<{ last: number }, Counting>({
  title: "How many months count?",
  description:
    "Twelve bars, one for each month. The height of a bar is the share of the prices in the average that contain the move of this month. With all twelve month ends in the average, the bars go down like stairs from one to a twelfth. The squares of these heights, added up, say how many months of movement the option feels: four and a half out of twelve. If only the last three month ends are averaged, the first ten bars are full and the option feels ten and a half months.",
  initial: { last: 12 },
  seconds: 8,
  controls: [{ slider: "last", label: "The average takes the last … month ends", min: 1, max: 12, step: 1, text: (v) => num(v, 0) }],
  steps: [
    { from: 0, to: 1, caption: "The move of the first month is in all twelve prices, the move of the last month in one. For the variance the **squares** count. Together they make 4.5 months out of 12." },
    {
      from: 0,
      to: 1,
      params: { last: 3 },
      predict: {
        question: "A contract pays on the average of only the last three month ends. How many of the twelve months of movement does it feel?",
        options: ["10.6 months", "9 months", "1.1 months"],
        answer: 0,
        reveal: "Until the first of the three dates, every move is in all three prices. That is ten full months. The two others count four ninths and one ninth.",
      },
      caption: "An average over a short stretch at the end takes away little. Ten full months, and then the stairs.",
    },
    { from: 0, to: 1, params: { last: 1 }, caption: "One price only. All months count in full, and we are back at the ordinary option." },
  ],
  time: { name: "Month", text: (t) => `month ${Math.max(1, Math.ceil(12 * t))}` },
  world: ({ last }) => {
    const weight = Array.from({ length: 12 }, (_, k) => Math.min(1, (12 - k) / last));
    let sum = 0;
    return { weight, counted: [0, ...weight.map((w) => (sum += w * w))] };
  },
  panels: ({ weight, counted }) => [
    chart({
      id: "stairs",
      label: "Share of the averaged prices that contain the move of each month, and its square",
      height: 300,
      span: 6,
      x: { min: 0.4, max: 12.6, ticks: [1, 3, 6, 9, 12], label: "Month" },
      y: { min: 0, max: 1.1, ticks: [0, 0.5, 1], format: (v) => pct(v, 0), label: "Share of the prices" },
      draw: (p, t, ink) => {
        weight.forEach((w, k) => {
          const grown = Math.min(1, Math.max(0, 12 * t - k));
          if (!grown) return;
          p.band([k + 0.6, k + 1.4], [0, 0], [w * grown, w * grown], ink.drift, 0.35);
          p.band([k + 0.6, k + 1.4], [0, 0], [w * w * grown, w * w * grown], ink.theory, 0.85);
        });
      },
    }),
    chart({
      id: "counted",
      label: "Months that have passed and months that count",
      height: 300,
      span: 6,
      scrub: true,
      x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months that have passed" },
      y: { min: 0, max: 12.5, ticks: [0, 3, 6, 9, 12], label: "Months that count" },
      draw: (p, t, ink) => {
        const at = (m: number) => {
          const k = Math.min(11, Math.floor(m));
          return counted[k] + (counted[k + 1] - counted[k]) * (m - k);
        };
        const xs = range(0, Math.max(12 * t, 0.01), 60);
        p.line(xs, xs, { color: ink.random, width: 2 });
        p.line(xs, xs.map(at), { color: ink.theory, width: 3 });
      },
    }),
  ],
  readouts: ({ counted }, { last }, t) => [
    { label: "Months that count so far", value: num(counted[Math.floor(12 * t + 1e-9)], 2), ink: "theory" },
    { label: "Spread of the average at the end", value: pct(law(lastMonths(last)).sd, 1), ink: "drift" },
    { label: "Spread of the last price", value: "20.0%", ink: "random" },
  ],
  legend: [
    { mark: "bar", ink: "drift", label: "Share of the prices with this move" },
    { mark: "bar", ink: "theory", label: "Its square" },
    { mark: "line", ink: "random", label: "An ordinary option" },
    { mark: "line", ink: "theory", label: "The option on the average" },
  ],
});

const DAYS = 252;
const FIX = monthEnds.map((t) => Math.round(t * DAYS));
const DAY_MONTHS = range(0, 12, DAYS);
interface Sleep {
  price: Float64Array;
  average: Float64Array;
  ordinary: Float64Array;
  asian: Float64Array;
}

const asleep = scene<{ seed: number }, Sleep>({
  title: "A hedge that falls asleep",
  description:
    "Left: a share over one year, with dots at the twelve month ends and the geometric average of the prices fixed so far. Right: how many shares the seller holds for an ordinary call and for a call on the geometric average of the twelve prices. In the last weeks the share crosses the strike of 100 several times, and the holding for the ordinary call jumps between almost nothing and almost one. The holding for the average call moves down in steps and is close to zero long before the end, because most of the average is already fixed.",
  initial: { seed: 119 },
  seconds: 12,
  controls: [{ seed: true }],
  steps: [
    { from: 0, to: 0.5, caption: "Each month one price is fixed. After that, a move of the share can no longer change it, so fewer shares are needed. That is why the blue line goes down in steps." },
    { from: 0.5, to: 0.917, caption: "After nine months only three prices are open. Now the average moves by at most a quarter as much as the share, and the hedge holds about a quarter of a share or less." },
    {
      from: 0.917,
      to: 1,
      predict: {
        question: "One month is left, and the share is not far above 100. Eleven of the twelve prices are fixed. Whose hedge will move more in this month?",
        options: ["The hedge of the ordinary call, by far", "Both the same, since both have strike 100", "The hedge of the average call"],
        answer: 0,
        reveal: "The average call can hold at most one twelfth of a share now. The ordinary call can still go from 0 to 1 and back.",
      },
      caption: "The orange line jumps up and down as the share crosses 100. The blue one has fallen asleep. **The seller of an average has a quiet last month.** (We picked a year in which the share ends near the strike.)",
    },
  ],
  time: { name: "Months", text: (t) => `${num(12 * t, 1)} months` },
  world: ({ seed }) => {
    const rng = createRng(seed);
    const price = new Float64Array(DAYS + 1).fill(BASE.S);
    const average = new Float64Array(DAYS + 1);
    const ordinary = new Float64Array(DAYS + 1);
    const asian = new Float64Array(DAYS + 1);
    const known: number[] = [];
    for (let k = 0; k <= DAYS; k++) {
      if (k) price[k] = price[k - 1] * Math.exp(NU / DAYS + (BASE.sigma / Math.sqrt(DAYS)) * rng.normal());
      if (FIX.includes(k)) known.push(Math.log(price[k]));
      average[k] = known.length ? Math.exp(known.reduce((a, b) => a + b, 0) / known.length) : price[k];
      const left = 1 - k / DAYS;
      const s = BASE.sigma * Math.sqrt(left);
      ordinary[k] = k === DAYS ? Number(price[k] > BASE.K) : normCdf((Math.log(price[k] / BASE.K) + (BASE.r + BASE.sigma ** 2 / 2) * left) / s);
      asian[k] = geometric(FIX.map((f) => f / DAYS), { ...BASE, S: price[k] }, known, k / DAYS).delta;
    }
    return { price, average, ordinary, asian };
  },
  panels: ({ price, average, ordinary, asian }) => {
    const at = (t: number) => Math.round(t * DAYS);
    return [
      chart({
        id: "share",
        label: "The share, its month-end prices and their average so far",
        height: 320,
        span: 6,
        scrub: true,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months" },
        y: { min: Math.min(85, Math.min(...price) - 3), max: Math.max(115, Math.max(...price) + 3), label: "Share price" },
        draw: (p, t, ink) => {
          p.rule("y", BASE.K, { color: ink.ink3, width: 1.25 });
          p.line(DAY_MONTHS, price, { color: ink.random, width: 1.75, count: at(t) + 1 });
          p.line(DAY_MONTHS, average, { color: ink.drift, width: 2, count: at(t) + 1 });
          for (const f of FIX) if (f <= at(t)) p.dot(DAY_MONTHS[f], price[f], ink.drift, 4);
        },
        over: (p, _, ink) => p.note("strike", 0, BASE.K, { dx: 4, dy: -6, color: ink.ink2 }),
      }),
      chart({
        id: "holding",
        label: "Shares held for the ordinary call and for the average call",
        height: 320,
        span: 6,
        scrub: true,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months" },
        y: { min: 0, max: 1.05, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Shares per option" },
        draw: (p, t, ink) => {
          p.line(DAY_MONTHS, ordinary, { color: ink.random, width: 1.75, count: at(t) + 1 });
          p.line(DAY_MONTHS, asian, { color: ink.drift, width: 2.5, count: at(t) + 1 });
        },
      }),
    ];
  },
  readouts: ({ ordinary, asian }, _, t) => {
    const k = Math.round(t * DAYS);
    return [
      { label: "Prices fixed", value: `${FIX.filter((f) => f <= k).length} of 12` },
      { label: "Shares for the ordinary call", value: num(ordinary[k], 2), ink: "random" },
      { label: "Shares for the average call", value: num(asian[k], 2), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Share price, and shares for the ordinary call" },
    { mark: "line", ink: "drift", label: "Average so far, and shares for the average call" },
    { mark: "dot", ink: "drift", label: "Price that enters the average" },
  ],
});

export const scenes = { "average-swings-less": fans, "months-that-count": counting, "hedge-falls-asleep": asleep };
