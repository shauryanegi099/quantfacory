import { chart, ease, phase, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { averageMiss, best, COUNTS, crowd, follow, miss, race, reports, spent, START, truth, VOL, YEARS, type Crowd, type Race } from "./maths";

const LAST = COUNTS.length - 1;
/** which number of steps is shown, and how far its own time has run */
const stage = (t: number) => {
  const at = t * (LAST + 1);
  const k = Math.min(Math.floor(at), LAST);
  return { k, f: at - k };
};
const sizes = (v: number) => (v >= 1 ? int(v) : String(v));

/** The signature scene: one noise, three paths, and the misses on log axes. */
const copies = scene<{ milstein: boolean; vol: number; seed: number }, Race>({
  title: "Three copies of one path",
  description:
    "On the left, one random path of a fund over three years is drawn as an exact curve. A second path follows Euler's rule with the same luck but in few long steps, and it ends somewhere else. A third path, Milstein's, can be switched on and stays closer. The picture is repeated with twice as many steps, again and again, and the copies close in on the exact path. On the right each repetition adds a dot: the typical miss over fifteen hundred paths against the number of steps, on logarithmic axes. Euler's dots fall along a gentle slope, Milstein's along a slope twice as steep.",
  initial: { milstein: false, vol: VOL, seed: 5 },
  seconds: 15,
  controls: [{ toggle: "milstein", label: "Show Milstein's copy" }, { slider: "vol", label: "Volatility", min: 0.1, max: 0.6, step: 0.05, text: (v) => `${int(100 * v)}%` }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "A program follows random paths in long steps and misses the true end by some amount. You let it take four times as many steps. By which factor does its typical miss shrink?",
        min: 1,
        max: 16,
        step: 0.5,
        start: 4,
        truth: 2,
        format: (v) => num(v, 1),
        why: "Without luck it would be about 4. With luck, the misses of the steps add up like a random walk, and the typical miss shrinks with the *root* of the step.",
      },
      caption: "Read the dots: from 4 to 16 steps the miss is about halved, and from 16 to 64 again. On log axes this is a line with slope **one half**.",
    },
    {
      from: 0,
      to: 1,
      params: { milstein: true },
      predict: {
        question: "Milstein's rule adds one small term to each step. Four times as many steps now shrink the typical miss by a factor of about:",
        options: ["2, as before", "4", "16"],
        answer: 1,
        reveal: "The added term removes the largest part of each step's miss. What is left shrinks in proportion to the step.",
      },
      caption: "Same luck, same steps, one more term. The second line falls twice as steeply: **slope one**.",
    },
    {
      from: 0,
      to: 1,
      params: { milstein: true, vol: 0.1 },
      caption: "A quiet fund. All misses are far smaller. With few steps the push causes most of Euler's miss, and the dots fall faster. Further right the slope comes back to one half: **the order is a statement about short steps.**",
    },
  ],
  time: { name: "Steps", text: (t) => `${COUNTS[stage(t).k]} steps` },
  world: ({ vol, seed }) => race(vol, seed),
  panels: ({ noise, euler, milstein }, { milstein: second, vol }) => {
    const exact = follow(noise, "exact", 256, vol);
    const paths = COUNTS.map((n) => ({ e: follow(noise, "euler", n, vol), m: follow(noise, "milstein", n, vol) }));
    let [low, high] = [START, START];
    for (const all of [exact.ys, ...paths.flatMap(({ e, m }) => [e.ys, m.ys])])
      for (const v of all) {
        low = Math.min(low, v);
        high = Math.max(high, v);
      }
    return [
      chart({
        id: "path",
        label: "One path, exact and copied",
        height: 330,
        span: 6,
        x: { min: 0, max: YEARS, ticks: [0, 1, 2, 3], label: "Years" },
        y: { min: low - 4, max: high + 8, label: "Value of the fund" },
        still: (plot, ink) => plot.line(exact.xs, exact.ys, { color: ink.theory, width: 2, alpha: 0.75 }),
        draw: (plot, t, ink) => {
          const { k, f } = stage(t);
          const n = COUNTS[k];
          const count = Math.max(2, Math.ceil(phase(f, 0, 0.6) * n) + 1);
          const { e, m } = paths[k];
          plot.line(e.xs, e.ys, { color: ink.random, width: 2.5, count });
          if (second) plot.line(m.xs, m.ys, { color: ink.drift, width: 2.5, dash: [7, 4], count });
          if (n <= 16)
            for (let i = 0; i < count; i++) {
              plot.dot(e.xs[i], e.ys[i], ink.random, 3.5);
              if (second) plot.dot(m.xs[i], m.ys[i], ink.drift, 3.5);
            }
        },
      }),
      chart({
        id: "misses",
        label: "Typical miss at the end against the number of steps, both on log scales",
        height: 330,
        span: 6,
        x: { min: 1.7, max: 300, log: true, ticks: [2, 4, 16, 64, 256], label: "Number of steps", format: int },
        y: { min: 0.005, max: 50, log: true, ticks: [0.01, 0.1, 1, 10], label: "Typical miss of one path", format: sizes },
        draw: (plot, t, ink) => {
          const { k, f } = stage(t);
          const seen = f > 0.65 ? k : k - 1;
          if (seen >= 0) {
            const to = COUNTS[seen] * 1.0001;
            const line = (s: "euler" | "milstein") => (n: number) => miss(s, n, vol);
            plot.curve(line("euler"), { from: 2, to, color: ink.theory, width: 1.8 });
            if (second) plot.curve(line("milstein"), { from: 2, to, color: ink.theory, width: 1.8 });
          }
          for (let i = 0; i <= seen; i++) {
            plot.dot(COUNTS[i], euler[i], ink.random, 5.5);
            if (second) plot.dot(COUNTS[i], milstein[i], ink.drift, 5.5);
          }
        },
      }),
    ];
  },
  readouts: ({ euler, milstein }, { milstein: second, vol }, t) => {
    const { k, f } = stage(t);
    const n = COUNTS[k];
    const ready = f > 0.65;
    return [
      { label: "Euler: typical miss", value: ready ? num(euler[k], 2) : "not yet", theory: ready ? num(miss("euler", n, vol), 2) : undefined, ink: "random" },
      { label: "Milstein: typical miss", value: !second ? "not shown" : ready ? num(milstein[k], 3) : "not yet", theory: second && ready ? num(miss("milstein", n, vol), 3) : undefined, ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Exact" },
    { mark: "line", ink: "random", label: "Euler" },
    { mark: "dash", ink: "drift", label: "Milstein" },
  ],
});

/** Each path wrong, the average right. */
const crowds = scene<{ coins: boolean; seed: number }, Crowd & { typical: number[] }>({
  title: "The copy and the crowd",
  description:
    "On the left each dot is one path. Its horizontal place is the true end of the path, and its height is the end that Euler's rule gives. With two long steps the dots form a wide cloud around the diagonal. With more steps they gather on it. On the right two errors are drawn against the number of steps: the typical miss of one path, and the miss of the average over all paths, which is much smaller and falls more steeply. When the luck of Euler's rule is replaced by coin flips, the dots no longer have anything to do with the diagonal, however many steps are taken. The miss of the average stays exactly the same.",
  initial: { coins: false, seed: 9 },
  seconds: 13,
  controls: [{ toggle: "coins", label: "Coin flips in place of the true luck" }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      caption: "A dot on the diagonal is a perfect copy. More steps pull the dots towards it, slowly. The blue line on the right is the miss of the *average*. It is far lower, and it falls faster.",
    },
    {
      from: 0,
      to: 1,
      params: { coins: true },
      predict: {
        question:
          "Now Euler's rule ignores the true luck. In each step it flips a coin of its own: one standard deviation up, or one down. What becomes of the two errors?",
        options: ["Both stay large, however many steps", "The copies are useless, but the average is as good as before", "Both shrink as before"],
        answer: 1,
        reveal: "No dot knows its true end any more. But the average needs only the right mean and variance in each step, and a coin of the right size has both.",
      },
      caption: "Every single copy is wrong, and the crowd is right. **For a price one needs the crowd.** For a hedge along one path one needs the copy.",
    },
    {
      from: 0.5,
      to: 1,
      params: { coins: true },
      caption: "Even the *shape* of the crowd comes out: with many steps the heights spread like the true ends do. Only the pairing is lost.",
    },
  ],
  time: { name: "Steps", text: (t) => `${COUNTS[stage(t).k]} steps` },
  world: ({ coins, seed }) => {
    const all = crowd(coins, seed);
    const typical = all.ends.map((e) => Math.sqrt(e.reduce((s, v, i) => s + (v - all.exact[i]) ** 2, 0) / e.length));
    return { ...all, typical };
  },
  panels: ({ exact, ends, typical }) => [
    chart({
      id: "pairs",
      label: "True end and copied end of 500 paths",
      height: 340,
      span: 6,
      x: { min: 0, max: 360, ticks: [0, 100, 200, 300], label: "True end of the path" },
      y: { min: 0, max: 360, ticks: [0, 100, 200, 300], label: "End of the copy" },
      still: (plot, ink) => plot.line([0, 360], [0, 360], { color: ink.theory, width: 2 }),
      draw: (plot, t, ink) => {
        const { k, f } = stage(t);
        const move = k ? ease(phase(f, 0, 0.35)) : 1;
        for (let i = 0; i < 500; i++) {
          const from = ends[Math.max(k - 1, 0)][i];
          plot.dot(exact[i], from + move * (ends[k][i] - from), ink.random, 2.3);
        }
      },
    }),
    chart({
      id: "errors",
      label: "The two errors against the number of steps, both on log scales",
      height: 340,
      span: 6,
      x: { min: 1.7, max: 300, log: true, ticks: [2, 4, 16, 64, 256], label: "Number of steps", format: int },
      y: { min: 0.01, max: 200, log: true, ticks: [0.01, 0.1, 1, 10, 100], label: "The two errors", format: sizes },
      draw: (plot, t, ink) => {
        const { k } = stage(t);
        plot.line(COUNTS, typical, { color: ink.random, width: 2.5, count: k + 1 });
        plot.curve((n) => averageMiss(n), { from: 2, to: Math.max(COUNTS[k], 2.001), color: ink.drift, width: 2.5 });
        for (let i = 0; i <= k; i++) {
          plot.dot(COUNTS[i], typical[i], ink.random, 5);
          plot.dot(COUNTS[i], averageMiss(COUNTS[i]), ink.drift, 5);
        }
      },
    }),
  ],
  readouts: ({ typical }, _, t) => {
    const { k } = stage(t);
    return [
      { label: "Typical miss of one path", value: num(typical[k], 2), ink: "random" },
      { label: "Miss of the average, exact", value: num(averageMiss(COUNTS[k]), 2), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Perfect copy" },
    { mark: "dot", ink: "random", label: "One path, and their typical miss" },
    { mark: "line", ink: "drift", label: "Miss of the average" },
  ],
});

const TRIED = [1, 2, 4, 8, 16, 32, 64, 128, 256];
const DESKS = 40;

/** Steps against paths. */
const budget = scene<{ budget: number; seed: number }, { all: Float64Array[]; best: number }>({
  title: "Fine steps or many paths?",
  description:
    "Forty desks have to find the average temperature of a cabin after two hours by simulation. Each may use the same total number of steps. On the left, each column of dots shows the forty answers for one choice of steps per path. With one or two steps the answers agree closely with each other and are all wrong. With hundreds of steps and few paths they are right on average and scattered widely. On the right two error curves cross: the error from long steps falls, the error from few paths rises, and their sum has its lowest point in between.",
  initial: { budget: 2000, seed: 2 },
  seconds: 12,
  controls: [
    { slider: "budget", label: "Steps to spend in total", min: 500, max: 16000, step: 500, text: (v) => int(v) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "You want the average temperature of a cabin after two hours, from simulated paths. Your computer has time for 2,000 steps in total: 2 paths of 1,000 steps, or 1,000 paths of 2 steps, or anything between. How many steps per path give the smallest error?",
        min: 1,
        max: 200,
        step: 1,
        start: 100,
        truth: 22,
        format: int,
        why: "With 22 steps, 91 paths are left. Then the error from long steps is 0.07 degrees and the error from few paths is 0.10. Moving either way makes the sum larger.",
      },
      caption: "On the left the answers agree and are **all wrong**. On the right of the same chart they are right on average, and far apart from each other.",
    },
    {
      from: 0,
      to: 1,
      params: { budget: 16000 },
      predict: {
        question: "Eight times the budget, split in the best way again. By which factor does the error shrink?",
        options: ["By 8", "By the root of 8, about 2.8", "By 2"],
        answer: 2,
        reveal: "Part of the money must go into finer steps and only the rest into more paths. The error falls with the third root of the budget, and the third root of 8 is 2.",
      },
      caption: "The best number of steps doubles from 22 to 44, and the number of paths grows by a factor of four.",
    },
    {
      from: 0,
      to: 1,
      params: { budget: 500 },
      caption: "A small budget. The lowest point moves to the left: with little to spend, long steps are the better choice.",
    },
  ],
  time: { name: "Steps per path", text: (t) => (t * TRIED.length < 1 ? "1 step per path" : `1 to ${TRIED[Math.min(Math.floor(t * TRIED.length), TRIED.length - 1)]} steps per path`) },
  world: ({ budget: b, seed }) => ({ all: reports(TRIED, b, seed, DESKS), best: best(b) }),
  panels: ({ all, best: n }, { budget: b }) => {
    const upTo = (t: number) => Math.min(Math.floor(t * TRIED.length), TRIED.length - 1);
    return [
      chart({
        id: "answers",
        label: "Answers of forty desks for each choice",
        height: 330,
        span: 6,
        x: { min: 0.7, max: 360, log: true, ticks: [1, 4, 16, 64, 256], label: "Steps per path", format: int },
        y: { min: 15.5, max: 20.5, ticks: [16, 17, 18, 19, 20], label: "Reported temperature, degrees" },
        draw: (plot, t, ink) => {
          plot.rule("y", truth, { color: ink.theory, width: 2.5, dash: [] });
          for (let k = 0; k <= upTo(t); k++) for (const [i, v] of all[k].entries()) if (v > 15.5 && v < 20.5) plot.dot(TRIED[k] * 1.25 ** ((i % 5) / 2 - 1), v, ink.random, 2.6);
        },
      }),
      chart({
        id: "sum",
        label: "Two errors and their sum, both on log scales",
        height: 330,
        span: 6,
        x: { min: 0.7, max: 360, log: true, ticks: [1, 4, 16, 64, 256], label: "Steps per path", format: int },
        y: { min: 0.01, max: 4, log: true, ticks: [0.01, 0.1, 1], label: "Error, degrees", format: sizes },
        draw: (plot, t, ink) => {
          const shown = TRIED.slice(0, upTo(t) + 1);
          if (shown.length > 1) {
            const line = (key: "bias" | "luck" | "total") => shown.map((v) => spent(v, b)[key]);
            plot.line(shown, line("bias"), { color: ink.drift, width: 2.2 });
            plot.line(shown, line("luck"), { color: ink.random, width: 2.2 });
            plot.line(shown, line("total"), { color: ink.theory, width: 3.2 });
          } else plot.dot(1, spent(1, b).total, ink.theory, 5);
          if (t === 1) plot.dot(n, spent(n, b).total, ink.theory, 7);
        },
      }),
    ];
  },
  readouts: (w, { budget: b }, t) => {
    const n = TRIED[Math.min(Math.floor(t * TRIED.length), TRIED.length - 1)];
    const e = spent(n, b);
    return [
      { label: `Error from the steps, ${n} per path`, value: num(e.bias, 3), ink: "drift" },
      { label: `Error from the luck, ${int(b / n)} paths`, value: num(e.luck, 3), ink: "random" },
      { label: "Best choice", value: t === 1 ? `${w.best} steps, error ${num(spent(w.best, b).total, 3)}` : "not yet", ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Error from long steps" },
    { mark: "line", ink: "random", label: "Error from few paths" },
    { mark: "line", ink: "theory", label: "Both together, and the truth" },
  ],
});

export const scenes = { "three-copies-one-noise": copies, "copy-or-crowd": crowds, "spend-the-budget": budget };
