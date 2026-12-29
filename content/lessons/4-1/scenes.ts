import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { mean, std } from "@/lib/quant/stats";
import { arcsine, expectedChanges, linkedVariance, notAhead } from "./maths";

const PAIRS = 600;
const EVERY = 10;

interface Door {
  score: Int16Array[];
  changesAt: number[];
  changes: Float64Array[];
  share: Float64Array[];
}

/** Two equal players: the running score, who leads, and how often that changes. */
const door = scene<{ view: string; games: number; seed: number }, Door>({
  title: "The score on the kitchen door",
  description:
    "On the left, the running score of two equally good players wanders above and below zero. The area is orange while you lead and grey while your flatmate leads, and dots mark the moments when the lead changes hands. The dots come in a few tight groups with long stretches between them. On the right, a histogram over six hundred pairs of players shows either how many lead changes there have been, with many pairs near zero, or the share of games in which you led, which piles up at 0% and 100% and is lowest in the middle.",
  initial: { view: "changes", games: 1000, seed: 6 },
  seconds: 11,
  controls: [
    {
      choice: "view",
      label: "Count, for each pair",
      options: [
        { value: "changes", label: "how often the lead changed" },
        { value: "share", label: "share of games in which you led" },
      ],
    },
    { slider: "games", label: "Games played", min: 200, max: 2000, step: 200, text: int },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You and your flatmate are equally good at table tennis. You play 1,000 games and keep a running score. How many times does the lead change hands, on average?",
        min: 0,
        max: 500,
        start: 150,
        truth: 12,
        format: int,
        why: "For the lead to change, the score must first come back to level. The further away it wanders, the longer that takes, and nothing pulls it back.",
      },
      caption: "Your score, game by game. Dots mark the moments when the lead changes hands. They come in **clusters**, with long stretches in which one player is ahead.",
    },
    {
      from: 0,
      to: 1,
      params: { view: "share" },
      predict: {
        question: "Both players are equally good. In what share of the games will you be ahead? Which result is the most likely?",
        options: ["Close to half", "Every share is equally likely", "Nearly none or nearly all"],
        answer: 2,
        reveal: "The middle is the *least* likely place.",
      },
      caption: "Each pair gives one number: the share of games in which you led. They pile up at the two ends. In half of all pairs, one player leads at least **85%** of the time, and nobody is better.",
    },
    { from: 0, to: 1, params: { view: "share", games: 2000 }, caption: "Twice as many games, and the same picture. More games do not even out the time in the lead. The teal curve is the exact answer for a long game, called the arcsine law." },
  ],
  time: { name: "Games", text: (t, _, { games }) => `${int(t * games)} games` },
  world: ({ games, seed }) => {
    const rng = createRng(seed);
    const samples = games / EVERY;
    const changes = Array.from({ length: samples + 1 }, () => new Float64Array(PAIRS));
    const share = Array.from({ length: samples + 1 }, () => new Float64Array(PAIRS).fill(0.5));
    const score: Int16Array[] = [];
    const changesAt: number[] = [];
    for (let i = 0; i < PAIRS; i++) {
      const path = i < 26 ? new Int16Array(games + 1) : undefined;
      let s = 0;
      let side = 0;
      let led = 0;
      let count = 0;
      let bits = 0;
      for (let k = 1; k <= games; k++) {
        if ((k - 1) % 32 === 0) bits = rng.bits();
        const old = s;
        s += (bits >>> (k - 1) % 32) & 1 ? 1 : -1;
        if (old + s > 0) led++;
        const now = Math.sign(s);
        if (now !== 0) {
          if (side !== 0 && now !== side) {
            count++;
            if (i === 0) changesAt.push(k);
          }
          side = now;
        }
        if (path) path[k] = s;
        if (k % EVERY === 0) {
          changes[k / EVERY][i] = count;
          share[k / EVERY][i] = led / k;
        }
      }
      if (path) score.push(path);
    }
    return { score, changesAt, changes, share };
  },
  panels: ({ score, changesAt, changes, share }, { view, games }) => {
    const xs = range(0, games, games);
    const zero = new Float64Array(games + 1);
    const up = Float64Array.from(score[0], (v) => Math.max(v, 0));
    const down = Float64Array.from(score[0], (v) => Math.min(v, 0));
    const top = 2.4 * Math.sqrt(games);
    const widest = 2 * Math.ceil(1.05 * Math.sqrt(games));
    return [
      chart({
        id: "score",
        label: "Games you won minus games you lost, for one pair of players and faintly for others",
        height: 340,
        span: 7,
        scrub: true,
        x: { min: 0, max: games, label: "Games played" },
        y: { min: -top, max: top, label: "Your lead, in games" },
        reveal: true,
        still: (p, ink) => {
          for (let i = 1; i < score.length; i++) p.line(xs, score[i], { color: ink.random, width: 0.8, alpha: 0.16 });
          p.band(xs, zero, up, ink.random, 0.4);
          p.band(xs, down, zero, ink.ink3, 0.4);
          p.line(xs, score[0], { color: ink.random, width: 2 });
        },
        draw: (p, _, ink) => p.rule("y", 0, { color: ink.ink3, dash: [] }),
        over: (p, t, ink) => {
          for (const k of changesAt) if (k <= t * games) p.dot(k, 0, ink.ink, 3.5);
          p.note("you lead", 0, top * 0.86, { dx: 8, color: ink.random });
          p.note("your flatmate leads", 0, -top * 0.92, { dx: 8, color: ink.ink2 });
        },
      }),
      chart({
        id: "pairs",
        label: view === "changes" ? "How many lead changes the pairs have had so far" : "In what share of the games so far you led",
        height: 340,
        span: 5,
        x: view === "changes" ? { min: 0, max: widest, label: "Lead changes so far" } : { min: 0, max: 1, label: "Share of games you led", format: (v) => pct(v, 0) },
        y: view === "changes" ? { min: 0, max: 0.5, label: "Share of 600 pairs", format: (v) => pct(v, 0) } : { min: 0, max: 0.24, label: "Share of 600 pairs", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const k = Math.max(1, Math.round((t * games) / EVERY));
          if (view === "changes") {
            const width = widest / 16;
            const h = histogram(changes[k], 0, widest, 16);
            p.bars(h.left, width, h.density.map((d) => d * width), ink.random, { alpha: 0.85 });
            p.rule("x", Math.max(expectedChanges(2 * Math.ceil((k * EVERY) / 2)), 0), { color: ink.theory, width: 2 });
          } else {
            if (t === 0) return; // the question comes first
            const h = histogram(share[k].map((v) => Math.min(v, 0.99999)), 0, 1, 16);
            p.bars(h.left, 1 / 16, h.density.map((d) => d / 16), ink.random, { alpha: 0.85 });
            if (t > 0.4) p.curve((x) => arcsine(x) / 16, { color: ink.theory, width: 2.25, from: 0.003, to: 0.997 });
          }
        },
        over: (p, t, ink) => {
          if (view === "changes" && t > 0.2) p.note("average", expectedChanges(2 * Math.ceil((t * games) / 2)), 0.47, { dx: 6, color: ink.theory });
        },
      }),
    ];
  },
  readouts: ({ score, changes, share }, { games, view }, t) => {
    const k = Math.max(1, Math.round((t * games) / EVERY));
    const one = share[k].filter((v) => v >= 0.85 - 1e-9 || v <= 0.15 + 1e-9).length / PAIRS;
    return [
      { label: "Your lead now", value: num(score[0][Math.round(t * games)], 0), ink: "random" },
      { label: "Lead changes, average of all pairs", value: num(mean(changes[k]), 1), theory: num(expectedChanges(k * EVERY), 1), ink: "random" },
      view === "changes"
        ? { label: "Pairs with 5 changes or fewer", value: pct(changes[k].filter((v) => v <= 5).length / PAIRS, 0) }
        : { label: "Pairs where one leads 85% of the time", value: pct(one, 0), theory: "51% in a long game" },
    ];
  },
  legend: ({ view }) => [
    { mark: "line", ink: "random", label: "Your lead (orange area: you are ahead)" },
    { mark: "dot", ink: "ink", label: "The lead changes hands" },
    view === "changes" ? { mark: "dash", ink: "theory", label: "Exact average" } : { mark: "line", ink: "theory", label: "Arcsine law" },
  ],
});

const CROWD = 400;

/** A better player: the edge grows like n, luck like the square root of n. */
const edge = scene<{ p: number; games: number; seed: number }, { path: Float64Array[]; at: Float64Array }>({
  title: "Edge against luck",
  description:
    "On the left, four hundred scores spread out from zero while their average climbs along a straight blue line. Teal curves mark the range that holds 95% of them. It widens like a square root. On the right, two curves race: the expected lead of the better player, a straight line, and the size of ordinary luck, a square root. At first luck is much larger. After a certain number of games the straight line overtakes it, and from then on the better player is almost surely ahead.",
  initial: { p: 0.52, games: 100, seed: 35 },
  seconds: 9,
  controls: [
    { slider: "p", label: "Chance that the better player wins a game", min: 0.5, max: 0.6, step: 0.01, text: (v) => pct(v, 0) },
    { slider: "games", label: "Games played", min: 100, max: 2500, step: 100, text: int },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Now one player is a little better and wins 52% of the games. After 100 games, in how many of 100 such pairs is the better player *not* ahead?",
        min: 0,
        max: 60,
        start: 10,
        truth: 38,
        format: int,
        why: "The edge is worth 4 games after 100. Ordinary luck is worth up to 20 in either direction.",
      },
      caption: "The blue line is the **edge**, 4 games after 100. The scores around it are luck. The edge is there, and you cannot see it.",
    },
    {
      from: 0,
      to: 1,
      params: { games: 2500 },
      predict: {
        question: "They go on to 2,500 games, 25 times as many. What happens to the edge and to the luck?",
        options: ["Both grow 25 times", "The edge grows 25 times, luck 5 times", "The edge stays, luck shrinks"],
        answer: 1,
        reveal: "The average grows with $n$, the standard deviation with $\\sqrt n$.",
      },
      caption: "The straight line overtakes the square root after about 2,400 games. That is where the edge is as large as the luck. After 2,500 games, 98 of 100 better players are ahead.",
    },
    { from: 0, to: 1, params: { p: 0.5, games: 2500 }, caption: "Equal players. The average stays at 0 and only luck is left. After 625 games the typical gap is 25, and after 2,500 it is 50. **Four times the games, twice the spread.**" },
    { from: 0, to: 1, params: { p: 0.55, games: 2500 }, caption: "A win chance of 55%. The edge is 2.5 times larger, and it passes the luck after 380 games in place of 2,400. The number of games you need falls with the *square* of the edge." },
  ],
  time: { name: "Games", text: (t, _, { games }) => `${int(t * games)} games` },
  world: ({ p, games, seed }) => {
    const rng = createRng(seed);
    const points = 100;
    const gap = games / points;
    const path = Array.from({ length: CROWD }, () => {
      const line = new Float64Array(points + 1);
      let s = 0;
      for (let k = 1; k <= games; k++) {
        s += rng.uniform() < p ? 1 : -1;
        if (k % gap === 0) line[k / gap] = s;
      }
      return line;
    });
    return { path, at: range(0, games, points) };
  },
  panels: ({ path, at }, { p, games }) => {
    const drift = 2 * p - 1;
    const luck = (n: number) => 1.96 * Math.sqrt(4 * p * (1 - p) * n);
    const top = Math.max(drift * games + 1.35 * luck(games), 10);
    const cross = drift > 0 ? (1.96 ** 2 * 4 * p * (1 - p)) / drift ** 2 : Infinity;
    const fine = range(0, games, 120);
    return [
      chart({
        id: "scores",
        label: "Four hundred scores, their average and the range that holds 95% of them",
        height: 340,
        span: 7,
        scrub: true,
        x: { min: 0, max: games, label: "Games played" },
        y: { min: -1.35 * luck(games), max: top, label: "Lead of the better player, in games" },
        reveal: true,
        still: (c, ink) => {
          for (let i = 0; i < 160; i++) c.line(at, path[i], { color: ink.random, width: 1, alpha: 0.24 });
          c.line(fine, fine.map((n) => drift * n + luck(n)), { color: ink.theory, width: 2 });
          c.line(fine, fine.map((n) => drift * n - luck(n)), { color: ink.theory, width: 2 });
          c.line(fine, fine.map((n) => drift * n), { color: ink.drift, width: 3 });
        },
        draw: (c, _, ink) => c.rule("y", 0, { color: ink.ink3, dash: [], width: 1 }),
      }),
      chart({
        id: "race",
        label: "The expected lead against the size of ordinary luck",
        height: 340,
        span: 5,
        scrub: true,
        x: { min: 0, max: games, label: "Games played" },
        y: { min: 0, max: 1.18 * Math.max(luck(games), drift * games), label: "Games" },
        draw: (c, t, ink) => {
          const now = t * games;
          c.curve(luck, { color: ink.random, width: 3, from: 0, to: now });
          c.curve((n) => drift * n, { color: ink.drift, width: 3, from: 0, to: now });
          if (cross <= now) c.rule("x", cross, { color: ink.theory });
        },
        over: (c, t, ink) => {
          const now = t * games;
          c.dot(now, luck(now), ink.random);
          c.dot(now, drift * now, ink.drift);
          const high = drift * games * 0.72 > luck(games * 0.72); // is the edge already the larger one?
          if (t > 0.5) c.note("luck", games * 0.5, luck(games * 0.5), { dx: -6, dy: high ? 20 : -10, align: high ? "left" : "right", color: ink.random });
          if (t > 0.72) c.note("edge", games * 0.72, drift * games * 0.72, { dx: high ? -8 : 6, dy: high || !drift ? -10 : 18, align: high ? "right" : "left", color: ink.drift });
          if (cross <= now) c.note(`${int(cross)} games`, cross, 0, { dx: cross > games * 0.6 ? -6 : 6, dy: -8, align: cross > games * 0.6 ? "right" : "left", color: ink.theory });
        },
      }),
    ];
  },
  readouts: ({ path, at }, { p, games }, t) => {
    const k = Math.max(1, Math.round(t * 100));
    const n = at[k];
    const now = path.map((line) => line[k]);
    return [
      { label: "Average lead", value: num(mean(now), 1), theory: num((2 * p - 1) * n, 1), ink: "drift" },
      { label: "Standard deviation of the lead", value: num(std(now), 1), theory: num(Math.sqrt(4 * p * (1 - p) * n), 1), ink: "random" },
      { label: p === 0.5 ? "Not ahead" : "Better player not ahead", value: pct(now.filter((v) => v <= 0).length / CROWD, 0), theory: pct(notAhead(Math.round((k * games) / 100), p), 0), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Scores (left), size of luck (right)" },
    { mark: "line", ink: "drift", label: "Average lead, the edge" },
    { mark: "line", ink: "theory", label: "95% range, and where edge meets luck" },
  ],
});

const LONG = 400;
const RUNS = 1500;

/** Steps that repeat or undo the last one: variance is no longer n. */
const remember = scene<{ repeat: number; seed: number }, { path: Float64Array[]; spread: Float64Array }>({
  title: "Steps that remember",
  description:
    "On the left, paths made of four hundred steps of size one. On the right, the variance of their position is measured as the steps go by. When every step is independent, the dots climb along a straight line. When a step tends to undo the one before, the dots stay below the line and the paths stay close to zero. When a step tends to repeat the one before, the dots rise above the line and the paths run away.",
  initial: { repeat: 0.5, seed: 13 },
  seconds: 8,
  controls: [
    { slider: "repeat", label: "Chance that a step repeats the last one", min: 0.2, max: 0.8, step: 0.05, text: (v) => pct(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      params: { repeat: 0.4 },
      guess: {
        question: "A traded price moves by 1 every minute, up or down. It bounces a little: only 40% of moves go the same way as the one before. The square-root rule gives a typical move of $\\sqrt{400} = 20$ after 400 minutes. What is it really?",
        min: 5,
        max: 30,
        step: 0.1,
        start: 20,
        truth: 16.3,
        format: (v) => num(v, 1),
        why: "Part of every step is taken back by the next one. The variance grows by about two thirds with every step, and not by 1.",
      },
      caption: "Each step takes back a part of the last one. The variance climbs in a straight line again, but a **flatter** one. If you scale up one-minute moves, you overstate the risk of the day.",
    },
    { from: 0, to: 1, params: { repeat: 0.5 }, caption: "Independent steps. The variance after $n$ steps is exactly $n$. On this slider it is the only setting at which the square-root rule can start from a single step." },
    { from: 0, to: 1, params: { repeat: 0.6 }, caption: "Steps that tend to repeat. After 400 steps the typical move is 24.5 and not 20. A rule that starts from one-day moves would now **understate** the risk." },
  ],
  time: { name: "Steps", text: (t) => `${int(t * LONG)} steps` },
  world: ({ repeat, seed }) => {
    const rng = createRng(seed);
    const square = new Float64Array(LONG / 20 + 1);
    const path: Float64Array[] = [];
    for (let i = 0; i < RUNS; i++) {
      const line = i < 60 ? new Float64Array(LONG + 1) : undefined;
      let step = rng.uniform() < 0.5 ? 1 : -1;
      let s = 0;
      for (let k = 1; k <= LONG; k++) {
        if (k > 1 && rng.uniform() > repeat) step = -step;
        s += step;
        if (line) line[k] = s;
        if (k % 20 === 0) square[k / 20] += (s * s) / RUNS;
      }
      if (line) path.push(line);
    }
    return { path, spread: square };
  },
  panels: ({ path, spread }, { repeat }) => {
    const xs = range(0, LONG, LONG);
    const exact = (n: number) => linkedVariance(n, repeat);
    const end = exact(LONG);
    const high = 3 * Math.sqrt(Math.max(end, LONG));
    return [
      chart({
        id: "paths",
        label: "Sixty paths of four hundred steps",
        height: 330,
        span: 6,
        scrub: true,
        x: { min: 0, max: LONG, label: "Steps" },
        y: { min: -high, max: high, label: "Position" },
        reveal: true,
        still: (p, ink) => {
          for (let i = 1; i < path.length; i++) p.line(xs, path[i], { color: ink.random, width: 1, alpha: 0.24 });
          p.line(xs, path[0], { color: ink.random, width: 2.25 });
          const f = range(0, LONG, 100);
          for (const s of [-1.96, 1.96]) p.line(f, f.map((n) => s * Math.sqrt(n)), { color: ink.drift, width: 1.75, dash: [6, 4] });
        },
      }),
      chart({
        id: "variance",
        label: "Variance of the position, measured and exact",
        height: 330,
        span: 6,
        scrub: true,
        x: { min: 0, max: LONG, label: "Steps" },
        y: { min: 0, max: 1.15 * Math.max(end, LONG), label: "Variance of the position" },
        draw: (p, t, ink) => {
          p.line([0, LONG], [0, LONG], { color: ink.drift, width: 2, dash: [6, 4] });
          p.curve((n) => Math.max(exact(n), 0), { color: ink.theory, width: 2.25, from: 0, to: t * LONG });
          for (let k = 1; k <= Math.floor((t * LONG) / 20 + 1e-9); k++) p.dot(k * 20, spread[k], ink.random, 3.5);
        },
        over: (p, _, ink) => p.note("square-root rule", LONG * 0.98, LONG * 0.98, { align: "right", dy: repeat > 0.5 ? 26 : -12, color: ink.drift }),
      }),
    ];
  },
  readouts: ({ spread }, { repeat }, t) => {
    // The variance is measured every 20 steps.
    const k = Math.floor((t * LONG) / 20 + 1e-9);
    if (!k) return ["Typical move so far", "Square-root rule says", "Variance ratio"].map((label, i) => ({ label, value: "not yet", ink: (["random", "drift", "theory"] as const)[i] }));
    return [
      { label: "Typical move so far", value: num(Math.sqrt(spread[k]), 1), theory: num(Math.sqrt(linkedVariance(k * 20, repeat)), 1), ink: "random" },
      { label: "Square-root rule says", value: num(Math.sqrt(k * 20), 1), ink: "drift" },
      { label: "Variance ratio", value: num(spread[k] / (k * 20), 2), theory: num(linkedVariance(k * 20, repeat) / (k * 20), 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Paths, and their measured variance" },
    { mark: "dash", ink: "drift", label: "What the square-root rule says" },
    { mark: "line", ink: "theory", label: "Exact variance" },
  ],
});

export const scenes = { "score-on-the-door": door, "edge-against-luck": edge, "steps-that-remember": remember };
