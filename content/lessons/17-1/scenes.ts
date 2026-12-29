import type { Painter } from "@/lib/engine/draw";
import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { area, BAD, BONDS, firmArea, firmHazard, firms, GOOD, hazard, HORIZON, LGD, losses, MONTHS, MUGS, SHOCKS, whenArea, YEARS, type Firm, type Kind, type Shape } from "./maths";

const SHAPES: Shape[] = ["constant", "falling", "rising"];

function drawMug(p: Painter, x: number, y: number, s: number, gone: boolean) {
  const { ctx, ink } = p;
  ctx.save();
  ctx.globalAlpha = gone ? 0.3 : 1;
  ctx.strokeStyle = gone ? ink.ink3 : ink.drift;
  ctx.fillStyle = ink.drift;
  ctx.lineWidth = 1.5;
  if (gone) ctx.strokeRect(x, y, s * 0.62, s * 0.7);
  else ctx.fillRect(x, y, s * 0.62, s * 0.7);
  ctx.beginPath();
  ctx.arc(x + s * 0.62, y + s * 0.35, s * 0.18, -1.5, 1.5);
  ctx.stroke();
  ctx.restore();
}

/** One hundred mugs, each with its own hidden number, and the area under the hazard rate. */
const mugs = scene<{ shape: string; others: boolean; seed: number }, { gone: Float64Array; order: number[] }>({
  title: "A hundred mugs in the office kitchen",
  description:
    "A grid of one hundred mugs that go missing one by one during a year. Beside it, the number of mugs left falls along a bent curve and not along the straight line of ten a month. The third chart shows the hazard rate, the share of the remaining mugs that goes missing per month, with the area under it growing as time passes. Three hazard rates with different shapes but the same area leave the same number of mugs at the end.",
  initial: { shape: "constant", others: false, seed: 58 },
  seconds: 9,
  controls: [
    {
      choice: "shape",
      label: "The hazard rate over the year",
      options: [
        { value: "constant", label: "the same in every month" },
        { value: "falling", label: "high at first, then falling" },
        { value: "rising", label: "low at first, then rising" },
      ],
    },
    { toggle: "others", label: "Show the curves of the other two" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "An office buys 100 mugs. Every month, 10% of the mugs that are left break or walk away. How many are left after 12 months?",
        min: 0,
        max: 100,
        step: 1,
        start: 0,
        truth: 28,
        format: (v) => num(v, 0),
        why: "Each month takes a tenth of a smaller pile. $0.9^{12} = 0.282$, so about 28 mugs are left. Adding up 12 times 10% would have lost 120 mugs out of 100.",
      },
      caption: "The straight line takes 10 of the *first* hundred every month. The mugs follow the curve, because a mug that is gone cannot go missing again.",
    },
    { from: 0, to: 1, caption: "Look at the third chart. The share that goes missing per month is always the same, 10.5% in continuous time. It is the **hazard rate**. The shaded area under it grows, and the number left is $100\\,e^{-\\text{area}}$." },
    {
      from: 0,
      to: 1,
      params: { shape: "rising", others: true },
      predict: {
        question: "Now nearly nothing goes missing in January and a lot in December. The area under the hazard rate is the same as before. How many mugs are left at the end?",
        options: ["More than 28", "About 28, as before", "Fewer than 28"],
        answer: 1,
        reveal: "Only the area counts. The way there is different, and the end is the same.",
      },
      caption: "The three curves take different ways and meet at the end. **How many survive depends only on the area under the hazard rate.** When they fail depends on its shape.",
    },
  ],
  time: { name: "Month", text: (t) => `month ${num(t * MONTHS, 1)}` },
  world: ({ shape, seed }) => {
    const rng = createRng(seed);
    const gone = Float64Array.from({ length: MUGS }, () => whenArea(shape as Shape, -Math.log(rng.uniform())));
    return { gone, order: Array.from(gone).sort((a, b) => a - b) };
  },
  panels: ({ gone, order }, { shape, others }) => {
    const x = { min: 0, max: MONTHS, ticks: [0, 3, 6, 9, 12], label: "Month" };
    const left = (t: number) => 100 * Math.exp(-area(shape as Shape, t));
    return [
      {
        id: "grid",
        label: "One hundred mugs, filled while they are still there",
        height: 310,
        span: 4,
        draw(p, t) {
          const s = Math.min(p.w / 10.5, (p.h - 24) / 10);
          const x0 = (p.w - 10 * s) / 2;
          for (let i = 0; i < MUGS; i++) drawMug(p, x0 + (i % 10) * s, 14 + Math.floor(i / 10) * s, s, gone[i] <= t * MONTHS);
        },
      },
      chart({
        id: "left",
        label: "Mugs left, by month",
        height: 310,
        span: 4,
        scrub: true,
        x,
        y: { min: 0, max: 105, label: "Mugs left" },
        draw: (p, t, ink) => {
          p.line([0, 10], [100, 0], { color: ink.ink3, dash: [3, 4], width: 1.5 });
          if (others) for (const s of SHAPES) if (s !== shape) p.curve((m) => 100 * Math.exp(-area(s, m)), { color: ink.theory, dash: [6, 4], width: 1.25, alpha: 0.5, to: t * MONTHS });
          p.curve(left, { color: ink.theory, dash: [6, 4], to: t * MONTHS });
          const xs = [0];
          const ys = [100];
          order.forEach((g, i) => {
            if (g > t * MONTHS) return;
            xs.push(g, g);
            ys.push(100 - i, 99 - i);
          });
          xs.push(t * MONTHS);
          ys.push(ys[ys.length - 1]);
          p.line(xs, ys, { color: ink.random, width: 2.25 });
        },
      }),
      chart({
        id: "hazard",
        label: "The hazard rate, and the area under it so far",
        height: 310,
        span: 4,
        x,
        y: { min: 0, max: 0.24, label: "Hazard rate, per month", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const xs = range(0, t * MONTHS, 60);
          p.area(xs, xs.map((m) => hazard(shape as Shape, m)), ink.drift, 0.25);
          if (others) for (const s of SHAPES) if (s !== shape) p.curve((m) => hazard(s, m), { color: ink.drift, width: 1.25, alpha: 0.4, dash: [6, 4] });
          p.curve((m) => hazard(shape as Shape, m), { color: ink.drift, width: 2.25 });
        },
        over: (p, t, ink) => {
          if (t > 0.25) p.note(`area ${num(area(shape as Shape, t * MONTHS), 2)}`, 0.4, 0.012, { color: ink.drift });
        },
      }),
    ];
  },
  readouts: ({ order }, { shape }, t) => {
    const now = t * MONTHS;
    return [
      { label: "Mugs left", value: int(order.filter((g) => g > now).length), theory: num(100 * Math.exp(-area(shape as Shape, now)), 1), ink: "random" },
      { label: "Area so far", value: num(area(shape as Shape, now), 3), ink: "drift" },
      { label: "Adding 10 a month", value: int(100 - 10 * now) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Mugs left" },
    { mark: "dash", ink: "theory", label: "100 times e to the minus area" },
    { mark: "line", ink: "drift", label: "Hazard rate" },
    { mark: "dash", ink: "ink3", label: "Ten of the first hundred, each month" },
  ],
});

const ROWS = 24;
const MANY = 3000;

/** Shocks hit every firm at the same rate. The first deadly one ends it. */
const shocks = scene<{ kind: string; seed: number }, { rows: Firm[]; ends: Float64Array }>({
  title: "The first deadly shock",
  description:
    "Twenty-four firms as rows over ten years. Grey dots are shocks that a firm survives. An orange cross is a deadly shock and ends the row. On the right, the share of three thousand firms that are still alive falls along the exact survival curve. In the second setting shocks are deadlier for young firms, and the curve is steep at first and flat later.",
  initial: { kind: "steady", seed: 56 },
  seconds: 10,
  controls: [
    {
      choice: "kind",
      label: "A shock is deadly",
      options: [
        { value: "steady", label: "one time in four, at any age" },
        { value: "young", label: "more often while the firm is young" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.5,
      caption: "Shocks come at a rate of 0.4 a year for every firm. One in four is deadly. So deadly shocks come at a rate of $0.4 \\times \\frac14 = 0.1$ a year, and that is the hazard rate.",
      predict: {
        question: "After five years two firms are still alive. One has met no shock at all, the other has survived four. Which one is more likely to fail in the next year?",
        options: ["The one with four shocks behind it", "The one that met none, its luck must turn", "Both are equally likely to fail"],
        answer: 2,
        reveal: "The next shock does not know of the earlier ones. Here a shock that does not kill leaves no trace.",
      },
    },
    { from: 0.5, to: 1, caption: "On the right, the share of 3,000 firms that are still alive. It follows $e^{-0.1\\,t}$. After ten years **37%** are left, although the ten yearly chances of about 10% seem to add up to 100%." },
    { from: 0, to: 1, params: { kind: "young" }, caption: "Now shocks are more often deadly for young firms. The hazard rate falls from 30% to 3% a year. Many rows end early, and those that get through the first years last long. Dropping some of the shocks with a probability that changes with time gives any hazard rate that stays below the rate of the shocks." },
  ],
  time: { name: "Year", text: (t) => `year ${num(t * HORIZON, 1)}` },
  world: ({ kind, seed }) => {
    const all = firms(kind as Kind, MANY, seed);
    const ends = Float64Array.from(all, (f) => (f.deadly < 0 ? Infinity : f.shocks[f.deadly])).sort();
    return { rows: all.slice(0, ROWS), ends };
  },
  panels: ({ rows, ends }, { kind }) => [
    {
      id: "rows",
      label: "Twenty-four firms, their shocks, and where they end",
      height: 340,
      span: 6,
      scrub: { left: 14, right: 14 },
      draw(p, t) {
        const { ctx, ink } = p;
        const at = (year: number) => 14 + ((p.w - 28) * year) / HORIZON;
        const gap = (p.h - 58) / ROWS;
        const now = t * HORIZON;
        ctx.save();
        ctx.font = `500 12px ${ink.font}`;
        ctx.fillStyle = ink.ink2;
        ctx.fillText("Each row is a firm", 2, 13);
        ctx.fillStyle = ink.ink3;
        for (const year of [0, 2, 4, 6, 8, 10]) {
          ctx.textAlign = year === 0 ? "left" : year === 10 ? "right" : "center";
          ctx.fillText(String(year), at(year), p.h - 22);
        }
        ctx.textAlign = "right";
        ctx.fillStyle = ink.ink2;
        ctx.fillText("Year", p.w - 14, p.h - 5);
        rows.forEach((f, i) => {
          const y = 26 + gap * (i + 0.5);
          const end = f.deadly < 0 ? HORIZON : f.shocks[f.deadly];
          ctx.strokeStyle = ink.drift;
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.65;
          ctx.beginPath();
          ctx.moveTo(at(0), y);
          ctx.lineTo(at(Math.min(end, now)), y);
          ctx.stroke();
          ctx.globalAlpha = 1;
          f.shocks.forEach((s, k) => {
            if (s > now) return;
            if (k === f.deadly) {
              ctx.strokeStyle = ink.random;
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(at(s) - 4, y - 4);
              ctx.lineTo(at(s) + 4, y + 4);
              ctx.moveTo(at(s) - 4, y + 4);
              ctx.lineTo(at(s) + 4, y - 4);
              ctx.stroke();
            } else {
              ctx.fillStyle = ink.ink3;
              ctx.beginPath();
              ctx.arc(at(s), y, 3, 0, 7);
              ctx.fill();
            }
          });
        });
        ctx.restore();
      },
    },
    chart({
      id: "alive",
      label: "Share of firms still alive, and the hazard rate",
      height: 340,
      span: 6,
      scrub: true,
      x: { min: 0, max: HORIZON, label: "Year" },
      y: { min: 0, max: 1.02, label: "Share still alive", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        const now = t * HORIZON;
        p.curve((y) => Math.exp(-firmArea(kind as Kind, y)), { color: ink.theory, dash: [6, 4], to: now });
        const xs = range(0, now, 150);
        let k = 0;
        p.line(
          xs,
          xs.map((y) => {
            while (k < ends.length && ends[k] <= y) k++;
            return 1 - k / MANY;
          }),
          { color: ink.random, width: 2.25 },
        );
        const hs = range(0, now, 80);
        p.area(hs, hs.map((y) => firmHazard(kind as Kind, y)), ink.drift, 0.3);
      },
      over: (p, t, ink) => {
        if (t > 0.3) p.note("hazard rate", t * HORIZON, 0.14, { dx: -4, align: "right", color: ink.drift });
      },
    }),
  ],
  readouts: ({ ends }, { kind }, t) => {
    const now = t * HORIZON;
    return [
      { label: "Still alive, of 3,000", value: pct(ends.filter((e) => e > now).length / MANY, 1), theory: pct(Math.exp(-firmArea(kind as Kind, now)), 1), ink: "random" },
      { label: "Hazard rate now", value: `${pct(firmHazard(kind as Kind, now), 1)} a year`, ink: "drift" },
      { label: "A shock is deadly with", value: pct(firmHazard(kind as Kind, now) / SHOCKS, 0) },
    ];
  },
  legend: [
    { mark: "dot", ink: "ink3", label: "Shock survived" },
    { mark: "cross", ink: "random", label: "Deadly shock" },
    { mark: "line", ink: "random", label: "Share still alive" },
    { mark: "dash", ink: "theory", label: "e to the minus area" },
    { mark: "band", ink: "drift", label: "Area under the hazard rate" },
  ],
});

/** What the spread brings in, and what the defaults cost, year by year. */
const collected = scene<{ spread: number; badShare: number; seed: number }, { loss: Float64Array; bad: boolean[]; sum: Float64Array }>({
  title: "What the spread brings and what defaults cost",
  description:
    "Thirty years with one thousand bonds of 1 each. Bars show the loss from defaults in each year. Most bars are tiny and a few are huge. A line shows the spread that the investor receives each year. On the right, the money received from spreads grows faster than the losses add up, with sudden steps in the bad years.",
  initial: { spread: 0.012, badShare: 0.1, seed: 22 },
  seconds: 9,
  controls: [
    { slider: "spread", label: "Spread per year", min: 0.002, max: 0.02, step: 0.001, text: (v) => pct(v, 1) },
    { slider: "badShare", label: "Share of bad years", min: 0, max: 0.4, step: 0.05, text: (v) => pct(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A thousand bonds of 1 each lose 3 a year through defaults, on average over many years. In nine years out of ten they lose only 0.6. What do they lose in the tenth?",
        min: 0,
        max: 40,
        step: 0.1,
        start: 6,
        truth: 24.6,
        format: (v) => num(v, 1),
        why: "Ten years cost 30 in all. Nine good ones cost 5.4 together, so 24.6 is left for the bad one. Defaults come in crowds.",
      },
      caption: "The spread pays 12 every year. In a good year hardly any of it is needed. In a bad year it is not enough.",
    },
    { from: 0, to: 1, caption: "On the right, both are added up. The spread brings in about **four times** what the defaults cost in the long run. The prices contain a default rate of $1.2\\%/0.6 = 2\\%$ a year, and the firms fail at a rate of 0.5%. Neither number is wrong." },
    { from: 0, to: 1, params: { spread: 0.003 }, caption: "Suppose the spread only covered the average loss, 0.3%. In the long run you would break even. You would also carry the bad years for nothing, and they come when your other investments are doing badly too. Few people sign that." },
  ],
  time: { name: "Year", text: (t) => `year ${int(Math.floor(t * YEARS + 1e-9))}` },
  world: ({ badShare, seed }) => {
    const { loss, bad } = losses(badShare, seed);
    const sum = new Float64Array(YEARS + 1);
    for (let i = 0; i < YEARS; i++) sum[i + 1] = sum[i] + loss[i];
    return { loss, bad, sum };
  },
  panels: ({ loss, sum }, { spread, badShare }) => {
    const x = { min: 0, max: YEARS, label: "Year" };
    const mean = BONDS * LGD * ((1 - badShare) * GOOD + badShare * BAD);
    const top = Math.max(32, ...loss) * 1.05;
    const high = Math.max(BONDS * spread * YEARS, sum[YEARS], mean * YEARS) * 1.08;
    return [
      chart({
        id: "yearly",
        label: "Loss from defaults in each year, and the spread received",
        height: 330,
        span: 6,
        x,
        y: { min: 0, max: top, label: "Per year, on 1,000 bonds" },
        draw: (p, t, ink) => {
          const n = Math.floor(t * YEARS + 1e-9);
          p.bars(range(0, n - 1, Math.max(n - 1, 1)).slice(0, n), 1, loss, ink.random, { gap: 2 });
          p.rule("y", BONDS * spread, { color: ink.drift, dash: [], width: 2 });
          p.rule("y", mean, { color: ink.theory });
        },
        over: (p, _, ink) => p.note("spread", YEARS, BONDS * spread, { dx: -2, dy: -6, align: "right", color: ink.drift }),
      }),
      chart({
        id: "sums",
        label: "Spreads received and losses paid so far",
        height: 330,
        span: 6,
        scrub: true,
        x,
        y: { min: 0, max: high, label: "Added up so far" },
        draw: (p, t, ink) => {
          const now = t * YEARS;
          p.line([0, now], [0, BONDS * spread * now], { color: ink.drift, width: 2.5 });
          p.line([0, now], [0, mean * now], { color: ink.theory, dash: [6, 4] });
          const xs: number[] = [0];
          const ys: number[] = [0];
          for (let i = 1; i <= Math.floor(now + 1e-9); i++) {
            xs.push(i, i);
            ys.push(sum[i - 1], sum[i]);
          }
          p.line(xs, ys, { color: ink.random, width: 2.5 });
        },
      }),
    ];
  },
  readouts: ({ sum, bad }, { spread, badShare }, t) => {
    const n = Math.floor(t * YEARS + 1e-9);
    return [
      { label: "Spreads received", value: num(BONDS * spread * n, 0), ink: "drift" },
      { label: "Losses so far", value: num(sum[n], 0), theory: num(BONDS * LGD * ((1 - badShare) * GOOD + badShare * BAD) * n, 0), ink: "random" },
      { label: "Bad years so far", value: int(bad.slice(0, n).filter(Boolean).length), theory: num(badShare * n, 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Loss from defaults" },
    { mark: "line", ink: "drift", label: "Spread received" },
    { mark: "dash", ink: "theory", label: "Average loss" },
  ],
});

export const scenes = { "mugs-in-the-kitchen": mugs, "first-deadly-shock": shocks, "spread-and-losses": collected };
