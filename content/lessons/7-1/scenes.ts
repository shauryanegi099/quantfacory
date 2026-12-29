import type { Painter } from "@/lib/engine/draw";
import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { brownianPath, partition } from "@/lib/engine/sims";
import { int, num } from "@/lib/format";
import { distance, FINE, FUNCTIONS, MAX, rebuilt, sellers, sides, smoothPath, SQUARES } from "./maths";

const KINDS = { back: "1 m out, then 1 m back", grow: "steadily from 20 m to 30 m", random: "at random, by small steps" } as const;

/** A square whose side moves: two strips, and a corner that the slope does not know about. */
const corners = scene<{ kind: string; moves: number; seed: number }, { x: Float64Array; area: Float64Array; record: Float64Array; missed: Float64Array }>({
  title: "Strips and corners",
  description:
    "On the left, a square ice rink is seen from above while its side grows and shrinks. Every move adds or removes two long strips along the sides, and one small square in the corner. In the middle, two lines are drawn over time: the measured area, and the area according to a record that counts only the strips. On the right, the corners are added up. When the side goes back and forth, the record falls further and further behind although the rink is not getting larger, and the corners add up to 60 square metres. When the side grows steadily in many small moves, the two lines lie on top of each other and the corners add up to very little.",
  initial: { kind: "back", moves: 60, seed: 7 },
  seconds: 12,
  controls: [
    { choice: "kind", label: "The side moves", options: Object.entries(KINDS).map(([value, label]) => ({ value, label })) },
    { slider: "moves", label: "Number of moves", min: 6, max: 600, step: 6, text: int },
    { seed: true, when: ({ kind }) => kind === "random" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A square ice rink has sides of 20 m. Every night the side grows by 1 m, every day it melts back by 1 m. The keeper does not measure the area. They add up 2 × side × change, each time with the side before the change. After 30 days and nights the rink is as it was. By how much does the record say the area has changed?",
        min: -200,
        max: 200,
        start: 0,
        truth: -60,
        format: (v) => `${num(v, 0)} m²`,
        why: "The night adds $2\\times20\\times1 = 40$ to the record. The day takes away $2\\times21\\times1 = 42$. So each round trip loses 2 m² that never existed.",
      },
      caption: "The orange strips are the keeper's record. The blue corner is missing from it, and every move leaves out one more. On the right they pile up.",
    },
    {
      from: 0,
      to: 1,
      params: { moves: 6 },
      caption: "Slowly now. When the rink **grows**, the record forgets the corner. When it **shrinks**, two strips are taken away and the corner is taken away twice. Both mistakes push the record down.",
    },
    {
      from: 0,
      to: 1,
      params: { kind: "grow", moves: 60 },
      caption: "The side grows steadily, in 60 small moves. Each corner measures only $\\frac16 \\times \\frac16$ m. All 60 together make 1.7 m², on an area that grew by 500. With more and smaller moves even that would vanish.",
    },
    {
      from: 0,
      to: 1,
      params: { kind: "random", moves: 600 },
      predict: {
        question: "Now the side moves at random, 600 times. Each move is small, about 0.3 m. What do all the corners add up to?",
        options: ["Nearly nothing, as in steady growth", "About 60 m², as with the 60 large moves", "It can be anything"],
        answer: 1,
        reveal: "Ten times as many moves, and each square is ten times smaller. The product stays.",
      },
      caption: "The corners add up to about 60 again, along a nearly straight line, on whichever path you draw. Smaller moves do not help, because a random side needs **more** of them to get anywhere.",
    },
  ],
  time: { name: "Moves", text: (t, _, { moves }) => `move ${int(Math.floor(t * moves + 1e-9))} of ${int(moves)}` },
  world: ({ kind, moves, seed }) => {
    const x = sides(kind, moves, seed);
    const area = x.map((s) => s * s);
    const record = rebuilt(x, (s) => s * s, (s) => 2 * s);
    return { x, area, record, missed: area.map((a, i) => a - record[i]) };
  },
  panels: ({ x, area, record, missed }, { moves }) => {
    const times = range(0, moves, moves);
    const all = [...area, ...record];
    const [lo, hi] = [Math.min(...all), Math.max(...all)];
    const pad = 0.12 * (hi - lo);
    const largest = Math.max(...x.map(Math.abs));
    return [
      {
        id: "rink",
        label: "The rink from above, with the strips and the corner of the present move",
        height: 310,
        span: 4,
        draw({ ctx, w, h, ink }: Painter, t: number) {
          const at = Math.min(t * moves, moves - 1e-9);
          const k = Math.floor(at);
          const f = Math.min((at - k) / 0.6, 1);
          const [before, after] = [Math.abs(x[k]), Math.abs(x[k + 1])];
          const size = Math.min(w - 16, h - 46);
          const unit = size / (largest * 1.03);
          const [left, foot] = [(w - size) / 2, h - 12];
          const [small, large] = [Math.min(before, after) * unit, Math.max(before, after) * unit];
          const strip = large - small;
          ctx.save();
          ctx.font = `500 12px ${ink.font}`;
          ctx.fillStyle = ink.ink2;
          ctx.fillText(`Side ${num(before + (after - before) * f, 1)} m`, 2, 13);
          ctx.fillStyle = ink.wash;
          ctx.fillRect(left, foot - small, small, small);
          // Growing: the ring appears. Shrinking: it fades.
          const there = after > before ? f : 1 - 0.8 * f;
          ctx.globalAlpha = 0.15 + 0.6 * there;
          ctx.fillStyle = ink.random;
          ctx.fillRect(left, foot - large, small, strip);
          ctx.fillRect(left + small, foot - small, strip, small);
          ctx.globalAlpha = 1;
          ctx.fillStyle = ink.drift;
          ctx.fillRect(left + small, foot - large, strip, strip);
          ctx.strokeStyle = ink.ink;
          ctx.lineWidth = 1.5;
          const now = (before + (after - before) * f) * unit;
          ctx.strokeRect(left, foot - now, now, now);
          ctx.fillStyle = ink.ink2;
          ctx.textAlign = "center";
          if (moves <= 12) ctx.fillText(after > before ? "growing: corner forgotten" : "shrinking: corner counted twice", left + small / 2, foot - small / 2);
          ctx.restore();
        },
      },
      chart({
        id: "area",
        label: "Measured area and the area by the record, move by move",
        height: 310,
        span: 4,
        scrub: true,
        x: { min: 0, max: moves, label: "Moves" },
        y: { min: lo - pad, max: hi + pad, label: "Area, m²", format: (v) => num(v, 0) },
        reveal: true,
        still: (p, ink) => {
          p.band(times, record, area, ink.drift, 0.25);
          p.line(times, area, { color: ink.ink, width: moves > 200 ? 1.5 : 2 });
          p.line(times, record, { color: ink.random, width: 2.25, dash: moves > 200 ? [] : [7, 4] });
        },
        over: (p, t, ink) => {
          const i = Math.floor(t * moves + 1e-9);
          p.dot(i, area[i], ink.ink);
          p.dot(i, record[i], ink.random);
        },
      }),
      chart({
        id: "corners",
        label: "All corners so far, added up",
        height: 310,
        span: 4,
        scrub: true,
        x: { min: 0, max: moves, label: "Moves" },
        y: { min: 0, max: Math.max(75, 1.25 * missed[moves]), label: "Corners added up, m²", format: (v) => num(v, 0) },
        reveal: true,
        still: (p, ink) => {
          p.area(times, missed, ink.drift, 0.25);
          p.line(times, missed, { color: ink.drift, width: 2.5 });
        },
        over: (p, t, ink) => p.dot(Math.floor(t * moves + 1e-9), missed[Math.floor(t * moves + 1e-9)], ink.drift),
      }),
    ];
  },
  readouts: ({ area, record, missed }, { kind, moves }, t) => {
    const i = Math.floor(t * moves + 1e-9);
    return [
      { label: "Measured area", value: `${num(area[i], 1)} m²` },
      { label: "Area by the record", value: `${num(record[i], 1)} m²`, ink: "random" },
      { label: "All corners so far", value: `${num(missed[i], 1)} m²`, theory: num(kind === "back" ? i : kind === "grow" ? (100 * i) / moves ** 2 : (SQUARES * i) / moves, 1), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "ink", label: "Measured area" },
    { mark: "dash", ink: "random", label: "Record: strips only" },
    { mark: "band", ink: "drift", label: "Corners" },
  ],
});

const levelAt = (t: number) => 1 + (MAX - 1) * t;
const piecesAt = (t: number) => partition(levelAt(t), MAX).length - 1;
const QUARTERS = Array.from({ length: (MAX - 1) * 4 + 1 }, (_, i) => 1 + i / 4);

/** The same recipe on a smooth curve and on a Brownian path, while the pieces get finer. */
const smoothOrRough = scene<{ fn: string; seed: number }, { smooth: Float64Array; rough: Float64Array; gaps: { n: number; smooth: number; rough: number }[] }>({
  title: "The gap that closes and the gap that stays",
  description:
    "The first two charts stand side by side. Each shows a function of a moving quantity as a solid line, and a dashed line that is rebuilt by adding up slope times move. On the left the quantity moves along a smooth curve, on the right along a Brownian path. Time is cut into more and more pieces. On the left the dashed line glides onto the solid one. On the right it stays away from it. A third chart shows the average distance of the two lines against the number of pieces: one line falls steadily, the other stays level.",
  initial: { fn: "square", seed: 3 },
  seconds: 11,
  controls: [
    {
      choice: "fn",
      label: "Function f",
      options: [
        { value: "square", label: "the square" },
        { value: "exp", label: "the exponential" },
        { value: "sin", label: "the sine" },
      ],
    },
    { seed: true },
  ],
  steps: [
    { from: 0, to: 0.25, caption: "The solid lines are the truth. The dashed lines are rebuilt: start at the right value, then keep adding **slope × move**. With few pieces, both miss." },
    {
      from: 0.25,
      to: 1,
      predict: {
        question: "Now time is cut into finer and finer pieces, up to 4,096. What happens to the two dashed lines?",
        options: ["Both land on the solid line", "Only the smooth one does", "Neither does"],
        answer: 1,
        reveal: "On the smooth curve the misses shrink faster than their number grows. On the rough path the two balance.",
      },
      caption: "In the last chart, the blue distance halves with every doubling of the pieces. The orange one settles at a fixed height. On a Brownian path, slope times move **does not add up to the change**, however finely you cut.",
    },
    { from: 0, to: 1, params: { fn: "exp" }, caption: "The exponential instead of the square. The orange distance settles at another height, but it does not go to zero. The square was no special case." },
  ],
  time: { name: "Pieces", text: (t) => `${int(piecesAt(t))} pieces` },
  world: ({ fn, seed }) => {
    const [smooth, rough] = [smoothPath(), brownianPath(FINE, 1, seed)];
    return { smooth, rough, gaps: QUARTERS.map((level) => ({ n: partition(level, MAX).length - 1, smooth: distance(smooth, fn, level), rough: distance(rough, fn, level) })) };
  },
  panels: ({ smooth, rough, gaps }, { fn }) => {
    const { f, slope, name } = FUNCTIONS[fn];
    const stride = 8;
    const fine = range(0, 1, FINE / stride);
    const side = (id: string, path: Float64Array, label: string, ink: "drift" | "random") => {
      const truth = fine.map((_, i) => f(path[i * stride]));
      const early = rebuilt(partition(1, MAX).map((c) => path[c]), f, slope);
      const all = [...truth, ...early, ...rebuilt(path, f, slope)];
      const [lo, hi] = [Math.min(...all), Math.max(...all)];
      return chart({
        id,
        label: `${name} along ${label}, and the line rebuilt from slope times move`,
        height: 310,
        span: 4,
        x: { min: 0, max: 1, label: "Time" },
        y: { min: lo - 0.08 * (hi - lo), max: hi + 0.08 * (hi - lo), label: `${name}, ${label.replace(/^an? /, "")}`, format: (v) => num(v, 1) },
        draw: (p, t, c) => {
          const cuts = partition(levelAt(t), MAX);
          const xs = cuts.map((k) => k / FINE);
          const line = rebuilt(cuts.map((k) => path[k]), f, slope);
          p.line(fine, truth, { color: c.ink, width: 1.75 });
          p.line(xs, line, { color: c[ink], width: 2.5, dash: [7, 4] });
          if (cuts.length <= 20) xs.forEach((s, i) => p.dot(s, line[i], c[ink], 3.5));
        },
      });
    };
    return [
      side("smooth", smooth, "a smooth curve", "drift"),
      side("rough", rough, "a Brownian path", "random"),
      chart({
        id: "gaps",
        label: "Average distance between the two lines, against the number of pieces",
        height: 310,
        span: 4,
        scrub: true,
        x: { min: 2, max: FINE, log: true, ticks: [2, 16, 128, 1024], format: int, label: "Pieces (log scale)" },
        y: { min: 0.0005, max: 4, log: true, ticks: [0.001, 0.01, 0.1, 1], format: String, label: "Distance of the lines (log)" },
        margin: { left: 52 },
        draw: (p, t, ink) => {
          const shown = gaps.filter((g) => g.n <= piecesAt(t));
          p.line(shown.map((g) => g.n), shown.map((g) => Math.max(g.smooth, 1e-6)), { color: ink.drift, width: 2.5 });
          p.line(shown.map((g) => g.n), shown.map((g) => Math.max(g.rough, 1e-6)), { color: ink.random, width: 2.5 });
        },
        over: (p, t, ink) => {
          const g = gaps.findLast((v) => v.n <= piecesAt(t)) ?? gaps[0];
          p.dot(g.n, g.smooth, ink.drift);
          p.dot(g.n, g.rough, ink.random);
        },
      }),
    ];
  },
  readouts: ({ gaps }, _, t) => {
    const g = gaps.findLast((v) => v.n <= piecesAt(t)) ?? gaps[0];
    return [
      { label: "Distance on the smooth curve", value: num(g.smooth, 4), theory: "0 in the limit", ink: "drift" },
      { label: "Distance on the Brownian path", value: num(g.rough, 3), theory: "not 0", ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "ink", label: "The true value" },
    { mark: "dash", ink: "drift", label: "Rebuilt, smooth curve" },
    { mark: "dash", ink: "random", label: "Rebuilt, Brownian path" },
  ],
});

const LEVELS = 9;
const COUNT = 1000;
const sellerLevel = (t: number) => Math.min(LEVELS, Math.floor(t * (LEVELS + 0.999)));

/** Traders who sold the square of a price and hold the slope against it. */
const squareSeller = scene<{ seed: number }, { paths: Float32Array[]; lost: Float64Array[] }>({
  title: "Trading more often makes the loss certain",
  description:
    "A thousand traders have each sold a contract that pays the square of a price after one year, and hold twice the price in shares against it. On the left, twelve of them are followed through the year: their results fall in large uneven steps when they trade rarely, and along nearly the same straight line when they trade often. On the right, a histogram shows the final results of all of them. With one trade a year it is wide and reaches from zero to far below. As they trade more often it closes in on a loss of 400, and not on zero.",
  initial: { seed: 21 },
  seconds: 11,
  controls: [{ seed: true }],
  steps: [
    {
      from: 0,
      to: 0.3,
      guess: {
        question: "A contract pays the square of a price in a year. The price is 100 now and will typically move by 20. A trader sells it for 100² = 10,000 and holds shares that match its slope at all times. What is the trader's average result?",
        min: -1000,
        max: 1000,
        step: 10,
        start: 0,
        truth: -400,
        format: (v) => num(v, 0),
        why: "The shares follow the slope. The bend costs the square of every move, and the squares of a year add up to $20^2 = 400$ on average.",
      },
      caption: "With few trades the results are all over the place, but none is above zero. Each trader has lost the squares of their own price moves.",
    },
    {
      from: 0.3,
      to: 1,
      predict: {
        question: "The traders now adjust their shares more and more often, up to 512 times a year. What happens to the results?",
        options: ["They close in on 0: a perfect hedge", "They close in on −400", "They stay as spread out as before"],
        answer: 1,
        reveal: "More trades make each square smaller, and there are more of them. Only the luck in the total disappears.",
      },
      caption: "The loss does not go away. It becomes **certain**. On the left, every trader slides down the same line, whatever the price does. A certain cost can be written into the price: the contract is worth 10,400 and not 10,000.",
    },
    { from: 1, to: 1, params: { seed: 5 }, caption: "A thousand other price paths, and nearly the same picture. This is the odd thing about squares of Brownian moves: random pieces, and a total that is not random." },
  ],
  time: { name: "Trades", text: (t) => (sellerLevel(t) ? `${int(2 ** sellerLevel(t))} trades a year` : "1 trade a year") },
  world: ({ seed }) => sellers(COUNT, LEVELS, seed),
  panels: ({ paths, lost }) => [
    chart({
      id: "year",
      label: "Results of twelve traders during the year",
      height: 340,
      span: 6,
      x: { min: 0, max: 1, label: "Part of the year" },
      y: { min: -1000, max: 60, ticks: [0, -200, -400, -600, -800, -1000], label: "Result so far" },
      draw: (p, t, ink) => {
        const level = sellerLevel(t);
        const stride = 2 ** (LEVELS - level);
        const xs = range(0, 1, 2 ** level);
        for (const path of paths) {
          let sum = 0;
          const ys = xs.map((_, i) => (i ? (sum -= (path[i * stride] - path[(i - 1) * stride]) ** 2) : 0));
          p.line(xs, ys, { color: ink.random, width: 1.5, alpha: 0.7 });
        }
        p.line([0, 1], [0, -400], { color: ink.theory, width: 2.25, dash: [6, 4] });
      },
    }),
    chart({
      id: "results",
      label: "Results of a thousand traders at the end of the year",
      height: 340,
      span: 6,
      margin: { left: 14 },
      x: { min: -1600, max: 50, ticks: [-1600, -1200, -800, -400, 0], label: "Result after one year" },
      y: { min: 0, max: 1, ticks: [], label: "1,000 traders" },
      draw: (p, t, ink) => {
        const results = lost[sellerLevel(t)].map((v) => Math.max(-v, -1599));
        const { left, width, density } = histogram(results, -1600, 50, 66);
        const top = Math.max(...density) * 1.12;
        p.bars(left, width, density.map((d) => d / top), ink.random, { alpha: 0.75 });
        p.rule("x", -400, { color: ink.theory, width: 2 });
      },
      over: (p, t, ink) => {
        p.text("−400", p.x(-400) - 6, p.box.top + 12, { align: "right", color: ink.theory });
        if (sellerLevel(t) < 2) p.text("or worse", p.box.left + 4, p.box.bottom - 60, { color: ink.random });
      },
    }),
  ],
  readouts: ({ lost }, _, t) => {
    const x = lost[sellerLevel(t)];
    const mean = x.reduce((a, b) => a + b, 0) / COUNT;
    const sd = Math.sqrt(x.reduce((a, b) => a + (b - mean) ** 2, 0) / (COUNT - 1));
    return [
      { label: "Average result", value: num(-mean, 0), theory: "−400", ink: "random" },
      { label: "Spread of the results", value: num(sd, 0), theory: num(400 * Math.sqrt(2 / 2 ** sellerLevel(t)), 0), ink: "random" },
      { label: "Best result of 1,000 traders", value: num(-Math.min(...x), 0), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Traders" },
    { mark: "dash", ink: "theory", label: "Exact average" },
  ],
});

export const scenes = { "square-corners": corners, "smooth-or-rough": smoothOrRough, "seller-of-squares": squareSeller };
