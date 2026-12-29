import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { averageFrom, evening, exactGains, FLOOR, PRIZES, stake, STEPS, stops, TARGET, TICKETS, WATCH } from "./maths";

const FUTURES = 4000;
const NAMES: Record<string, string> = { price: "Price", square: "Squared distance from 100", level: "Squared distance minus time" };

/** Signature scene: freeze a path, and hundreds of futures burst out of that point. */
const fan = scene<{ freeze: number; watch: string; up: number; seed: number }, { path: Float64Array; futures: Float64Array[]; mean: Float64Array; exact: Float64Array }>({
  title: "Freeze the path, see the futures",
  description:
    "One path of a fair price runs for a while and is frozen. From that point four thousand possible futures burst out like a fan. Their average is drawn as a blue line. For a fair price it runs level from the frozen point to the end, whether the price has risen or fallen before. On the right, a histogram shows where the futures are now, with the average marked. For the squared distance from the start the average climbs instead, and with time subtracted it is level again.",
  initial: { freeze: 40, watch: "price", up: 0.5, seed: 25793 },
  seconds: 9,
  controls: [
    { slider: "freeze", label: "Freeze after step", min: 0, max: 90, step: 5, text: (v) => int(v) },
    {
      choice: "watch",
      label: "What we watch",
      options: [
        { value: "price", label: "the price" },
        { value: "square", label: "squared distance from 100" },
        { value: "level", label: "squared distance minus time" },
      ],
    },
    { slider: "up", label: "Chance of a step up", min: 0.4, max: 0.6, step: 0.02, text: (v) => pct(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A fair price moves up or down by 1 at every step. It started at 100 and has climbed to 112. Hundreds of possible futures start from here. What is their average, 60 steps later?",
        min: 80,
        max: 140,
        start: 106,
        truth: 112,
        format: int,
        why: "Each step has an average of 0, whatever came before. The price owes nothing to its past.",
      },
      caption: "The path freezes at step 40, and 4,000 futures burst out. They spread more and more, and their **average stays level** at the price of now.",
    },
    {
      from: 0,
      to: 1,
      params: { freeze: 70 },
      predict: {
        question: "The same path, frozen later. It has fallen from 112 to 94. Where does the average of the futures go?",
        options: ["Back up towards 100", "It stays at 94", "Further down, since it is falling"],
        answer: 1,
        reveal: "Neither the start nor the recent fall matters.",
      },
      caption: "The new level is 94. Before, the average was 112. **The best guess has moved with the news**, and from each point it has no direction.",
    },
    { from: 0, to: 1, params: { watch: "square" }, caption: "Now we watch the squared distance from 100. Its average climbs by 1 with every step. This game favours you, and the climb is the same from every point." },
    { from: 0, to: 1, params: { watch: "level" }, caption: "Take the climb away: subtract 1 for every step. What is left is fair again. **Every process with finite averages splits like this**, into a part you can expect and a fair game." },
  ],
  time: { name: "Step", text: (t) => `step ${int(t * STEPS)}` },
  world: ({ freeze, watch, up, seed }) => {
    const rng = createRng(seed);
    const f = WATCH[watch];
    const walk = new Float64Array(STEPS + 1);
    for (let i = 0; i < STEPS; i++) walk[i + 1] = walk[i] + (rng.uniform() < up ? 1 : -1);
    const mean = new Float64Array(STEPS - freeze + 1);
    const futures = Array.from({ length: FUTURES }, () => {
      const line = new Float64Array(STEPS - freeze + 1);
      let x = walk[freeze];
      for (let i = 0; i < line.length; i++) {
        if (i) x += rng.uniform() < up ? 1 : -1;
        line[i] = f(x, freeze + i);
        mean[i] += line[i] / FUTURES;
      }
      return line;
    });
    return { path: walk.map((x, i) => f(x, i)), futures, mean, exact: mean.map((_, i) => averageFrom(watch, walk[freeze], freeze, i, up)) };
  },
  panels: ({ path, futures, mean, exact }, { freeze, watch }) => {
    const steps = range(0, STEPS, STEPS);
    const later = range(freeze, STEPS, STEPS - freeze);
    const [low, high] = watch === "price" ? [70, 140] : watch === "square" ? [0, 900] : [-150, 750];
    const bins = watch === "price" ? 35 : 18;
    return [
      chart({
        id: "fan",
        label: "One path, frozen, and some of 4,000 possible futures",
        height: 360,
        span: 8,
        scrub: true,
        x: { min: 0, max: STEPS, label: "Step" },
        y: { min: low, max: high, label: NAMES[watch] },
        draw: (p, t, ink) => {
          const now = Math.round(t * STEPS);
          const seen = Math.max(0, now - freeze) + 1;
          if (now > freeze) {
            for (let i = 0; i < 260; i++) p.line(later, futures[i], { color: ink.random, width: 1, alpha: 0.13, count: seen });
            p.line(later, exact, { color: ink.theory, width: 2.5, dash: [6, 4], count: seen });
            p.line(later, mean, { color: ink.drift, width: 3.5, count: seen });
          }
          p.line(steps, path, { color: ink.random, width: 3, count: Math.min(now, freeze) + 1 });
        },
        over: (p, t, ink) => {
          const now = Math.round(t * STEPS);
          p.dot(Math.min(now, freeze), path[Math.min(now, freeze)], ink.random, 6);
          if (now > freeze + 12) p.note("average", now, mean[now - freeze], { dx: -6, dy: -12, align: "right", color: ink.drift });
        },
      }),
      chart({
        id: "now",
        label: "Where the futures are at this step",
        height: 360,
        span: 4,
        margin: { left: 14 },
        x: { min: low, max: high, ticks: watch === "price" ? [80, 100, 120] : [0, 300, 600], label: NAMES[watch] },
        y: { min: 0, max: 0.45, ticks: [], label: "Share of futures" },
        draw: (p, t, ink) => {
          const now = Math.round(t * STEPS);
          if (now <= freeze) return;
          const i = now - freeze;
          const width = (high - low) / bins;
          const h = histogram(Float64Array.from(futures, (line) => line[i]), low, high, bins);
          p.bars(h.left, width, h.density.map((d) => d * width), ink.random, { alpha: 0.75 });
          p.rule("x", exact[i], { color: ink.theory, width: 2.5 });
          p.line([mean[i], mean[i]], [0, 0.4], { color: ink.drift, width: 3 });
        },
      }),
    ];
  },
  readouts: ({ path, futures, mean, exact }, { freeze }, t) => {
    const now = Math.round(t * STEPS);
    const i = Math.max(0, now - freeze);
    const here = path[Math.min(now, freeze)];
    const above = futures.filter((line) => line[i] > path[freeze]).length / FUTURES;
    return [
      { label: now < freeze ? "Now" : "At the frozen point", value: num(here, 0), ink: "random" },
      { label: "Average of the futures", value: now > freeze ? num(mean[i], 1) : "not yet", theory: now > freeze ? num(exact[i], 1) : undefined, ink: "drift" },
      { label: "Futures above the frozen point", value: now > freeze ? pct(above, 0) : "not yet", ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "The path, and its possible futures" },
    { mark: "line", ink: "drift", label: "Average of the futures" },
    { mark: "dash", ink: "theory", label: "Exact average" },
  ],
});

const EVENINGS = 3000;

/** Waiting for a good moment at a tombola. */
const tombola = scene<{ level: number; seed: number }, { all: ReturnType<typeof evening>[] }>({
  title: "Waiting for a better moment",
  description:
    "A tombola sells two hundred tickets, forty of them winners. On the left, lines show the share of winners among the tickets that are left, for many evenings. When a line reaches the chosen level, a dot marks the moment at which we buy. If it never does, we take the last ticket. On the right, two boxes stand side by side. The width of each shows how many evenings are of that kind, and its height how often we win on them. Waiting for a higher level makes the first box higher and narrower, and its area stays at twenty percent.",
  initial: { level: 0.25, seed: 7 },
  seconds: 10,
  controls: [{ slider: "level", label: "Buy when the share of winners reaches", min: 0.2, max: 0.5, step: 0.05, text: (v) => pct(v, 0) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "200 tickets, 40 of them win. You watch the others and buy when at least 25% of the tickets left are winners. If that never happens, you take the last ticket. In how many of 100 evenings do you win?",
        min: 0,
        max: 50,
        start: 25,
        truth: 20,
        format: int,
        why: "On most evenings the good moment comes, and then you win a quarter of the time. On the others you always lose.",
      },
      caption: "The moment comes on four of five evenings, and then the chance really is 25%. On the fifth evening it never comes, and the last ticket **never wins**. Together: 20%, as if you had not waited.",
    },
    {
      from: 0,
      to: 1,
      params: { level: 0.4 },
      predict: {
        question: "Be more patient and wait for 40%. How often do you win now?",
        options: ["More than 20%", "20%", "Less than 20%"],
        answer: 1,
        reveal: "A better moment, but it comes less often.",
      },
      caption: "The first box is taller and narrower. Its **area is still 20%**. Patience buys a better chance on some evenings and pays for it with the others.",
    },
    { from: 0, to: 1, params: { level: 0.2 }, caption: "Buy at once, at 20%. The same result with no waiting. In a fair game the moment does not matter, because the share of winners left has **no direction**." },
  ],
  time: { name: "Tickets sold", text: (t) => `${int(t * TICKETS)} sold` },
  world: ({ level, seed }) => {
    const rng = createRng(seed);
    return { all: Array.from({ length: EVENINGS }, () => evening(rng, level)) };
  },
  panels: ({ all }, { level }) => {
    const sold = range(0, TICKETS - 1, TICKETS - 1);
    return [
      chart({
        id: "share",
        label: "Share of winners among the tickets left, on 60 evenings",
        height: 340,
        span: 7,
        scrub: true,
        x: { min: 0, max: TICKETS, label: "Tickets sold" },
        y: { min: 0, max: 0.6, label: "Winners among the tickets left", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const now = Math.min(TICKETS - 1, Math.floor(t * TICKETS));
          for (const e of all.slice(0, 60)) {
            const until = Math.min(now, e.bought);
            p.line(sold, e.share, { color: ink.random, width: 1, alpha: 0.1, count: now + 1 });
            p.line(sold, e.share, { color: ink.random, width: 1.25, alpha: 0.32, count: until + 1 });
            if (e.bought <= now && e.came) p.dot(e.bought, e.share[e.bought], ink.drift, 4);
            if (e.bought <= now && !e.came) p.dot(e.bought, 0.006, ink.ink3, 4);
          }
          p.rule("y", PRIZES / TICKETS, { color: ink.theory, width: 1.5 });
          p.line([0, TICKETS], [level, level], { color: ink.drift, width: 2 });
        },
      }),
      chart({
        id: "boxes",
        label: "Evenings on which the moment came, and evenings on which it did not",
        height: 340,
        span: 5,
        x: { min: 0, max: 1, ticks: [0, 0.5, 1], label: "Share of evenings", format: (v) => pct(v, 0) },
        y: { min: 0, max: 0.6, label: "How often we win on them", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const done = all.filter((e) => e.bought < t * TICKETS);
          const came = done.filter((e) => e.came);
          if (!came.length) return;
          const wide = came.length / EVENINGS;
          p.bars([0], wide, [came.filter((e) => e.win).length / came.length], ink.drift, { alpha: 0.6 });
          p.rule("y", PRIZES / TICKETS, { color: ink.theory, width: 2 });
        },
        over: (p, t, ink) => {
          const came = all.filter((e) => e.came && e.bought < t * TICKETS).length / EVENINGS;
          if (came > 0.15) p.note("the moment came", came / 2, 0.02, { align: "center", dy: 0, color: ink.ink });
          if (t > 0.99 && came < 0.93) p.note("never: 0 wins", (1 + came) / 2, 0.05, { align: "center", color: ink.ink2 });
        },
      }),
    ];
  },
  readouts: ({ all }, { level }, t) => {
    const done = all.filter((e) => e.bought < t * TICKETS);
    const came = done.filter((e) => e.came);
    const wins = (list: typeof all) => list.filter((e) => e.win).length;
    return [
      { label: `Evenings on which ${pct(level, 0)} was reached`, value: pct(came.length / EVENINGS, 0), ink: "drift" },
      { label: "Wins on those evenings", value: came.length ? pct(wins(came) / came.length, 1) : "not yet", ink: "drift" },
      { label: "Wins on all evenings", value: pct(wins(done) / EVENINGS, 1), theory: t === 1 ? pct(PRIZES / TICKETS, 1) : undefined, ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Share of winners left, one line an evening" },
    { mark: "dot", ink: "drift", label: "We buy here (right: these evenings)" },
    { mark: "dash", ink: "theory", label: "20%" },
  ],
});

const RUNS = 3000;
const RULES = [
  { value: "hold", label: "hold one share all the time" },
  { value: "profit", label: `sell as soon as you are ${TARGET} ahead` },
  { value: "loss", label: `sell as soon as you are ${-FLOOR} behind` },
  { value: "down", label: "buy more when it falls" },
];

/** Rules change the shape of the result and leave its average alone. */
const rules = scene<{ rule: string; up: number; seed: number }, { gains: Float64Array[]; mean: Float64Array; exact: Float64Array }>({
  title: "A rule changes the shape",
  description:
    "A player follows a rule on a fair price for a hundred steps. On the left, the gains of many runs are drawn as lines, with their average in blue. On the right, a histogram shows the final gains. Holding one share gives a bell. Selling at a small profit gives one tall bar just above zero and a long tail of losses. Selling at a loss gives the mirror image. Buying more as the price falls gives many small wins and a few very large losses. In every case the blue average stays at zero.",
  initial: { rule: "profit", up: 0.5, seed: 4 },
  seconds: 9,
  controls: [{ choice: "rule", label: "The rule", options: RULES }, { slider: "up", label: "Chance of a step up", min: 0.45, max: 0.55, step: 0.01, text: (v) => pct(v, 0) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You hold one share of a fair price that moves by 1 at each step. You sell as soon as you are 3 ahead, and after 100 steps at the latest. How many of 100 such runs end with a gain?",
        min: 0,
        max: 100,
        start: 50,
        truth: 77,
        format: int,
        why: "To be 3 ahead at least once in 100 steps is easy. The other runs lose about 10 on average, and that pays for all the gains.",
      },
      caption: "77 of 100 runs win. The most they win is 3. The long tail on the left holds the rest, and the average is **zero**.",
    },
    {
      from: 0,
      to: 1,
      params: { rule: "loss" },
      caption: "Cut the loss at 5 instead. Now only a third of the runs win, and some of them win a lot. The picture is turned around, and the average has not moved.",
    },
    {
      from: 0,
      to: 1,
      params: { rule: "down" },
      predict: {
        question: "Buy one more share for every point that the price is below its start. What happens?",
        options: ["The average rises, since you buy cheaply", "Many small wins and a few very large losses", "Nothing changes"],
        answer: 1,
        reveal: "77 of 100 runs win here too, and one run in a hundred loses more than 250.",
      },
      caption: "It looks like a machine for winning, for most of the time. **No rule moves the average of a fair game.** What a rule can do is choose the shape of the risk.",
    },
  ],
  time: { name: "Step", text: (t) => `step ${int(t * STEPS)}` },
  world: ({ rule, up, seed }) => {
    const rng = createRng(seed);
    const mean = new Float64Array(STEPS + 1);
    const gains = Array.from({ length: RUNS }, () => {
      const g = new Float64Array(STEPS + 1);
      let s = 0;
      let out = false;
      for (let i = 0; i < STEPS; i++) {
        const step = rng.uniform() < up ? 1 : -1;
        g[i + 1] = g[i] + (out ? 0 : stake(rule, s) * step);
        s += step;
        out ||= stops(rule, g[i + 1]);
      }
      for (let i = 0; i <= STEPS; i++) mean[i] += g[i] / RUNS;
      return g;
    });
    return { gains, mean, exact: exactGains(rule, up).mean };
  },
  panels: ({ gains, mean, exact }, { rule }) => {
    const steps = range(0, STEPS, STEPS);
    const [low, high, width] = rule === "down" ? [-300, 60, 12] : [-34, 34, 2];
    const count = Math.round((high - low) / width);
    return [
      chart({
        id: "runs",
        label: "Gain so far in 80 runs, and the average of all",
        height: 340,
        span: 6,
        scrub: true,
        reveal: true,
        x: { min: 0, max: STEPS, label: "Step" },
        y: { min: low, max: high, label: "Gain so far" },
        still: (p, ink) => {
          for (let i = 0; i < 80; i++) p.line(steps, gains[i], { color: ink.random, width: 1, alpha: 0.26 });
          p.line(steps, exact, { color: ink.theory, width: 2.5, dash: [6, 4] });
          p.line(steps, mean, { color: ink.drift, width: 3 });
        },
      }),
      chart({
        id: "ends",
        label: "Histogram of the gains at this step",
        height: 340,
        span: 6,
        x: { min: low, max: high, label: "Gain" },
        y: { min: 0, max: rule === "down" ? 0.6 : 0.8, label: "Share of runs", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const now = Math.round(t * STEPS);
          if (!now) return;
          // Results beyond the left edge are counted in the first bar.
          const h = histogram(Float64Array.from(gains, (g) => Math.min(Math.max(g[now], low + 0.01), high - 0.01)), low - width / 4, high + (3 * width) / 4, count + 1);
          p.bars(h.left, width, h.density.map((d) => d * width), ink.random, { alpha: 0.8 });
          p.rule("x", exact[now], { color: ink.theory, width: 2.5 });
          p.line([mean[now], mean[now]], [0, p.ys.max * 0.9], { color: ink.drift, width: 3 });
        },
      }),
    ];
  },
  readouts: ({ gains, mean, exact }, _, t) => {
    const now = Math.round(t * STEPS);
    return [
      { label: "Average gain", value: num(mean[now], 2), theory: num(exact[now], 2), ink: "drift" },
      { label: "Runs with a gain", value: pct(gains.filter((g) => g[now] > 0).length / RUNS, 0), ink: "random" },
      { label: `Worst of ${int(RUNS)} runs`, value: num(Math.min(...gains.map((g) => g[now])), 0), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Runs, and where they are now" },
    { mark: "line", ink: "drift", label: "Average of all runs" },
    { mark: "dash", ink: "theory", label: "Exact average" },
  ],
});

export const scenes = { "martingale-fan": fan, "waiting-for-the-moment": tombola, "rules-and-shapes": rules };
