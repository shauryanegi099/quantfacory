import { chart, phase, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { AVERAGE_CALL, BASE, best, CALL, H, highest, MOST, museumDay, noise, oneStep, OPEN, SPREAD, tooHigh, total, twelve } from "./maths";

const DAYS = 400;
const SHOWN = 8;
const dayAt = (t: number) => Math.max(1, Math.round(DAYS ** t));
const clock = (minute: number) => `${9 + Math.floor(minute / 60)}:${String(Math.floor(minute % 60)).padStart(2, "0")}`;

/** The highest hourly count misses the peak on every day, so more days do not help. */
const museum = scene<{ every: string; seed: number }, { days: Float64Array[]; counted: Float64Array; peak: Float64Array }>({
  title: "The busiest minute of the day",
  description:
    "On the left, a line shows how many visitors are inside a museum during one day, and dots mark the moments at which a guard counts them. The peak of the line lies between two dots. On the right, two running averages over the days are drawn. The average of the true peaks and the average of the highest counts both wobble at first and then settle, but on two different levels. The gap between them does not close. With more counts an hour the gap becomes smaller.",
  initial: { every: "60", seed: 3 },
  seconds: 10,
  controls: [
    {
      choice: "every",
      label: "The guard counts",
      options: [
        { value: "60", label: "every hour" },
        { value: "15", label: "every 15 minutes" },
        { value: "5", label: "every 5 minutes" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A museum wants to know its busiest moment. A guard counts the visitors once an hour and writes down the highest count of the day. After 40 days, the average of these numbers is about 23 below the average true peak. How far below will it be after 400 days?",
        min: 0,
        max: 40,
        step: 0.1,
        start: 2.3,
        truth: 23,
        format: (v) => num(v, v % 1 ? 1 : 0),
        why: "Every day has a lucky part, which goes up or down, and a part that is missing each time, because the peak falls between two counts. **Averaging removes only what goes both ways.**",
      },
      caption: "Look on the right. Both averages settle, and they settle on different levels.",
    },
    { from: 0, to: 1, params: { every: "15" }, caption: "Four counts an hour. The gap falls to about 9. This cost four times as many counts per day, and it did what no number of days could do." },
    {
      from: 0,
      to: 1,
      params: { every: "5" },
      predict: {
        question: "Twelve counts an hour leave a gap of only 4. But the guard has time for 960 counts in all, so these are 10 days in place of 120. Which plan gives the best average?",
        options: ["120 days, every hour", "30 days, every 15 minutes", "10 days, every 5 minutes"],
        answer: 1,
        reveal: "With hourly counts the gap decides, with ten days the luck of the days does. The best plan makes the two errors about equal.",
      },
      caption: "The gap is small now. Look at the left end of the right picture instead: after 10 days both averages are still far from settled.",
    },
  ],
  time: { name: "Days", text: (t) => `day ${dayAt(t)}` },
  world: ({ every, seed }) => {
    const rng = createRng(seed);
    const days: Float64Array[] = [];
    const [counted, peak] = [new Float64Array(DAYS + 1), new Float64Array(DAYS + 1)];
    for (let d = 1; d <= DAYS; d++) {
      const inside = museumDay(rng);
      if (days.length < SHOWN) days.push(inside);
      counted[d] = counted[d - 1] + highest(inside, Number(every));
      peak[d] = peak[d - 1] + highest(inside, 1);
    }
    for (let d = 1; d <= DAYS; d++) {
      counted[d] /= d;
      peak[d] /= d;
    }
    counted[0] = counted[1];
    peak[0] = peak[1];
    return { days, counted, peak };
  },
  panels: ({ days, counted, peak }, { every }) => {
    const minutes = range(0, OPEN, OPEN);
    const xs = range(1, DAYS, DAYS - 1);
    const step = Number(every);
    return [
      chart({
        id: "day",
        label: "Visitors inside the museum during one day",
        height: 330,
        span: 6,
        x: { min: 0, max: OPEN, ticks: [0, 120, 240, 360, 480], format: clock, label: "Time of day" },
        y: { min: 0, max: 520, label: "Visitors inside, one day" },
        draw: (p, t, ink) => {
          const day = days[Math.min(SHOWN - 1, Math.floor(t * SHOWN))];
          p.line(minutes, day, { color: ink.random, width: 1.75 });
          const top = highest(day, 1);
          const seen = highest(day, step);
          p.line([0, OPEN], [top, top], { color: ink.theory, width: 1.5, dash: [6, 4] });
          p.line([0, OPEN], [seen, seen], { color: ink.drift, width: 1.5 });
          for (let k = 0; k <= OPEN; k += step) p.dot(k, day[k], day[k] === seen ? ink.drift : ink.ink2, day[k] === seen ? 5.5 : step < 10 ? 2.4 : 3.4);
        },
        over: (p, t, ink) => {
          const day = days[Math.min(SHOWN - 1, Math.floor(t * SHOWN))];
          p.note("true peak", OPEN, highest(day, 1), { dx: -2, dy: -7, align: "right", color: ink.theory });
          p.note("highest count", 0, highest(day, step), { dx: 4, dy: 16, color: ink.drift });
        },
      }),
      chart({
        id: "averages",
        label: "Average over the days so far: true peak and highest count",
        height: 330,
        span: 6,
        x: { min: 1, max: DAYS, log: true, ticks: [1, 4, 20, 100, 400], label: "Days (log scale)" },
        y: { min: 280, max: 420, label: "Average over the days so far" },
        draw: (p, t, ink) => {
          const n = dayAt(t);
          p.line(xs, peak.subarray(1), { color: ink.theory, width: 2.5, count: n });
          p.line(xs, counted.subarray(1), { color: ink.drift, width: 2.75, count: n });
        },
        over: (p, t, ink) => {
          const n = dayAt(t);
          p.dot(n, peak[n], ink.theory, 5);
          p.dot(n, counted[n], ink.drift, 5);
        },
      }),
    ];
  },
  readouts: ({ counted, peak }, _, t) => {
    const n = dayAt(t);
    return [
      { label: "Average highest count", value: num(counted[n], 0), ink: "drift" },
      { label: "Average true peak", value: num(peak[n], 0), ink: "theory" },
      { label: "Too low by", value: num(peak[n] - counted[n], 0) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Visitors inside" },
    { mark: "line", ink: "drift", label: "Highest count" },
    { mark: "line", ink: "theory", label: "True peak" },
  ],
});

const [RUNS, PATHS, FIRST] = [12, 2500, 20];
const pathsAt = (t: number) => Math.round(FIRST * (PATHS / FIRST) ** t);
const DRAWN = 24;

/** A contract without a formula: twelve month ends, their average, and a price that closes in. */
const average = scene<{ kind: string; view: string; seed: number }, { shown: ReturnType<typeof twelve>[]; mean: Float64Array[]; half: Float64Array[] }>({
  title: "A price for an average",
  description:
    "On the left, price paths of twelve months are drawn one after another. A level line marks the average of the twelve month ends of the newest path, and the part above the strike is what the contract pays. On the right, the average payoff over all paths so far is drawn with its 95 percent range. The range is wide at first and closes around the price. Another view shows twelve people with twelve seeds, each with an own range. All ranges shrink, and now and then one of them misses the price.",
  initial: { kind: "average", view: "one", seed: 8 },
  seconds: 10,
  controls: [
    {
      choice: "kind",
      label: "The call pays what lies above 100 of",
      options: [
        { value: "average", label: "the average of twelve month ends" },
        { value: "final", label: "the last price" },
      ],
    },
    {
      choice: "view",
      label: "On the right",
      options: [
        { value: "one", label: "one run, path by path" },
        { value: "twelve", label: "twelve runs, twelve seeds" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.6,
      guess: {
        question: "A share costs 100. A call with strike 100 on its price in one year costs 10.45. Another call pays what the average of the twelve month-end prices has above 100. What does that one cost?",
        min: 2,
        max: 14,
        step: 0.05,
        start: 10.45,
        truth: 6.16,
        format: (v) => num(v, 2),
        why: "An average moves less than the last price. A month end in January has had no time to get far, and a high month is mixed with low ones. No simple formula gives the 6.16. **It comes out of a simulation.**",
      },
      caption: "Each path gives one payoff: the height of the level line above 100. The price is the average of these payoffs.",
    },
    { from: 0.3, to: 1, caption: "The range gets narrower like $1/\\sqrt n$. From 100 paths to 400 it halves. It halves again only at 1,600." },
    {
      from: 0,
      to: 1,
      params: { view: "twelve" },
      predict: {
        question: "Twelve people run the same program, each with a seed of their own, and note a 95% range. The program has no mistake. How many of the twelve ranges will miss the price in the end?",
        options: ["None, because the program is right", "Probably none, one or two", "About half of them"],
        answer: 1,
        reveal: "Each range misses with a chance of about 5%. With twelve ranges the average number of misses is 0.6.",
      },
      caption: "All ranges get shorter, and their middles come closer together. **A seed moves you around inside the luck.** That is all it can show.",
    },
  ],
  time: { name: "Paths", text: (t) => `${int(pathsAt(t))} paths` },
  world: ({ kind, seed }) => {
    const shown: ReturnType<typeof twelve>[] = [];
    const mean: Float64Array[] = [];
    const half: Float64Array[] = [];
    for (let k = 0; k < RUNS; k++) {
      const rng = createRng(1000 * seed + k);
      const [m, h] = [new Float64Array(PATHS + 1), new Float64Array(PATHS + 1)];
      let [sum, square] = [0, 0];
      for (let i = 1; i <= PATHS; i++) {
        const path = twelve(rng);
        if (!k && i <= DRAWN) shown.push(path);
        const x = kind === "average" ? path.average : path.final;
        sum += x;
        square += x * x;
        m[i] = sum / i;
        h[i] = i > 1 ? 1.96 * Math.sqrt((square - i * m[i] ** 2) / (i - 1) / i) : 0;
      }
      mean.push(m);
      half.push(h);
    }
    return { shown, mean, half };
  },
  panels: ({ shown, mean, half }, { kind, view }) => {
    const months = range(0, 12, 12);
    const price = kind === "average" ? AVERAGE_CALL : CALL;
    const spread = kind === "average" ? SPREAD.average : SPREAD.final;
    const left = chart({
      id: "paths",
      label: "Price paths with twelve month ends",
      height: 330,
      span: 6,
      x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months" },
      y: { min: 60, max: 160, label: "Share price, one path at a time" },
      draw: (p, t, ink) => {
        const now = Math.min(DRAWN - 1, Math.floor(phase(t, 0, 1) * DRAWN));
        for (let i = 0; i < now; i++) p.line(months, shown[i].price, { color: ink.random, width: 1, alpha: 0.22 });
        p.rule("y", BASE.K, { color: ink.ink3 });
        const path = shown[now];
        const level = kind === "average" ? path.mean : path.price[12];
        const pays = level > BASE.K;
        if (pays) p.band([0, 12], [BASE.K, BASE.K], [level, level], ink.drift, 0.22);
        p.line([0, 12], [level, level], { color: ink.drift, width: 2.5 });
        p.line(months, path.price, { color: ink.random, width: 2.5 });
        for (let k = 1; k <= 12; k++) p.dot(k, path.price[k], ink.random, kind === "average" || k === 12 ? 4 : 2);
      },
      over: (p, _, ink) => p.note("strike", 0, BASE.K, { dx: 3, dy: 15, color: ink.ink2 }),
    });
    const top = price + 1.96 * spread / Math.sqrt(FIRST) + 0.8;
    const one = chart({
      id: "price",
      label: "Average payoff over all paths so far, with its 95% range",
      height: 330,
      span: 6,
      x: { min: FIRST, max: PATHS, log: true, ticks: [20, 100, 400, 1600], label: "Paths (log scale)" },
      y: { min: Math.max(0, 2 * price - top), max: top, label: "Average payoff so far" },
      draw: (p, t, ink) => {
        const n = pathsAt(t);
        const at: number[] = [];
        for (let x = FIRST; x < n; x = Math.ceil(x * 1.02)) at.push(x);
        at.push(n);
        p.band(at, at.map((i) => mean[0][i] - half[0][i]), at.map((i) => mean[0][i] + half[0][i]), ink.random, 0.2);
        p.rule("y", price, { color: ink.theory, width: 2 });
        p.line(at, at.map((i) => mean[0][i]), { color: ink.random, width: 2.75 });
      },
      over: (p, t, ink) => p.dot(pathsAt(t), mean[0][pathsAt(t)], ink.random, 5),
    });
    const many = chart({
      id: "seeds",
      label: "Twelve runs with twelve seeds, each with its 95% range",
      height: 330,
      span: 6,
      x: { min: 0.3, max: RUNS + 0.7, ticks: range(1, RUNS, RUNS - 1) as unknown as number[], label: "Seed of each run" },
      y: { min: Math.max(0, 2 * price - top), max: top, label: "Average payoff, with 95% range" },
      draw: (p, t, ink) => {
        const n = pathsAt(t);
        p.rule("y", price, { color: ink.theory, width: 2 });
        for (let k = 0; k < RUNS; k++) {
          const [m, h] = [mean[k][n], half[k][n]];
          const miss = Math.abs(m - price) > h;
          p.line([k + 1, k + 1], [m - h, m + h], { color: miss ? ink.ink : ink.random, width: miss ? 4 : 3, alpha: miss ? 1 : 0.65 });
          p.dot(k + 1, m, miss ? ink.ink : ink.random, 4);
        }
      },
    });
    return [left, view === "one" ? one : many];
  },
  readouts: ({ mean, half }, { kind, view }, t) => {
    const n = pathsAt(t);
    const price = kind === "average" ? AVERAGE_CALL : CALL;
    if (view === "one")
      return [
        { label: "Price from these paths", value: `${num(mean[0][n], 2)} ± ${num(half[0][n], 2)}`, theory: num(price, 2), ink: "random" },
        { label: "Half the width of the range", value: num(half[0][n], 2), theory: num((1.96 * SPREAD[kind as "average" | "final"]) / Math.sqrt(n), 2) },
      ];
    const missed = mean.filter((m, k) => Math.abs(m[n] - price) > half[k][n]).length;
    return [
      { label: "Ranges that miss the price", value: `${missed} of ${RUNS}`, theory: "0.6" },
      { label: "Price from the first seed", value: `${num(mean[0][n], 2)} ± ${num(half[0][n], 2)}`, theory: num(price, 2), ink: "random" },
    ];
  },
  legend: ({ view }) => [
    { mark: "line", ink: "random", label: view === "one" ? "Paths, and the average payoff with its range" : "Paths, and one range for each seed" },
    { mark: "line", ink: "drift", label: "The level that decides the payoff" },
    { mark: "dash", ink: "theory", label: "The price" },
  ],
});

const FINE = 1024;
/** One price path in fine steps. */
function finePath(seed: number) {
  const rng = createRng(seed);
  const path = new Float64Array(FINE + 1);
  path[0] = 100;
  for (let k = 1; k <= FINE; k++) path[k] = path[k - 1] * Math.exp(0.03 / FINE + (0.2 / Math.sqrt(FINE)) * rng.normal());
  return path;
}

/** More looks per path or more paths: one amount of work, two errors. */
const split = scene<{ work: number; view: string; seed: number }, { path: Float64Array }>({
  title: "One budget, two errors",
  description:
    "A chart shows the error of a simulated barrier option against the number of looks at each path, for a fixed amount of work. The part that comes from missed touches falls to the right. The part that comes from luck rises to the right, because more looks per path leave fewer paths. Their total has its lowest point in between. A second chart shows a price path with a barrier below it, on which the simulation looks only at a few dots, or how the best possible error falls when the amount of work grows.",
  initial: { work: 5, view: "path", seed: 2477 },
  seconds: 8,
  controls: [
    { slider: "work", label: "Work: random numbers in all", min: 4, max: 7, step: 0.1, text: (v) => int(Number((10 ** v).toPrecision(2))) },
    {
      choice: "view",
      label: "On the right",
      options: [
        { value: "path", label: "what the simulation sees of a path" },
        { value: "budget", label: "the best error for each amount of work" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: Math.log2(12) / MOST,
      params: { work: Math.log10(1.2e7) },
      guess: {
        question: "A call dies when the share touches 90. A program checks this once a month, on a million paths, and prints ±0.03. How far is its price from the true one?",
        min: 0,
        max: 2,
        step: 0.01,
        start: 0.03,
        truth: 0.91,
        format: (v) => num(v, 2),
        why: "Many paths touch 90 between two month ends and come back. The program counts them as alive and pays out on them, on every run and with every seed. **The range knows nothing about it.**",
      },
      caption: "The dots on the right are all that the program sees. This path was picked, because it dips below the barrier between two of them.",
    },
    { from: Math.log2(12) / MOST, to: 1, caption: "Now 100,000 random numbers for everything. More looks per path miss less, and leave fewer paths. The upper line is the total error. It is lowest at 76 looks and 1,314 paths, where both errors are about equal." },
    {
      from: 0.625,
      to: 0.838,
      params: { work: Math.log10(1.6e6), view: "budget" },
      predict: {
        question: "The best split of 100,000 random numbers has a typical error of 0.59. Now we take 16 times as many and split them in the best way. What is the error?",
        options: ["0.04, a sixteenth", "0.15, a quarter", "0.30, half"],
        answer: 2,
        reveal: "Four times the work halves an error that is pure luck. Here half of the gain has to be spent on more looks.",
      },
      caption: "Look at the slopes on the right. The dashed line is a simulation without missed touches. It falls twice as steeply. **It is better to remove the mistake than to pay for it.**",
    },
  ],
  time: { name: "Looks per path", text: (t) => `${int(2 ** (MOST * t))} look${2 ** (MOST * t) < 1.5 ? "" : "s"}` },
  world: ({ seed }) => ({ path: finePath(seed) }),
  panels: ({ path }, { work: power, view }) => {
    const work = 10 ** power;
    const days = range(0, 12, FINE);
    const lowest = best(work);
    const left = chart({
      id: "split",
      label: "Error of the price against the looks per path, for a fixed amount of work",
      height: 340,
      span: 7,
      scrub: true,
      x: { min: 0, max: MOST, ticks: [0, 2, 4, 6, 8, 10], format: (v) => int(2 ** v), label: "Looks per path (log scale)" },
      y: { min: 0, max: 2, label: "Typical error of the price" },
      draw: (p, t, ink) => {
        const x = MOST * t;
        const xs = range(0, Math.max(x, 0.01), 120);
        p.area(xs, xs.map(tooHigh), ink.drift, 0.14);
        p.line(xs, xs.map(tooHigh), { color: ink.drift, width: 2.75 });
        p.line(xs, xs.map((v) => noise(v, work)), { color: ink.random, width: 2.75 });
        p.line(xs, xs.map((v) => total(v, work)), { color: ink.ink, width: 2.5 });
      },
      over: (p, t, ink) => {
        const x = MOST * t;
        p.dot(x, tooHigh(x), ink.drift, 4.5);
        if (noise(x, work) < 2) p.dot(x, noise(x, work), ink.random, 4.5);
        if (total(x, work) < 2) p.dot(x, total(x, work), ink.ink, 5);
        if (x > lowest.x + 0.6) p.note("best split", lowest.x, lowest.error, { dy: -12, align: "center" });
      },
    });
    const seen = chart({
      id: "seen",
      label: "One price path, the barrier, and the moments at which the simulation looks",
      height: 340,
      span: 5,
      x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months" },
      y: { min: 78, max: 135, label: "One path and what is seen of it" },
      draw: (p, t, ink) => {
        const looks = Math.max(1, Math.round(2 ** (MOST * t)));
        p.line(days, path, { color: ink.random, width: 1.25, alpha: 0.6 });
        p.rule("y", H, { color: ink.theory, width: 2.5, dash: [] });
        for (let k = 1; k <= looks; k++) {
          const i = Math.round((k * FINE) / looks);
          p.dot(days[i], path[i], path[i] <= H ? ink.ink : ink.drift, looks > 200 ? 1.6 : looks > 40 ? 2.4 : 4);
        }
      },
      over: (p, _, ink) => p.note("barrier 90", 12, H, { dx: -2, dy: 17, align: "right", color: ink.theory }),
    });
    const budgets = range(4, 7, 40);
    const errors = budgets.map((b) => best(10 ** b).error);
    const budget = chart({
      id: "budget",
      label: "Best possible error against the amount of work, on log axes",
      height: 340,
      span: 5,
      x: { min: 1e4, max: 1e7, log: true, ticks: [1e4, 1e5, 1e6, 1e7], format: (v) => (v >= 1e6 ? `${v / 1e6}M` : `${v / 1e3}K`), label: "Random numbers (log scale)" },
      y: { min: 0.003, max: 2, log: true, label: "Best error (log scale)" },
      draw: (p, t, ink) => {
        // The curves run on from 100,000 while the story moves, so that the question stays open
        const reach = 1e5 * 100 ** phase(t, 0.63, 0.82);
        const xs = budgets.map((b) => 10 ** b);
        const count = xs.filter((w) => w <= reach * 1.001).length;
        p.line(xs, errors, { color: ink.ink, width: 2.75, count });
        p.line(xs, xs.map(oneStep), { color: ink.random, width: 2.25, dash: [6, 4], count });
        p.dot(1e5, best(1e5).error, ink.ink, 4);
        if (work <= reach) p.dot(work, lowest.error, ink.ink, 5.5);
      },
      over: (p, _, ink) => {
        p.note("with missed touches", 1.3e4, 1.35, { color: ink.ink });
        p.note("luck alone", 1.3e4, 0.04, { color: ink.random });
      },
    });
    return [left, view === "path" ? seen : budget];
  },
  readouts: (_, { work: power }, t) => {
    const work = 10 ** power;
    const x = MOST * t;
    return [
      { label: "Paths", value: int(work / 2 ** x) },
      { label: "Too high by", value: num(tooHigh(x), 2), ink: "drift" },
      { label: "Luck, one standard error", value: num(noise(x, work), noise(x, work) < 0.1 ? 3 : 2), ink: "random" },
      { label: "Typical error in all", value: num(total(x, work), 2) },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Missed touches, the same in every run" },
    { mark: "line", ink: "random", label: "Luck" },
    { mark: "line", ink: "ink", label: "Both together" },
  ],
});

export const scenes = { "busiest-minute": museum, "price-of-an-average": average, "one-budget-two-errors": split };
