import type { Painter } from "@/lib/engine/draw";
import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { compact, int, num, pct } from "@/lib/format";
import { std } from "@/lib/quant/stats";
import { callAt, DELTA, dot, fits, LONG, PRICE, table } from "./maths";

const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const signed = (v: number) => (v > 0 ? `+${compact(v)}` : compact(v));

function put({ ctx, ink }: Painter, text: string, x: number, y: number, { color = ink.ink, size = 13, weight = 600, align = "center" as CanvasTextAlign, mono = false, alpha = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `${weight} ${size}px ${mono ? MONO : ink.font}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function box({ ctx }: Painter, x: number, y: number, w: number, h: number, color: string, { fill = 0, line = 0 } = {}) {
  ctx.save();
  if (fill) {
    ctx.globalAlpha = fill;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  if (line) {
    ctx.globalAlpha = 1;
    ctx.strokeStyle = color;
    ctx.lineWidth = line;
    ctx.strokeRect(x, y, w, h);
  }
  ctx.restore();
}

/** A row of returns meets the column of holdings, product by product. */
const rowScene = scene<{ short: number; days: string }, { rows: number[][]; v: number[]; P: number[]; at: (t: number) => { row: number; part: number; sum: number; done: number } }>({
  title: "One row, one profit",
  description: "A table holds the daily returns of three shares, one row per day. Above it stands the money held in each share. The current row moves down the table. In each row the three returns are multiplied by the three holdings, the products appear below the table and are added up, and the profit of that day is written at the end of the row and drawn as a bar.",
  initial: { short: 900_000, days: "one" },
  seconds: 11,
  controls: [
    {
      choice: "days",
      label: "Table",
      options: [
        { value: "one", label: "One day, everything falls 2%" },
        { value: "ten", label: "Ten days (synthetic)" },
      ],
    },
    { slider: "short", label: "Sold short in share C", min: 0, max: 1_500_000, step: 50_000, text: int },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You own shares for 1,000,000. You have also sold other shares short for 900,000, which earns money when they fall. Tomorrow every share falls by 2%. How much do you lose?",
        min: 0,
        max: 40_000,
        step: 500,
        start: 20_000,
        truth: 2000,
        format: int,
        why: "The shares you own lose 20,000. The ones you sold short bring 18,000. Only the difference of 100,000 is exposed to a move that all shares share.",
      },
      caption: "Three products and one sum. Holding times return for each share, then add. This is the dot product of lesson 0.6.",
    },
    { from: 0, to: 1, params: { days: "ten" }, caption: "Now ten days, one row each. The holdings stay where they are and the rows go by. Every row gives one profit, and no row knows about the others." },
    {
      from: 0,
      to: 1,
      params: { days: "ten", short: 0 },
      predict: { question: "Take the short sale away and keep the rest. What happens to the profits of the same ten days?", options: ["They all get larger", "They swing further, up and down", "Nothing much, C was only one of three"], answer: 1, reveal: "On most days the three shares move together. The short sale was cancelling a large part of most moves, good or bad." },
      caption: "Only one number in the column of holdings has changed. The table is the same, and eight of the ten bars have grown, some up and some down.",
    },
  ],
  time: { name: "Row", text: (t, w) => `day ${w.at(t).row + 1}` },
  world: ({ short, days }) => {
    const rows = days === "one" ? [[-0.02, -0.02, -0.02]] : table(10, 47);
    const v = [...LONG, -short];
    const P = rows.map((r) => dot(r, v));
    const ticks = rows.length * 4 + 1;
    return {
      rows,
      v,
      P,
      at: (t) => {
        const tick = Math.min(Math.floor(t * ticks), ticks - 1);
        const row = Math.min(Math.floor(tick / 4), rows.length - 1);
        const part = tick === ticks - 1 ? 4 : tick % 4;
        return { row, part, sum: dot(rows[row].slice(0, Math.min(part, 3)), v), done: part === 4 ? row + 1 : row };
      },
    };
  },
  panels: ({ rows, v, P, at }) => {
    const one = rows.length === 1;
    const steps = [0, 1, 2, 3].map((k) => dot(rows[0].slice(0, k), v));
    const top = one ? 24_000 : Math.max(...P.map(Math.abs), 12_000) * 1.15;
    return [
      {
        id: "table",
        label: "Returns by day, holdings above them, and the products of the current row",
        height: 340,
        span: 7,
        draw: (p, t) => {
          const { ink } = p;
          const now = at(t);
          const head = 40;
          const foot = 54;
          const first = 44;
          const wide = (p.w - first - 4) / 4;
          const high = Math.min(34, (p.h - head - foot - 10) / rows.length);
          const x = (j: number) => first + j * wide;
          const y = (r: number) => head + 6 + r * high;
          const strip = Math.min(p.h - foot + 4, y(rows.length) + 14);
          const size = Math.min(13.5, p.w / 27);
          p.ctx.save();
          p.ctx.translate(0, Math.max(0, (p.h - strip - 46) / 2.4));
          ["A", "B", "C"].forEach((name, j) => put(p, name, x(j) + wide / 2, 9, { color: ink.ink2, size: 12 }));
          put(p, "Profit", x(3) + wide / 2, 9, { color: ink.ink2, size: 12 });
          put(p, "Held", 2, 29, { color: ink.ink2, size: 12, align: "left" });
          v.forEach((m, j) => {
            const lit = now.part === j + 1;
            box(p, x(j) + 2, 19, wide - 4, 21, ink.drift, { fill: lit ? 0.4 : 0.14 });
            put(p, compact(m), x(j) + wide / 2, 30, { size });
          });
          rows.forEach((r, k) => {
            const here = k === now.row;
            if (here) box(p, 0, y(k), p.w - 2, high - 2, ink.ink3, { fill: 0.16 });
            put(p, `day ${k + 1}`, 2, y(k) + high / 2 - 1, { color: ink.ink2, size: 12, align: "left" });
            r.forEach((ret, j) => {
              if (here && now.part === j + 1) box(p, x(j) + 2, y(k), wide - 4, high - 2, ink.random, { fill: 0.4 });
              put(p, pct(ret, 1), x(j) + wide / 2, y(k) + high / 2 - 1, { size, weight: here ? 700 : 500, color: here ? ink.ink : ink.ink2 });
            });
            if (k < now.done) put(p, signed(P[k]), x(3) + wide / 2, y(k) + high / 2 - 1, { size, weight: 700 });
          });
          // The products of the current row, under their columns
          put(p, "Product", 2, strip + 9, { color: ink.ink2, size: 11, align: "left" });
          rows[now.row].forEach((ret, j) => {
            box(p, x(j) + 2, strip + 18, wide - 4, 26, ink.ink3, { line: 1 });
            if (now.part > j) put(p, signed(ret * v[j]), x(j) + wide / 2, strip + 31, { size });
          });
          box(p, x(3) + 2, strip + 18, wide - 4, 26, ink.drift, { line: 2 });
          put(p, "so far", x(3) + wide / 2, strip + 9, { color: ink.ink2, size: 11 });
          if (now.part > 0) put(p, signed(now.sum), x(3) + wide / 2, strip + 31, { size, weight: 700 });
          p.ctx.restore();
        },
      },
      one
        ? chart({
            id: "steps",
            label: "How the three products add up to the profit",
            height: 340,
            span: 5,
            margin: { left: 50 },
            x: { min: 0, max: 4, ticks: [0.5, 1.5, 2.5, 3.5], format: (k) => ["A", "B", "C", "Sum"][Math.floor(k)] },
            y: { min: -top, max: 6000, label: "Adding up", format: compact },
            draw: (plot, t, ink) => {
              const { part } = at(t);
              for (let k = 0; k < Math.min(part, 3); k++) plot.bars([k + 0.1], 0.8, [steps[k + 1]], steps[k + 1] < steps[k] ? ink.random : ink.theory, { base: steps[k], gap: 0 });
              if (part === 4) plot.bars([3.1], 0.8, [steps[3]], ink.drift, { gap: 0 });
              plot.rule("y", 0, { color: ink.ink3, dash: [] });
            },
            over: (plot, t, ink) => {
              const { part } = at(t);
              for (let k = 0; k < Math.min(part, 3); k++) plot.note(signed(steps[k + 1] - steps[k]), k + 0.5, Math.min(steps[k], steps[k + 1]), { dy: 17, align: "center", color: ink.ink });
              if (part === 4) plot.note(signed(steps[3]), 3.5, steps[3], { dy: 17, align: "center", color: ink.ink });
            },
          })
        : chart({
            id: "profits",
            label: "Profit of each day",
            height: 340,
            span: 5,
            margin: { left: 50 },
            x: { min: 0, max: rows.length, label: "Day", ticks: [0.5, 4.5, 9.5], format: (k) => int(Math.ceil(k)) },
            y: { min: -26_000, max: 26_000, label: "Profit of the day", format: compact },
            draw: (plot, t, ink) => {
              const now = at(t);
              const left = P.map((_, k) => k + 0.1);
              plot.bars(left.slice(0, now.done), 0.8, P.slice(0, now.done), ink.drift, { gap: 0 });
              if (now.done === now.row) plot.bars([now.row + 0.1], 0.8, [now.sum], ink.random, { gap: 0, alpha: 0.7 });
              plot.rule("y", 0, { color: ink.ink3, dash: [] });
            },
          }),
    ];
  },
  readouts: ({ P, v, rows, at }, _, t) => {
    const { done, row } = at(t);
    return [
      { label: "Money at risk if all move together", value: int(v.reduce((a, b) => a + b, 0)), ink: "drift" },
      { label: `Profit, day ${row + 1}`, value: done > row ? int(P[row]) : "adding", ink: "drift" },
      rows.length > 1 ? { label: "Typical size, all ten days", value: int(std(P)) } : { label: "Shares you own", value: int(v[0] + v[1]) },
    ];
  },
  legend: ({ days }) =>
    days === "one"
      ? [
          { mark: "bar", ink: "random", label: "Loses" },
          { mark: "bar", ink: "theory", label: "Earns" },
          { mark: "bar", ink: "drift", label: "Profit of the day" },
        ]
      : [
          { mark: "bar", ink: "drift", label: "Profit of the day" },
          { mark: "bar", ink: "random", label: "Still adding up" },
        ],
});

const SHIPS = [
  [6, 2, 15],
  [6, 3, 12],
  [7, 1, 20],
  [6, 4, 9],
  [8, 2, 30],
];
const FEES = [12, 90, 4];
const FACTOR = [1, 1, 2, 1, 2];
const OURS = [31, 39, 25, 47, 40];
const THEIRS = [30, 36, 28, 41, 45];

interface Pair {
  a: number[][];
  b: number[][];
  shapeA: number[];
  shapeB: number[];
  result: number[] | null;
  sign: string;
  nameA: string;
  nameB: string;
}

const PAIRS: Record<string, Pair> = Object.fromEntries(
  (
    [
      ["row", { a: SHIPS, b: [FEES], shapeA: [5, 3], shapeB: [3], sign: "×", nameA: "ships", nameB: "fees" }],
      ["days", { a: SHIPS, b: [FACTOR], shapeA: [5, 3], shapeB: [5], sign: "×", nameA: "ships", nameB: "factor" }],
      ["column", { a: SHIPS, b: FACTOR.map((v) => [v]), shapeA: [5, 3], shapeB: [5, 1], sign: "×", nameA: "ships", nameB: "factor" }],
      ["square", { a: [OURS], b: THEIRS.map((v) => [v]), shapeA: [5], shapeB: [5, 1], sign: "−", nameA: "ours", nameB: "theirs" }],
    ] as [string, Omit<Pair, "result">][]
  ).map(([key, pair]) => [key, { ...pair, result: fits(pair.shapeA, pair.shapeB) }]),
);

const stretch = scene<{ pair: string }, Pair & { count: number }>({
  title: "What NumPy does when shapes differ",
  description: "Two tables of numbers stand side by side, with their shapes written above them. The shapes are compared from the right. Where one of them has a single row or column, it is copied until both tables have the same size. Then the numbers are combined cell by cell into a third table. If the shapes do not fit, a cross appears and there is no result.",
  initial: { pair: "square" },
  seconds: 8,
  controls: [
    {
      choice: "pair",
      label: "Put together",
      options: [
        { value: "row", label: "A table and a row of three" },
        { value: "days", label: "A table and a row of five" },
        { value: "column", label: "A table and a column of five" },
        { value: "square", label: "A row of five and a column of five" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Two harbours each have five daily incomes. You ask for ours minus theirs, to compare day by day. Ours is stored as a row, theirs as a column. How many numbers come back?",
        min: 1,
        max: 30,
        step: 1,
        start: 5,
        truth: 25,
        format: int,
        why: "NumPy copies the row downwards and the column to the right until both are 5 by 5. It subtracts every one of their days from every one of ours, and gives no warning.",
      },
      caption: "Only the diagonal holds what you wanted. The other twenty numbers compare Monday with Thursday. Their average looks quite reasonable, and that makes the mistake hard to find.",
    },
    { from: 0, to: 1, params: { pair: "row" }, caption: "This is what the rule is made for. One row of fees, five rows of ships. The fees are copied to every day, and you never write a loop." },
    {
      from: 0,
      to: 1,
      params: { pair: "days" },
      predict: { question: "On two of the five days the harbour charges double. That gives five factors, one per day. The table has five rows and three columns. What does ships * factor do?", options: ["It multiplies each row by its own factor", "It stops with an error", "It multiplies the first three factors and ignores two"], answer: 1, reveal: "Shapes are compared from the right. 3 stands over 5, and neither of them is 1." },
      caption: "You know that five belongs to the days. NumPy only sees the last numbers, 3 and 5. This error is good news: it stops you.",
    },
    { from: 0, to: 1, params: { pair: "column" }, caption: "Stand the factors up as a column, with factor[:, None] or factor.reshape(5, 1). Now 3 meets 1 and 5 meets 5. The column is copied to the right, and each day gets its own factor." },
  ],
  time: { name: "Stage", text: (t, { result }) => (t < 0.3 ? "compare the shapes" : !result ? "no result" : t < 0.6 ? "copy" : "cell by cell") },
  world: ({ pair }) => ({ ...PAIRS[pair], count: PAIRS[pair].result?.reduce((a, b) => a * b, 1) ?? 0 }),
  panels: ({ a, b, shapeA, shapeB, result, sign, nameA, nameB }) => [
    {
      id: "grids",
      label: "Two tables of numbers, stretched to the same shape and combined",
      height: 330,
      span: 12,
      draw: (p, t) => {
        const { ink } = p;
        const rows = result?.[0] ?? 5;
        const cols = result?.[1] ?? 5;
        const columnsA = result ? cols : 3;
        const total = columnsA + cols + (result ? cols : 1.2);
        const gap = p.w < 500 ? 18 : 46;
        const cell = Math.min(58, (p.w - 2 * gap - 6) / total);
        const y0 = Math.min(Math.max(p.h * 0.34, 82), 116);
        const high = Math.min(40, Math.max(cell * 0.8, 28), (p.h - y0 - 4) / 5);
        const size = Math.min(16, cell * 0.46, high * 0.55);
        const start = (p.w - total * cell - 2 * gap) / 2;
        const xa = start;
        const xb = start + columnsA * cell + gap;
        const xc = xb + cols * cell + gap;

        // Shapes, written so that the last numbers stand above each other
        const compared = phase(t, 0.02, 0.26);
        const mid = p.w / 2;
        const slot = 30;
        [
          [nameA, shapeA],
          [nameB, shapeB],
        ].forEach(([name, shape], line) => {
          put(p, name as string, mid - 44, 13 + line * 21, { align: "right", color: ink.ink2 });
          (shape as number[]).forEach((n, k) => put(p, String(n), mid + 10 + (k - (shape as number[]).length + 1) * slot + slot, 13 + line * 21, { size: 16, weight: 700, mono: true }));
        });
        for (let k = 0; k < 2; k++) {
          if (compared < (k + 1) / 2) continue;
          const m = shapeA.at(-1 - k);
          const n = shapeB.at(-1 - k);
          const good = m === undefined || n === undefined || m === n || m === 1 || n === 1;
          if (k === 1 && !fits(shapeA.slice(-1), shapeB.slice(-1))) continue;
          const x = mid + 10 + slot - k * slot;
          box(p, x - 12, 2, 24, 43, good ? ink.theory : ink.random, { line: 2 });
          put(p, good ? "✓" : "✗", x, 56, { color: good ? ink.theory : ink.random, size: 15, weight: 800 });
        }

        const grid = (data: number[][], x: number, needRows: number, needCols: number, color: string, moved: number) => {
          for (let r = 0; r < needRows; r++)
            for (let c = 0; c < needCols; c++) {
              const real = r < data.length && c < data[0].length;
              const [r0, c0] = [Math.min(r, data.length - 1), Math.min(c, data[0].length - 1)];
              if (!real && moved === 0) continue;
              const px = x + (c0 + (c - c0) * moved) * cell;
              const py = y0 + (r0 + (r - r0) * moved) * high;
              box(p, px + 1, py + 1, cell - 2, high - 2, color, { fill: real ? 0.32 : 0.12 * moved });
              put(p, String(data[r0][c0]), px + cell / 2, py + high / 2, { size, alpha: real ? 1 : 0.65 * moved });
            }
        };
        const moved = result ? ease(phase(t, 0.3, 0.58)) : 0;
        grid(a, xa, result ? rows : a.length, columnsA, ink.drift, moved);
        grid(b, xb, result ? rows : b.length, result ? cols : b[0].length, ink.random, moved);
        put(p, nameA, xa + (columnsA * cell) / 2, y0 - 11, { color: ink.ink2, size: 12 });
        put(p, nameB, xb + ((b[0].length + (result ? cols - b[0].length : 0) * moved) * cell) / 2, y0 - 11, { color: ink.ink2, size: 12 });
        put(p, sign, xb - gap / 2, y0 + 2.5 * high, { size: 20 });
        if (!result) {
          if (t > 0.3) put(p, "ValueError", xb + 2.5 * cell, y0 + 2.2 * high, { color: ink.random, size: 17, weight: 700, mono: true });
          return;
        }
        put(p, "=", xc - gap / 2, y0 + 2.5 * high, { size: 20 });
        const done = Math.floor(phase(t, 0.6, 0.97) * rows * cols + 1e-9);
        for (let k = 0; k < rows * cols; k++) {
          const [r, c] = [Math.floor(k / cols), k % cols];
          const [u, w] = [a[Math.min(r, a.length - 1)][c], b[Math.min(r, b.length - 1)][Math.min(c, b[0].length - 1)]];
          const wanted = sign === "×" || r === c;
          box(p, xc + c * cell + 1, y0 + r * high + 1, cell - 2, high - 2, wanted ? ink.theory : ink.ink3, k < done ? { fill: wanted ? 0.32 : 0.14 } : { line: 0.5 });
          if (k < done) put(p, num(sign === "×" ? u * w : u - w, 0).replace(",", ""), xc + c * cell + cell / 2, y0 + r * high + high / 2, { size, weight: wanted ? 700 : 500 });
        }
        if (t > 0.6) put(p, "result", xc + (cols * cell) / 2, y0 - 11, { color: ink.ink2, size: 12 });
      },
    },
  ],
  readouts: ({ shapeA, shapeB, result, count }) => {
    const text = (s: number[]) => `(${s.join(", ")}${s.length === 1 ? "," : ""})`;
    return [
      { label: "First shape", value: text(shapeA), ink: "drift" },
      { label: "Second shape", value: text(shapeB), ink: "random" },
      { label: "Result", value: result ? `${text(result)}, ${count} numbers` : "error", ink: "theory" },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "First" },
    { mark: "bar", ink: "random", label: "Second, pale where it is copied" },
    { mark: "bar", ink: "theory", label: "Result" },
  ],
});

/** A linear profit model against the true value of an option. */
const bend = scene<{ to: number; who: string }, { at: (t: number) => number }>({
  title: "Where the straight line lets go",
  description: "A curve shows what an option is worth at each share price, and a straight line touches it at a price of 100. A dot moves away from 100. The line and the curve stay together for small moves and then come apart, always with the curve above the line. A second chart shows the size of the gap, which grows like a parabola.",
  initial: { to: 70, who: "holder" },
  seconds: 7,
  controls: [
    {
      choice: "who",
      label: "You are",
      options: [
        { value: "holder", label: "The owner of one option" },
        { value: "seller", label: "A seller who hedged with shares" },
      ],
    },
    { slider: "to", label: "The share moves to", min: 60, max: 140, step: 1, text: int },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You own an option worth 10.45. For a small move, its value changes by 0.64 when the share moves by 1. The share falls from 100 to 70, and a linear model says that you lose 19.1. How much do you lose?",
        min: 0,
        max: 30,
        step: 0.1,
        start: 19.1,
        truth: 10,
        format: (v) => num(v, 1),
        why: "You cannot lose more than the 10.45 that the option was worth. The slope of 0.64 is only true at 100. On the way down it shrinks towards zero.",
      },
      caption: "Near 100 the line and the curve cannot be told apart. At 70 the line shows a value below zero, which is impossible.",
    },
    { from: 0, to: 1, params: { to: 130 }, caption: "Upwards the line is wrong too, and again it is too low. The curve bends away from it on both sides. That is the second-order term of lesson 0.3." },
    {
      from: 0,
      to: 1,
      params: { to: 70, who: "seller" },
      predict: { question: "A bank has sold the option and bought 0.64 shares against it. In the linear model its profit is zero for every move. What is it after the fall to 70?", options: ["Zero", "A gain of about 9", "A loss of about 9"], answer: 2, reveal: "It keeps 10.0 on the option and loses 19.1 on the shares. Had the share risen to 130, it would have lost 5.9." },
      caption: "The model says that the bank has no risk. What is left is all the risk that the model cannot see, and it is a loss in **both** directions.",
    },
  ],
  time: { name: "Share price", text: (t, w) => num(w.at(t), 1) },
  world: ({ to }) => ({ at: (t) => 100 + (to - 100) * t }),
  panels: ({ at }, { who }) => {
    const x = { min: 60, max: 140, label: "Share price" };
    const seller = who === "seller";
    const line = (S: number) => PRICE + DELTA * (S - 100);
    const gap = (S: number) => (seller ? -1 : 1) * (callAt(S) - line(S));
    return [
      chart({
        id: "value",
        label: "Value of the option and the straight line that touches it at 100",
        height: 330,
        span: 7,
        x,
        y: { min: -18, max: 46, label: "Value of the option" },
        draw: (p, t, ink) => {
          const S = at(t);
          const xs = range(Math.min(S, 100), Math.max(S, 100.01), 60);
          p.band(xs, xs.map(line), xs.map(callAt), ink.random, 0.28);
          p.curve(line, { color: ink.drift, width: 2, dash: [7, 5] });
          p.curve(callAt, { color: ink.theory, width: 2.75 });
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
        },
        over: (p, t, ink) => {
          const S = at(t);
          p.dot(100, PRICE, ink.ink3, 3.5);
          p.dot(S, line(S), ink.drift);
          p.dot(S, callAt(S), ink.theory, 5.5);
        },
      }),
      chart({
        id: "gap",
        label: seller ? "Profit of the hedged seller" : "What the straight line misses",
        height: 330,
        span: 5,
        x: { ...x, ticks: [60, 80, 100, 120, 140] },
        y: seller ? { min: -16, max: 4, label: "Profit of the hedged seller" } : { min: -4, max: 16, label: "What the line misses" },
        margin: { left: 36 },
        draw: (p, t, ink) => {
          const S = at(t);
          p.curve(gap, { color: ink.random, width: 1.5, alpha: 0.35 });
          const xs = range(Math.min(S, 100), Math.max(S, 100.01), 60);
          p.area(xs, xs.map(gap), ink.random, 0.25);
          p.line(xs, xs.map(gap), { color: ink.random, width: 3 });
          p.rule("y", 0, { color: ink.drift, dash: [7, 5] });
        },
        over: (p, t, ink) => p.dot(at(t), gap(at(t)), ink.random, 5.5),
      }),
    ];
  },
  readouts: ({ at }, { who }, t) => {
    const S = at(t);
    const real = callAt(S) - PRICE;
    const line = DELTA * (S - 100);
    return who === "seller"
      ? [
          { label: "On the option sold", value: num(-real, 2), ink: "theory" },
          { label: "On the shares", value: num(line, 2), ink: "drift" },
          { label: "Together", value: num(line - real, 2), theory: "0.00 in the linear model", ink: "random" },
        ]
      : [
          { label: "True change in value", value: num(real, 2), ink: "theory" },
          { label: "Linear model", value: num(line, 2), ink: "drift" },
          { label: "The line misses", value: num(real - line, 2), ink: "random" },
        ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "True value" },
    { mark: "dash", ink: "drift", label: "Linear model" },
    { mark: "band", ink: "random", label: "The gap" },
  ],
});

export const scenes = { "row-by-row": rowScene, "stretch-to-fit": stretch, "line-lets-go": bend };
