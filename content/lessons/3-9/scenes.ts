import { chart, histogram, phase, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { mean, std } from "@/lib/quant/stats";
import { forecastError, halfLife, keeps, measured, memory, SPREAD, USUAL, worth, type Kind } from "./maths";

const DAYS = 100;
const PONDS = 1500;
const day = (t: number) => Math.max(2, Math.round(DAYS * phase(t, 0, 0.45)));
const ponds = (t: number) => Math.min(PONDS, Math.max(1, Math.ceil(PONDS * phase(t, 0.45, 1) ** 2.2)));

/** A pond that keeps most of yesterday's level. How much is a hundred days worth? */
const pondWithAMemory = scene<{ keep: number; seed: number }, { x: Float64Array; averages: Float64Array }>({
  title: "A pond with a memory",
  description: "The water level of a pond over 100 days. Its usual level is 100 cm. Each day it keeps 90% of yesterday's distance from the usual level, and the weather adds something new, so the level wanders in long waves above and below 100. The average of the 100 days is marked. A second chart collects the averages of many such ponds. They spread four times as far as they would if the days were independent, so 100 days are worth only about 6.",
  initial: { keep: 0.9, seed: 1 },
  seconds: 11,
  controls: [{ slider: "keep", label: "Share of the distance that each day keeps", min: 0, max: 0.98, step: 0.01, text: (v) => num(v, 2) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A pond has a usual level of 100 cm. Each day keeps 90% of yesterday's distance from it, and the weather adds something new. You measure on 100 days in a row and take the average. How many *independent* days would give an equally exact average?",
        min: 1,
        max: 100,
        start: 60,
        truth: 6,
        format: int,
        why: "A high level stays high for days, so each new day mostly repeats the last one. The variance of the average is 17 times that of independent days: $100/17 = 5.8$.",
      },
      caption: "First one pond, day by day. Then the averages of many ponds, on the right.",
    },
    { from: 0, to: 1, params: { keep: 0 }, caption: "The same weather, but now nothing is kept. The spread of the single days is still 5 cm, but no day repeats the one before, and the averages lie close to 100. **Now 100 days are worth 100.**" },
    {
      from: 0,
      to: 1,
      params: { keep: 0.97 },
      predict: { question: "Now each day keeps 97%. How many independent days are 100 such days worth?", options: ["About 5", "About 2", "About 20"], answer: 1, reveal: "The variance is 45 times that of independent days. The pond needs weeks to forget, and in 100 days you see little more than one wave." },
      caption: "In a single record this pond may look as if it had a trend. It has none: its usual level is 100 on every day.",
    },
  ],
  time: { name: "Days, then ponds", text: (t) => (t < 0.45 ? `day ${int(day(t))}` : `${int(ponds(t))} ${ponds(t) === 1 ? "pond" : "ponds"}`) },
  world: ({ keep, seed }) => {
    const rng = createRng(seed);
    const level = () => keeps(rng, DAYS, keep).map((v) => USUAL + SPREAD * v);
    const x = level();
    const averages = new Float64Array(PONDS);
    averages[0] = mean(x);
    for (let r = 1; r < PONDS; r++) averages[r] = mean(level());
    return { x, averages };
  },
  panels: ({ x, averages }, { keep }) => {
    const days = range(1, DAYS, DAYS - 1);
    const se = SPREAD / Math.sqrt(worth(keep, DAYS));
    const plain = SPREAD / Math.sqrt(DAYS);
    const top = 0.46 / Math.min(se, 1.6);
    return [
      chart({
        id: "level",
        label: "Water level of one pond over 100 days, with its average so far",
        height: 290,
        span: 7,
        x: { min: 1, max: DAYS, label: "Day", ticks: [1, 25, 50, 75, 100], format: int },
        y: { min: 82, max: 118, label: "Water level, cm", ticks: [90, 100, 110], format: int },
        margin: { left: 36 },
        draw: (p, t, ink) => {
          const n = day(t);
          p.area(days.subarray(0, n), x.subarray(0, n), ink.random, 0.14, 82);
          p.line(days, x, { color: ink.random, width: 2, count: n });
          p.rule("y", USUAL, { color: ink.drift, width: 2 });
          const m = mean(x.subarray(0, n));
          p.line([1, n], [m, m], { color: ink.ink, width: 2 });
        },
      }),
      chart({
        id: "averages",
        label: "Averages of 100 days, for many ponds",
        height: 290,
        span: 5,
        x: { min: 90, max: 110, label: "Average of 100 days, cm", ticks: [90, 95, 100, 105, 110], format: int },
        y: { min: 0, max: top, label: "How often it comes up", ticks: [] },
        margin: { left: 16 },
        draw: (p, t, ink) => {
          if (t < 0.45) return;
          const h = histogram(averages.subarray(0, ponds(t)), 90, 110, keep < 0.5 ? 80 : 40);
          p.bars(h.left, h.width, h.density.map((v) => Math.min(v, top)), ink.random, { alpha: 0.7 });
          if (keep) p.curve((v) => Math.min(normPdf((v - USUAL) / plain) / plain, top * 1.2), { color: ink.ink3, width: 1.5, dash: [5, 4] });
          p.curve((v) => normPdf((v - USUAL) / se) / se, { color: ink.theory, width: 2.5 });
        },
      }),
    ];
  },
  readouts: ({ averages }, { keep }, t) => {
    const now = averages.subarray(0, ponds(t));
    const some = t >= 0.45 && now.length > 29;
    const exact = worth(keep, DAYS);
    const show = (v: number) => num(v, v < 10 ? 1 : 0);
    return [
      { label: "100 days are worth", value: some ? `${show((SPREAD / std(now)) ** 2)} days` : "not yet", theory: show(exact), ink: "random" },
      { label: "Spread of the averages", value: some ? `${num(std(now), 2)} cm` : "not yet", theory: num(SPREAD / Math.sqrt(exact), 2), ink: "random" },
    ];
  },
  legend: [
    { mark: "dash", ink: "drift", label: "Usual level" },
    { mark: "line", ink: "random", label: "The pond, and averages of ponds" },
    { mark: "line", ink: "ink", label: "Average so far" },
    { mark: "line", ink: "theory", label: "Exact spread of the average" },
  ],
});

const LONG = 1000;
const FAR = 10;
const SHOWN = 80;
const apart = (t: number) => Math.min(FAR, 1 + Math.floor(t * FAR * 0.9999));
const KINDS: Record<Kind, string> = { keeps: "Each day keeps 80%", sum: "Sum of two shocks", fresh: "Fresh every day" };

/** Lay a series over a shifted copy of itself and measure the correlation. */
const shiftedCopy = scene<{ kind: Kind; seed: number }, { x: Float64Array; rho: number[] }>({
  title: "A series and its shifted copy",
  description: "A series is drawn together with a copy of itself that is shifted by one day, then two, up to ten. A scatter plot shows each day against the day that lies that far back. The correlation in it becomes one bar in a third chart. For a series that keeps 80% each day the bars shrink by a fifth every time. For a series made of today's and yesterday's shock there is one bar, and then nothing. For fresh numbers all bars stay inside a narrow band of luck.",
  initial: { kind: "keeps", seed: 12 },
  seconds: 11,
  controls: [
    {
      choice: "kind",
      label: "How the series is made",
      options: [
        { value: "keeps", label: "Each day keeps 80%" },
        { value: "sum", label: "Today's and yesterday's shock" },
        { value: "fresh", label: "Fresh every day" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Each day keeps 80% of the day before, so days next to each other have a correlation of 0.8. What is the correlation between days that are *five* days apart?",
        min: 0,
        max: 1,
        start: 0.8,
        truth: 0.33,
        format: (v) => num(v, 2),
        why: "Each day in between keeps only 80%, so the shares multiply: $0.8^5 = 0.33$. The memory fades by the same factor every day.",
      },
      caption: "The copy slides one day at a time. The scatter becomes rounder, and the bars shrink by a fifth each time.",
    },
    {
      from: 0,
      to: 1,
      params: { kind: "sum" },
      predict: { question: "Now each day is the sum of two shocks: a fresh one, and the one of yesterday. What is the correlation between days that are *two* days apart?", options: ["0.5", "0.25", "0"], answer: 2, reveal: "Today holds the shocks of today and yesterday. Two days ago held two older ones, and none is shared." },
      caption: "One bar, then nothing. **The bars tell you how a series was made:** a slow fade means that each day keeps a share, a sudden end means that shocks are shared for a fixed time.",
    },
    { from: 0, to: 1, params: { kind: "fresh" }, caption: "Fresh numbers every day have no memory. The bars are not exactly zero, because 1,000 days are not endless. The shaded band shows how far luck alone usually takes them." },
  ],
  time: { name: "Shift", text: (t) => `${int(apart(t))} ${apart(t) === 1 ? "day" : "days"} apart` },
  world: ({ kind, seed }) => {
    const rng = createRng(seed);
    let x: Float64Array;
    if (kind === "keeps") x = keeps(rng, LONG, 0.8);
    else {
      const shock = Float64Array.from({ length: LONG + 1 }, () => rng.normal());
      x = Float64Array.from({ length: LONG }, (_, i) => (kind === "sum" ? (shock[i + 1] + shock[i]) / Math.SQRT2 : shock[i + 1]));
    }
    return { x, rho: Array.from({ length: FAR }, (_, i) => measured(x, i + 1)) };
  },
  panels: ({ x, rho }, { kind }) => {
    const luck = 1.96 / Math.sqrt(LONG);
    return [
      chart({
        id: "series",
        label: "The series and its shifted copy, 80 of the 1,000 days",
        height: 150,
        x: { min: 0, max: SHOWN, label: "Day", ticks: [0, 20, 40, 60, 80], format: int },
        y: { min: -3.4, max: 3.4, label: "The series and its copy", ticks: [-2, 0, 2], format: int },
        margin: { left: 30 },
        draw: (p, t, ink) => {
          const l = apart(t);
          const days = range(0, SHOWN, SHOWN);
          p.line(days, days.map((i) => x[i + FAR - l]), { color: ink.random, width: 1.75, alpha: 0.85 });
          p.line(days, days.map((i) => x[i + FAR]), { color: ink.ink, width: 1.75 });
        },
      }),
      chart({
        id: "scatter",
        label: "Each day against the day that lies the shift further back",
        height: 270,
        span: 5,
        x: { min: -3.6, max: 3.6, label: "The earlier day", ticks: [-2, 0, 2], format: int },
        y: { min: -3.6, max: 3.6, label: "The later day", ticks: [-2, 0, 2], format: int },
        margin: { left: 30 },
        draw: (p, t, ink) => {
          const l = apart(t);
          const { ctx } = p.p;
          ctx.fillStyle = ink.random;
          ctx.globalAlpha = 0.4;
          for (let i = l; i < LONG; i++) {
            ctx.beginPath();
            ctx.arc(p.x(x[i - l]), p.y(x[i]), 2.1, 0, 7);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
          const r = memory(kind, l);
          p.line([-3.6, 3.6], [-3.6 * r, 3.6 * r], { color: ink.theory, width: 2.25 });
        },
      }),
      chart({
        id: "bars",
        label: "Correlation for each shift from 1 to 10 days",
        height: 270,
        span: 7,
        x: { min: 0.4, max: FAR + 0.6, label: "Days apart", ticks: [...range(1, FAR, FAR - 1)], format: int },
        y: { min: -0.2, max: 1, label: "Correlation", ticks: [0, 0.5, 1], format: (v) => num(v, 1) },
        margin: { left: 34 },
        draw: (p, t, ink) => {
          const l = apart(t);
          p.band([0.4, FAR + 0.6], [-luck, -luck], [luck, luck], ink.ink, 0.12);
          p.bars(range(1, FAR, FAR - 1).subarray(0, l).map((v) => v - 0.3), 0.6, rho.slice(0, l), ink.random, { gap: 0, alpha: 0.75 });
          for (let i = 1; i <= l; i++) p.line([i - 0.42, i + 0.42], [memory(kind, i), memory(kind, i)], { color: ink.theory, width: 3 });
        },
      }),
    ];
  },
  readouts: ({ rho }, { kind }, t) => {
    const l = apart(t);
    const factor = 1 + 2 * range(1, LONG - 1, LONG - 2).reduce((s, i) => s + (1 - i / LONG) * memory(kind, i), 0);
    return [
      { label: `Correlation, ${l} ${l === 1 ? "day" : "days"} apart`, value: num(rho[l - 1], 2), theory: num(memory(kind, l), 2), ink: "random" },
      { label: "1,000 such days are worth", value: `${int(LONG / factor)} days`, ink: "theory" },
    ];
  },
  legend: ({ kind }) => [
    { mark: "line", ink: "ink", label: KINDS[kind] },
    { mark: "line", ink: "random", label: "The shifted copy" },
    { mark: "line", ink: "theory", label: "Exact correlation" },
    { mark: "band", ink: "ink", label: "Luck alone, 95%" },
  ],
});

const AHEAD = 60;
const PATHS = 400;
const LINES = 24;
const GAP = 4;
const SHOCK = 0.5;
const now = (t: number) => Math.max(1, Math.round(AHEAD * t));

/** A gap between two prices closes, or not. The band of the forecast settles, or not. */
const willItComeBack = scene<{ keep: number; seed: number }, { paths: Float64Array[]; middle: Float64Array }>({
  title: "Will the gap close?",
  description: "The gap between two related prices stands 4 above its usual value of zero. Many possible futures are drawn for the next 60 days. If each day keeps 90% of the gap, the futures sink towards zero, half of the gap is gone after 6.6 days, and the width of the forecast soon stops growing. If each day keeps all of it, the futures never return on average, and the forecast becomes wider for as long as you look.",
  initial: { keep: 0.9, seed: 3 },
  seconds: 9,
  controls: [{ slider: "keep", label: "Share of the gap that each day keeps", min: 0.5, max: 1, step: 0.01, text: (v) => num(v, 2) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The gap between two prices is 4 too wide. Each day keeps 90% of the gap, and news adds a little up or down. After how many days is *half* of the gap gone, on average?",
        min: 1,
        max: 40,
        start: 20,
        truth: 6.6,
        format: (v) => `${num(v, 1)} days`,
        why: "The gap is multiplied by 0.9 each day: 3.6, 3.24, 2.92, … It passes 2 after $\\ln 2/(-\\ln 0.9) = 6.6$ days.",
      },
      caption: "Single futures scatter, but their average follows the curve. After about 20 days the band stops growing: **from then on, looking further ahead costs hardly anything extra.**",
    },
    {
      from: 0,
      to: 1,
      params: { keep: 0.97 },
      predict: { question: "Now each day keeps 97% in place of 90%. How much longer does it take until half of the gap is gone?", options: ["8% longer", "3.5 times as long", "10 times as long"], answer: 1, reveal: "22.8 days in place of 6.6. What counts is the share that is *lost* each day, 3% against 10%." },
      caption: "Close to 1, a small change in the share is a large change in time. And short records measure this share badly.",
    },
    { from: 0, to: 1, params: { keep: 1 }, caption: "Now the whole gap is kept. This is a random walk. The best forecast is today's value, for every day ahead, and the band grows like the square root of time. **There is no usual level to come back to.**" },
  ],
  time: { name: "Days ahead", text: (t) => `day ${int(now(t))}` },
  world: ({ keep, seed }) => {
    const rng = createRng(seed);
    const middle = new Float64Array(AHEAD + 1);
    const paths = Array.from({ length: PATHS }, () => {
      const x = new Float64Array(AHEAD + 1);
      x[0] = GAP;
      for (let i = 1; i <= AHEAD; i++) x[i] = keep * x[i - 1] + SHOCK * rng.normal();
      x.forEach((v, i) => (middle[i] += v / PATHS));
      return x;
    });
    return { paths, middle };
  },
  panels: ({ paths, middle }, { keep }) => {
    const days = range(0, AHEAD, AHEAD);
    const best = days.map((d) => GAP * keep ** d);
    const width = days.map((d) => (d ? 1.96 * forecastError(keep, SHOCK, d) : 0));
    return [
      chart({
        id: "futures",
        label: "Possible futures of the gap, with the best forecast and its 95% band",
        height: 330,
        x: { min: 0, max: AHEAD, label: "Days ahead", ticks: [0, 10, 20, 30, 40, 50, 60], format: int },
        y: { min: -5, max: 13, label: "Gap between the two prices", ticks: [0, 4, 8, 12], format: int },
        margin: { left: 30 },
        draw: (p, t, ink) => {
          const n = now(t) + 1;
          p.band(days.subarray(0, n), best.map((v, i) => v - width[i]), best.map((v, i) => v + width[i]), ink.theory, 0.15);
          for (let r = 0; r < LINES; r++) p.line(days, paths[r], { color: ink.random, width: 1.2, alpha: 0.5, count: n });
          if (keep < 1) p.rule("y", 0, { color: ink.drift, width: 2 });
          p.line(days, best, { color: ink.theory, width: 2.5, count: n });
          p.line(days, middle, { color: ink.ink, width: 2.5, count: n });
        },
      }),
    ];
  },
  readouts: ({ paths, middle }, { keep }, t) => {
    const n = now(t);
    const cross = middle.findIndex((v) => v <= GAP / 2);
    const at = cross > 0 ? cross - 1 + (middle[cross - 1] - GAP / 2) / (middle[cross - 1] - middle[cross]) : 0;
    return [
      { label: "Half of the gap is gone after", value: cross > 0 && cross <= n ? `${num(at, 1)} days` : "not yet", theory: keep < 1 ? num(halfLife(keep), 1) : "never", ink: "random" },
      { label: `Spread of the futures on day ${n}`, value: num(std(paths.map((x) => x[n])), 2), theory: num(forecastError(keep, SHOCK, n), 2), ink: "random" },
    ];
  },
  legend: ({ keep }) => [
    { mark: "line", ink: "random", label: "Single futures" },
    { mark: "line", ink: "ink", label: "Average of 400 futures" },
    { mark: "line", ink: "theory", label: "Best forecast, with a 95% band" },
    ...(keep < 1 ? [{ mark: "dash" as const, ink: "drift" as const, label: "Usual value" }] : []),
  ],
});

export const scenes = { "pond-with-a-memory": pondWithAMemory, "shifted-copy": shiftedCopy, "will-it-come-back": willItComeBack };
