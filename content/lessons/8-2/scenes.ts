import { chart, histogram, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { quantile } from "@/lib/quant/stats";
import { average, bees, density, endings, GOOD, LEVELS, middle, MONTHS, OWNERS, owners, richest, sharedGrowth, SUMMERS, YEARS, type Bees, type Owners } from "./maths";

const TOP = 500;
const months = range(0, YEARS, MONTHS);

/** The signature scene: mean and median of a thousand paths pull apart. */
const drag = scene<{ vol: number; seed: number }, Owners & { mean: Float64Array }>({
  title: "Volatility drag",
  description:
    "A thousand people each put 100 into a different share. All the shares grow by 8% a year on average, with the same volatility. On the left their money moves over ten years, with two curves on top: the average, which climbs to 223, and the middle, which stays flat at 100 when the volatility is 40%. On the right the same thousand owners stand in order, from the poorest to the richest. Most of the row sinks, and the right end shoots up. The richest tenth holds about half of all the money.",
  initial: { vol: 0.4, seed: 4 },
  seconds: 11,
  controls: [{ slider: "vol", label: "Volatility", min: 0.05, max: 0.7, step: 0.05, text: (v) => pct(v, 0) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "A thousand people each put 100 into a different share. Every share grows by 8% a year on average, with a volatility of 40%. That makes 223 on average after ten years. Now line them up from poorest to richest. How much does the person in the middle have?",
        min: 20,
        max: 300,
        step: 1,
        start: 223,
        truth: 100,
        format: int,
        why: "Nothing gained in ten years. The swings cost half the squared volatility, $\\frac12 \\times 0.4^2 = 8\\%$ a year, and that eats the whole growth.",
      },
      caption: "Watch the row on the right. Most owners sink below 100, and the right end carries the average.",
    },
    {
      from: 0.02,
      to: 1,
      params: { vol: 0.2 },
      caption: "Half the volatility, and a **quarter** of the cost: 2% a year. The two curves stay closer. The middle owner has 182, and the average is where it was.",
    },
    {
      from: 0.02,
      to: 1,
      params: { vol: 0.6 },
      predict: {
        question: "Now the volatility is 60%. What happens to the average and to the middle after ten years?",
        options: ["Both fall", "The average stays at 223, the middle falls to 37", "The average rises, the middle stays at 100"],
        answer: 1,
        reveal: "The average grows at 8%, whatever the volatility is. The middle grows at $8\\% - \\frac12 \\times 0.6^2 = -10\\%$ a year.",
      },
      caption: "The blue dot, the average of our thousand, no longer sits well on its curve. It hangs on a handful of very rich owners, and it changes with every new set of paths.",
    },
  ],
  time: { name: "Years", text: (t) => `year ${num(t * YEARS, 1)}` },
  world: ({ vol, seed }) => {
    const all = owners(vol, seed);
    return { ...all, mean: Float64Array.from(all.sorted, (row) => row.reduce((a, b) => a + b, 0) / OWNERS) };
  },
  panels: ({ paths, sorted, mean }, { vol }) => {
    const at = (t: number) => Math.round(t * MONTHS);
    return [
      chart({
        id: "paths",
        label: "Money of the owners over ten years, with the average and the middle",
        height: 340,
        span: 7,
        scrub: true,
        x: { min: 0, max: YEARS, label: "Years" },
        y: { min: 0, max: TOP, ticks: [0, 100, 200, 300, 400, 500], label: "Money, from 100 at the start" },
        reveal: true,
        still: (p, ink) => {
          for (const s of paths.slice(0, 180)) p.line(months, s.map((v) => 100 * v), { color: ink.random, width: 1, alpha: 0.2 });
          p.curve((t) => 100 * average(t), { color: ink.drift, width: 3 });
          p.curve((t) => 100 * middle(t, vol), { color: ink.theory, width: 3 });
        },
        over: (p, t, ink) => {
          const i = at(t);
          p.dot(months[i], 100 * mean[i], ink.drift, 5.5);
          p.dot(months[i], 50 * (sorted[i][OWNERS / 2 - 1] + sorted[i][OWNERS / 2]), ink.theory, 5.5);
        },
      }),
      chart({
        id: "row",
        label: "The thousand owners in order, in groups of ten",
        height: 340,
        span: 5,
        x: { min: 0, max: 100, ticks: [0, 50, 100], format: (v) => (v === 0 ? "poorest" : v === 50 ? "middle" : "richest") },
        y: { min: 0, max: TOP, ticks: [0, 100, 200, 300, 400, 500], label: "Their money now" },
        margin: { right: 24 },
        draw: (p, t, ink) => {
          const row = sorted[at(t)];
          const heights = Array.from({ length: 100 }, (_, g) => 10 * row.slice(10 * g, 10 * g + 10).reduce((a, b) => a + b, 0));
          p.bars(range(0, 99, 99), 1, heights, ink.random, { alpha: 0.75, gap: 0.5 });
          p.rule("y", 100 * mean[at(t)], { color: ink.drift, width: 2, dash: [] });
          p.line([50, 50], [0, 100 * middle(t * YEARS, vol)], { color: ink.theory, width: 4 });
        },
        over: (p, t, ink) => {
          p.dot(50, 100 * middle(t * YEARS, vol), ink.theory, 5);
          p.note("average", 2, 100 * mean[at(t)], { dy: -7, color: ink.drift });
        },
      }),
    ];
  },
  readouts: ({ sorted, mean }, { vol }, t) => {
    const row = sorted[Math.round(t * MONTHS)];
    const total = row.reduce((a, b) => a + b, 0);
    return [
      { label: "Average owner", value: int(100 * mean[Math.round(t * MONTHS)]), theory: int(100 * average(t * YEARS)), ink: "drift" },
      { label: "Owner in the middle", value: int(50 * (row[499] + row[500])), theory: int(100 * middle(t * YEARS, vol)), ink: "theory" },
      { label: "Held by the richest tenth", value: pct(row.slice(900).reduce((a, b) => a + b, 0) / total, 0), theory: pct(richest(t * YEARS, vol), 0), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Owners" },
    { mark: "line", ink: "drift", label: "Average: curve exact, dot from the thousand" },
    { mark: "line", ink: "theory", label: "Middle: curve exact, dot from the thousand" },
  ],
});

/** Each summer brings luck to every hive, and in autumn the bees are levelled. */
const share = scene<{ keepers: number; seed: number }, Bees>({
  title: "Ten beekeepers share",
  description:
    "On the left, a chart with a logarithmic scale over twenty years. Thin lines show beekeepers who work alone: each summer multiplies their bees by 1.5 or by 0.6. Most lines sink. One thick line shows beekeepers who have the same luck but share equally every autumn, and it climbs. On the right, one year at a time: a bar for each keeper rises or falls with the summer, and in autumn all bars are poured together and levelled.",
  initial: { keepers: 10, seed: 29 },
  seconds: 18,
  controls: [{ slider: "keepers", label: "Keepers who share", min: 1, max: 20, step: 1 }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "A good summer multiplies the bees of a keeper by 1.5, a bad one by 0.6, each with a chance of one half. A keeper alone typically loses 5% of the bees a year. Ten keepers, each with separate luck, now share all bees equally every autumn. What is their typical growth, in percent a year?",
        min: -6,
        max: 8,
        step: 0.1,
        start: -5,
        truth: 4,
        format: (v) => `${num(v, 1)}%`,
        why: "The average factor is 1.05, for everybody. Alone, the swings turn it into $-5\\%$. Sharing makes the swings of a year small, and most of the 5% survives.",
      },
      caption: "Same bees, same summers. The only difference is the levelling in autumn. Look at the thick line and at the thin ones.",
    },
    {
      from: 0,
      to: 0.225,
      caption: "Slowly now, on the right. In summer some bars grow and some shrink. In autumn all are levelled to the blue line: the lucky ones give and the unlucky ones get. In the next year **everybody** has bees to grow with.",
    },
    {
      from: 0,
      to: 1,
      params: { keepers: 20 },
      predict: {
        question: "Twenty keepers in place of ten. What is their typical growth now?",
        options: ["8% a year, twice as much", "About 4.5% a year", "Still 4.0% a year"],
        answer: 1,
        reveal: "More keepers can only remove the cost of the swings. The limit is the average itself, 5%.",
      },
      caption: "Most of the gain came with the first few keepers. The rest of the way to 5% is short.",
    },
  ],
  time: { name: "Years", text: (t) => `year ${int(Math.floor(t * SUMMERS))}` },
  world: ({ keepers, seed }) => bees(keepers, seed),
  panels: ({ luck, alone, shared }, { keepers }) => {
    const years = range(0, SUMMERS, SUMMERS);
    return [
      chart({
        id: "years",
        label: "Bees of each keeper over twenty years, logarithmic scale",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: SUMMERS, label: "Years" },
        y: { min: 1, max: 1000, log: true, ticks: [1, 10, 100, 1000], format: int, label: "Bees, 100 at the start, log scale" },
        margin: { left: 48 },
        draw: (p, t, ink) => {
          const shown = Math.floor(t * SUMMERS) + 1;
          p.curve((y) => 100 * 1.05 ** y, { color: ink.theory, width: 1.75, dash: [6, 4] });
          for (const x of alone) p.line(years, x, { color: ink.random, width: 1.5, alpha: 0.5, count: shown });
          p.line(years, shared, { color: ink.drift, width: 3.5, count: shown });
        },
        over: (p, t, ink) => {
          const i = Math.floor(t * SUMMERS);
          for (const x of alone) p.dot(i, Math.max(x[i], 1), ink.random, 3);
          p.dot(i, shared[i], ink.drift, 5.5);
        },
      }),
      chart({
        id: "summer",
        label: "This year: each keeper's bees, as a multiple of the spring",
        height: 330,
        span: 5,
        x: { min: 0, max: keepers, ticks: [], label: "The keepers who share" },
        y: { min: 0, max: 1.7, ticks: [0, 0.5, 1, 1.5], label: "Bees this year, spring = 1", format: (v) => num(v, 1) },
        draw: (p, t, ink) => {
          const year = Math.min(SUMMERS - 1, Math.floor(t * SUMMERS));
          const inside = t * SUMMERS - year;
          const level = luck[year].reduce((a, b) => a + b, 0) / keepers;
          const [summer, autumn] = [phase(inside, 0.05, 0.45), phase(inside, 0.55, 0.85)];
          const heights = luck[year].map((f) => 1 + (f - 1) * summer + (level - f) * autumn);
          for (const [k, h] of heights.entries()) p.bars([k], 1, [h], luck[year][k] === GOOD ? ink.random : ink.ink3, { alpha: 0.8, gap: 3 });
          p.rule("y", 1, { color: ink.ink3, width: 1 });
          if (summer === 1) p.rule("y", level, { color: ink.drift, width: 2.5, dash: [] });
        },
      }),
    ];
  },
  readouts: ({ alone, shared }, { keepers }, t) => {
    const i = Math.floor(t * SUMMERS);
    const ends = alone.map((x) => x[i]);
    return [
      { label: "Each keeper who shares", value: int(shared[i]), ink: "drift" },
      { label: "Middle keeper alone", value: num(quantile(ends, 0.5), 0), ink: "random" },
      { label: "Typical growth when sharing", value: pct(sharedGrowth(keepers), 1), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Keepers alone (on the right: a good summer)" },
    { mark: "line", ink: "drift", label: "The same keepers, sharing" },
    { mark: "dash", ink: "theory", label: "Average growth, 5% a year" },
  ],
});

const levelOf = (t: number) => Math.round(t * LEVELS);
const [LOW, HIGH, BINS] = [-1.5, 6, 60];

/** Euler steps against the exact recipe: where do the paths end? */
const oneStep = scene<{ recipe: string; seed: number }, { bars: { left: Float64Array; width: number; density: Float64Array }[]; middles: number[]; below: number[]; exact: number }>({
  title: "One long step, or many short ones",
  description:
    "Four thousand paths of a share are simulated over ten years with 1, 2, 4 and up to 64 steps. Bars show where they end, and a curve shows the exact distribution. With simple percentage steps, a single step gives a symmetric bell that reaches below zero. Only with many steps do the bars creep towards the curve. With the exact recipe the bars sit on the curve from the first step. The chart on the right follows the middle path for each number of steps.",
  initial: { recipe: "percent", seed: 2 },
  seconds: 9,
  controls: [
    {
      choice: "recipe",
      label: "Recipe for a step",
      options: [
        { value: "percent", label: "add a percentage move" },
        { value: "exact", label: "exact: add to the logarithm" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0,
      guess: {
        question:
          "A program simulates ten years of a share with growth 8% and volatility 40%. It takes one single step and adds a random percentage move. Out of 100 simulated shares, how many end with a price below zero?",
        min: 0,
        max: 30,
        start: 0,
        truth: 8,
        format: int,
        why: "One step gives a bell around 1.8 with a standard deviation of $0.4\\sqrt{10} = 1.26$. Of that bell, 7.7% lies below zero. A real share cannot go there, and neither can the model.",
      },
      caption: "The bars left of zero are prices that cannot exist. The curve shows where the shares should end.",
    },
    { from: 0, to: 1, caption: "More steps, and the bars creep under the curve. With 2 or 4 steps there are even more prices below zero than with one. Only from about 16 steps on does it look right." },
    {
      from: 0,
      to: 1,
      params: { recipe: "exact" },
      predict: {
        question: "Now each step adds the exact move to the *logarithm*. How will the picture change from 1 to 64 steps?",
        options: ["The bars move to the curve, only faster", "Nothing moves", "The bars start on the curve and drift away"],
        answer: 1,
        reveal: "The exact formula holds for a step of any length. One step of ten years is as good as 64 short ones.",
      },
      caption: "The bars stand on the curve from the first step. **There is no error from the time step**, only the luck of 4,000 draws.",
    },
  ],
  time: { name: "Steps", text: (t) => `${int(2 ** levelOf(t))} ${levelOf(t) ? "steps" : "step"} for ten years` },
  world: ({ recipe, seed }) => {
    const { rough, exact } = endings(seed);
    const runs = recipe === "exact" ? rough.map(() => exact) : rough;
    return {
      bars: runs.map((x) => histogram(x, LOW, HIGH, BINS)),
      middles: runs.map((x) => quantile(x, 0.5)),
      below: runs.map((x) => x.reduce((s, v) => s + (v < 0 ? 1 : 0), 0) / x.length),
      exact: middle(YEARS, 0.4),
    };
  },
  panels: ({ bars, middles, exact }) => [
    chart({
      id: "ends",
      label: "Where the shares end after ten years",
      height: 330,
      span: 8,
      x: { min: LOW, max: HIGH, ticks: [-1, 0, 1, 2, 3, 4, 5, 6], label: "Price after ten years, start = 1", format: (v) => num(v, 0) },
      y: { min: 0, max: 0.8, ticks: [], label: "How often" },
      draw: (p, t, ink) => {
        const { left, width, density: h } = bars[levelOf(t)];
        p.bars(left, width, h, ink.random, { alpha: 0.7, gap: 1 });
        p.curve((s) => density(s), { from: 0.01, to: HIGH, points: 300, color: ink.theory, width: 3 });
        p.rule("x", 0, { color: ink.ink3, width: 1.5, dash: [] });
      },
      over: (p, _, ink) => p.note("below zero", 0, 0.74, { dx: -6, align: "right", color: ink.ink2 }),
    }),
    chart({
      id: "middle",
      label: "The middle price for each number of steps",
      height: 330,
      span: 4,
      x: { min: -0.4, max: LEVELS + 0.4, ticks: [0, 2, 4, 6], format: (v) => int(2 ** v), label: "Steps" },
      y: { min: 0.8, max: 2, ticks: [1, 1.5, 2], label: "Middle price", format: (v) => num(v, 1) },
      draw: (p, t, ink) => {
        p.rule("y", exact, { color: ink.theory, width: 2 });
        p.line(range(0, LEVELS, LEVELS), middles, { color: ink.random, width: 2, count: levelOf(t) + 1 });
      },
      over: (p, t, ink) => {
        for (let i = 0; i <= levelOf(t); i++) p.dot(i, middles[i], ink.random);
      },
    }),
  ],
  readouts: ({ middles, below, exact }, _, t) => [
    { label: "Prices below zero", value: pct(below[levelOf(t)], 1), theory: "0%", ink: "random" },
    { label: "Middle price", value: num(middles[levelOf(t)], 2), theory: num(exact, 2), ink: "random" },
  ],
  legend: [
    { mark: "bar", ink: "random", label: "4,000 simulated shares" },
    { mark: "line", ink: "theory", label: "Exact distribution, and the exact middle" },
  ],
});

export const scenes = { "volatility-drag": drag, "share-the-bees": share, "one-long-step": oneStep };
