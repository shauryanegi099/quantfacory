import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { descend, desk, dot, equalRisk, goal, groupTable, hierarchical, inverseVol, LOUD, PAIR, pairTable, riskShares, times, total, type Tree } from "./maths";

const COUNT = 1500;
const LINK = 0.8;
const sliders = (setting: string, link: number) => (setting === "same" ? [1 / 3, 1 / 3, 1 / 3] : setting === "loudness" ? inverseVol(desk(link)) : equalRisk(desk(link)));

/** Three instruments, their sliders, and who makes the sound. */
const sound = scene<{ setting: string; tune: boolean; seed: number }, { w: number[]; parts: number[][]; sum: number[]; exact: number[]; shares: number[][] }>({
  title: "Who makes the sound",
  description:
    "On the left, four wiggling traces over ten seconds: drums, bass, flute and the sound of all three together. On the right, bars show which share of the total power each instrument has brought so far, with a teal mark for the exact value. With all sliders at the same height the drums bring 73 percent, the bass 18 and the flute 8. With sliders in inverse proportion to the loudness, each brings a third. When bass and flute play the same tune, these sliders give 22 percent for the drums and 39 for each of the other two. A last setting brings all three back to a third.",
  initial: { setting: "same", tune: false, seed: 4 },
  seconds: 7,
  controls: [
    { choice: "setting", label: "Sliders", options: [{ value: "same", label: "All the same" }, { value: "loudness", label: "By loudness" }, { value: "risk", label: "Equal shares" }] },
    { toggle: "tune", label: "Bass and flute play the same tune" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "At the same slider height, drums are three times as loud as a flute, and a bass is one and a half times as loud as a flute. (Measured as the standard deviation of the signal: 6, 3 and 2.) They play independently, and all sliders are at the same height. Which share of the power, the variance of the whole sound, comes from the drums?",
        min: 0,
        max: 100,
        start: 33,
        truth: 73,
        format: (v) => `${num(v, 0)}%`,
        why: "Power goes with the square of the loudness: 36, 9 and 4.",
      },
      caption: "The three sliders are equal, and the drums bring **73%** of the power. The lowest trace, all three together, looks almost like the drums alone.",
    },
    { from: 0, to: 1, params: { setting: "loudness" }, caption: "Now each slider goes in inverse proportion to the loudness: 17% for the drums, 33% for the bass and 50% for the flute. Each brings **a third** of the power." },
    {
      from: 0,
      to: 1,
      params: { setting: "loudness", tune: true },
      predict: { question: "The sliders stay. Bass and flute now play the same tune, with a correlation of 0.8. What happens to the shares?", options: ["They stay at a third each", "Bass and flute bring more, drums less", "Drums bring more"], answer: 1, reveal: "Two signals that move together add up instead of partly cancelling. Neither got louder, but both count for more." },
      caption: "Drums 22%, bass and flute 39% each. **Loudness alone no longer tells you who makes the sound.** It also matters who plays along with whom.",
    },
    { from: 0, to: 1, params: { setting: "risk", tune: true }, caption: "The drums go up to 21%, the bass and the flute down a little. Now all three bring a third again." },
  ],
  time: { name: "Seconds", text: (t) => num(10 * t, 1) },
  world: ({ setting, tune, seed }) => {
    const link = tune ? LINK : 0;
    const w = sliders(setting, link);
    const rng = createRng(seed);
    const parts: number[][] = [[], [], []];
    const sum: number[] = [];
    const cross = [0, 0, 0];
    const shares: number[][] = [];
    for (let k = 0; k < COUNT; k++) {
      const z = [rng.normal(), rng.normal(), rng.normal()];
      z[2] = link * z[1] + Math.sqrt(1 - link * link) * z[2];
      const x = z.map((v, i) => v * LOUD.sd[i] * w[i]);
      const all = total(x);
      x.forEach((v, i) => {
        parts[i].push(v);
        cross[i] += v * all;
      });
      sum.push(all);
      const power = total(cross);
      shares.push(cross.map((c) => c / power));
    }
    return { w, parts, sum, exact: riskShares(w, desk(link)), shares };
  },
  panels: ({ w, parts, sum, exact, shares }) => {
    const every = 6;
    const seconds = sum.filter((_, k) => k % every === 0).map((_, k) => (10 * k * every) / COUNT);
    const names = ["All", "Flute", "Bass", "Drums"];
    return [
      chart({
        id: "traces",
        label: "The three instruments and the whole sound over time",
        height: 340,
        span: 7,
        x: { min: 0, max: 10, label: "Seconds" },
        y: { min: -0.8, max: 3.8, ticks: [0, 1, 2, 3], format: (v) => names[v] },
        draw: (p, t, ink) => {
          const count = Math.max(1, Math.round(t * seconds.length));
          const lane = (x: number[], at: number) => x.filter((_, k) => k % every === 0).map((v) => at + v / 10);
          parts.forEach((x, i) => p.line(seconds, lane(x, 3 - i), { color: ink.random, width: 1.2, count }));
          p.line(seconds, lane(sum, 0), { color: ink.ink, width: 1.2, count });
        },
        over: (p) => w.forEach((v, i) => p.note(`slider ${pct(v, 0)}`, 9.9, 3 - i, { dy: -26, align: "right" })),
      }),
      chart({
        id: "shares",
        label: "Share of the power so far for each instrument",
        height: 340,
        span: 5,
        x: { min: 0, max: 3, ticks: [0.5, 1.5, 2.5], format: (v) => LOUD.names[Math.floor(v)] },
        y: { min: 0, max: 1, label: "Share of the power", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          p.bars([0.2, 1.2, 2.2], 0.6, shares[Math.max(20, Math.min(COUNT - 1, Math.round(t * COUNT)))], ink.random, { alpha: 0.75 });
          exact.forEach((v, i) => p.line([i + 0.08, i + 0.92], [v, v], { color: ink.theory, width: 3 }));
        },
        over: (p, t) => {
          const now = shares[Math.max(20, Math.min(COUNT - 1, Math.round(t * COUNT)))];
          exact.forEach((v, i) => p.note(pct(v, 0), i + 0.5, Math.max(v, now[i]), { dy: -9, align: "center" }));
        },
      }),
    ];
  },
  readouts: ({ w, exact }) => [
    { label: "Slider of the drums", value: pct(w[0], 0) },
    { label: "Power from the drums, exact", value: pct(exact[0], 0), ink: "theory" },
    { label: "Largest share", value: pct(Math.max(...exact), 0) },
  ],
  legend: [
    { mark: "line", ink: "random", label: "One instrument" },
    { mark: "line", ink: "ink", label: "All together" },
    { mark: "bar", ink: "random", label: "Share so far" },
    { mark: "line", ink: "theory", label: "Exact share" },
  ],
});

const STEPS = 60;
const STARTS = [
  [0.6, 0.4],
  [0.1, 1.8],
  [1.3, 1.6],
];
/** Points where the goal is a given amount above its lowest value, one ray for each direction. */
function ring(best: number[], table: number[][], b: number[], above: number): [number[], number[]] {
  const floor = goal(best, table, b);
  const [xs, ys]: [number[], number[]] = [[], []];
  for (let k = 0; k <= 90; k++) {
    const way = [Math.cos((2 * Math.PI * k) / 90), Math.sin((2 * Math.PI * k) / 90)];
    let [near, far] = [0, 6];
    for (let i = 0; i < 40; i++) {
      const mid = (near + far) / 2;
      const y = best.map((v, j) => v + mid * way[j]);
      if (Math.min(...y) > 0 && goal(y, table, b) - floor < above) near = mid;
      else far = mid;
    }
    xs.push(best[0] + near * way[0]);
    ys.push(best[1] + near * way[1]);
  }
  return [xs, ys];
}
/** The convex problem for two funds, and three walks downhill. */
const bowl = scene<{ link: number; budget: number }, { paths: number[][][]; best: number[]; rings: [number[], number[]][]; table: number[][]; b: number[] }>({
  title: "Downhill to the only solution",
  description:
    "On the left, a map: money in shares across and money in bonds upwards, both as parts of the investor's own money. Closed curves are the height lines of a bowl whose sides rise without end towards both axes. Three walkers start at different points and go downhill. All three end at the same point, 42 percent in shares and 112 in bonds. On the right, three lines show which share of the risk comes from shares. They begin at different heights and all end at the budget of one half. With a correlation of 0.8 the end point moves towards the origin, on the same ray. With a budget of 92 percent it lies near 60 percent shares and 40 percent bonds.",
  initial: { link: 0.1, budget: 0.5 },
  seconds: 7,
  controls: [
    { slider: "budget", label: "Share of the risk that shares may bring", min: 0.05, max: 0.95, step: 0.01, text: (v) => pct(v, 0) },
    { slider: "link", label: "Correlation", min: -0.5, max: 0.9, step: 0.1, text: (v) => num(v, 1) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Shares have a volatility of 16% a year and bonds of 6%. Their correlation is 0.1. Both should bring the same part of the risk. Which part of the invested money goes into shares?",
        min: 0,
        max: 100,
        start: 50,
        truth: 27,
        format: (v) => `${num(v, 0)}%`,
        why: "Shares swing 2.7 times as much as bonds, so bonds need 2.7 times as much money.",
      },
      caption: "Three starting points and one end. There, shares and bonds bring half of the risk each. **27%** of the position is in shares. The position is 155% of the investor's money, because the volatility is meant to be 10%. The missing 55% is borrowed.",
    },
    {
      from: 0,
      to: 1,
      params: { link: 0.8 },
      predict: { question: "The correlation rises to 0.8. What happens to the split between shares and bonds?", options: ["More goes into bonds", "It stays the same, but the whole position gets smaller", "More goes into shares"], answer: 1, reveal: "With two funds the correlation counts the same for both. It changes how much risk there is, and not who brings it." },
      caption: "The end point moves towards the corner on the same ray. Still 27% in shares, and the position is now 121% of the money.",
    },
    { from: 0, to: 1, params: { budget: 0.92 }, caption: "A budget of 92% for shares and 8% for bonds. Within a point, the end is a portfolio that you know: **60% shares and 40% bonds**, with nothing borrowed. Seen from the side of risk, it is almost a portfolio of shares." },
  ],
  time: { name: "Steps downhill", text: (t) => num(t * STEPS, 0) },
  world: ({ link, budget }) => {
    const table = pairTable(link);
    const b = [budget, 1 - budget];
    const w = equalRisk(table, b);
    const size = PAIR.target / Math.sqrt(dot(w, times(table, w)));
    const best = w.map((v) => v * size);
    return { table, b, best, paths: STARTS.map((s) => descend(s, table, b, STEPS)), rings: [0.01, 0.05, 0.15, 0.35, 0.7, 1.2].map((v) => ring(best, table, b, v)) };
  },
  panels: ({ paths, best, rings, table, b }) => [
    chart({
      id: "map",
      label: "Height lines of the bowl and three walks downhill",
      height: 360,
      span: 7,
      x: { min: 0, max: 1.8, label: "Shares, part of own money", format: (v) => pct(v, 0) },
      y: { min: 0, max: 2.4, label: "Bonds, part of own money", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        for (const [x, y] of rings) p.line(x, y, { color: ink.ink3, width: 1, alpha: 0.7 });
        p.line([0, 3 * best[0]], [0, 3 * best[1]], { color: ink.theory, width: 1.5, dash: [5, 4] });
        const count = Math.round(t * STEPS) + 1;
        paths.forEach((path, i) => p.line(path.map((y) => y[0]), path.map((y) => y[1]), { color: ink.drift, width: 2.5 - 0.5 * i, count }));
      },
      over: (p, t, ink) => {
        paths.forEach((path) => {
          p.dot(path[0][0], path[0][1], ink.ink2, 3.5);
          const now = path[Math.round(t * STEPS)];
          p.dot(now[0], now[1], ink.drift, 5);
        });
        if (t > 0.97) p.note(`${pct(best[0], 0)} and ${pct(best[1], 0)}`, best[0], best[1], { dx: 12, dy: 18, color: ink.theory });
      },
    }),
    chart({
      id: "shares",
      label: "Share of the risk that comes from shares, for the three walks",
      height: 360,
      span: 5,
      x: { min: 0, max: STEPS, label: "Steps downhill" },
      y: { min: 0, max: 1, label: "Risk from shares", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        p.rule("y", b[0], { color: ink.theory });
        const count = Math.round(t * STEPS) + 1;
        paths.forEach((path, i) => p.line(path.map((_, k) => k), path.map((y) => riskShares(y, table)[0]), { color: ink.drift, width: 2.5 - 0.5 * i, count }));
      },
    }),
  ],
  readouts: ({ paths, table }, _, t) => {
    const y = paths[0][Math.round(t * STEPS)];
    return [
      { label: "Shares, part of the position", value: pct(y[0] / total(y), 0), ink: "drift" },
      { label: "Whole position", value: `${pct(total(y), 0)} of own money` },
      { label: "Volatility", value: `${num(Math.sqrt(dot(y, times(table, y))), 1)}%` },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Walks" },
    { mark: "line", ink: "ink3", label: "Height lines" },
    { mark: "dash", ink: "theory", label: "Same split, any size" },
  ],
});

const LETTERS = "ABCDEFGH";
const BUILD = 0.4;
/** Tree first, then the cuts, then the weights. */
const cuts = scene<{ families: string }, Tree & { equal: number[] }>({
  title: "Eight assets, one tree, three rounds of cuts",
  description:
    "On the left, a tree over eight assets with the letters A to H. Brackets join the closest assets first, at a low height, and whole families later, further up. Then dashed lines cut the ordered list into halves, quarters and single assets. On the right, bars show the weight of each asset after each round of cuts, with short lines for the equal risk portfolio. With one family of four and two pairs, the four similar assets end with 8 percent each and the other four with about 17. With families of five and three, the first cut goes through the larger family. Its fifth member, E, ends with 19 percent and its four twins with 9. Without any correlations, assets with twice the volatility end with 5 percent and the others with 20.",
  initial: { families: "even" },
  seconds: 9,
  controls: [{ choice: "families", label: "Families", options: [{ value: "even", label: "Four, two, two" }, { value: "uneven", label: "Five, three" }, { value: "none", label: "None" }] }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Eight assets, each with a volatility of 10%. A, B, C and D are very similar, with correlations of 0.8. E and F form a pair, and so do G and H. With equal weights the first four get 50% of the money. How much do these four get together from the hierarchical method?",
        min: 0,
        max: 100,
        start: 50,
        truth: 33,
        format: (v) => `${num(v, 0)}%`,
        why: "The first half of the list swings more, because its four members move together. So it gets less.",
      },
      caption: "The tree is built from the bottom: closest assets first. Then the list is cut in halves, and the calmer half gets more. The four similar assets end with **33%** together.",
    },
    {
      from: 0,
      to: 1,
      params: { families: "uneven" },
      predict: { question: "Now five similar assets, A to E, and a family of three, F to H. A and E are exact twins as far as the numbers go. What do they get?", options: ["The same weight", "E gets about twice as much as A", "A gets about twice as much as E"], answer: 1, reveal: "The list is cut in the middle: A to D on one side, E to H on the other. E now sits among strangers and is paid for being different. That it is E, and not one of its twins, comes only from the order of the list." },
      caption: "The tree is right: five and three. The cut does not look at the tree. It goes through the middle of the **list**. E ends with 19% and its twin A with 9%. The equal risk portfolio, the short lines, treats all five alike.",
    },
    { from: 0, to: 1, params: { families: "none" }, caption: "No families: all correlations are zero. A, C, E and G have a volatility of 20%, the others 10%. Twice the volatility gets **a quarter** of the money, 5% against 20%. That is the safest mix. The equal risk portfolio would give half as much, 8% against 17%." },
  ],
  time: { name: "Stage", text: (t) => (t < BUILD ? "building the tree" : `cut ${Math.min(3, 1 + Math.floor(((t - BUILD) / (1 - BUILD)) * 3))} of 3`) },
  world: ({ families }) => {
    const table = groupTable(families);
    const tree = hierarchical(table);
    const equal = equalRisk(table);
    return { ...tree, equal: tree.order.map((i) => equal[i]) };
  },
  panels: ({ order, merges, stages, equal }) => {
    const round = (t: number, k: number) => ease(phase(t, BUILD + (k * (1 - BUILD)) / 3, BUILD + ((k + 0.6) * (1 - BUILD)) / 3));
    const name = (v: number) => LETTERS[order[Math.round(v)]];
    const cutAt = [[3.5], [1.5, 5.5], [0.5, 2.5, 4.5, 6.5]];
    return [
      chart({
        id: "tree",
        label: "The tree over the eight assets, and the cuts through the list",
        height: 340,
        span: 6,
        x: { min: -0.5, max: 7.5, ticks: Array.from(range(0, 7, 7)), format: name },
        y: { min: 0, max: 1.4, label: "Distance at which groups join" },
        draw: (p, t, ink) => {
          const up = 1.4 * Math.min(1, t / BUILD);
          for (const { x, from, height } of merges) {
            for (const side of [0, 1]) if (up > from[side]) p.line([x[side], x[side]], [from[side], Math.min(up, height)], { color: ink.drift, width: 2 });
            if (up >= height) p.line(x, [height, height], { color: ink.drift, width: 2 });
          }
          cutAt.forEach((places, k) => {
            const grown = round(t, k);
            if (grown > 0) for (const x of places) p.line([x, x], [0, (1.35 - 0.35 * k) * grown], { color: ink.theory, width: 2.5 - 0.5 * k, dash: [5, 4] });
          });
        },
      }),
      chart({
        id: "weights",
        label: "Weight of each asset after the cuts so far",
        height: 340,
        span: 6,
        x: { min: -0.5, max: 7.5, ticks: Array.from(range(0, 7, 7)), format: name },
        y: { min: 0, max: 0.25, label: "Part of the money", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const now = stages[0].map((v, i) => [0, 1, 2].reduce((s, k) => s + round(t, k) * (stages[k + 1][i] - stages[k][i]), v));
          p.bars(Array.from(range(-0.35, 6.65, 7)), 0.7, now, ink.theory, { alpha: 0.8 });
          equal.forEach((v, i) => p.line([i - 0.42, i + 0.42], [v, v], { color: ink.ink, width: 2.5 }));
        },
        over: (p, t) => {
          if (t > 0.98) stages[3].forEach((v, i) => p.note(pct(v, 0), i, Math.max(v, equal[i]), { dy: -8, align: "center" }));
        },
      }),
    ];
  },
  readouts: ({ stages, order }) => [
    { label: "A to D together, at the end", value: pct(total(stages[3].filter((_, k) => order[k] < 4)), 0), ink: "theory" },
    { label: "A at the end", value: pct(stages[3][order.indexOf(0)], 0) },
    { label: "E at the end", value: pct(stages[3][order.indexOf(4)], 0) },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "Tree" },
    { mark: "dash", ink: "theory", label: "Cuts" },
    { mark: "bar", ink: "theory", label: "Weights" },
    { mark: "line", ink: "ink", label: "Equal risk portfolio" },
  ],
});

export const scenes = { "equal-sliders-unequal-sound": sound, "bowl-with-two-walls": bowl, "cutting-the-ordered-list": cuts };
