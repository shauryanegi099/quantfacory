import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { COARSE, compare, FEEDS, FINE, gone, herds, longRun, push, readings, untilLevel, YEARS, type Readings } from "./maths";

const LONG = 60;
const MONTHS = 12;
const HERDS = 400;
const AHEAD = 4;

/** The rule at the present size of the herd, and the path that comes out of it. */
const herd = scene<{ luck: number; seed: number }, { all: Float64Array[]; mean: Float64Array }>({
  title: "A herd that follows a rule",
  description:
    "On the left, the size of a herd of deer wanders over sixty years, with thirty other herds behind it. In front of the last point stands a fan: the next four years as the rule sees them, tilted by the push and as wide as the luck. On the right, the rule itself is drawn as two curves over the size of the herd, the push and the luck, with a dot at the present size. The average of four hundred herds settles below the number of deer that the island can feed. With more luck it settles lower.",
  initial: { luck: 0.3, seed: 12 },
  seconds: 11,
  controls: [{ slider: "luck", label: "Luck, as a share of the herd", min: 0, max: 0.7, step: 0.05, text: (v) => pct(v, 0) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "An island can feed 1,000 deer. Without luck, every herd settles at exactly 1,000. Now good and bad years push the herd up or down by about 30% a year. At every moment this luck is 0 on average. How large is the herd in the long run, on average?",
        min: 500,
        max: 1300,
        step: 5,
        start: 1000,
        truth: 775,
        format: int,
        why: "Luck multiplies the herd, and a fall of 30% is not made good by a rise of 30%. The rule pays for its luck with $\\frac12 \\times 0.3^2 = 4.5\\%$ of growth a year.",
      },
      caption: "The orange path is one herd. The blue average of 400 herds rises from 400 and settles near 775, not at 1,000.",
    },
    {
      from: 0,
      to: 0.45,
      caption: "Watch the fan in front of the path. It is all that the rule says: how the next years are **tilted** (push) and how **wide** they are (luck). Both depend only on the herd of today. A step inside the fan, then a new fan: that is a path.",
    },
    { from: 0, to: 1, params: { luck: 0 }, caption: "No luck. The fan is a line, and only one path is left. This is an ordinary differential equation, as in lesson 0.8." },
    {
      from: 0,
      to: 1,
      params: { luck: 0.65 },
      predict: {
        question: "Now the luck is 65% of the herd. The push is the same as before. What happens in the long run?",
        options: ["The average settles near 775 again", "The herds spread out more, around a higher average", "Every herd dies out"],
        answer: 2,
        reveal: "The luck costs $\\frac12 \\times 0.65^2 = 21\\%$ a year, and the push of a small herd is only 20%.",
      },
      caption: "Same push, more luck, and the herds shrink towards 0. **You cannot read the push alone.** Lesson 8.2 looks at this for a stock.",
    },
  ],
  time: { name: "Years", text: (t) => `year ${int(t * LONG)}` },
  world: ({ luck, seed }) => {
    const all = herds(luck, HERDS, LONG, MONTHS, seed);
    return { all, mean: Float64Array.from({ length: LONG * MONTHS + 1 }, (_, i) => all.reduce((s, x) => s + x[i], 0) / HERDS) };
  },
  panels: ({ all, mean }, { luck }) => {
    const times = range(0, LONG, LONG * MONTHS);
    const at = (t: number) => Math.round(t * LONG * MONTHS);
    return [
      chart({
        id: "path",
        label: "Size of the herd over the years, with the next four years as the rule sees them",
        height: 340,
        span: 7,
        scrub: true,
        x: { min: 0, max: LONG + AHEAD, ticks: [0, 20, 40, 60], label: "Years" },
        y: { min: 0, max: 2400, ticks: [0, 500, 1000, 1500, 2000], format: int, label: "Deer on the island" },
        margin: { left: 52 },
        draw: (p, t, ink) => {
          const i = at(t);
          for (let k = 1; k <= 30; k++) p.line(times, all[k], { color: ink.random, width: 1, alpha: 0.16, count: i + 1 });
          p.rule("y", FEEDS, { color: ink.ink3, width: 1.25, dash: [3, 4] });
          // At the start this line would answer the question of the last step.
          if (t > 0) p.rule("y", longRun(luck), { color: ink.theory, width: 2 });
          const [now, x] = [times[i], all[0][i]];
          const ahead = range(0, AHEAD, 24);
          p.band(ahead.map((s) => now + s), ahead.map((s) => Math.max(0, x + push(x) * s - luck * x * Math.sqrt(s))), ahead.map((s) => x + push(x) * s + luck * x * Math.sqrt(s)), ink.random, 0.3);
          p.line([now, now + AHEAD], [x, x + push(x) * AHEAD], { color: ink.drift, width: 3 });
          p.line(times, all[0], { color: ink.random, width: 2.25, count: i + 1 });
          p.line(times, mean, { color: ink.drift, width: 2.75, count: i + 1 });
        },
        over: (p, t, ink) => {
          p.dot(times[at(t)], all[0][at(t)], ink.random, 5);
          p.note("what the island can feed", 0, FEEDS, { dx: 5, dy: -6, color: ink.ink2 });
        },
      }),
      chart({
        id: "rule",
        label: "The rule: push and luck for each size of the herd",
        height: 340,
        span: 5,
        x: { min: 0, max: 2000, ticks: [0, 500, 1000, 1500, 2000], format: int, label: "Deer today" },
        y: { min: -400, max: 700, ticks: [-400, -200, 0, 200, 400, 600], label: "The rule, deer in one year", format: (v) => num(v, 0) },
        margin: { left: 48 },
        draw: (p, t, ink) => {
          const x = all[0][at(t)];
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          p.rule("x", x, { color: ink.ink3, width: 1 });
          p.curve(push, { color: ink.drift, width: 2.5 });
          p.curve((v) => luck * v, { color: ink.random, width: 2.5 });
        },
        over: (p, t, ink) => {
          const x = all[0][at(t)];
          if (x <= 2000) {
            p.dot(x, push(x), ink.drift, 5);
            if (luck * x <= 700) p.dot(x, luck * x, ink.random, 5);
          }
          p.note("push", 1500, push(1500), { dx: 6, dy: -8, color: ink.drift });
          if (luck > 0.05 && luck < 0.45) p.note("luck", 1500, luck * 1500, { dx: -4, dy: -9, align: "right", color: ink.random });
        },
      }),
    ];
  },
  readouts: ({ all, mean }, { luck }, t) => {
    const i = Math.round(t * LONG * MONTHS);
    return [
      { label: "This herd now", value: int(all[0][i]), ink: "random" },
      { label: "Push now, a year", value: num(push(all[0][i]), 0), ink: "drift" },
      { label: "Average of 400 herds", value: int(mean[i]), theory: `${int(longRun(luck))} in the long run`, ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Herds, one of them bold" },
    { mark: "band", ink: "random", label: "The next four years, by the rule" },
    { mark: "line", ink: "drift", label: "Push, and the average of 400 herds" },
    { mark: "dash", ink: "theory", label: "Long-run average, exact" },
  ],
});

const LEVELS = FINE - COARSE;
const levelOf = (t: number) => Math.round(t * LEVELS);

/** The same noise, read in 16 steps, 32 steps, up to 8,192. Does the path settle? */
const finer = scene<{ rule: string; seed: number }, Readings & { change: { path: number; size: number; same: number }[] }>({
  title: "The same noise, read more and more finely",
  description:
    "One Brownian noise is fixed. A rule turns it into a path, first in 16 steps, then in 32, and so on up to 8,192. For the herd of deer, each finer path lies closer to the one before, and they settle on one dashed curve. For a walker who is only told further from the door or closer to the door, the distance from the door settles on a dashed curve, but the side of the street does not: at every refinement the path jumps to the other side in many places. The chart on the right shows the largest change at each halving of the steps.",
  initial: { rule: "herd", seed: 6 },
  seconds: 12,
  controls: [
    {
      choice: "rule",
      label: "The rule",
      options: [
        { value: "herd", label: "the herd: push and luck are smooth" },
        { value: "street", label: "the street: further or closer" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      caption: "The noise stays the same. Only the steps get finer. The path of the herd changes less each time, and settles on the dashed curve. **The noise and the start decide the path.**",
    },
    {
      from: 0,
      to: 1,
      params: { rule: "street" },
      predict: {
        question: "Now a walker in a street. The noise only says how many metres to go further from a door, or closer to it. We read it in 4,096 steps and then in 8,192. How often are the two walkers on the same side of the door?",
        options: ["Nearly all the time", "About half of the time", "Hardly ever"],
        answer: 1,
        reveal: "At the door, \"further\" does not say on which side. The smallest detail of the steps decides it, each time anew.",
      },
      caption: "The path keeps jumping between the two dashed curves. Finer steps do not help. **This noise does not contain the answer.**",
    },
    { from: 0.6, to: 1, params: { rule: "street" }, caption: "Look on the right. The *distance* from the door settles, just as the herd did. Only the side stays open. So the equation has solutions, but no solution that can be worked out from this noise alone." },
  ],
  time: { name: "Steps", text: (t) => `${int(2 ** (COARSE + levelOf(t)))} steps` },
  world: ({ rule, seed }) => {
    const all = readings(rule, seed);
    return { ...all, change: all.paths.slice(1).map((fine, i) => compare(all.paths[i], fine)) };
  },
  panels: ({ paths, exact, change }, { rule }) => {
    const street = rule === "street";
    const end = street ? 60 : YEARS;
    const thin = (x: Float64Array) => {
      const skip = Math.max(1, (x.length - 1) / 1024);
      const n = (x.length - 1) / skip;
      return { x: range(0, end, n), y: Float64Array.from({ length: n + 1 }, (_, i) => x[i * skip]) };
    };
    const drawn = paths.map(thin);
    const limit = thin(exact);
    const top = 1.12 * Math.max(...limit.y, ...drawn.flatMap(({ y }) => [Math.max(...y), street ? -Math.min(...y) : 0]));
    const most = 1.15 * Math.max(...change.map((c) => c.path));
    return [
      chart({
        id: "readings",
        label: street ? "Position of the walker, in metres from the door" : "Size of the herd over twenty years",
        height: 340,
        span: 7,
        x: { min: 0, max: end, label: street ? "Minutes" : "Years" },
        y: { min: street ? -top : 0, max: top, label: street ? "Metres from the door, up or down the street" : "Deer on the island", format: (v) => num(v, 0) },
        margin: { left: 50 },
        draw: (p, t, ink) => {
          const k = levelOf(t);
          if (street) p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
          if (k) p.line(drawn[k - 1].x, drawn[k - 1].y, { color: ink.ink3, width: 1.5, alpha: 0.6 });
          p.line(drawn[k].x, drawn[k].y, { color: ink.random, width: 2.25 });
          p.line(limit.x, limit.y, { color: ink.theory, width: 1.75, dash: [6, 4] });
          if (street) p.line(limit.x, limit.y.map((v) => -v), { color: ink.theory, width: 1.75, dash: [6, 4] });
        },
        over: (p, t, ink) => {
          if (street) p.note("door", 0, 0, { dx: 4, dy: -5, color: ink.ink2 });
        },
      }),
      chart({
        id: "change",
        label: "Largest change of the path each time the steps are cut in half",
        height: 340,
        span: 5,
        x: { min: COARSE + 0.4, max: FINE + 0.6, ticks: [5, 7, 9, 11, 13], format: (v) => int(2 ** v), label: "Steps" },
        y: { min: 0, max: most, label: street ? "Largest change, metres" : "Largest change, deer", format: (v) => num(v, 0) },
        draw: (p, t, ink) => {
          const k = levelOf(t);
          const xs = range(COARSE + 1, FINE, LEVELS - 1);
          p.line(xs, change.map((c) => c.path), { color: ink.random, width: 2, count: k });
          if (street) p.line(xs, change.map((c) => c.size), { color: ink.theory, width: 2, count: k });
        },
        over: (p, t, ink) => {
          const k = levelOf(t);
          for (let i = 0; i < k; i++) {
            p.dot(COARSE + 1 + i, change[i].path, ink.random);
            if (street) p.dot(COARSE + 1 + i, change[i].size, ink.theory);
          }
          if (street && k > 6) {
            p.note("position", FINE, change[LEVELS - 1].path, { dy: -14, align: "right", color: ink.random });
            p.note("distance from the door", FINE, change[LEVELS - 1].size, { dy: -24, align: "right", color: ink.theory });
          }
        },
      }),
    ];
  },
  readouts: ({ change }, { rule }, t) => {
    const k = levelOf(t);
    const unit = rule === "street" ? " m" : " deer";
    return [
      { label: "Largest change at the last halving", value: k ? num(change[k - 1].path, 0) + unit : "not yet", ink: "random" },
      ...(rule === "street"
        ? [
            { label: "Largest change of the distance", value: k ? num(change[k - 1].size, 1) + unit : "not yet", ink: "theory" as const },
            { label: "Time on the same side as before", value: k ? pct(change[k - 1].same, 0) : "not yet" },
          ]
        : []),
    ];
  },
  legend: ({ rule }) => [
    { mark: "line", ink: "random", label: "Path with this many steps" },
    { mark: "line", ink: "ink", label: "Path with half as many" },
    { mark: "dash", ink: "theory", label: rule === "street" ? "Exact distance from the door, on both sides" : "Exact solution" },
  ],
});

const GRID = 400;
const CROWD = 300;

/** A rule whose push and luck grow too fast: paths reach infinity in finite time. */
const leaves = scene<{ start: number; years: string; seed: number }, { runs: { b: Float64Array; hit: number }[]; out: Float64Array }>({
  title: "A path that leaves the page",
  description:
    "On the left, Brownian paths wander, and a dashed line stands at the height one divided by the starting value. On the right are the solutions of an equation whose push grows like the cube and whose luck grows like the square of the value, on a logarithmic scale. Whenever a Brownian path touches its line, the solution on the right shoots up to infinity and ends. Counters show how many of three hundred paths have gone, next to the exact chance.",
  initial: { start: 1, years: "1", seed: 2 },
  seconds: 9,
  controls: [
    { slider: "start", label: "Start", min: 0.4, max: 2, step: 0.1, text: (v) => num(v, 1) },
    {
      choice: "years",
      label: "Time shown",
      options: [
        { value: "1", label: "1 year" },
        { value: "4", label: "4 years" },
        { value: "16", label: "16 years" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A quantity starts at 1. Its push is the cube and its luck is the square of its present value. At the start both are 1, which looks harmless. How many of 100 paths have reached infinity before one year is over?",
        min: 0,
        max: 100,
        start: 0,
        truth: 32,
        format: int,
        why: "The higher the path, the harder it is pushed. For this equation the chance can be worked out: it is the chance that a Brownian path reaches 1 within the year, 31.7%.",
      },
      caption: "Each touch of the dashed line on the left is an **explosion** on the right. Before it, nothing looks unusual.",
    },
    {
      from: 0,
      to: 1,
      params: { start: 0.5 },
      predict: {
        question: "Start at 0.5 in place of 1. How many of 100 paths explode within a year?",
        options: ["About 32 again", "About 16", "About 5"],
        answer: 2,
        reveal: "The noise must now reach 2 and not 1. That is two standard deviations, and the chance is 4.6%.",
      },
      caption: "Push and luck are now 0.125 and 0.25. A few paths still leave. A small simulation can miss them altogether.",
    },
    { from: 0, to: 1, params: { start: 1, years: "16" }, caption: "Wait 16 years, and 80 of 100 paths are gone. In the end all of them go: with probability 1, a Brownian path reaches every level some day." },
  ],
  time: { name: "Years", text: (t, _, { years }) => `${num(t * Number(years), 2)} years` },
  world: ({ start, years, seed }) => {
    const runs = untilLevel(1 / start, Number(years), CROWD, GRID, seed);
    const out = new Float64Array(GRID + 1);
    for (const { hit } of runs) for (let i = hit; i <= GRID; i++) out[i] += 1 / CROWD;
    return { runs, out };
  },
  panels: ({ runs }, { start, years }) => {
    const T = Number(years);
    const times = range(0, T, GRID);
    const shown = runs.slice(0, 40);
    const x = { min: 0, max: T, ticks: [0, T / 2, T], label: "Years", format: (v: number) => num(v, v % 1 ? 1 : 0) };
    const level = 1 / start;
    const low = -2.6 * Math.sqrt(T);
    return [
      chart({
        id: "noise",
        label: "Forty Brownian paths and the level at which the solution explodes",
        height: 330,
        span: 5,
        scrub: true,
        margin: { left: 34 },
        x,
        y: { min: low, max: Math.max(level * 1.15, 1.4 * Math.sqrt(T)), label: "The noise B", format: (v) => num(v, 0) },
        reveal: true,
        still: (p, ink) => {
          for (const { b, hit } of shown) p.line(times, b, { color: ink.random, width: hit <= GRID ? 1.75 : 1, alpha: hit <= GRID ? 0.85 : 0.3, count: Math.min(hit, GRID) + 1 });
        },
        draw: (p, _, ink) => p.rule("y", level, { color: ink.theory, width: 2 }),
        over: (p, t, ink) => {
          for (const { hit } of shown) if (hit <= t * GRID) p.dot(times[hit], level, ink.random, 3.5);
          p.note(`1 / start = ${num(level, 1)}`, 0, level, { dx: 5, dy: -7, color: ink.theory });
        },
      }),
      chart({
        id: "solution",
        label: "The forty solutions, on a logarithmic scale",
        height: 330,
        span: 7,
        scrub: true,
        margin: { left: 50 },
        x,
        y: { min: 0.05, max: 1000, log: true, ticks: [0.1, 1, 10, 100, 1000], format: (v) => num(v, v < 1 ? 1 : 0), label: "The solution X, log scale" },
        reveal: true,
        still: (p, ink) => {
          for (const { b, hit } of shown) {
            const n = Math.min(hit, GRID + 1);
            const ys = Array.from({ length: n }, (_, i) => 1 / Math.max(level - b[i], 1e-4));
            const xs = Array.from(times.slice(0, n));
            if (hit <= GRID) {
              xs.push(times[hit]);
              ys.push(2000);
            }
            p.line(xs, ys, { color: ink.random, width: hit <= GRID ? 1.75 : 1, alpha: hit <= GRID ? 0.85 : 0.3 });
          }
        },
      }),
    ];
  },
  readouts: ({ out }, { start, years }, t) => [
    { label: "Exploded, of 300 paths", value: pct(out[Math.round(t * GRID)], 1), theory: pct(gone(start, t * Number(years)), 1), ink: "random" },
    { label: "Push at the start", value: num(start ** 3, 2), ink: "drift" },
    { label: "Luck at the start", value: num(start ** 2, 2), ink: "random" },
  ],
  legend: [
    { mark: "line", ink: "random", label: "Noise, and the solution made from it (strong: explodes)" },
    { mark: "dash", ink: "theory", label: "Level at which the solution is infinite" },
  ],
});

export const scenes = { "herd-follows-a-rule": herd, "same-noise-finer-steps": finer, "path-leaves-the-page": leaves };
