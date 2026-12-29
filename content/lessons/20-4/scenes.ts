import type { Painter } from "@/lib/engine/draw";
import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { clean, copyScore, labelLink, shared } from "./maths";

const ROWS = 60;
const FOLD = 12;

type State = "test" | "clean" | "shares" | "out";

/** Sixty labels as bars in time, and what happens to them when a test block is chosen. */
const days = scene<{ scheme: string; h: number; embargo: number; seed: number }, { test: Set<number>; first: number; last: number; touch: boolean[]; drop: boolean[] }>({
  title: "Rows that share days with the test",
  description:
    "Sixty rows lie under each other. Each row is a bar that covers the days whose returns are in its label, ten days by default. Twelve rows in the middle are the test. A line moves down over the rows and checks each training row. Eighteen of them share at least one day with a test label and turn orange, nine above and nine below the test. If the test rows are drawn at random from all rows, nearly every training row shares days with the test. With purging, the orange rows are removed. With an embargo, a few more rows after the test go. With walk-forward, all rows after the test are left out too.",
  initial: { scheme: "blocks", h: 10, embargo: 5, seed: 7 },
  seconds: 9,
  controls: [
    {
      choice: "scheme",
      label: "How the test rows are chosen",
      options: [
        { value: "blocks", label: "one block in the middle" },
        { value: "shuffled", label: "drawn at random" },
        { value: "purged", label: "block, purged" },
        { value: "embargo", label: "block, purged, with embargo" },
        { value: "walk", label: "walk-forward, purged" },
      ],
    },
    { slider: "h", label: "Days in a label", min: 1, max: 20, step: 1, text: (v) => int(v) },
    { slider: "embargo", label: "Embargo, in rows", min: 0, max: 15, step: 1, text: (v) => int(v) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Sixty rows, one per day. The label of each row is the return over the next 10 days. Rows 24 to 35 are the test. How many of the other 48 rows share at least one day with a test label?",
        min: 0,
        max: 48,
        start: 2,
        truth: 18,
        format: (v) => `${int(v)} rows`,
        why: "Nine rows before the test have labels that reach into it, and nine rows after it start inside it. That is $h - 1$ on each side, not one.",
      },
      caption: "Orange rows have seen a part of the answers. **Nine on each side.**",
    },
    {
      from: 0,
      to: 1,
      params: { scheme: "shuffled" },
      predict: { question: "Now the 12 test rows are drawn at random, as a common helper function does by default. How many of the 48 training rows share a day with the test?", options: ["Fewer, since the test is spread out", "Again about 18", "Nearly all of them"], answer: 2, reveal: "Each test row has nine relatives on each side. Twelve scattered rows have relatives nearly everywhere." },
      caption: "Nearly everything is orange. **Purging cannot repair this,** because almost nothing would be left to learn from.",
    },
    { from: 0, to: 1, params: { scheme: "purged" }, caption: "Blocks, and the orange rows removed. 30 rows are left, and **none of them shares a day with the test**." },
    { from: 0, to: 1, params: { scheme: "embargo" }, caption: "An embargo of 5 takes out five more rows, only below the test. The rows above it lie in the past, and a trader would have known them on the first test day." },
    { from: 0, to: 1, params: { scheme: "walk" }, caption: "Walk-forward uses only the past: 15 rows here. It is what a trader could have done, and it learns from much less." },
  ],
  time: { name: "Rows checked", text: (t) => int(Math.min(1, t / 0.7) * ROWS) },
  world: ({ scheme, h, embargo, seed }) => {
    const rng = createRng(seed);
    const test = new Set<number>();
    if (scheme === "shuffled") while (test.size < FOLD) test.add(Math.floor(rng.uniform() * ROWS));
    else for (let i = 24; i < 24 + FOLD; i++) test.add(i);
    const first = Math.min(...test);
    const last = Math.max(...test);
    const touch = Array.from({ length: ROWS }, (_, i) => !test.has(i) && [...test].some((j) => shared(i, j, h) > 0));
    const drop = Array.from({ length: ROWS }, (_, i) => {
      if (test.has(i) || scheme === "blocks" || scheme === "shuffled") return false;
      return !clean(i, first, last, h, scheme === "embargo" ? embargo : 0) || (scheme === "walk" && i > last);
    });
    return { test, first, last, touch, drop };
  },
  panels: ({ test, first, last, touch, drop }, { scheme, h }) => [
    {
      id: "rows",
      label: "Sixty labels as bars in time, the test rows and the rows that share days with them",
      height: 400,
      draw: (p: Painter, t: number) => {
        const { ctx, w, h: high, ink } = p;
        const left = 44;
        const foot = 24;
        const x = (day: number) => left + ((w - left - 8) * day) / (ROWS + h);
        const y = (row: number) => 4 + ((high - foot - 4) * row) / ROWS;
        const thick = Math.max(1.5, (y(1) - y(0)) * 0.62);
        const checked = Math.min(1, t / 0.7) * ROWS;
        const leave = Math.max(0, (t - 0.72) / 0.28);
        if (scheme !== "shuffled") {
          ctx.fillStyle = ink.theory;
          ctx.globalAlpha = 0.09;
          ctx.fillRect(x(first + 0.5), 0, x(last + h + 0.5) - x(first + 0.5), high - foot);
          ctx.globalAlpha = 1;
        }
        for (let i = 0; i < ROWS; i++) {
          const state: State = test.has(i) ? "test" : i >= checked ? "clean" : touch[i] ? "shares" : "clean";
          ctx.fillStyle = state === "test" ? ink.theory : i >= checked ? ink.ink3 : state === "shares" ? ink.random : ink.drift;
          ctx.globalAlpha = drop[i] ? 1 - 0.9 * leave : i >= checked && state !== "test" ? 0.45 : 1;
          ctx.fillRect(x(i + 0.5), y(i), x(i + h + 0.5) - x(i + 0.5), thick);
        }
        ctx.globalAlpha = 1;
        if (checked < ROWS) {
          ctx.fillStyle = ink.ink;
          ctx.fillRect(left, y(checked), w - left - 8, 1);
        }
        ctx.font = "12px system-ui, sans-serif";
        ctx.fillStyle = ink.ink2;
        ctx.textBaseline = "middle";
        ctx.textAlign = "right";
        for (const row of [0, 20, 40, 59]) ctx.fillText(`${row}`, left - 8, y(row) + thick / 2);
        ctx.textAlign = "center";
        for (const day of [0, 20, 40, 60]) ctx.fillText(`day ${day}`, Math.min(Math.max(x(day), left + 16), w - 24), high - 9);
      },
    },
  ],
  readouts: ({ test, touch, drop }, _, t) => {
    const checked = Math.min(1, t / 0.7) * ROWS;
    const seen = touch.filter((v, i) => v && i < checked).length;
    return [
      { label: "Rows in the test", value: `${test.size}`, ink: "theory" },
      { label: "Training rows that share days", value: `${seen}`, ink: "random" },
      { label: "Rows left for training", value: t < 1 ? "still checking" : `${ROWS - test.size - drop.filter(Boolean).length}`, ink: "drift" },
    ];
  },
  legend: [
    { mark: "bar", ink: "theory", label: "Test rows" },
    { mark: "bar", ink: "random", label: "Shares a day with the test" },
    { mark: "bar", ink: "drift", label: "Shares none" },
  ],
});

const LONG = 6000;
const SHOWN = 160;
const FAR = 40;
const distance = (t: number) => 1 + Math.round(t * (FAR - 1));

/** Labels made of pure noise, forecast by the average of the labels d rows before and after. */
const neighbour = scene<{ h: number; seed: number }, { y: Float64Array; score: Float64Array }>({
  title: "Copying the neighbour",
  description:
    "On the left, a line shows the return over the next 20 days, for daily returns of pure noise. It moves slowly, because neighbouring labels share 19 of their 20 days. A second line is the average of the labels one row before and one row after. The two lines nearly coincide. As the neighbours move further away, the copy loses touch. On the right, the score of the copy falls from 95 percent, faster once the two copied rows are ten rows away, reaches zero at a distance of 15 rows and ends at minus 50 percent at 20 rows, where no day is shared any more.",
  initial: { h: 20, seed: 3 },
  seconds: 10,
  controls: [{ slider: "h", label: "Days in a label", min: 2, max: 40, step: 1, text: (v) => int(v) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0,
      guess: {
        question: "Daily returns are pure noise. The label of a day is the return over the next 20 days. Somebody forecasts it by the average of yesterday's and tomorrow's label. What share of the variance does this explain?",
        min: 0,
        max: 100,
        start: 0,
        truth: 95,
        format: (v) => `${num(v, 0)}%`,
        why: "Each neighbour shares 19 of the 20 days. The score is $1 - 1/20$. In a shuffled test both neighbours are usually in the training data.",
      },
      caption: "The two lines are hard to tell apart. **There is nothing to forecast here, and the score is 95%.**",
    },
    { from: 0, to: 1, caption: "Move the neighbours away. Each row of distance costs one shared day. At 20 rows no day is shared, and the copy scores −50%. **That is the honest score of copying noise.** Beyond that, nothing changes." },
    {
      from: 0,
      to: 1,
      params: { h: 5 },
      predict: { question: "Now the label covers 5 days. From which distance on is the score honest?", options: ["1 row", "5 rows", "20 rows, as before"], answer: 1, reveal: "Labels that are $h$ rows apart share no day. So exactly $h - 1$ rows between them must go." },
      caption: "For independent returns the distance that you need is the length of the label, no more and no less. **The number of rows does not matter.**",
    },
  ],
  time: { name: "Distance", text: (t) => `${distance(t)} ${distance(t) === 1 ? "row" : "rows"}` },
  world: ({ h, seed }) => {
    const rng = createRng(seed);
    const y = new Float64Array(LONG);
    const r = Float64Array.from({ length: LONG + h }, () => rng.normal());
    let sum = 0;
    for (let i = 0; i < h; i++) sum += r[i];
    for (let i = 0; i < LONG; i++) {
      y[i] = sum;
      sum += r[i + h] - r[i];
    }
    const score = new Float64Array(FAR + 1);
    for (let d = 1; d <= FAR; d++) {
      let [miss, all] = [0, 0];
      for (let i = FAR; i < LONG - FAR; i++) {
        miss += (y[i] - (y[i - d] + y[i + d]) / 2) ** 2;
        all += y[i] ** 2;
      }
      score[d] = 1 - miss / all;
    }
    return { y, score };
  },
  panels: ({ y, score }, { h }) => {
    const x = range(0, SHOWN, SHOWN);
    const top = Math.max(...Array.from(y.slice(FAR, FAR + SHOWN + 1), Math.abs)) * 1.15;
    const d = range(1, FAR, FAR - 1);
    return [
      chart({
        id: "labels",
        label: "The label of each day and the average of two others",
        height: 330,
        span: 7,
        scrub: false,
        x: { min: 0, max: SHOWN, label: "Row" },
        y: { min: -top, max: top, label: "Return over the label, in daily moves", format: (v) => num(v, 0) },
        draw: (p, t, ink) => {
          const k = distance(t);
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          p.line(x, x.map((i) => y[FAR + i]), { color: ink.ink, width: 2 });
          p.line(x, x.map((i) => (y[FAR + i - k] + y[FAR + i + k]) / 2), { color: ink.random, width: 2 });
        },
      }),
      chart({
        id: "score",
        label: "Score of the copy against the distance",
        height: 330,
        span: 5,
        x: { min: 1, max: FAR, ticks: [1, 10, 20, 30, 40], label: "Distance of the two rows" },
        y: { min: -0.75, max: 1.05, ticks: [-0.5, 0, 0.5, 1], format: (v) => pct(v, 0), label: "Share explained" },
        draw: (p, t, ink) => {
          const count = distance(t);
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1.25 });
          if (count >= h) p.rule("x", h, { color: ink.ink3, width: 1.25 });
          if (count < 2) return;
          p.line(d, d.map((k) => copyScore(k, h)), { color: ink.theory, width: 4, alpha: 0.5, count });
          p.line(d, d.map((k) => score[k]), { color: ink.random, width: 2, count });
        },
        over: (p, t, ink) => p.dot(distance(t), score[distance(t)], ink.random),
      }),
    ];
  },
  readouts: ({ score }, { h }, t) => [
    { label: "Share explained by the copy", value: pct(score[distance(t)], 0), theory: pct(copyScore(distance(t), h), 0), ink: "random" },
    { label: "Days shared with each of the two", value: `${shared(0, distance(t), h)} of ${h}`, ink: "drift" },
  ],
  legend: [
    { mark: "line", ink: "ink", label: "Label, made of noise" },
    { mark: "line", ink: "random", label: "Average of the two others" },
    { mark: "line", ink: "theory", label: "Exact score" },
  ],
});

const SPAN = 100;
const LABEL = 20;
const PHI: Record<string, number> = { none: 0, some: 0.9, long: 0.98 };
const apart = (t: number) => Math.round(t * SPAN);

/** The link between the last test label and a training label that moves away from it. */
const memory = scene<{ memory: string; embargo: number; seed: number }, { exact: Float64Array; found: Float64Array }>({
  title: "What memory leaves behind",
  description:
    "Two bars at the top show the 20 days of the last test label and the 20 days of a training label that starts later and moves to the right. The days they share are marked. Below, a line shows the correlation of the two labels against the distance of their rows. For independent daily values it falls to zero at 20 rows. If each value keeps 90 percent of the last one, the correlation is still 0.31 at the first row that purging allows, and it fades within some 25 rows. With 98 percent it is 0.77 there, and still 0.47 after an embargo of 25 rows.",
  initial: { memory: "some", embargo: 25, seed: 9 },
  seconds: 10,
  controls: [
    {
      choice: "memory",
      label: "Memory of the daily values",
      options: [
        { value: "none", label: "none, close to daily returns" },
        { value: "some", label: "each keeps 90% of the last one" },
        { value: "long", label: "each keeps 98%, like a slow level" },
      ],
    },
    { slider: "embargo", label: "Embargo, in rows", min: 0, max: 60, step: 1, text: (v) => int(v) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A label adds up 20 daily values, and each value keeps 90% of the one before. You purge, so the next training label starts right after the last test label ends. They share no day. What is their correlation?",
        min: 0,
        max: 1,
        step: 0.01,
        start: 0,
        truth: 0.31,
        format: (v) => num(v, 2),
        why: "The first days of the training label are close relatives of the last days of the test label. **Sharing no day is not the same as being unlinked.**",
      },
      caption: "The purged zone ends at 19 rows. The embargo covers the next 25, and behind it the link is 0.02.",
    },
    {
      from: 0,
      to: 1,
      params: { memory: "none", embargo: 0 },
      predict: { question: "Daily returns have almost no memory. What does an embargo add to purging then?", options: ["Half of the protection", "Nearly nothing", "It replaces purging"], answer: 1, reveal: "Without memory, the link is exactly zero as soon as no day is shared." },
      caption: "For independent values the line hits zero at 20 rows and stays there, up to luck. **Purging does all the work.**",
    },
    { from: 0, to: 1, params: { memory: "long" }, caption: "A slow level, such as a volatility. Behind an embargo of 25 rows the link is still 0.47. **How long an embargo must be depends on the memory of the data,** and a fixed percentage of the rows cannot know it." },
  ],
  time: { name: "Distance", text: (t) => `${apart(t)} rows` },
  world: ({ memory: kind, seed }) => {
    const phi = PHI[kind];
    const rng = createRng(seed);
    const N = 40000;
    const y = new Float64Array(N);
    const r = new Float64Array(N + LABEL);
    let v = rng.normal();
    for (let i = 0; i < r.length; i++) r[i] = v = phi * v + Math.sqrt(1 - phi * phi) * rng.normal();
    let sum = 0;
    for (let i = 0; i < LABEL; i++) sum += r[i];
    for (let i = 0; i < N; i++) {
      y[i] = sum;
      sum += r[i + LABEL] - r[i];
    }
    const found = new Float64Array(SPAN / 4 + 1);
    let all = 0;
    for (let i = 0; i < N - SPAN; i++) all += y[i] ** 2;
    for (let k = 0; k < found.length; k++) {
      let c = 0;
      for (let i = 0; i < N - SPAN; i++) c += y[i] * y[i + 4 * k];
      found[k] = c / all;
    }
    return { exact: Float64Array.from({ length: SPAN + 1 }, (_, d) => labelLink(d, LABEL, phi)), found };
  },
  panels: ({ exact, found }, { embargo }) => {
    const d = range(0, SPAN, SPAN);
    return [
      {
        id: "bars",
        label: "The days of the last test label and of the training label",
        height: 84,
        draw: (p: Painter, t: number) => {
          const { ctx, w, ink } = p;
          const x = (day: number) => 8 + ((w - 16) * day) / (SPAN + LABEL);
          const k = apart(t);
          const out = k < LABEL + embargo;
          ctx.fillStyle = ink.theory;
          ctx.fillRect(x(0), 8, x(LABEL) - x(0), 20);
          ctx.fillStyle = k < LABEL ? ink.random : out ? ink.ink3 : ink.drift;
          ctx.fillRect(x(k), 46, x(k + LABEL) - x(k), 20);
          if (k < LABEL) {
            ctx.globalAlpha = 0.25;
            ctx.fillStyle = ink.random;
            ctx.fillRect(x(k), 4, x(LABEL) - x(k), 66);
            ctx.globalAlpha = 1;
          }
          ctx.font = "500 12.5px system-ui, sans-serif";
          ctx.textBaseline = "middle";
          ctx.fillStyle = ink.ink2;
          ctx.textAlign = "left";
          ctx.fillText("last test label", x(LABEL) + 8, 18);
          const note = k < LABEL ? "purged" : out ? "embargo" : "may train";
          const right = x(k + LABEL) + 8 + ctx.measureText(note).width < w;
          ctx.textAlign = right ? "left" : "right";
          ctx.fillText(note, right ? x(k + LABEL) + 8 : x(k) - 8, 56);
        },
      },
      chart({
        id: "link",
        label: "Correlation of the two labels against the distance of their rows",
        height: 270,
        x: { min: 0, max: SPAN, label: "Distance of the two rows" },
        y: { min: -0.08, max: 1.05, ticks: [0, 0.5, 1], label: "Correlation of the two labels", format: (v) => num(v, 1) },
        draw: (p, t, ink) => {
          const count = apart(t) + 1;
          p.band([0, LABEL - 0.5], [-0.08, -0.08], [1.05, 1.05], ink.random, 0.12);
          if (embargo) p.band([LABEL - 0.5, LABEL - 0.5 + embargo], [-0.08, -0.08], [1.05, 1.05], ink.ink3, 0.2);
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1.25 });
          if (count > 1) p.line(d, exact, { color: ink.theory, width: 3, count });
        },
        over: (p, t, ink) => {
          found.forEach((c, k) => 4 * k <= apart(t) && p.dot(4 * k, c, ink.random, 3));
          p.note("purged", LABEL / 2, 1.05, { dy: 14, align: "center", color: ink.ink2 });
          if (embargo > 14) p.note("embargo", LABEL + embargo / 2, 1.05, { dy: 14, align: "center", color: ink.ink2 });
        },
      }),
    ];
  },
  readouts: ({ exact }, { embargo }, t) => [
    { label: "Correlation at this distance", value: num(exact[apart(t)], 2), ink: "theory" },
    { label: "At the first row after the purge", value: apart(t) < LABEL ? "not yet" : num(exact[LABEL], 2), ink: "random" },
    { label: "At the first row after the embargo", value: apart(t) < LABEL + embargo ? "not yet" : num(exact[LABEL + embargo], 2), ink: "drift" },
  ],
  legend: [
    { mark: "line", ink: "theory", label: "Exact correlation" },
    { mark: "dot", ink: "random", label: "Found in 40,000 simulated days" },
  ],
});

export const scenes = { "shared-days": days, "copy-the-neighbour": neighbour, "memory-after-the-purge": memory };
