import type { Painter } from "@/lib/engine/draw";
import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { endless, FLOCK, follow, next, RINGS, stormShare, type Kind } from "./maths";

const SHEEP = 500;
const HOURS = 12;
const PLACES = ["Hill", "River", "Barn"];

/** 500 sheep walk between three places. The counts settle, the sheep do not. */
const flock = scene<{ start: string; seed: number }, { where: Uint8Array[]; counts: number[][]; spots: number[][][]; exact: number[][]; moved: number[] }>({
  title: "The flock settles",
  description:
    "Five hundred sheep, drawn as dots, walk between a hill, a river and a barn. Every hour each of them chooses its next place by the same table of chances. They all begin in one place. On the right the three counts are followed over twelve hours. Whatever the starting place, about 200 end up on the hill, 200 at the river and 100 in the barn. The counts then stay nearly the same, although some 220 sheep change their place every hour.",
  initial: { start: "2", seed: 14 },
  seconds: 11,
  controls: [
    { choice: "start", label: "They all begin", options: [{ value: "0", label: "on the hill" }, { value: "1", label: "at the river" }, { value: "2", label: "in the barn" }] },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "500 sheep begin in the barn. Every hour, 40% of the sheep in the barn stay there and the others go to the hill or the river. In the same hour, 10% of the sheep on the hill and 20% of those at the river go to the barn. How many sheep are in the barn after a day?",
        min: 0,
        max: 500,
        step: 5,
        start: 250,
        truth: 100,
        format: (v) => int(v),
        why: "The barn empties until as many come in as go out. With 200 on the hill, 200 at the river and 100 in the barn, $20 + 40 = 60$ come in and $60$ go out.",
      },
      caption: "Watch the three counts on the right.",
    },
    { from: 0, to: 1, params: { start: "0" }, caption: "Now they all begin on the hill. The first hours look different, and the end is the same. **The flock forgets where it began.**" },
    {
      from: 0,
      to: 1,
      params: { start: "0" },
      predict: {
        question: "After ten hours the counts hardly change any more. How many of the 500 sheep change their place in one hour then?",
        options: ["None, the flock has come to rest", "About 20", "About 220"],
        answer: 2,
        reveal: "40% of those on the hill leave every hour, 40% of those at the river and 60% of those in the barn: 80 + 80 + 60 = 220. As many arrive as leave.",
      },
      caption: "Stationary does not mean standing still. **The counts rest, the sheep do not.**",
    },
  ],
  time: { name: "Hour", text: (t) => `hour ${num(t * HOURS, 1)}` },
  world: ({ start, seed }) => {
    const rng = createRng(seed);
    const from = Number(start);
    // A spot inside each place for every sheep, spread evenly over a disc.
    const spots = Array.from({ length: SHEEP }, () =>
      PLACES.map(() => {
        const r = Math.sqrt(rng.uniform());
        const a = 2 * Math.PI * rng.uniform();
        return [r * Math.cos(a), r * Math.sin(a)];
      }).flat(),
    ).map((v) => [v.slice(0, 2), v.slice(2, 4), v.slice(4, 6)]);
    const where = [new Uint8Array(SHEEP).fill(from)];
    for (let h = 0; h < HOURS; h++) where.push(where[h].map((i) => next(rng, FLOCK[i])));
    const counts = where.map((w) => PLACES.map((_, j) => w.reduce((a, v) => a + (v === j ? 1 : 0), 0)));
    const moved = where.map((w, h) => (h ? w.reduce((a, v, s) => a + (v === where[h - 1][s] ? 0 : 1), 0) : 0));
    return { where, counts, spots, exact: follow(PLACES.map((_, j) => (j === from ? 1 : 0)), FLOCK, HOURS), moved };
  },
  panels: ({ where, counts, spots }) => [
    {
      id: "meadow",
      label: "Five hundred sheep between a hill, a river and a barn",
      height: 340,
      span: 6,
      draw: (p, t) => {
        const { ctx, w, h, ink } = p;
        const now = t * HOURS;
        const hour = Math.min(HOURS - 1, Math.floor(now));
        const go = ease(phase(now - hour, 0.15, 0.85));
        const R = Math.min(w * 0.2, h * 0.215);
        const centres = [
          [w * 0.23, h * 0.32],
          [w * 0.77, h * 0.32],
          [w * 0.5, h * 0.76],
        ];
        ctx.save();
        const at = Math.round(now);
        centres.forEach(([x, y], j) => {
          ctx.beginPath();
          ctx.arc(x, y, R * 1.12, 0, 7);
          ctx.globalAlpha = 0.09;
          ctx.fillStyle = [ink.drift, ink.random, ink.ink][j];
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = [ink.drift, ink.random, ink.ink3][j];
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.fillStyle = ink.ink2;
          ctx.font = `600 12.5px ${ink.font}`;
          ctx.textAlign = "center";
          ctx.fillText(`${PLACES[j]}: ${counts[at][j]}`, x, y - R * 1.12 - 7);
        });
        ctx.fillStyle = ink.ink;
        ctx.globalAlpha = 0.72;
        for (let s = 0; s < SHEEP; s++) {
          const [a, b] = [where[hour][s], where[hour + 1][s]];
          const [ax, ay] = [centres[a][0] + R * spots[s][a][0], centres[a][1] + R * spots[s][a][1]];
          const [bx, by] = [centres[b][0] + R * spots[s][b][0], centres[b][1] + R * spots[s][b][1]];
          ctx.beginPath();
          ctx.arc(ax + (bx - ax) * go, ay + (by - ay) * go, 1.9, 0, 7);
          ctx.fill();
        }
        ctx.restore();
      },
    },
    chart({
      id: "counts",
      label: "Number of sheep in each place, hour by hour",
      height: 340,
      span: 6,
      x: { min: 0, max: HOURS, label: "Hours", ticks: [0, 3, 6, 9, 12], format: (v) => int(v) },
      y: { min: 0, max: 520, ticks: [0, 100, 200, 300, 400, 500], label: "Sheep in each place", format: (v) => int(v) },
      draw: (p, t, ink) => {
        const now = t * HOURS;
        const hours = range(0, HOURS, HOURS);
        const count = Math.floor(now + 1e-9) + 1;
        if (now >= HOURS / 2) for (const level of [100, 200]) p.rule("y", level, { color: ink.theory, width: 2 });
        for (const j of [0, 1, 2]) {
          const color = [ink.drift, ink.random, ink.ink][j];
          p.line(hours, counts.map((c) => c[j]), { color, width: 2.5, count });
          for (let k = 0; k < count; k++) p.dot(k, counts[k][j], color, 3);
        }
      },
    }),
  ],
  readouts: ({ counts, exact, moved }, _, t) => {
    const h = Math.floor(t * HOURS + 1e-9);
    return [
      { label: "In the barn", value: int(counts[h][2]), theory: num(SHEEP * exact[h][2], 0) },
      { label: "On the hill", value: int(counts[h][0]), theory: num(SHEEP * exact[h][0], 0), ink: "drift" },
      { label: "Changed place in the last hour", value: h ? int(moved[h]) : "not yet", theory: h ? num(SHEEP * exact[h - 1].reduce((a, m, i) => a + m * (1 - FLOCK[i][i]), 0), 0) : undefined },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Hill" },
    { mark: "line", ink: "random", label: "River" },
    { mark: "line", ink: "ink", label: "Barn" },
    { mark: "dash", ink: "theory", label: "Where they settle" },
  ],
});

const STEPS = 24;
const SIZE = 30;
const NAMES = ["A", "B", "C", "D"];
const CAPTIONS: Record<Kind, string> = { good: "every place can be reached", split: "two separate halves", back: "back and forth", endless: "no end" };

/** Line with an arrow head, from one node to another. */
function arrow(p: Painter, x1: number, y1: number, x2: number, y2: number, r: number, side = 0) {
  const { ctx, ink } = p;
  const d = Math.hypot(x2 - x1, y2 - y1);
  const [ux, uy] = [(x2 - x1) / d, (y2 - y1) / d];
  const [ox, oy] = [-uy * side, ux * side];
  const [ax, ay, bx, by] = [x1 + ux * r + ox, y1 + uy * r + oy, x2 - ux * r + ox, y2 - uy * r + oy];
  ctx.save();
  ctx.strokeStyle = ink.ink3;
  ctx.fillStyle = ink.ink3;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx - ux * 5, by - uy * 5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.lineTo(bx - ux * 8 - uy * 3.6, by - uy * 8 + ux * 3.6);
  ctx.lineTo(bx - ux * 8 + uy * 3.6, by - uy * 8 - ux * 3.6);
  ctx.fill();
  ctx.restore();
}

/** Each condition of the theorem, broken once. */
const fail = scene<{ kind: string }, { fromA: number[][]; fromD: number[][]; home: number }>({
  title: "Four chains, one theorem",
  description:
    "On the left are places linked by arrows. In each circle, the blue half shows the chance to be there for a walker who began at A, the orange half for one who began at D. On the right is the chance to be at A, step by step, for both. If every place can be reached and nothing forces a rhythm, both lines meet at one quarter. If the places fall into two halves, the lines settle at one half and zero. If every step must change sides, the lines jump between one half and zero forever. If the row of places has no end, both fall to zero in the long run.",
  initial: { kind: "good" },
  seconds: 9,
  controls: [{ choice: "kind", label: "The chain", options: [
    { value: "good", label: "all conditions hold" },
    { value: "split", label: "two separate halves" },
    { value: "back", label: "every step changes sides" },
    { value: "endless", label: "a row without an end" },
  ] }],
  steps: [
    { from: 0, to: 1, caption: "Four places in a ring. A walker stays, goes on or goes back. One begins at A (blue), one at D (orange). On the right is the chance to find each of them at A. **The two lines meet at one quarter.** The start is forgotten." },
    {
      from: 0,
      to: 1,
      params: { kind: "split" },
      predict: {
        question: "Now A and B are linked, and C and D are linked, but there is no way between the two halves. What happens to the two lines?",
        options: ["They still meet, only later", "Each settles, but at a different level", "Neither ever settles"],
        answer: 1,
        reveal: "The walker from A settles at one half on A and one half on B. The walker from D is never there. There are many stationary distributions, and the start decides which one you get.",
      },
      caption: "**Not irreducible:** some places cannot be reached from others.",
    },
    { from: 0, to: 1, params: { kind: "back" }, caption: "**Periodic:** every step goes to a neighbour, so the walker changes sides at every step. One line is up when the other is down, and **neither ever settles.** The stationary distribution is still one quarter each. It is the share of *time*, and not the chance at a late step." },
    { from: 0, to: 1, params: { kind: "endless" }, caption: "**No end:** every place can be reached, and nothing forces a rhythm. But the row goes on forever, and the walkers spread out. In the end both lines fall to zero. The blue one is at 11.5% after 24 steps and at 1.8% after 1,000. There is nowhere to settle." },
  ],
  time: { name: "Step", text: (t) => `step ${int(t * STEPS)}` },
  world: ({ kind }) => {
    if (kind === "endless") return { fromA: endless(0, STEPS, SIZE), fromD: endless(3, STEPS, SIZE), home: SIZE };
    const P = RINGS[kind as Exclude<Kind, "endless">];
    return { fromA: follow([1, 0, 0, 0], P, STEPS), fromD: follow([0, 0, 0, 1], P, STEPS), home: 0 };
  },
  panels: ({ fromA, fromD, home }, { kind }) => {
    const row = kind === "endless";
    return [
      {
        id: "places",
        label: `Places and arrows: ${CAPTIONS[kind as Kind]}`,
        height: 330,
        span: 5,
        draw: (p, t) => {
          const { ctx, w, h, ink } = p;
          const n = Math.round(t * STEPS);
          const shown = row ? range(-4, 6, 10) : range(0, 3, 3);
          const r = row ? Math.min(w / 25, 15) : Math.min(w * 0.12, h * 0.13);
          const wide = Math.min(w * 0.27, h * 0.25);
          const spot = (k: number) => (row ? [w * 0.5 + ((k - 1) * w) / 11.6, h * 0.5] : [w / 2 + (k === 0 || k === 3 ? -wide : wide), h * 0.5 + (k < 2 ? -wide : wide)]);
          const link = (a: number, b: number, side: number) => arrow(p, ...(spot(a) as [number, number]), ...(spot(b) as [number, number]), r + 3, side);
          if (row) {
            for (let k = -4; k < 6; k++) {
              link(k, k + 1, 4);
              link(k + 1, k, 4);
            }
          } else
            RINGS[kind as Exclude<Kind, "endless">].forEach((line, i) =>
              line.forEach((v, j) => {
                if (i !== j && v > 0) link(i, j, 6);
              }),
            );
          ctx.save();
          ctx.textAlign = "center";
          for (const k of shown) {
            const [x, y] = spot(k);
            const at = k + home;
            for (const [mu, color, from] of [
              [fromA, ink.drift, Math.PI / 2],
              [fromD, ink.random, -Math.PI / 2],
            ] as const) {
              ctx.beginPath();
              ctx.fillStyle = color;
              ctx.globalAlpha = 0.85;
              ctx.arc(x, y, r * Math.sqrt(mu[n][at]), from, from + Math.PI);
              ctx.fill();
            }
            ctx.globalAlpha = 1;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, 7);
            ctx.strokeStyle = ink.ink2;
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.fillStyle = ink.ink2;
            ctx.font = `600 13px ${ink.font}`;
            const name = row ? (k === 0 ? "A" : k === 3 ? "D" : "") : NAMES[k];
            ctx.fillText(name, x, !row && k >= 2 ? y + r + 17 : y - r - 8);
          }
          if (row) {
            ctx.fillText("…", w * 0.02 + 4, h * 0.5 + 4);
            ctx.fillText("…", w * 0.98 - 4, h * 0.5 + 4);
          }
          ctx.restore();
        },
      },
      chart({
        id: "chance",
        label: "Chance to be at A, for a start at A and a start at D",
        height: 330,
        span: 7,
        x: { min: 0, max: STEPS, label: "Steps", ticks: [0, 6, 12, 18, 24], format: (v) => int(v) },
        y: { min: 0, max: 1.04, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Chance to be at A", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const n = Math.round(t * STEPS);
          const xs = range(0, STEPS, STEPS);
          if (n > 0 && kind !== "split") p.rule("y", row ? 0 : 0.25, { color: ink.theory, width: 2 });
          for (const [mu, color] of [
            [fromA, ink.drift],
            [fromD, ink.random],
          ] as const) {
            p.line(xs, mu.map((m) => m[home]), { color, width: 2.25, count: n + 1 });
            for (let k = 0; k <= n; k++) p.dot(k, mu[k][home], color, 3);
          }
        },
      }),
    ];
  },
  readouts: ({ fromA, fromD, home }, { kind }, t) => {
    const n = Math.round(t * STEPS);
    return [
      { label: "At A, began at A", value: pct(fromA[n][home]), ink: "drift" },
      { label: "At A, began at D", value: pct(fromD[n][home]), ink: "random" },
      { label: "Share of time at A, in the long run", value: kind === "split" ? "depends on the start" : kind === "endless" ? "0%" : "25%", ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Began at A" },
    { mark: "line", ink: "random", label: "Began at D" },
    { mark: "dash", ink: "theory", label: "Long-run share of time" },
  ],
});

const DAYS = 2000;
const MARKETS = 12;

/** Rare storms that last: how many days are stormy in the long run? */
const storm = scene<{ begin: number; end: number; seed: number }, { moves: Float64Array; stormy: Uint8Array; shares: Float64Array[]; x: Float64Array; spells: number[] }>({
  title: "Calm days and stormy days",
  description:
    "On the left are 2,000 daily moves of a made-up market. Calm days have small moves. A storm begins on 1 calm day in 100, and each stormy day is followed by a calm one with a chance of 1 in 20, so storms last 20 days on average. On the right, the share of stormy days so far, for this market and eleven others. The long-run share is one sixth. The lines approach it very slowly, because 2,000 days contain only about 17 storms. With shorter storms that begin more often, the same share is reached much sooner.",
  initial: { begin: 0.01, end: 0.05, seed: 8 },
  seconds: 10,
  controls: [
    { slider: "begin", label: "Chance that a storm begins", min: 0.005, max: 0.05, step: 0.005, text: (v) => pct(v) },
    { slider: "end", label: "Chance that a storm ends", min: 0.05, max: 0.5, step: 0.05, text: (v) => pct(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A calm day is followed by a stormy one with a chance of 1 in 100. A stormy day is followed by a calm one with a chance of 1 in 20. What share of all days is stormy in the long run?",
        min: 0,
        max: 50,
        step: 0.1,
        start: 2,
        truth: 16.7,
        format: (v) => `${num(v, 1)}%`,
        why: "As many storms must begin as end. That holds if there are five calm days for every stormy one: $5 \\times 1\\% = 1 \\times 5\\%$. So one day in six is stormy.",
      },
      caption: "Storms begin rarely, but they stay. **Look at the right side, too:** after 2,000 days some markets are still far from one sixth.",
    },
    { from: 0, to: 1, params: { end: 0.2 }, caption: "Storms begin as often as before, but they last 5 days instead of 20. Now fewer than one day in twenty is stormy. What counts is the balance of beginning and ending." },
    { from: 0, to: 1, params: { begin: 0.05, end: 0.25 }, caption: "Five times as many storms, each a fifth as long. The share is one sixth again, and the lines get there much faster. **The table decides two things: where a chain settles, and how fast.**" },
  ],
  time: { name: "Day", text: (t) => `day ${int(t * DAYS)}` },
  world: ({ begin, end, seed }) => {
    const rng = createRng(seed);
    const x = range(0, DAYS, DAYS);
    const shares: Float64Array[] = [];
    const moves = new Float64Array(DAYS);
    const stormy = new Uint8Array(DAYS);
    const spells: number[] = [0];
    for (let k = 0; k < MARKETS; k++) {
      let state = 0;
      let count = 0;
      const share = new Float64Array(DAYS + 1);
      for (let d = 0; d < DAYS; d++) {
        const now = rng.uniform() < (state ? 1 - end : begin) ? 1 : 0;
        if (k === 0) {
          stormy[d] = now;
          moves[d] = (now ? 3 : 1) * rng.normal();
          spells.push(spells[d] + (now && !state ? 1 : 0));
        }
        state = now;
        count += now;
        share[d + 1] = count / (d + 1);
      }
      shares.push(share);
    }
    return { moves, stormy, shares, x, spells };
  },
  panels: ({ moves, stormy, shares, x }, { begin, end }) => [
    chart({
      id: "moves",
      label: "Daily moves of one market, stormy days in orange",
      height: 330,
      span: 7,
      x: { min: 0, max: DAYS, label: "Days", format: (v) => int(v) },
      y: { min: -11, max: 11, ticks: [-10, -5, 0, 5, 10], label: "Move of the day, %", format: (v) => int(v) },
      reveal: true,
      still: (p, ink) => {
        const { ctx } = p.p;
        ctx.save();
        ctx.lineWidth = 1;
        for (const kind of [0, 1]) {
          ctx.beginPath();
          ctx.strokeStyle = kind ? ink.random : ink.drift;
          for (let d = 0; d < DAYS; d++) {
            if (stormy[d] !== kind) continue;
            ctx.moveTo(p.x(d + 0.5), p.y(0));
            ctx.lineTo(p.x(d + 0.5), p.y(moves[d]));
          }
          ctx.stroke();
        }
        ctx.restore();
      },
    }),
    chart({
      id: "share",
      label: "Share of stormy days so far, in twelve markets",
      height: 330,
      span: 5,
      x: { min: 0, max: DAYS, label: "Days", ticks: [0, 1000, 2000], format: (v) => int(v) },
      y: { min: 0, max: 0.6, ticks: [0, 0.2, 0.4, 0.6], label: "Stormy days so far", format: (v) => pct(v, 0) },
      reveal: true,
      still: (p, ink) => {
        for (const share of shares.slice(1)) p.line(x.slice(1), share.slice(1), { color: ink.random, width: 1, alpha: 0.45 });
        p.rule("y", stormShare(begin, end), { color: ink.theory, width: 2 });
        p.line(x.slice(1), shares[0].slice(1), { color: ink.random, width: 2.75 });
      },
    }),
  ],
  readouts: ({ shares, spells }, { begin, end }, t) => {
    const d = Math.round(t * DAYS);
    return [
      { label: "Stormy days so far", value: d ? pct(shares[0][d]) : "not yet", theory: d ? pct(stormShare(begin, end)) : undefined, ink: "random" },
      { label: "Storms so far", value: int(spells[d]), ink: "random" },
      { label: "Average length of a storm", value: `${num(1 / end, 0)} days`, ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Calm days" },
    { mark: "line", ink: "random", label: "Stormy days, and their share" },
    { mark: "dash", ink: "theory", label: "Long-run share" },
  ],
});

export const scenes = { "flock-settles": flock, "four-chains": fail, "calm-and-storm": storm };
