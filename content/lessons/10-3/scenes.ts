import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { BASE, buildTree, callOnTree, follow, moves, payoff, type Kind, type Node } from "./maths";

const signed = (v: number, digits = 2) => (Number(v.toFixed(digits)) > 0 ? `+${num(v, digits)}` : num(v, digits));
/** The first part of the time grows the tree, the rest folds it back. */
const GROW = 0.35;

const folds = scene<{ steps: string; kind: Kind; sigma: number }, { nodes: Node[][] }>({
  title: "The tree folds back",
  description:
    "On the left, a tree of share prices grows from 100 to the right. At each step the price moves up by 12 per cent or down by 11 per cent. Paths meet again, so there are only four prices after three steps. Then the values of the call appear on the last day: 0, 0, 12.24 and 41.40. Column by column, each pair of values becomes one value to its left, until one number stands at the start: 11.04. On the right, the same values are drawn against the share price. The payoff with its corner melts into softer curves with fewer points, and the last point is the price today.",
  initial: { steps: "3", kind: "call", sigma: 20 },
  seconds: 11,
  controls: [
    { choice: "steps", label: "Steps in the year", options: ["1", "2", "3", "4", "6", "12"].map((value) => ({ value, label: value })) },
    { choice: "kind", label: "Claim", options: [{ value: "call", label: "Call" }, { value: "put", label: "Put" }] },
    { slider: "sigma", label: "Volatility", min: 10, max: 40, step: 5, text: (v) => `${v}%` },
  ],
  steps: [
    {
      from: 0,
      to: GROW,
      guess: {
        question: "A share at 100 moves three times in a year. Each time it goes up by 12.2% or down by 10.9%. The bank pays 5%. What is a call with strike 100 worth today? (With one single move, up 22% or down 18%, it would be 12.16.)",
        min: 0,
        max: 25,
        step: 0.01,
        start: 12,
        truth: 11.04,
        format: (v) => num(v, 2),
        why: "It takes six small sums, each like the one of lesson 10.1. The animation does them from right to left.",
      },
      caption: "First the share prices grow to the right. Up then down leads to the same place as down then up, so three moves end at **four** prices and not at eight.",
    },
    { from: GROW, to: 1, caption: "Now from right to left. On the last day the call is worth its payoff. Then every pair of values becomes **one** value on its left. The last one is the price: 11.04." },
    {
      from: GROW,
      to: 1,
      params: { kind: "put" },
      predict: { question: "The same share prices, but a put with strike 100. The call costs 11.04. What will the put cost?", options: ["Also 11.04", "6.17", "0, because the share grows"], answer: 1, reveal: "11.044 − 6.167 = 4.877. Put-call parity from lesson 9.7 holds in every tree." },
      caption: "Only the last column is new. The way back uses the same weights, because they belong to the share and not to the claim.",
    },
    { from: 0, to: 1, params: { steps: "12" }, caption: "Twelve steps, one a month. There are 4,096 paths, but only 13 final prices and 78 small sums. On the right, the corner of the payoff melts away as we go back." },
  ],
  time: {
    name: "Progress",
    text: (t, { nodes }) => {
      const n = nodes.length - 1;
      if (t < GROW) return "share prices";
      const back = Math.round(phase(t, GROW, 1) * n);
      return back === 0 ? "last day" : back === n ? "today" : `${back} ${back === 1 ? "step" : "steps"} back`;
    },
  },
  world: ({ steps, kind, sigma }) => ({ nodes: buildTree(Number(steps), kind, sigma / 100) }),
  panels: ({ nodes }, { kind }) => {
    const n = nodes.length - 1;
    const ends = nodes[n].map((x) => x.S);
    const margin = (ends[n] - ends[0]) * 0.12;
    const y = { min: Math.max(0, ends[0] - margin), max: ends[n] + margin };
    const topValue = Math.max(...nodes[n].map((x) => x.V)) * 1.12;
    const labels = n <= 4;
    /** columns grown so far, and the column up to which values are known */
    const grown = (t: number) => phase(t, 0, GROW - 0.02) * n;
    const front = (t: number) => n - phase(t, GROW, 1) * n;
    return [
      chart({
        id: "tree",
        label: "Share prices, and the value at each node",
        height: 400,
        span: 7,
        x: { min: -0.25, max: n + 0.45, ticks: Array.from(range(0, n, n)).filter((k) => n <= 6 || k % 3 === 0), label: "Step" },
        y: { ...y, label: "Share price" },
        draw: (p, t, ink) => {
          const g = grown(t);
          const f = front(t);
          const valued = t >= GROW;
          for (let k = 0; k < n; k++)
            nodes[k].forEach((node, j) => {
              const part = Math.min(Math.max(g - k, 0), 1);
              if (part <= 0) return;
              const active = valued && k < f + 1 && k + 1 > f && f < n;
              for (const to of [nodes[k + 1][j], nodes[k + 1][j + 1]])
                p.line([k, k + part], [node.S, node.S + part * (to.S - node.S)], { color: active || (valued && k >= f) ? ink.theory : ink.ink3, width: active ? 2.5 : 1.5, alpha: active ? 1 : 0.6 });
            });
        },
        over: (p, t, ink) => {
          const g = grown(t);
          const f = front(t);
          const valued = t >= GROW;
          nodes.forEach((column, k) => {
            if (k > g + 1e-9) return;
            const known = valued && k >= f - 1e-9;
            column.forEach((node) => {
              p.dot(k, node.S, known ? ink.theory : ink.random, labels ? 6 : 4);
              if (!labels) return;
              p.note(num(node.S, 1), k, node.S, { dy: 20, align: "center", color: ink.random });
              if (known) p.note(num(node.V, 2), k, node.S, { dy: -12, align: "center", color: ink.theory });
            });
          });
        },
      }),
      chart({
        id: "melt",
        label: "Values against the share price, column by column",
        height: 400,
        span: 5,
        x: { ...y, label: "Share price" },
        y: { min: -topValue * 0.04, max: topValue, label: "Value of the claim" },
        draw: (p, t, ink) => {
          if (t < GROW) return;
          const f = front(t);
          p.curve((S) => payoff(kind, S), { color: ink.ink3, width: 1.5, dash: [5, 4] });
          for (let k = n; k >= f - 1e-9; k--) {
            const newest = k - f < 1 - 1e-9;
            p.line(nodes[k].map((x) => x.S), nodes[k].map((x) => x.V), { color: ink.theory, width: newest ? 3 : 1.25, alpha: newest ? 1 : 0.35 });
          }
        },
        over: (p, t, ink) => {
          if (t < GROW) return;
          const k = Math.ceil(front(t) - 1e-9);
          for (const x of nodes[k]) p.dot(x.S, x.V, ink.theory, k === 0 ? 7 : 4.5);
          if (k === 0) p.note(num(nodes[0][0].V, 2), nodes[0][0].S, nodes[0][0].V, { dy: -16, align: "center", color: ink.theory });
        },
      }),
    ];
  },
  readouts: ({ nodes }, { steps, sigma }, t) => {
    const n = Number(steps);
    const { u, d, q } = moves(n, sigma / 100);
    const known = t >= 1 - 1e-9;
    return [
      { label: "Move up, move down", value: `${signed(100 * (u - 1), 1)}% or ${num(100 * (d - 1), 1)}%`, ink: "random" },
      { label: "Weight of up, under Q", value: pct(q, 1), ink: "drift" },
      { label: "Price today", value: known ? num(nodes[0][0].V, 2) : "not yet known", ink: "theory" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Share price" },
    { mark: "dot", ink: "theory", label: "Value of the claim" },
  ],
});

const PATHS = ["uuu", "uud", "udu", "udd", "duu", "dud", "ddu", "ddd"];
const inWords = (path: string) => [...path].map((m) => (m === "u" ? "up" : "down")).join(", ");
/** In each step the share moves first, then the hedge is adjusted. */
const MOVE = 0.55;

const alongAPath = scene<{ path: string }, { nodes: Node[][]; steps: ReturnType<typeof follow> }>({
  title: "Follow the hedge along one path",
  description:
    "On the left, one path through the three-step tree is marked, and a dot walks along it. Next to each node on the path stands the number of shares to hold. On the right, three bars show the money in shares, the loan, and the sum of both. While the share moves, the sum moves too. When the share pauses, shares are bought or sold with borrowed money: the first two bars change and the sum stands still. At every node the sum equals the value of the call in the tree, and at the end it equals the payoff.",
  initial: { path: "uud" },
  seconds: 10,
  controls: [{ choice: "path", label: "The path", options: PATHS.map((value) => ({ value, label: inWords(value) })) }],
  steps: [
    { from: 0, to: 1, caption: "The hedger starts with 11.04. After each rise they **buy** shares with borrowed money, after a fall they sell. No money comes in from outside. At the end the sum is 12.24, and so is the payoff." },
    {
      from: 0,
      to: 1,
      params: { path: "dud" },
      predict: { question: "Down, up, down: the share ends at 89.09 and the call pays nothing. What is left of the 11.04?", options: ["About 11.04, the call was not used", "Nothing", "A debt"], answer: 1, reveal: "The hedger sold after the first fall and bought after the rise. That cost exactly the price of the call." },
      caption: "The money is gone, bit by bit, although nobody was paid. Buying high and selling low is **the cost of building a call**. The price of 11.04 was made to cover it.",
    },
    { from: 0, to: 1, params: { path: "uuu" }, caption: "Three rises. The call pays 41.40, and 11.04 has grown to exactly that. Try the other paths: the sum fits in all eight, and nobody ever had to say how likely each path was." },
  ],
  time: {
    name: "Time",
    text: (t) => {
      const k = Math.min(Math.floor(t * 3 + 1e-9), 3);
      return k === 3 ? "last day" : t * 3 - k < MOVE ? `step ${k + 1}: the share moves` : k === 2 ? "last day" : `step ${k + 1}: adjust the shares`;
    },
  },
  world: ({ path }) => ({ nodes: buildTree(3), steps: follow(path) }),
  panels: ({ nodes, steps }) => {
    const now = (t: number) => positionAt(steps, t);
    return [
      chart({
        id: "path",
        label: "One path through the tree",
        height: 380,
        span: 6,
        x: { min: -0.3, max: 3.5, ticks: [0, 1, 2, 3], label: "Step" },
        y: { min: 58, max: 152, label: "Share price" },
        draw: (p, t, ink) => {
          for (let k = 0; k < 3; k++)
            nodes[k].forEach((node, j) => {
              for (const to of [nodes[k + 1][j], nodes[k + 1][j + 1]]) p.line([k, k + 1], [node.S, to.S], { color: ink.ink3, width: 1.25, alpha: 0.5 });
            });
          const { x, S } = now(t);
          const done = Math.floor(x + 1e-9);
          const xs = [...range(0, done, Math.max(done, 1)).slice(0, done + 1), x];
          p.line(xs, [...steps.slice(0, done + 1).map((s) => s.S), S], { color: ink.random, width: 3.5 });
        },
        over: (p, t, ink) => {
          const { x, S, k } = now(t);
          for (const column of nodes.entries()) for (const node of column[1]) p.dot(column[0], node.S, ink.ink3, 3);
          for (let i = 0; i <= k; i++) if (i < 3) p.note(`hold ${num(steps[i].held, 2)}`, i, steps[i].S, { dy: -15, align: "center", color: ink.drift });
          p.dot(x, S, ink.random, 7);
        },
      }),
      chart({
        id: "money",
        label: "Shares, loan, and both together",
        height: 380,
        span: 6,
        x: { min: 0, max: 3, ticks: [] },
        y: { min: -115, max: 155, label: "Money" },
        margin: { bottom: 30 },
        draw: (p, t, ink) => {
          const { shares, loan } = now(t);
          p.bars([0.14], 0.72, [shares], ink.drift, { gap: 0, alpha: 0.85 });
          p.bars([1.14], 0.72, [loan], ink.drift, { gap: 0, alpha: 0.5 });
          p.bars([2.14], 0.72, [shares + loan], ink.theory, { gap: 0 });
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
        },
        over: (p, t, ink) => {
          const { shares, loan } = now(t);
          ["in shares", "loan", "together"].forEach((name, i) => {
            const v = [shares, loan, shares + loan][i];
            p.text(name, p.x(i + 0.5), p.box.bottom + 20, { align: "center", color: ink.ink2, weight: 500 });
            p.note(num(v, 2), i + 0.5, v, { align: "center", dy: v < -0.005 ? 18 : -8 });
          });
        },
      }),
    ];
  },
  readouts: ({ steps }, _, t) => {
    const { held, shares, loan, k, x } = positionAt(steps, t);
    const atNode = Math.abs(x - k) < 1e-9;
    return [
      { label: "Shares held", value: num(held, 3), ink: "drift" },
      { label: "Shares and loan together", value: num(shares + loan, 2), ink: "theory" },
      { label: k === 3 ? "The call pays" : "Value of the call in the tree", value: atNode ? num(steps[k].V, 2) : "at the next node" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "The share" },
    { mark: "bar", ink: "drift", label: "Shares and loan" },
    { mark: "bar", ink: "theory", label: "Both together" },
  ],
});

/** Where the path and the hedge stand at time t: first the share moves, then the hedge changes hands. */
function positionAt(steps: ReturnType<typeof follow>, t: number) {
  const n = steps.length - 1;
  const at = Math.min(t * n, n);
  const step = Math.min(Math.floor(at + 1e-9), n - 1);
  const inside = at - step;
  const move = ease(phase(inside, 0, MOVE));
  const { S: S0, held: held0, loan: loan0 } = steps[step];
  const S = S0 + move * (steps[step + 1].S - S0);
  const loan = loan0 * Math.exp((BASE.r / n) * move);
  if (move < 1 - 1e-9) return { x: step + move, k: step, S, held: held0, shares: held0 * S, loan };
  const last = step + 1 === n;
  const change = last ? 0 : ease(phase(inside, MOVE + 0.1, 0.97));
  const held = held0 + change * (steps[step + 1].held - held0);
  return { x: step + 1, k: step + 1, S, held, shares: held * S, loan: held0 * S + loan - held * S };
}

const MONTHS = 12;
const YEARS = 90;

const wrongSize = scene<{ size: number; chance: number; seed: number }, { paths: Float64Array[]; result: Float64Array; price: number }>({
  title: "The chance does not matter, the size does",
  description:
    "A seller charges the price of a twelve-step tree with 20 per cent volatility and adjusts the hedge every month as the tree says. On the left, one possible year after another. On the right, one dot for each year: the final share price across, the seller's result upwards. If the real monthly moves have the size of the tree, all dots lie on zero, at any chance of a rise. If the real moves are larger, nearly all dots lie below zero, most of all near the strike. If they are smaller, they lie above.",
  initial: { size: 20, chance: 50, seed: 2 },
  seconds: 9,
  controls: [
    { slider: "size", label: "Real volatility (the tree says 20%)", min: 10, max: 35, step: 1, text: (v) => `${v}%` },
    { slider: "chance", label: "Real chance of an up move", min: 20, max: 80, step: 5, text: (v) => `${v}%` },
    { seed: true },
  ],
  steps: [
    { from: 0, to: 1, caption: "Ninety years, each with twelve moves. The share ends anywhere from below 70 to far above 130. The seller who follows the tree ends at **zero every time**." },
    {
      from: 0,
      to: 1,
      params: { chance: 70 },
      predict: { question: "Now up moves have a real chance of 70%. The seller's tree knows nothing about it. What happens to the dots?", options: ["They sink, because calls pay more often", "They stay on zero", "They rise, because the hedge holds shares"], answer: 1, reveal: "Every single path is covered. Which paths come more often does not matter." },
      caption: "Most years now end far to the right, and the calls pay a lot. The hedge pays the same. **The chance P is not a risk for this seller.**",
    },
    { from: 0, to: 1, params: { size: 28 }, caption: "Now the real moves are larger than the tree says. The dots fall, deepest near the strike. The seller buys higher and sells lower at each adjustment than the price of the call allowed for." },
    { from: 0, to: 1, params: { size: 13 }, caption: "And with smaller moves the seller keeps a profit. So this is what a hedged seller of options really bets on: not the direction of the share, but **the size of its moves**." },
  ],
  time: { name: "Years", text: (t) => `year ${Math.max(1, Math.round(t * YEARS))}` },
  world: ({ size, chance, seed }) => {
    const rng = createRng(seed);
    const dt = BASE.T / MONTHS;
    const u = Math.exp((size / 100) * Math.sqrt(dt));
    const price = callOnTree(BASE.S, MONTHS, dt).V;
    const grow = Math.exp(BASE.r * dt);
    const result = new Float64Array(YEARS);
    const paths = Array.from({ length: YEARS }, (_, i) => {
      const s = new Float64Array(MONTHS + 1).fill(BASE.S);
      let money = price;
      for (let k = 0; k < MONTHS; k++) {
        const { shares } = callOnTree(s[k], MONTHS - k, dt);
        const loan = money - shares * s[k];
        s[k + 1] = rng.uniform() < chance / 100 ? s[k] * u : s[k] / u;
        money = shares * s[k + 1] + loan * grow;
      }
      result[i] = money - payoff("call", s[MONTHS]);
      return s;
    });
    return { paths, result, price };
  },
  panels: ({ paths, result }) => {
    const months = range(0, MONTHS, MONTHS);
    const seen = (t: number) => Math.max(1, Math.round(t * YEARS));
    return [
      chart({
        id: "years",
        label: "Possible years, one after another",
        height: 350,
        span: 6,
        x: { min: 0, max: MONTHS, ticks: [0, 3, 6, 9, 12], label: "Months" },
        y: { min: 40, max: 200, label: "Share price" },
        draw: (p, t, ink) => {
          const n = seen(t);
          for (let i = 0; i < n - 1; i++) p.line(months, paths[i], { color: ink.random, width: 1, alpha: 0.28 });
          p.line(months, paths[n - 1], { color: ink.random, width: 2.75 });
        },
      }),
      chart({
        id: "results",
        label: "Result of the seller, by final share price",
        height: 350,
        span: 6,
        x: { min: 40, max: 200, label: "Final share price" },
        y: { min: -9, max: 9, label: "Result of the seller" },
        draw: (p, _, ink) => {
          p.rule("y", 0, { color: ink.theory, dash: [], width: 1.5 });
          p.rule("x", BASE.K, { color: ink.ink3, width: 1 });
        },
        over: (p, t, ink) => {
          const n = seen(t);
          for (let i = 0; i < n; i++) p.dot(paths[i][MONTHS], result[i], ink.drift, i === n - 1 ? 6 : 3.5);
        },
      }),
    ];
  },
  readouts: ({ result, price }, _, t) => {
    const so = result.slice(0, Math.max(1, Math.round(t * YEARS)));
    const mean = so.reduce((a, b) => a + b, 0) / so.length;
    return [
      { label: "Charged for the call", value: num(price, 2), ink: "theory" },
      { label: "Average result", value: signed(mean), ink: "drift" },
      { label: "Worst and best", value: `${signed(Math.min(...so))} and ${signed(Math.max(...so))}`, ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "The share" },
    { mark: "dot", ink: "drift", label: "Result of one year" },
    { mark: "line", ink: "theory", label: "A perfect hedge" },
  ],
});

export const scenes = { "tree-folds-back": folds, "along-a-path": alongAPath, "size-not-chance": wrongSize };
