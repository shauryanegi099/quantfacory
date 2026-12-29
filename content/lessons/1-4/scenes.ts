import type { Painter } from "@/lib/engine/draw";
import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { correlation, DAYS, file, RHO, RIGHT, ROW, twoFiles, VOL, volWithTypo, type File, type Pairs } from "./maths";

/** One bad row in a year of prices, and what it does to the returns and to the volatility. */
const oneWrongPrice = scene<{ kind: string; typed: number }, File>({
  title: "One wrong price",
  description: "Three charts share the rows of a price file. The first shows a year of prices, the second the log return of each row, and the third the volatility measured from all rows so far. When the wrong price arrives, the returns show one spike up and one spike down of the same size, and the measured volatility leaps far above the true 20%. A price that really jumps and stays there gives only one spike.",
  initial: { kind: "typo", typed: 140 },
  seconds: 9,
  controls: [
    {
      choice: "kind",
      label: "What happened to the file",
      options: [
        { value: "typo", label: "One price typed wrong" },
        { value: "jump", label: "A real jump on that day" },
        { value: "rows", label: "Ten rows twice, ten missing" },
      ],
    },
    { slider: "typed", label: "104 becomes", min: 104, max: 160, step: 1, when: (p) => p.kind !== "rows" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A share has a volatility of 20%. In a year of daily prices, one is typed wrong: 140 instead of 104. What volatility do you measure?",
        min: 15,
        max: 80,
        start: 21,
        truth: 47,
        format: (v) => `${num(v, 0)}%`,
        why: "One wrong price makes two wrong returns, $+0.30$ and $-0.30$. Added up they cancel. A volatility adds up their **squares**, and there these two rows weigh four times as much as the other 250 together.",
      },
      caption: "The two spikes stand side by side, one up and one down. The measured volatility leaps when they arrive.",
    },
    {
      from: 0,
      to: 1,
      params: { kind: "jump" },
      predict: { question: "Now the price really jumps from 104 to 140 and stays there. How many wild returns will you see?", options: ["Two, as before", "One", "None, because the price is right"], answer: 1, reveal: "The price goes up once and does not come back." },
      caption: "A typing mistake undoes itself on the next row. News does not. This is how you tell them apart, and why you must **never delete a large return only because it is large**.",
    },
    { from: 0, to: 1, params: { kind: "rows" }, caption: "Ten rows are there twice and ten days are missing. A repeated row gives a return of zero, and the row after a gap covers two days. The volatility stays near 20%. For a single share these mistakes are nearly harmless." },
    { from: 0, to: 1, params: { kind: "typo", typed: 105 }, caption: "Now 104 is typed as 105. You cannot see it in any of the charts, and it does almost no harm to the volatility. For one volatility, a wrong price that does real harm is one that you *can* see." },
  ],
  time: { name: "Row", text: (t, { returns }) => `row ${int(t * returns.length) }` },
  world: ({ kind, typed }) => file(kind, typed),
  panels: ({ price, returns, running }, { kind, typed }) => {
    const n = returns.length;
    const row = range(0, n, n);
    const ticks = [0, 100, 200];
    const x = { min: 0, max: n, label: "Row", ticks };
    const top = Math.max(...price) * 1.05;
    const wide = Math.max(0.06, 1.25 * Math.max(...returns.map(Math.abs)));
    const margin = { left: 48 };
    return [
      chart({
        id: "prices",
        label: "Price in each row of the file",
        height: 300,
        span: 4,
        scrub: true,
        margin,
        x,
        y: { min: 80, max: Math.max(125, top), label: "Price", format: (v) => num(v, 0) },
        reveal: true,
        still: (p, ink) => p.line(row, price, { color: ink.random, width: 1.75 }),
        over: (p, t, ink) => {
          if (kind !== "rows" && t * n >= ROW) p.note(int(typed), ROW, typed, { dy: -9, align: "center", color: ink.random });
          const i = Math.round(t * n);
          p.dot(i, price[i], ink.random);
        },
      }),
      chart({
        id: "returns",
        label: "Log return of each row",
        height: 300,
        span: 4,
        scrub: true,
        margin,
        x,
        y: { min: -wide, max: wide, label: "Its log return", format: (v) => num(v, 2) },
        reveal: true,
        still: (p, ink) => returns.forEach((r, i) => p.line([i + 1, i + 1], [0, r], { color: ink.random, width: 1.5 })),
        draw: (p, _, ink) => p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 }),
      }),
      chart({
        id: "volatility",
        label: "Volatility measured from all rows so far",
        height: 300,
        span: 4,
        scrub: true,
        margin,
        x: { min: 0, max: n, label: "Rows used", ticks },
        y: { min: 0, max: Math.max(0.4, 1.1 * Math.max(...running.subarray(ROW))), label: "Volatility so far", format: (v) => pct(v, 0) },
        reveal: true,
        still: (p, ink) => p.line(row.subarray(20), running.subarray(20), { color: ink.random, width: 2.25 }),
        draw: (p, _, ink) => p.rule("y", VOL, { color: ink.theory }),
        over: (p, t, ink) => {
          const i = Math.round(t * n);
          if (i >= 20) p.dot(i, running[i], ink.random);
        },
      }),
    ];
  },
  readouts: ({ returns, running, vol, total }, { kind, typed }, t) => {
    const i = Math.round(t * returns.length);
    const theory = kind === "typo" ? volWithTypo(typed) : kind === "jump" ? Math.sqrt(VOL ** 2 + Math.log(typed / RIGHT) ** 2) : VOL;
    return [
      { label: "Volatility so far", value: i < 20 ? "too few rows" : pct(running[i]), ink: "random" },
      { label: "Volatility, whole year", value: pct(vol), theory: pct(theory), ink: "random" },
      { label: "Log returns added up", value: num(total, 3) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "What the file says" },
    { mark: "dash", ink: "theory", label: "True volatility, 20%" },
  ],
});

function put({ ctx, ink }: Painter, text: string, x: number, y: number, { color = ink.ink, size = 12.5, weight = 600, align = "center" as CanvasTextAlign } = {}) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${ink.font}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Two files side by side, of which one lacks a day. */
const outOfStep = scene<{ gap: number; pair: string }, Pairs>({
  title: "Rows out of step",
  description: "Two price files stand next to each other as columns of days, with lines between the rows that are paired. File B has a hole where one day is missing. After the hole, every line slants down and joins two different days. A second chart collects the pairs of returns as dots. The pairs before the gap lie along a slope, and the pairs after it form a round cloud, so the measured correlation falls.",
  initial: { gap: 50, pair: "row" },
  seconds: 10,
  controls: [
    {
      choice: "pair",
      label: "Pair the files",
      options: [
        { value: "row", label: "Row by row" },
        { value: "date", label: "Date by date" },
      ],
    },
    { slider: "gap", label: "Day missing in file B", min: 10, max: 240, step: 5 },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Two shares have a correlation of 0.80. File A has 250 days. File B lacks one of them, day 50. You put the files side by side, row by row. What correlation do you measure?",
        min: 0,
        max: 1,
        step: 0.01,
        start: 0.8,
        truth: 0.16,
        format: (v) => num(v, 2),
        why: "From row 50 on, each day of A stands beside the **next** day of B. Those pairs have nothing to do with each other. Only the first fifth of the file still speaks of the same days, and a fifth of 0.80 is 0.16.",
      },
      caption: "Follow the lines on the left. After the gap each one slips down to the next day, and the dots on the right lose their slope.",
    },
    { from: 0, to: 1, params: { gap: 200 }, caption: "The gap comes later, on day 200. Four fifths of the pairs are right, and the correlation is near 0.64. That number looks reasonable, and nobody would suspect the file." },
    {
      from: 0,
      to: 1,
      params: { pair: "date", gap: 50 },
      predict: { question: "pandas pairs rows by their labels, here the dates. How many of the 250 returns do you lose because of the one missing day?", options: ["1", "50", "200"], answer: 0, reveal: "Day 50 is left out in both files. The next return then covers two days, in both files." },
      caption: "Drag back to day 50. The hole stays a hole, and no line slips to the next day. One return is lost, and the correlation is back near 0.80.",
    },
  ],
  time: { name: "Row", text: (t, { a }) => `row ${1 + Math.round(t * (a.length - 1))}` },
  world: ({ gap, pair }) => twoFiles(gap, pair === "date", 27),
  panels: ({ a, b, dayA, dayB }) => [
    {
      id: "files",
      label: "Rows of file A and file B around the current row, with lines between the paired rows",
      height: 330,
      span: 6,
      draw: (p, t) => {
        const { ctx, ink } = p;
        const now = Math.round(t * (a.length - 1));
        const count = 9;
        const top = 34;
        const high = (p.h - top - 6) / count;
        const wide = Math.min(150, p.w * 0.36);
        const [xa, xb] = [2, p.w - wide - 2];
        const first = Math.min(Math.max(dayA[now] - 4, 1), DAYS - count + 1);
        const y = (day: number) => top + (day - first + 0.5) * high;
        put(p, "File A", xa + wide / 2, 14, { color: ink.ink2 });
        put(p, "File B", xb + wide / 2, 14, { color: ink.ink2 });
        const size = Math.min(13, wide / 9.5);
        for (let day = first; day < first + count; day++) {
          for (const [x, days, r, gone] of [
            [xa, dayA, a, "not used"],
            [xb, dayB, b, "missing"],
          ] as const) {
            const i = days.indexOf(day);
            ctx.save();
            if (i < 0) {
              ctx.strokeStyle = ink.ink3;
              ctx.setLineDash([4, 4]);
              ctx.strokeRect(x + 1, y(day) - high / 2 + 3, wide - 2, high - 6);
            } else {
              ctx.globalAlpha = i === now ? 0.42 : i < now ? 0.2 : 0.08;
              ctx.fillStyle = dayA[i] === dayB[i] ? ink.theory : ink.random;
              ctx.fillRect(x, y(day) - high / 2 + 2, wide, high - 4);
            }
            ctx.restore();
            put(p, `day ${day}`, x + 7, y(day), { size, align: "left", weight: i === now ? 700 : 500, color: i < 0 ? ink.ink3 : ink.ink });
            put(p, i < 0 ? gone : pct(r[i], 1), x + wide - 7, y(day), { size, align: "right", color: i < 0 ? ink.ink3 : ink.ink2, weight: 500 });
          }
        }
        ctx.save();
        ctx.beginPath();
        ctx.rect(xa + wide, top, xb - xa - wide, p.h - top);
        ctx.clip();
        for (let i = Math.max(0, now - count); i <= now; i++) {
          const good = dayA[i] === dayB[i];
          ctx.strokeStyle = good ? ink.theory : ink.random;
          ctx.globalAlpha = i === now ? 1 : 0.5;
          ctx.lineWidth = i === now ? 3 : 1.5;
          ctx.setLineDash(good ? [] : [5, 4]);
          ctx.beginPath();
          ctx.moveTo(xa + wide + 3, y(dayA[i]));
          ctx.lineTo(xb - 3, y(dayB[i]));
          ctx.stroke();
        }
        ctx.restore();
      },
    },
    chart({
      id: "cloud",
      label: "Return of A against the return of B in the paired row",
      height: 330,
      span: 6,
      x: { min: -0.035, max: 0.035, label: "Return of A", ticks: [-0.03, 0, 0.03], format: (v) => pct(v, 0) },
      y: { min: -0.035, max: 0.035, label: "Return of B in the same row", ticks: [-0.03, 0, 0.03], format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        const now = Math.round(t * (a.length - 1));
        p.rule("x", 0, { color: ink.line, dash: [] });
        const { ctx } = p.p;
        for (let i = 0; i <= now; i++) {
          ctx.fillStyle = dayA[i] === dayB[i] ? ink.theory : ink.random;
          ctx.globalAlpha = 0.75;
          ctx.beginPath();
          ctx.arc(p.x(a[i]), p.y(b[i]), 3, 0, 7);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      },
      over: (p, t, ink) => {
        const i = Math.round(t * (a.length - 1));
        p.dot(Math.max(-0.035, Math.min(0.035, a[i])), Math.max(-0.035, Math.min(0.035, b[i])), dayA[i] === dayB[i] ? ink.theory : ink.random, 5.5);
      },
    }),
  ],
  readouts: ({ a, b, dayA, dayB, aligned }, _, t) => {
    const rows = 1 + Math.round(t * (a.length - 1));
    return [
      { label: "Correlation so far", value: rows < 10 ? "too few rows" : num(correlation(a.subarray(0, rows), b.subarray(0, rows)), 2), theory: num((RHO * Math.min(rows, aligned)) / rows, 2), ink: "random" },
      { label: "This row pairs", value: `day ${dayA[rows - 1]} with ${dayB[rows - 1]}` },
      { label: "Rows of the same day", value: `${Math.min(rows, aligned)} of ${rows}`, ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "The same day" },
    { mark: "dash", ink: "random", label: "Two different days" },
  ],
});

export const scenes = { "one-wrong-price": oneWrongPrice, "rows-out-of-step": outOfStep };
