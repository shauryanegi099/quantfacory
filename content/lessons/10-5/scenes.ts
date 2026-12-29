import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng, mixSeed } from "@/lib/quant/rng";
import { american } from "@/lib/quant/trees";
import { BASE, fixedLevel, type Kind, lattice, payoff, toTheEnd, tree } from "./maths";

const { K, sigma, T } = BASE;
const STEPS = 4;
/** The earliest time whose nodes are already filled in. */
const column = (t: number) => STEPS - Math.round(t * STEPS);

const nowOrLater = scene<{ kind: string; rate: number }, { nodes: ReturnType<typeof tree>; waiting: number }>({
  title: "Use it now, or wait?",
  description:
    "A tree of share prices with four steps. The values are filled in from the last day back to today. At each node two numbers are compared: what the option pays if you use it now, and what it is worth to wait. The larger one is the value. Nodes where using it now wins are orange, and nodes where waiting wins are blue. For the put, three nodes at low prices turn orange before the last day. For the call, none does.",
  initial: { kind: "put", rate: 5 },
  seconds: 8,
  controls: [
    { choice: "kind", label: "The right to", options: [{ value: "put", label: "sell at 100 (put)" }, { value: "call", label: "buy at 100 (call)" }] },
    { slider: "rate", label: "Interest rate, a year", min: 0, max: 12, step: 1, text: (v) => `${v}%` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      predict: {
        question: "You hold the right to sell a share at 100 at any time this year. When can it be better to use it before the last day?",
        options: ["Never, waiting keeps all chances", "When the share has fallen far", "When the share has just begun to fall"],
        answer: 1,
        reveal: "Far below 100 there is little left to hope for, and the 100 you receive earns interest from today on.",
      },
      caption: "At each orange node, using the put now pays more than waiting. At 81.87 it pays 18.13, and waiting is worth only 16.88.",
    },
    {
      from: 0,
      to: 1,
      params: { kind: "call" },
      predict: {
        question: "Now the right to **buy** at 100. How many nodes before the last day turn orange?",
        options: ["The ones where the share has risen far", "All where the call pays something", "None"],
        answer: 2,
        reveal: "Waiting wins everywhere. You pay the 100 later, it earns interest in the meantime, and you keep the right to say no.",
      },
      caption: "Before the last day there is no orange node. The right to use the call early is worth nothing, and the price is that of the European call, 9.97.",
    },
    {
      from: 0,
      to: 1,
      params: { kind: "put", rate: 0 },
      caption: "The put again, without interest. Now getting 100 early has no advantage, and no node before the last day is orange. **It is the interest that makes early use worthwhile.**",
    },
  ],
  time: { name: "Filled in back to", text: (t) => (column(t) ? `step ${column(t)}` : "today") },
  world: ({ kind, rate }) => ({ nodes: tree(kind as Kind, STEPS, rate / 100), waiting: tree(kind as Kind, STEPS, rate / 100, false)[0][0].V }),
  panels: ({ nodes }) => [
    chart({
      id: "tree",
      label: "Share prices and option values at every node",
      height: 400,
      span: 12,
      x: { min: -0.25, max: STEPS + 0.35, ticks: [0, 1, 2, 3, 4], format: (v) => (v ? `step ${v}` : "today") },
      y: { min: 61, max: 170, log: true, ticks: [70, 80, 100, 120, 150], format: int, label: "Share price" },
      draw: (p, _, ink) => {
        for (let k = 0; k < STEPS; k++) nodes[k].forEach((a, j) => [0, 1].forEach((up) => p.line([k, k + 1], [a.S, nodes[k + 1][j + up].S], { color: ink.ink3, width: 1.2, alpha: 0.5 })));
      },
      over: (p, t, ink) => {
        const from = column(t);
        nodes.forEach((row, k) =>
          row.forEach((a) => {
            if (k < from) return p.dot(k, a.S, ink.line, 5);
            p.dot(k, a.S, a.use ? ink.random : ink.drift, 8);
            p.note(num(a.V, 2), k, a.S, { dy: -14, align: "center", color: a.use ? ink.random : ink.drift });
          }),
        );
      },
    }),
  ],
  readouts: ({ nodes, waiting }, _, t) => {
    const from = column(t);
    const early = nodes.slice(from, STEPS).flat().filter((a) => a.use).length;
    return [
      { label: "Value today", value: from ? "not yet known" : num(nodes[0][0].V, 2), ink: "drift" },
      { label: "Value if you must wait to the end", value: num(waiting, 2), ink: "theory" },
      { label: "Nodes before the last day where using it wins", value: int(early), ink: "random" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Use it now" },
    { mark: "dot", ink: "drift", label: "Wait, or worth nothing at the end" },
  ],
});

const leftAt = (t: number) => T * t;

const payoffOrWait = scene<{ kind: string; rate: number }, { lines: null }>({
  title: "The payoff now against a promise for later",
  description:
    "Two curves against the share price: what the option pays if it is used now, and what it is worth if its owner has to wait until the last day. The time left grows from nothing to one year, and the second curve moves away from the first. For the call it always lies above. For the put it lies below the payoff at low share prices, and the gap is shaded. There the right to use the put early is worth money.",
  initial: { kind: "call", rate: 5 },
  seconds: 8,
  controls: [
    { choice: "kind", label: "The right to", options: [{ value: "call", label: "buy at 100 (call)" }, { value: "put", label: "sell at 100 (put)" }] },
    { slider: "rate", label: "Interest rate, a year", min: 0, max: 12, step: 1, text: (v) => `${v}%` },
  ],
  steps: [
    { from: 0, to: 1, caption: "The call, first on its last day, then with more and more time left. The value of waiting (blue) is **always** above what the call pays now. Using it early throws the difference away." },
    {
      from: 0,
      to: 1,
      params: { kind: "put" },
      predict: {
        question: "Now the put. The share stands at 60, so the put pays 40 today. You must wait a year. Is this right worth more or less than 40?",
        options: ["More, because the share can fall further", "Exactly 40", "Less, although the share can fall further"],
        answer: 2,
        reveal: "About 35. You receive the 100 a year late, and that costs 4.88 of interest. The hope for more is worth very little here.",
      },
      caption: "At low prices the blue curve lies **below** the payoff. In the shaded part, waiting for the last day is worth less than using the put today.",
    },
    { from: 0, to: 1, params: { kind: "put", rate: 0 }, caption: "Without interest the shaded part is gone. A put, too, is then never better used early." },
  ],
  time: { name: "Time left", text: (t) => `${num(12 * leftAt(t), 1)} months` },
  world: () => ({ lines: null }),
  panels: (_, { kind, rate }) => [
    chart({
      id: "values",
      label: "Payoff now and value of waiting to the end, against the share price",
      height: 360,
      span: 12,
      x: { min: 50, max: 150, label: "Share price" },
      y: { min: 0, max: 56, label: "Value" },
      draw: (p, t, ink) => {
        const S = range(50, 150, 200);
        const pay = S.map((s) => payoff(kind as Kind, s));
        const wait = S.map((s) => toTheEnd(kind as Kind, s, leftAt(t), rate / 100));
        p.band(S, wait.map((w, i) => Math.min(w, pay[i])), pay, ink.random, 0.4);
        p.line(S, pay, { color: ink.theory, width: 2.5 });
        p.line(S, wait, { color: ink.drift, width: 3 });
      },
    }),
  ],
  readouts: (_, { kind, rate }, t) => {
    const S = kind === "call" ? 140 : 60;
    const [now, later] = [payoff(kind as Kind, S), toTheEnd(kind as Kind, S, leftAt(t), rate / 100)];
    return [
      { label: `Share at ${S}: pays now`, value: num(now, 2), ink: "theory" },
      { label: `Share at ${S}: worth of waiting to the end`, value: num(later, 2), ink: "drift" },
      { label: "Waiting is better by", value: num(later - now, 2) },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "What it pays now" },
    { mark: "line", ink: "drift", label: "What waiting until the last day is worth" },
    { mark: "band", ink: "random", label: "Waiting loses" },
  ],
});

const PATHS = 40;
const GRID = 200;
const LEVELS = range(60, 100, 40);
let kept: { boundary: Float64Array; values: Float64Array; best: number; end: number } | undefined;
/** Boundary, value of every fixed level, best value and value without early use. Worked out once. */
const rules = () => {
  if (!kept) {
    const { boundary } = lattice({ n: GRID });
    kept = { boundary, values: LEVELS.map((l) => fixedLevel(l)), best: american({ ...BASE, kind: "put" }), end: toTheEnd("put", BASE.S, T) };
  }
  return kept;
};

const whereToStop = scene<{ rule: string; level: number; seed: number }, { paths: Float64Array[]; stops: number[] } & ReturnType<typeof rules>>({
  title: "Where to stop",
  description:
    "On the left, forty paths of the share over one year, and a line that says when to use the put. Each path runs until it touches the line, and a dot marks the place. The best line starts near 81, rises slowly, and shoots up to 100 at the end. On the right, the value of simple rules that use one fixed level all year. The best of them comes close to the value of the curved line, and rules that act too soon are worth much less.",
  initial: { rule: "best", level: 95, seed: 2 },
  seconds: 10,
  controls: [
    { choice: "rule", label: "Use the put when the share touches", options: [{ value: "best", label: "the best line" }, { value: "level", label: "a fixed level" }] },
    { slider: "level", label: "Fixed level", min: 60, max: 100, step: 1, text: (v) => num(v, 0), when: (p) => p.rule === "level" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Your put lets you sell at 100, on any day of the coming year. The interest rate is 5% and the volatility 20%. How low must the share be **today** for you to use the put at once?",
        min: 50,
        max: 100,
        start: 95,
        truth: 81,
        format: (v) => num(v, 0),
        why: "Above that, the chance of a further fall, protected against a rise, is worth more than the interest on 100.",
      },
      caption: "The best line rises as time runs out: the less can still happen, the sooner you take the money. In the last days it shoots up to 100.",
    },
    {
      from: 0,
      to: 1,
      params: { rule: "level", level: 95 },
      caption: "\"Take the money as soon as the put pays 5.\" 27 of the 40 paths stop, most of them in the first three months. This rule is worth 3.81. Never using the put early would be worth 5.57.",
    },
    {
      from: 0,
      to: 1,
      params: { rule: "level", level: 84 },
      caption: "The best fixed level, 84, is worth 6.04. The curved line is worth 6.09. **The top is flat: being roughly right is cheap, and acting too soon is expensive.**",
    },
  ],
  time: { name: "Time", text: (t) => `month ${num(12 * t, 1)}` },
  world: ({ rule, level, seed }) => {
    const known = rules();
    const stops: number[] = [];
    const paths = Array.from({ length: PATHS }, (_, i) => {
      const rng = createRng(mixSeed(seed, i));
      const S = new Float64Array(GRID + 1).fill(BASE.S);
      const dt = T / GRID;
      for (let k = 1; k <= GRID; k++) S[k] = S[k - 1] * Math.exp((BASE.r - sigma ** 2 / 2) * dt + sigma * Math.sqrt(dt) * rng.normal());
      const hit = S.findIndex((s, k) => k < GRID && s <= (rule === "best" ? known.boundary[k] : level));
      stops.push(hit < 0 ? GRID : hit);
      return S;
    });
    return { paths, stops, ...known };
  },
  panels: ({ paths, stops, boundary, values, best, end }, { rule, level }) => {
    const months = range(0, 12, GRID);
    return [
      chart({
        id: "paths",
        label: "Paths of the share, and the line at which the put is used",
        height: 350,
        span: 7,
        scrub: true,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months" },
        y: { min: 60, max: 150, label: "Share price" },
        draw: (p, t, ink) => {
          const now = Math.round(t * GRID);
          paths.forEach((S, i) => p.line(months, S, { color: ink.random, width: 1.2, alpha: 0.4, count: Math.min(now, stops[i]) + 1 }));
          p.rule("y", K, { color: ink.ink3, width: 1 });
          p.line(months, rule === "best" ? boundary : months.map(() => level), { color: ink.theory, width: 3 });
          paths.forEach((S, i) => {
            if (stops[i] < GRID && stops[i] <= now) p.dot(months[stops[i]], S[stops[i]], ink.random, 4);
          });
        },
      }),
      chart({
        id: "rules",
        label: "Value of the put for each fixed level",
        height: 350,
        span: 5,
        x: { min: 60, max: 100, label: "Fixed level at which the put is used" },
        y: { min: 0, max: 7, label: "Value today" },
        draw: (p, _, ink) => {
          p.rule("y", end, { color: ink.ink3, width: 1.5 });
          p.rule("y", best, { color: ink.theory, width: 2, dash: [] });
          p.line(LEVELS, values, { color: ink.drift, width: 3 });
        },
        over: (p, _, ink) => {
          p.note("best line", 61, best, { dy: -8, color: ink.theory });
          p.note("never early", 61, end, { dy: 17, color: ink.ink2 });
          if (rule === "level") p.dot(level, values[level - 60], ink.drift, 7);
        },
      }),
    ];
  },
  readouts: ({ stops, values, best }, { rule, level }, t) => {
    const early = stops.filter((s) => s < GRID && s <= Math.round(t * GRID)).length;
    return [
      { label: "Paths that have used the put", value: `${early} of ${PATHS}`, ink: "random" },
      { label: "Value of this rule", value: num(rule === "best" ? best : values[level - 60], 2), ink: "drift" },
      { label: "Lost against the best line", value: pct(1 - (rule === "best" ? 1 : values[level - 60] / best), 0) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Paths, up to the use of the put" },
    { mark: "line", ink: "theory", label: "The rule on the left, the best value on the right" },
    { mark: "line", ink: "drift", label: "Value of fixed levels" },
  ],
});

export const scenes = { "now-or-later": nowOrLater, "payoff-or-wait": payoffOrWait, "where-to-stop": whereToStop };
