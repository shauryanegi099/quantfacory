import { chart, histogram, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { distanceStep, heldAtCap, keeps, minuteOfRound, PLAYERS, reachesCap, STAKE, touchedInside, transform, type Rule } from "./maths";

const STEPS = 300;
const PATHS = 1200;
const FINE = 100;
const ABOVE: Record<string, number> = { half: 1 / 3, flip: 0.5, ahead: 0.5, fold: 1 };

const flip = scene<{ rule: string; seed: number }, { B: Float64Array; X: Float64Array; clock: Float64Array; at: Float64Array[]; square: Float64Array; above: Float64Array }>({
  title: "Change the moves by a rule",
  description:
    "A thin grey Brownian path B runs from left to right. An orange path X is made from the same moves by a rule: stand still while B is below 0, or flip the sign of the moves, or fold the path up at 0. In the middle a histogram collects the places of 1,200 such paths, with the bell curve of Brownian motion beside it. On the right a clock adds up the squared moves of X and is compared with the diagonal, where a Brownian clock runs.",
  initial: { rule: "half", seed: 121 },
  seconds: 9,
  controls: [
    {
      choice: "rule",
      label: "The rule for X",
      options: [
        { value: "half", label: "stand still while B is below 0" },
        { value: "flip", label: "flip moves while B is below 0" },
        { value: "ahead", label: "flip moves while X is ahead" },
        { value: "fold", label: "fold B up at 0" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "While B is above 0, X makes the same moves as B, but 1.41 times as large. While B is below 0, X stands still. No move of X favours a side. How many of 100 such paths end above their start?",
        min: 0,
        max: 100,
        start: 50,
        truth: 100 / 3,
        format: (v) => int(v),
        why: "One in three. X stands still for long stretches and slips a little below its start each time B visits 0. The paths that do rise go further. So the average is 0 and the average square is 1, **as for Brownian motion, and X is something else.** Its clock gives it away.",
      },
      caption: "The average of X is 0 and its average square is 1, as for Brownian motion. But its clock stops and runs, and the pile is lopsided.",
    },
    {
      from: 0,
      to: 1,
      params: { rule: "flip" },
      predict: {
        question: "Now X copies every move of B, but with the opposite sign while B is below 0. What does the pile of 1,200 ends look like?",
        options: ["Most paths end above the start, because falls below 0 turn into rises", "Lopsided again, with most paths a little below the start", "Like the bell curve of Brownian motion"],
        answer: 2,
        reveal: "The next move is normal with mean 0, and so is its mirror image. The rule cannot see which of the two it gets.",
      },
      caption: "Another path, the same pile. And the clock runs at speed 1 **on this path**, not only on average.",
    },
    { from: 0, to: 1, params: { rule: "ahead" }, caption: "Another rule: flip every move while X itself is ahead. It changes the path again and the pile not at all. Any rule will do that flips or does not flip, and looks only back." },
    { from: 0, to: 1, params: { rule: "fold" }, caption: "Here X is B, folded up at 0. It has no jumps and its clock is right. But from 0 it can only rise, so it is not a fair game. **A right clock alone is not enough.**" },
  ],
  time: { name: "Time", text: (t) => `time ${num(t)}` },
  world: ({ rule, seed }) => {
    const rng = createRng(seed);
    // The path that is drawn gets 100 small moves inside every step, so that its clock is sharp.
    const fine = Float64Array.from({ length: STEPS * FINE }, () => rng.normal() / Math.sqrt(STEPS * FINE));
    const drawn = transform(rule as Rule, fine, new Float64Array(fine.length + 1));
    const B = new Float64Array(STEPS + 1);
    const X = new Float64Array(STEPS + 1);
    const clock = new Float64Array(STEPS + 1);
    for (let i = 0; i < STEPS; i++) {
      B[i + 1] = B[i];
      clock[i + 1] = clock[i];
      for (let k = i * FINE; k < (i + 1) * FINE; k++) {
        B[i + 1] += fine[k];
        clock[i + 1] += (drawn[k + 1] - drawn[k]) ** 2;
      }
      X[i + 1] = drawn[(i + 1) * FINE];
    }
    const square = new Float64Array(STEPS + 1);
    const above = new Float64Array(STEPS + 1);
    const moves = new Float64Array(STEPS);
    const at = Array.from({ length: PATHS }, () => {
      for (let i = 0; i < STEPS; i++) moves[i] = rng.normal() / Math.sqrt(STEPS);
      const line = transform(rule as Rule, moves, new Float64Array(STEPS + 1));
      for (let i = 0; i <= STEPS; i++) {
        square[i] += line[i] ** 2 / PATHS;
        if (line[i] > 0) above[i] += 1 / PATHS;
      }
      return line;
    });
    return { B, X, clock, at, square, above };
  },
  panels: ({ B, X, clock, at }, { rule }) => {
    const times = range(0, 1, STEPS);
    return [
      chart({
        id: "path",
        label: "The Brownian path B and the path X made from its moves",
        height: 320,
        span: 5,
        scrub: true,
        x: { min: 0, max: 1, ticks: [0, 0.5, 1], label: "Time" },
        y: { min: -2.4, max: 2.4, ticks: [-2, -1, 0, 1, 2], label: "B and X" },
        draw: (p, t, ink) => {
          const n = Math.round(t * STEPS) + 1;
          p.line(times, B, { color: ink.ink, width: 1.4, alpha: 0.6, count: n });
          p.line(times, X, { color: ink.random, width: 2.6, count: n });
        },
      }),
      chart({
        id: "pile",
        label: "Where 1,200 such paths are now",
        height: 320,
        span: 4,
        margin: { left: 14 },
        x: { min: -3, max: 3, ticks: [-2, 0, 2], label: "X now" },
        y: { min: 0, max: rule === "fold" ? 1.3 : 1, ticks: [], label: "1,200 paths" },
        draw: (p, t, ink) => {
          const i = Math.max(Math.round(t * STEPS), 1);
          if (t < 0.01) return;
          const h = histogram(Float64Array.from(at, (line) => line[i]), -3, 3, 40);
          p.bars(h.left, h.width, h.density, ink.random, { alpha: 0.7 });
          const s = Math.sqrt(i / STEPS);
          p.curve((x) => normPdf(x / s) / s, { color: ink.theory, width: 2.5 });
        },
      }),
      chart({
        id: "clock",
        label: "The clock of X: its squared moves added up",
        height: 320,
        span: 3,
        scrub: true,
        margin: { left: 26 },
        x: { min: 0, max: 1, ticks: [0, 0.5, 1], label: "Time" },
        y: { min: 0, max: 2, ticks: [0, 1, 2], label: "Clock of X" },
        draw: (p, t, ink) => {
          p.line([0, 1], [0, 1], { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(times, clock, { color: ink.random, width: 2.6, count: Math.round(t * STEPS) + 1 });
        },
      }),
    ];
  },
  readouts: ({ clock, square, above }, { rule }, t) => {
    const i = Math.round(t * STEPS);
    if (i < 5) return [{ label: "Paths above their start", value: "not yet" }];
    return [
      { label: "Clock of this path", value: num(clock[i]), theory: num(t), ink: "random" },
      { label: "Average square", value: num(square[i]), theory: num(t), ink: "random" },
      { label: "Paths above their start", value: pct(above[i], 0), theory: pct(ABOVE[rule], 0), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "ink", label: "Brownian path B" },
    { mark: "line", ink: "random", label: "X, made from the same moves" },
    { mark: "line", ink: "theory", label: "Brownian motion: bell curve and clock" },
  ],
});

const ROUNDS = 10;

const quiz = scene<{ limit: number; seed: number }, { left: number[]; place: number[]; out: number[] }>({
  title: "Double or nothing until the hour",
  description:
    "A field of 1,024 dots stands for the players of a quiz show, each with 100. In every round half of those still in lose everything and the other half double. The rounds come closer and closer together, at 30, 45, 52 and a half minutes, so that infinitely many fit into the hour. On the right the average of all players stays at 100 after every round, while the money of each player still in climbs. When the hour is over, nobody has anything left, unless the show stops its winners after a fixed number of rounds.",
  initial: { limit: 0, seed: 3 },
  seconds: 10,
  controls: [
    { slider: "limit", label: "The show stops a winner after", min: 0, max: 9, step: 1, text: (v) => (v ? `${int(v)} rounds` : "never") },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "1,024 players start with 100 each. In every round a player doubles or loses everything, with equal chances. Round 1 is at minute 30, round 2 at minute 45, and each wait is half the one before. What does a player have on average when the hour is over?",
        min: 0,
        max: 200,
        start: 100,
        truth: 0,
        format: (v) => int(v),
        why: "After every single round the average is 100. But infinitely many rounds fit into the hour, and nobody wins them all. **Each round is fair, and the hour is not.**",
      },
      caption: "The average stays at 100 round after round, held by fewer and fewer players. The last one plays on, and at the full hour nobody is left.",
    },
    {
      from: 0,
      to: 1,
      params: { limit: 5 },
      predict: {
        question: "Now the show stops every player who has won 5 rounds and pays out. What does a player have on average when the hour is over?",
        options: ["Still 0", "100", "3,200"],
        answer: 1,
        reveal: "Now 32 players leave with 3,200 each. That is 100 for each of the 1,024.",
      },
      caption: "32 players leave with 3,200 each, and the average stays at 100 to the end. With a limit, only a fixed number of rounds counts.",
    },
    { from: 0, to: 1, params: { limit: 8 }, caption: "With a limit of 8 rounds, 4 players leave with 25,600. The average is 100 again. **It is 100 for every limit, however high, and 0 without one.**" },
  ],
  time: {
    name: "Clock",
    text: (t) => {
      if (t >= 0.93) return "the hour is over";
      const k = Math.floor(phase(t, 0.03, 0.85) * ROUNDS);
      const m = minuteOfRound(k);
      const s = Math.floor(60 * (m - Math.floor(m)));
      return `round ${k}, minute ${Math.floor(m)}:${String(s).padStart(2, "0")}`;
    },
  },
  world: ({ limit, seed }) => {
    const rng = createRng(seed);
    // out[j]: the round in which player j loses. Players meet in pairs, one doubles and the other loses.
    const out = new Array<number>(PLAYERS).fill(Infinity);
    let alive = Array.from({ length: PLAYERS }, (_, j) => j);
    const left = [PLAYERS];
    for (let k = 1; alive.length && !(limit && k > limit) && k < 60; k++) {
      for (let i = alive.length - 1; i > 0; i--) {
        const j = Math.floor(rng.uniform() * (i + 1));
        [alive[i], alive[j]] = [alive[j], alive[i]];
      }
      const next: number[] = [];
      if (alive.length === 1) {
        if (rng.uniform() < 0.5) next.push(alive[0]);
        else out[alive[0]] = k;
      } else
        for (let i = 0; i < alive.length; i += 2) {
          next.push(alive[i]);
          out[alive[i + 1]] = k;
        }
      alive = next;
      left.push(alive.length);
    }
    return { left, place: [], out };
  },
  panels: ({ left, out }, { limit }) => {
    const round = (t: number) => (t >= 0.93 ? 99 : Math.floor(phase(t, 0.03, 0.85) * ROUNDS));
    const still = (k: number) => left[Math.min(k, left.length - 1)];
    const holds = (k: number) => STAKE * 2 ** Math.min(k, limit || k);
    const average = (k: number) => (still(k) * holds(Math.min(k, 60))) / PLAYERS;
    return [
      {
        id: "players",
        label: "1,024 players. Those still in are orange",
        height: 340,
        span: 5,
        draw: (p, t) => {
          const k = round(t);
          const cell = Math.min(p.w, p.h) / 32;
          const x0 = (p.w - 32 * cell) / 2;
          const y0 = (p.h - 32 * cell) / 2;
          const big = Math.min(cell * (0.34 + 0.09 * Math.min(k, limit || 10)), cell * 1.35);
          const order = (f: (j: number) => boolean, r: number, color: string, alpha: number) => {
            p.ctx.globalAlpha = alpha;
            p.ctx.fillStyle = color;
            for (let j = 0; j < PLAYERS; j++) {
              if (!f(j)) continue;
              p.ctx.beginPath();
              p.ctx.arc(x0 + ((j % 32) + 0.5) * cell, y0 + (Math.floor(j / 32) + 0.5) * cell, r, 0, 7);
              p.ctx.fill();
            }
            p.ctx.globalAlpha = 1;
          };
          order((j) => out[j] <= k, cell * 0.16, p.ink.ink, 0.35);
          order((j) => out[j] > k, big, p.ink.random, 1);
        },
      },
      chart({
        id: "average",
        label: "Average of all 1,024 players over the hour",
        height: 340,
        span: 7,
        margin: { left: 52 },
        x: { min: 0, max: 60, ticks: [0, 30, 45, 60], label: "Minute" },
        y: { min: 0, max: 150, ticks: [0, 50, 100, 150], label: "Average of all players" },
        draw: (p, t, ink) => {
          const k = Math.min(round(t), ROUNDS);
          const xs = [0];
          const ys = [STAKE];
          for (let i = 1; i <= k; i++) {
            xs.push(minuteOfRound(i), minuteOfRound(i));
            ys.push(average(i - 1), average(i));
          }
          if (round(t) === 99) {
            xs.push(60, 60);
            ys.push(STAKE, average(99));
          }
          p.line([0, 60], [STAKE, STAKE], { color: ink.theory, width: 1.5, dash: [6, 4] });
          p.line(xs, ys, { color: ink.drift, width: 3.2 });
          for (let i = 1; i <= k; i++) p.line([minuteOfRound(i), minuteOfRound(i)], [0, 6], { color: ink.ink3, width: 1.5 });
        },
        over: (p, t, ink) => {
          const k = round(t);
          p.dot(k === 99 ? 60 : minuteOfRound(k), average(k), ink.drift, 6);
        },
      }),
    ];
  },
  readouts: ({ left }, { limit }, t) => {
    const k = t >= 0.93 ? 99 : Math.floor(phase(t, 0.03, 0.85) * ROUNDS);
    const still = left[Math.min(k, left.length - 1)];
    const each = STAKE * 2 ** Math.min(k, limit || k);
    return [
      { label: "Players with money", value: int(still), ink: "random" },
      { label: "Each of them has", value: still ? int(each) : "nobody is left", ink: "random" },
      { label: "Average of all 1,024", value: still ? num((still * each) / PLAYERS, 0) : "0", ink: "drift" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Has money" },
    { mark: "dot", ink: "ink", label: "Lost everything" },
    { mark: "line", ink: "drift", label: "Average of all players" },
    { mark: "dash", ink: "theory", label: "What a fair game keeps" },
  ],
});

const MANY = 1500;
const GRID = 150;

const leak = scene<{ freeze: boolean; cap: number; seed: number }, { shown: Float64Array[]; free: Float64Array; held: Float64Array; frozen: Float64Array }>({
  title: "The average that leaks away",
  description:
    "Many paths of X start at 1. Their moves are fair at every instant, but their size grows with the square of X, so a few paths shoot up in short spikes. In the second chart, the average of all 1,500 paths falls from 1 towards 0.68, close to the exact curve. When every path is frozen at the first moment it reaches a cap, the part of the average held by the frozen paths fills the gap exactly, and the average stays at 1.",
  initial: { freeze: false, cap: 5, seed: 52 },
  seconds: 9,
  controls: [
    { toggle: "freeze", label: "Freeze a path when it reaches the cap" },
    { slider: "cap", label: "Cap", min: 2, max: 20, step: 1, text: (v) => int(v), when: (p) => p.freeze },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "X starts at 1. At every instant it is as likely to rise as to fall, and it moves with the size $X^2$: wildly when it is high, hardly at all when it is low. What is the average of all paths at time 1?",
        min: 0,
        max: 2,
        step: 0.01,
        start: 1,
        truth: keeps(1),
        format: (v) => num(v),
        why: "Every move is fair, and a third of the average is gone. The spikes on the left have something to do with it: they are high, and at any fixed time hardly any path is on one.",
      },
      caption: "The average of 1,500 paths falls from 1 to about 0.68, close to the exact curve, although no single move has a direction.",
    },
    { from: 0, to: 1, params: { freeze: true }, caption: "Now each path is stopped when it first reaches 5, and keeps that value. Only about 8 in 100 get there. **With them held fast, the average stays at 1**, up to the luck of the draw." },
    {
      from: 0,
      to: 1,
      params: { freeze: true, cap: 20 },
      predict: {
        question: "With the cap at 5, the frozen paths held 0.42 of the average of 1. Raise the cap to 20. Only 17 paths in 1,000 reach it. How much do the frozen paths hold now?",
        options: ["Close to nothing, they are too few", "About 0.08, a fifth of the amount before", "About 0.34"],
        answer: 2,
        reveal: "The chance to reach a high cap falls like 1 divided by the cap, and what each path brings is the cap. The product settles near 0.32.",
      },
      caption: "Fewer paths, each worth more. The product no longer shrinks to 0: **about a third of the average sits on whatever cap you choose**, held by almost nobody.",
    },
    { from: 0, to: 1, params: { freeze: false }, caption: "Without a cap those paths fall back at once. At any fixed time hardly anyone is up there, and the third is missing. That is the gap between fair at every instant and fair." },
  ],
  time: { name: "Time", text: (t) => `time ${num(t)}` },
  world: ({ freeze, cap, seed }) => {
    const rng = createRng(seed);
    const h = 1 / GRID;
    const a = 1 / cap;
    const free = new Float64Array(GRID + 1);
    const held = new Float64Array(GRID + 1);
    const frozen = new Float64Array(GRID + 1);
    const shown: Float64Array[] = [];
    for (let j = 0; j < MANY; j++) {
      const line = j < 150 ? new Float64Array(GRID + 1) : null;
      let R = 1;
      let stopped = false;
      for (let i = 0; i <= GRID; i++) {
        if (i && !stopped) {
          const next = distanceStep(rng, R, h);
          const luck = rng.uniform();
          if (freeze && R - a < 0.6 && luck < touchedInside(R, next, a, h)) stopped = true;
          R = next;
        }
        const X = stopped ? cap : 1 / R;
        if (stopped) {
          held[i] += X / MANY;
          frozen[i] += 1 / MANY;
        } else free[i] += X / MANY;
        if (line) line[i] = X;
      }
      if (line) shown.push(line);
    }
    return { shown, free, held, frozen };
  },
  panels: ({ shown, free, held }, { freeze, cap }) => {
    const times = range(0, 1, GRID);
    const total = free.map((v, i) => v + held[i]);
    const exact = times.map((t) => keeps(Math.sqrt(t)));
    return [
      chart({
        id: "paths",
        label: "150 of the 1,500 paths of X",
        height: 340,
        span: 7,
        scrub: true,
        x: { min: 0, max: 1, ticks: [0, 0.5, 1], label: "Time" },
        y: { min: 0.2, max: 30, log: true, ticks: [0.2, 0.5, 1, 2, 5, 10, 20], label: "X, on a log scale" },
        draw: (p, t, ink) => {
          const n = Math.round(t * GRID) + 1;
          for (const line of shown) p.line(times, line, { color: ink.random, width: 1.1, alpha: 0.4, count: n });
          if (freeze) p.rule("y", cap, { color: ink.drift });
        },
        over: (p, t, ink) => {
          if (freeze) p.note(`cap ${cap}`, 1, cap, { dx: -4, dy: -7, align: "right", color: ink.drift });
        },
      }),
      chart({
        id: "average",
        label: "The average of all paths, and who holds it",
        height: 340,
        span: 5,
        scrub: true,
        x: { min: 0, max: 1, ticks: [0, 0.5, 1], label: "Time" },
        y: { min: 0, max: 1.4, ticks: [0, 0.5, 1], label: "Average of 1,500 paths" },
        draw: (p, t, ink) => {
          const n = Math.round(t * GRID) + 1;
          const xs = times.slice(0, n);
          p.band(xs, xs.map(() => 0), free.slice(0, n), ink.random, 0.35);
          if (freeze) p.band(xs, free.slice(0, n), total.slice(0, n), ink.drift, 0.4);
          p.line([0, 1], [1, 1], { color: ink.ink3, width: 1.2, dash: [3, 4] });
          p.line(times, total, { color: freeze ? ink.drift : ink.random, width: 2.8, count: n });
          if (!freeze) p.line(times, exact, { color: ink.theory, width: 2.4, dash: [6, 4], count: n });
        },
      }),
    ];
  },
  readouts: ({ free, held, frozen }, { freeze, cap }, t) => {
    const i = Math.round(t * GRID);
    const sd = Math.sqrt(t);
    const first = { label: "Average of all paths", value: num(free[i] + held[i]), theory: num(freeze ? 1 : keeps(sd)), ink: freeze ? "drift" : "random" } as const;
    if (!freeze) return [first, { label: "Missing", value: num(1 - free[i]), theory: num(1 - keeps(sd)), ink: "random" }];
    return [
      first,
      { label: "Paths frozen", value: pct(frozen[i], 1), theory: pct(reachesCap(cap, sd), 1), ink: "drift" },
      { label: "Held by the frozen paths", value: num(held[i]), theory: num(heldAtCap(cap, sd)), ink: "drift" },
    ];
  },
  legend: ({ freeze }) => [
    { mark: "line", ink: "random", label: "Paths of X" },
    { mark: "band", ink: "random", label: freeze ? "Held by paths below the cap" : "Average of all paths" },
    freeze ? { mark: "band", ink: "drift", label: "Held by frozen paths" } : { mark: "dash", ink: "theory", label: "Exact average" },
  ],
});

export const scenes = { "change-the-moves": flip, "double-until-the-hour": quiz, "average-that-leaks": leak };
