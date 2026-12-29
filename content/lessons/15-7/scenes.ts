import { chart, range, scene } from "@/lib/engine/scene";
import { num } from "@/lib/format";
import { gammas, left, march, quarter, sweeps, trueGamma, truth, type Way } from "./maths";

const HOURS = 24;
const clock = range(0, HOURS, 240);
const curve = Float64Array.from(clock, (h) => truth(h));

const medicineInLongSteps = scene<{ h: number; way: Way }, { x: Float64Array; y: Float64Array }>({
  title: "Medicine in long steps",
  description:
    "The body removes a medicine at a speed of 50 percent an hour of what is there. The true amount falls along a smooth curve from 100 milligrams. Somebody computes it in long steps. With the speed at the start of each step the result goes far below zero and keeps swinging. With the speed at the end it stays above zero and falls too slowly. With the average of the two it follows the curve closely for short steps, and swings around zero with shrinking swings for long ones.",
  initial: { h: 4, way: "start" },
  seconds: 7,
  controls: [
    { slider: "h", label: "Hours in one step", min: 1, max: 8, step: 1, text: (v) => num(v, 0) },
    { choice: "way", label: "The speed is taken", options: [{ value: "start", label: "at the start" }, { value: "end", label: "at the end" }, { value: "both", label: "as the average" }] },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "There are 100 mg of a medicine in the blood. The body removes it at a speed of 50% **an hour** of what is there. Somebody computes with one step of **four hours** and uses the speed at the start for the whole step. How many mg are left, by this rule?",
        min: -200,
        max: 100,
        step: 5,
        start: 15,
        truth: -100,
        format: (v) => `${num(v, 0)} mg`,
        why: "At the start the speed is 50 mg an hour. Four hours of that remove 200 mg, and only 100 were there. In truth the speed falls with the amount, and 13.5 mg are left.",
      },
      caption: "Each step goes past zero and lands as far on the other side. The rule does not know that the speed changes on the way.",
    },
    {
      from: 0,
      to: 1,
      params: { h: 6, way: "end" },
      caption: "Now the speed at the **end** of each step counts, even for steps of six hours. The amount can never go below zero. But 25 mg are left after the first step, and the truth is 5.",
    },
    {
      from: 0,
      to: 1,
      params: { h: 6, way: "both" },
      predict: {
        question: "Now the average of both speeds, again in steps of six hours. What will happen?",
        options: ["It lies between zero and the curve", "It swings around zero, and the swings get smaller", "It swings around zero, and the swings get larger"],
        answer: 1,
        reveal: "Each step multiplies the amount by $-0.2$. Nothing explodes, but a negative amount of medicine makes no sense either.",
      },
      caption: "It goes to −20 mg, then to +4. The errors die out, but not in a sensible way.",
    },
    {
      from: 0,
      to: 1,
      params: { h: 2, way: "both" },
      caption: "In steps of two hours the average is very good: 33.3 mg after the first step, and the truth is 36.8.",
    },
  ],
  time: { name: "Hour", text: (t) => `hour ${num(HOURS * t, 0)}` },
  world: ({ h, way }) => {
    const n = Math.floor(HOURS / h);
    return { x: Float64Array.from({ length: n + 1 }, (_, i) => i * h), y: Float64Array.from({ length: n + 1 }, (_, i) => 100 * left(way, h) ** i) };
  },
  panels: ({ x, y }, { h }) => [
    chart({
      id: "medicine",
      label: "Medicine in the blood, computed and true",
      height: 330,
      span: 12,
      x: { min: 0, max: HOURS, label: "Hours" },
      y: { min: -220, max: 120, label: "Medicine, mg" },
      draw: (p, t, ink) => {
        p.rule("y", 0, { color: ink.ink3, width: 1.25 });
        if (t < 0.004) return;
        p.line(clock, curve, { color: ink.theory, width: 2.5, count: Math.max(2, Math.round(240 * t) + 1) });
        const k = Math.min(x.length, Math.floor((HOURS * t) / h + 1e-9) + 1);
        const seen = y.map((v) => Math.max(-400, Math.min(400, v)));
        if (k > 1) p.line(x, seen, { color: ink.random, width: 2.5, count: k });
      },
      over: (p, t, ink) => {
        x.forEach((hour, i) => {
          if (hour <= HOURS * t + 1e-9 && Math.abs(y[i]) < 215) p.dot(hour, y[i], ink.random, 5);
        });
      },
    }),
  ],
  readouts: ({ x, y }, { h, way }, t) => {
    const k = Math.min(x.length - 1, Math.floor((HOURS * t) / h + 1e-9));
    return [
      { label: `Left after ${num(x[k], 0)} hours`, value: Math.abs(y[k]) < 1e5 ? `${num(y[k], 1)} mg` : "off the chart", theory: num(truth(x[k]), 1), ink: "random" },
      { label: "One step multiplies by", value: t < 0.004 ? "not yet" : num(left(way, h), 2), ink: "random" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Computed in steps" },
    { mark: "line", ink: "theory", label: "The truth" },
  ],
});

const LAMBDA = 20;
const waves = range(0, 1, 160);
const lambdas = range(0, LAMBDA, 200);
const bend = (x: number) => Math.sin((Math.PI * x) / 2) ** 2;
const implicitFactor = (lam: number, x: number) => 1 / (1 + 4 * lam * bend(x));
const averageFactor = (lam: number, x: number) => (1 - 2 * lam * bend(x)) / (1 + 2 * lam * bend(x));
const heat = (lam: number, x: number) => Math.exp(-lam * (Math.PI * x) ** 2);

const threeSchemesOnEveryWave = scene<{ far: number }, null>({
  title: "Long steps on every wave",
  description:
    "The time step gets longer and longer, from lambda 0 to 20. On the left the factor by which one step multiplies each wave of the grid, for the implicit scheme, for Crank-Nicolson and for the heat equation. The implicit factors stay between 0 and 1. Those of Crank-Nicolson fall towards minus 1 for short waves. On the right the factor of the shortest wave against lambda. Both schemes stay between minus 1 and 1 for every step.",
  initial: { far: 10 },
  seconds: 8,
  controls: [{ slider: "far", label: "λ at the end", min: 1, max: LAMBDA, step: 1, text: (v) => num(v, 0) }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "At $\\lambda = 10$ Crank-Nicolson multiplies the shortest wave of the grid by $-0.905$ in each step. Heat would wipe it out at once. After how many steps is it below **1%** of its first size?",
        min: 0,
        max: 100,
        step: 1,
        start: 3,
        truth: 46,
        format: (v) => num(v, 0),
        why: "$0.905^n = 0.01$ gives $n = \\ln 0.01/\\ln 0.905 = 46$. Such a long time step was chosen in order to take only 10 or 20 steps. After 10 steps 37% of the zigzag is still there, and after 20 steps 13.5%.",
      },
      caption: "The time step grows to $\\lambda = 10$, twenty times the limit of the explicit scheme. No factor leaves the band between $-1$ and $1$.",
    },
    {
      from: 0,
      to: 1,
      params: { far: 1 },
      caption: "Up to $\\lambda = 1$ no wave has a factor below $-\\frac13$. The zigzag dies within a few steps, and for long waves Crank-Nicolson is much closer to the truth than the implicit scheme.",
    },
    {
      from: 0,
      to: 1,
      params: { far: 20 },
      predict: {
        question: "The step gets longer still, up to $\\lambda = 20$. Which scheme gets rid of the shortest wave?",
        options: ["The implicit one", "Crank-Nicolson", "Neither of them"],
        answer: 0,
        reveal: "The implicit factor is $1/(1 + 4\\lambda) = 1/81$. That of Crank-Nicolson goes to $-0.95$, so the wave stays and changes its sign in every step.",
      },
      caption: "Implicit: too slow for long waves, but short ones vanish. Crank-Nicolson: right for long waves, and short ones stay.",
    },
  ],
  time: { name: "λ", text: (t, _, { far }) => `λ = ${num(far * t, 1)}` },
  world: () => null,
  panels: (_, { far }) => [
    chart({
      id: "factors",
      label: "The factor of one step, for every wave",
      height: 330,
      span: 6,
      x: { min: 0, max: 1, label: "From long waves (0) to the shortest (1)" },
      y: { min: -1.2, max: 1.2, label: "Factor of one step" },
      draw: (p, t, ink) => {
        const lam = far * t;
        p.rule("y", 1, { color: ink.ink3, width: 1.25 });
        p.rule("y", -1, { color: ink.ink3, width: 1.25 });
        p.line(waves, waves.map((x) => heat(lam, x)), { color: ink.theory, width: 2.5 });
        p.line(waves, waves.map((x) => implicitFactor(lam, x)), { color: ink.drift, width: 2.5 });
        p.line(waves, waves.map((x) => averageFactor(lam, x)), { color: ink.random, width: 3 });
      },
    }),
    chart({
      id: "shortest",
      label: "The factor of the shortest wave against lambda",
      height: 330,
      span: 6,
      x: { min: 0, max: far, label: "λ, the length of the time step" },
      y: { min: -1.2, max: 1.2, label: "Factor of the shortest wave" },
      draw: (p, t, ink) => {
        const at = lambdas.map((l) => (l * far) / LAMBDA);
        const count = Math.max(2, Math.round(200 * t) + 1);
        p.rule("y", 1, { color: ink.ink3, width: 1.25 });
        p.rule("y", -1, { color: ink.ink3, width: 1.25 });
        p.line(at, at.map((l) => heat(l, 1)), { color: ink.theory, width: 2.5, count });
        p.line(at, at.map((l) => implicitFactor(l, 1)), { color: ink.drift, width: 2.5, count });
        p.line(at, at.map((l) => averageFactor(l, 1)), { color: ink.random, width: 3, count });
      },
      over: (p, t, ink) => {
        p.dot(far * t, implicitFactor(far * t, 1), ink.drift, 5);
        p.dot(far * t, averageFactor(far * t, 1), ink.random, 6);
      },
    }),
  ],
  readouts: (_, { far }, t) => [
    { label: "Shortest wave, implicit", value: num(implicitFactor(far * t, 1), 3), theory: num(heat(far * t, 1), 3), ink: "drift" },
    { label: "Shortest wave, Crank-Nicolson", value: num(averageFactor(far * t, 1), 3), theory: num(heat(far * t, 1), 3), ink: "random" },
  ],
  legend: [
    { mark: "line", ink: "random", label: "Crank-Nicolson" },
    { mark: "line", ink: "drift", label: "Implicit" },
    { mark: "line", ink: "theory", label: "What the heat equation does" },
  ],
});

type Start = "0" | "2" | "4";
type March = ReturnType<typeof march>;

const theKinkThatStays = scene<{ steps: number; start: Start }, { run: March; bends: Float64Array[]; from: number; to: number }>({
  title: "The kink that stays",
  description:
    "A European put, computed back from expiry by Crank-Nicolson with few time steps. On the left its value near the strike. The curve looks right. On the right its gamma from the same numbers. It jumps up and down from node to node around the strike and swings with every step, far away from the true gamma. With four implicit half steps at the start the zigzag is gone, and gamma follows the truth.",
  initial: { steps: 20, start: "0" },
  seconds: 8,
  controls: [
    { slider: "steps", label: "Time steps", min: 10, max: 200, step: 10, text: (v) => num(v, 0) },
    { choice: "start", label: "Implicit half steps first", options: [{ value: "0", label: "none" }, { value: "2", label: "2" }, { value: "4", label: "4" }] },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      predict: {
        question: "Crank-Nicolson takes 20 steps from expiry to today, with $\\lambda = 10$. At the end the price at 100 is wrong by 1.5 cents. What will gamma be like?",
        options: ["Wrong by a few per cent as well", "More than three times too large at the strike, and negative next to it", "Exact, because gamma has no kink"],
        answer: 1,
        reveal: "At the end gamma is 0.064 at the strike, −0.015 at the next node, and in truth 0.019 and 0.018. A small zigzag in the price is a large one in the bend.",
      },
      caption: "The payoff has a kink, so it holds much of the shortest wave. Crank-Nicolson keeps it and turns it over in each step.",
    },
    {
      from: 0,
      to: 1,
      params: { start: "4" },
      caption: "The first two steps are cut into four halves, and these are implicit. The zigzag is gone at once, and Crank-Nicolson does the rest.",
    },
    {
      from: 0,
      to: 1,
      params: { steps: 200, start: "0" },
      caption: "Or take 200 steps, so that $\\lambda = 1$. Then Crank-Nicolson needs no help, for ten times the work.",
    },
  ],
  time: { name: "Time left", text: (t) => `${num(12 * t, 1)} months` },
  world: ({ steps, start }) => {
    const run = march({ steps, start: Number(start) });
    const [from, to] = [run.S.findIndex((s) => s > 84), run.S.findIndex((s) => s > 118)];
    return { run, bends: run.values.map((V) => gammas(run.S, V).slice(from, to)), from, to };
  },
  panels: ({ run, bends, from, to }) => {
    const S = run.S.slice(from, to);
    const at = (t: number) => {
      let k = 0;
      while (k + 1 < run.times.length && run.times[k + 1] <= t + 1e-9) k++;
      return k;
    };
    return [
      chart({
        id: "value",
        label: "Value of the put near the strike",
        height: 330,
        span: 6,
        x: { min: 84, max: 118, label: "Share price" },
        y: { min: 0, max: 18, label: "Value of the put" },
        draw: (p, t, ink) => {
          p.line(S, run.pays.slice(from, to), { color: ink.ink3, width: 1.5 });
          const k = at(t);
          if (k) p.line(S, run.values[k].slice(from, to), { color: ink.random, width: 2.5 });
        },
      }),
      chart({
        id: "gamma",
        label: "Gamma from the same values, and the true one",
        height: 330,
        span: 6,
        x: { min: 84, max: 118, label: "Share price" },
        y: { min: -0.1, max: 0.2, label: "Gamma" },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1.25 });
          const k = at(t);
          if (!k) return;
          p.line(S, bends[k].map((g) => Math.max(-0.2, Math.min(0.3, g))), { color: ink.random, width: 2 });
          p.line(S, S.map((s) => trueGamma(s, run.times[k])), { color: ink.theory, width: 2.5 });
        },
      }),
    ];
  },
  readouts: ({ run, bends, from }, _, t) => {
    let k = 0;
    while (k + 1 < run.times.length && run.times[k + 1] <= t + 1e-9) k++;
    const J = (run.S.length - 1) / 2;
    if (!k) return [{ label: "Price at 100", value: "not yet" }, { label: "Gamma at 100", value: "not yet" }, { label: "Gamma one node higher", value: "not yet" }];
    return [
      { label: "Price at 100", value: num(run.values[k][J], 2), ink: "random" },
      { label: "Gamma at 100", value: num(bends[k][J - from], 3), theory: num(trueGamma(100, run.times[k]), 3), ink: "random" },
      { label: "Gamma one node higher", value: num(bends[k][J + 1 - from], 3), theory: num(trueGamma(run.S[J + 1], run.times[k]), 3), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Computed on the grid" },
    { mark: "line", ink: "theory", label: "True gamma" },
    { mark: "line", ink: "ink3", label: "The payoff" },
  ],
});

const MOST = 80;
/** The first sweeps change most, so they get more of the time. */
const count = (t: number) => Math.round(MOST * t * t);

const sweepByNode = scene<{ omega: number }, { q: ReturnType<typeof quarter>; stages: Float64Array[]; enough: number; from: number; to: number }>({
  title: "Sweep by sweep to the right value",
  description:
    "One implicit time step of a quarter of a year for an American put. The projected sweeps start from the payoff and rise, sweep by sweep, to the solution that respects the payoff at every node. A second curve solves the step without the right to exercise and takes the larger of value and payoff afterwards. It stays too low near the exercise line, by up to a quarter.",
  initial: { omega: 1.6 },
  seconds: 8,
  controls: [{ slider: "omega", label: "ω, how far each node goes", min: 1, max: 1.9, step: 0.1, text: (v) => num(v, 1) }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Each sweep solves the equation of one node after the other and never goes below the payoff. With $\\omega = 1$ it takes 71 sweeps until all nodes are right to 0.001. How many are needed if each node goes **1.6 times** as far?",
        min: 1,
        max: 150,
        step: 1,
        start: 44,
        truth: 13,
        format: (v) => num(v, 0),
        why: "The errors of neighbours have the same sign, so each node alone corrects too little. Going too far on purpose makes up for that. With 1.9 it is too much of a good thing: 57 sweeps.",
      },
      caption: "The sweeps start at the payoff. On the right you see what is still missing. After 13 sweeps it is below 0.001 everywhere.",
    },
    {
      from: 0,
      to: 1,
      params: { omega: 1 },
      caption: "With $\\omega = 1$ the same solution comes in small steps. News from the kink travels slowly to the nodes farther away.",
    },
    {
      from: 1,
      to: 1,
      params: { omega: 1.6 },
      predict: {
        question: "The grey curve solves the step as if the put were European, and takes the larger of value and payoff afterwards. Why is it too low?",
        options: ["It uses a wrong payoff", "Within the step nobody could exercise", "Rounding errors"],
        answer: 1,
        reveal: "It prices an option that can be used only at the end of the step. The right to use it earlier is worth up to 0.25 here, close to the exercise line.",
      },
      caption: "The gap is largest near the exercise line and still 0.07 at the strike.",
    },
  ],
  time: { name: "Sweep", text: (t) => `sweep ${count(t)}` },
  world: ({ omega }) => {
    const q = quarter();
    const { stages, enough } = sweeps(omega, MOST, q);
    return { q, stages, enough, from: q.S.findIndex((s) => s > 78), to: q.S.findIndex((s) => s > 114) };
  },
  panels: ({ q, stages, from, to }) => [
    chart({
      id: "value",
      label: "Value less payoff if exercised now, near the strike",
      height: 330,
      span: 6,
      x: { min: 78, max: 114, label: "Share price" },
      y: { min: -0.2, max: 3.2, label: "Value less payoff" },
      draw: (p, t, ink) => {
        const less = (v: Float64Array) => v.map((x, j) => x - q.pays[j]).slice(from, to);
        const S = q.S.slice(from, to);
        p.rule("y", 0, { color: ink.ink3, width: 1.25 });
        const k = count(t);
        if (!k) return;
        p.line(S, less(q.after), { color: ink.ink3, width: 2 });
        p.line(S, less(q.inside), { color: ink.theory, width: 2.5 });
        p.line(S, less(stages[k]), { color: ink.random, width: 2.5 });
      },
    }),
    chart({
      id: "missing",
      label: "How much is still missing at each node",
      height: 330,
      span: 6,
      x: { min: 78, max: 114, label: "Share price" },
      y: { min: -0.1, max: 0.5, label: "Still missing" },
      draw: (p, t, ink) => {
        const short = (v: Float64Array) => v.map((x, j) => Math.max(-0.3, Math.min(1, q.inside[j] - x))).slice(from, to);
        const S = q.S.slice(from, to);
        p.rule("y", 0, { color: ink.theory, width: 2 });
        const k = count(t);
        if (!k) return;
        p.line(S, short(q.after), { color: ink.ink3, width: 2 });
        p.line(S, short(stages[k]), { color: ink.random, width: 2.5 });
      },
    }),
  ],
  readouts: ({ q, stages, enough }, _, t) => {
    const k = count(t);
    return [
      { label: "Value at 100", value: num(stages[k][q.J], 3), theory: k ? num(q.inside[q.J], 3) : undefined, ink: "random" },
      { label: "Sweeps until all nodes are right to 0.001", value: k >= enough ? num(enough, 0) : "not yet", ink: "random" },
      { label: "Maximum afterwards, at 100", value: k ? num(q.after[q.J], 3) : "not yet" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "After this many sweeps" },
    { mark: "line", ink: "theory", label: "The solution of the step" },
    { mark: "line", ink: "ink3", label: "Maximum taken after the step" },
  ],
});

export const scenes = {
  "medicine-in-long-steps": medicineInLongSteps,
  "three-schemes-on-every-wave": threeSchemesOnEveryWave,
  "the-kink-that-stays": theKinkThatStays,
  "sweep-by-node": sweepByNode,
};
