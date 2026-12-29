import type { Painter } from "@/lib/engine/draw";
import { chart, ease, histogram, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { COVER, coverChance, coverPrice, endPrice, healed, HOSPITALS, type Name, shiftBack, tilt, weights } from "./maths";

/** The title of a panel that has no axes, in the same place as the title of a chart. */
function heading({ ctx, ink }: Painter, text: string) {
  ctx.font = `500 12px ${ink.font}`;
  ctx.fillStyle = ink.ink2;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, 2, 13);
}

/** Patients stay where they are, healed or not. Only the size at which they count is changed. */
const weightsOnPatients = scene<{ hospital: Name; hard: number }, { w: { simple: number; hard: number }; x: Float64Array; a: Float64Array; b: Float64Array }>({
  title: "The same patients, counted differently",
  description:
    "Two hundred dots stand for the patients of a hospital, simple cases on the left and hard cases on the right. Filled dots were healed, rings were not. As the animation runs, simple cases shrink and hard cases grow until the mix is that of your town. No patient changes and no result changes, only the size at which each one counts. A second chart shows the success rate of two hospitals: that of hospital A falls from 88% to 74%, that of B rises from 79.5% to 81%, and the lines cross.",
  initial: { hospital: "A", hard: 60 },
  seconds: 8,
  controls: [
    {
      choice: "hospital",
      label: "Patients of",
      options: [
        { value: "A", label: "hospital A" },
        { value: "B", label: "hospital B" },
      ],
    },
    { slider: "hard", label: "Hard cases in your town", min: 10, max: 90, step: 5, text: (v) => `${int(v)}%` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Hospital A heals 95% of simple cases and 60% of hard ones. It reports 88%, because 80% of its cases are simple. In your town only 40% of cases are simple. Which success rate can your town expect there?",
        min: 50,
        max: 100,
        start: 88,
        truth: 74,
        format: (v) => `${int(v)}%`,
        why: "0.4 · 95% + 0.6 · 60% = 74%. In the picture: simple cases count half, hard ones three times.",
      },
      caption: "Nothing happens to any patient. A simple case now counts **0.5** and a hard one **3**. These weights are all you need to move from A's mix to that of your town.",
    },
    {
      from: 0,
      to: 1,
      params: { hospital: "B" },
      caption: "Hospital B takes mostly hard cases, and reports only 79.5%. With the weights for your town it has 81% and is the better choice.",
    },
    {
      from: 0.6,
      to: 1,
      params: { hospital: "A", hard: 60 },
      predict: { question: "What is the average weight of a patient in hospital A, over all 200 patients?", options: ["0.5", "1", "1.75"], answer: 1, reveal: "0.8 · 0.5 + 0.2 · 3 = 1. If it were not 1, the new shares would not add up to 100%." },
      caption: "Weights move importance from one patient to another. They do not create or destroy any. **Their average is always 1.**",
    },
  ],
  time: { name: "Weights", text: (t) => (t < 0.05 ? "as reported" : t > 0.95 ? "for your town" : "on the way") },
  world: ({ hospital, hard }) => {
    const x = range(0, 1, 60);
    return { w: weights(hospital, hard / 100), x, a: x.map((f) => healed("A", hard / 100, f)), b: x.map((f) => healed("B", hard / 100, f)) };
  },
  panels: ({ w, x, a, b }, { hospital }) => [
    {
      id: "patients",
      label: "Patients as dots: simple cases on the left, hard cases on the right, with a size for the weight of each",
      height: 340,
      span: 7,
      draw(p, t) {
        const { ctx, ink } = p;
        const h = HOSPITALS[hospital];
        const f = ease(phase(t, 0.08, 0.92));
        heading(p, `200 patients of hospital ${hospital}`);
        const rows = 10;
        const cols = 20;
        const gap = 14;
        const cell = Math.min((p.w - 8 - gap) / cols, (p.h - 62) / rows);
        const left = (p.w - cell * cols - gap) / 2;
        const top = 28;
        const split = h.simple / rows;
        for (let i = 0; i < 200; i++) {
          const simple = i < h.simple;
          const k = simple ? i : i - h.simple;
          const [n, good] = simple ? [h.simple, h.simpleHealed] : [h.hard, h.hardHealed];
          // Scatter those who were not healed over their group. 37 shares no factor with any group size.
          const bad = (k * 37) % n < n - good;
          const size = 1 + f * ((simple ? w.simple : w.hard) - 1);
          const cx = left + (Math.floor(i / rows) + 0.5) * cell + (simple ? 0 : gap);
          const cy = top + ((i % rows) + 0.5) * cell;
          ctx.beginPath();
          ctx.arc(cx, cy, 0.27 * cell * Math.sqrt(size), 0, 7);
          if (bad) {
            ctx.strokeStyle = ink.random;
            ctx.lineWidth = 1.75;
            ctx.stroke();
          } else {
            ctx.fillStyle = simple ? ink.drift : ink.theory;
            ctx.fill();
          }
        }
        ctx.font = `600 12.5px ${ink.font}`;
        ctx.textBaseline = "alphabetic";
        ctx.textAlign = "center";
        const y = top + rows * cell + 20;
        const say = (v: number) => num(1 + f * (v - 1), 2);
        ctx.fillStyle = ink.drift;
        const place = (from: number, to: number) => Math.min(Math.max(left + ((from + to) / 2) * cell, 62), p.w - 62);
        ctx.fillText(`simple, count ${say(w.simple)}`, place(0, split), y);
        ctx.fillStyle = ink.theory;
        ctx.fillText(`hard, count ${say(w.hard)}`, place(split, cols) + gap / 2, y);
      },
    },
    chart({
      id: "rates",
      label: "Success rate of both hospitals, from their own mix of cases to that of your town",
      height: 340,
      span: 5,
      x: { min: 0, max: 1, ticks: [0, 1], format: (v) => (v ? "your town's mix" : "own mix") },
      y: { min: 0.55, max: 1, label: "Healed", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        const count = Math.round(ease(phase(t, 0.08, 0.92)) * 60) + 1;
        p.line(x, a, { color: ink.drift, width: 2.75, count });
        p.line(x, b, { color: ink.random, width: 2.75, count });
      },
      over: (p, t, ink) => {
        const k = Math.round(ease(phase(t, 0.08, 0.92)) * 60);
        p.dot(x[k], a[k], ink.drift);
        p.dot(x[k], b[k], ink.random);
        p.note(`A ${pct(a[k], 1)}`, 0, a[0], { dx: 8, dy: -10, color: ink.drift });
        p.note(`B ${pct(b[k], 1)}`, 0, b[0], { dx: 8, dy: 18, color: ink.random });
      },
    }),
  ],
  readouts: ({ a, b, w }, { hospital }, t) => {
    const f = ease(phase(t, 0.08, 0.92));
    const h = HOSPITALS[hospital];
    const mean = (h.simple * (1 + f * (w.simple - 1)) + h.hard * (1 + f * (w.hard - 1))) / 200;
    return [
      { label: "Hospital A", value: pct(a[Math.round(f * 60)], 1), ink: "drift" },
      { label: "Hospital B", value: pct(b[Math.round(f * 60)], 1), ink: "random" },
      { label: "Average weight", value: num(mean, 2) },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Simple, healed" },
    { mark: "bar", ink: "theory", label: "Hard, healed" },
    { mark: "line", ink: "random", label: "Ring: not healed" },
  ],
});

const DRAWS = 1000;

/** Fixed draws from one bell, weighted so that they describe another one. */
const tiltTheBell = scene<{ theta: number; seed: number }, { z: Float64Array; high: Float64Array }>({
  title: "Tilt the bell",
  description:
    "A thousand draws from a bell curve around zero are drawn as dots, and they never move. Each gets a weight that grows from left to right like an exponential. The weighted histogram leaves its place around zero and slides over to a bell around one, with the same width. The dots on the right get large, those on the left fade. The number of draws that really count falls from 1,000 to about 370.",
  initial: { theta: 1, seed: 21 },
  seconds: 9,
  controls: [{ slider: "theta", label: "New centre θ", min: -3, max: 3, step: 0.25, text: (v) => num(v, 2) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You have 1,000 draws from a bell around 0, and weight them so that they describe a bell around 1. About how many fresh draws from the new bell are they worth?",
        min: 0,
        max: 1000,
        start: 900,
        truth: 368,
        format: int,
        why: "A few draws on the right carry most of the weight. For a shift by θ the number falls to n·exp(−θ²), here 1000/e.",
      },
      caption: "The draws stay. The weight $e^{\\theta z - \\theta^2/2}$ makes large ones count more, and **the weighted histogram is a bell around θ**, with the same width.",
    },
    {
      from: 0,
      to: 1,
      params: { theta: 2 },
      predict: { question: "Shift twice as far, to 2. How many draws do they still count for?", options: ["about 180", "about 90", "about 18"], answer: 2, reveal: "1000·exp(−4) = 18." },
      caption: "The new bell lies where there are few draws. The histogram gets ragged: a handful of dots now speak for everybody.",
    },
    { from: 0, to: 1, params: { theta: -0.75 }, caption: "A negative θ moves the centre to the left: losses count more, gains less. This is what risk-neutral weights do to the returns of a share." },
  ],
  time: { name: "Shift so far", text: (t, _, { theta }) => num(t * theta, 2) },
  world: ({ seed }) => {
    const rng = createRng(seed);
    return { z: Float64Array.from({ length: DRAWS }, () => rng.normal()), high: Float64Array.from({ length: DRAWS }, () => rng.uniform()) };
  },
  panels: ({ z, high }, { theta }) => [
    chart({
      id: "bells",
      label: "Weighted histogram of the draws, with the old and the new bell",
      height: 260,
      span: 7,
      x: { min: -4.5, max: 4.5, label: "z", ticks: [-4, -2, 0, 2, 4] },
      y: { min: 0, max: 0.62, label: "Density", ticks: [0, 0.2, 0.4, 0.6], format: (v) => num(v, 1) },
      draw: (p, t, ink) => {
        const now = t * theta;
        const width = 0.3;
        const bars = new Float64Array(30);
        for (const v of z) {
          const k = Math.floor((v + 4.5) / width);
          if (k >= 0 && k < 30) bars[k] += tilt(v, now) / (DRAWS * width);
        }
        p.bars(range(-4.5, 4.2, 29), width, bars, ink.random, { alpha: 0.72 });
        p.curve(normPdf, { color: ink.ink3, width: 2, dash: [5, 4] });
        p.curve((v) => normPdf(v - now), { color: ink.theory, width: 2.75 });
      },
      over: (p, t, ink) => p.note(`centre ${num(t * theta, 2)}`, t * theta, 0.42, { dy: -10, align: "center", color: ink.theory }),
    }),
    chart({
      id: "weights",
      label: "The weight of each draw",
      height: 260,
      span: 5,
      x: { min: -4.5, max: 4.5, label: "z", ticks: [-4, -2, 0, 2, 4] },
      y: { min: 0, max: 8, label: "Weight of a draw" },
      draw: (p, t, ink) => {
        p.rule("y", 1, { color: ink.ink3, width: 1.25 });
        p.curve((v) => tilt(v, t * theta), { color: ink.theory, width: 2.75 });
        for (const v of z) if (tilt(v, t * theta) < 8.2) p.dot(v, tilt(v, t * theta), ink.random, 1.7);
      },
      over: (p, _, ink) => p.note("all equal", -4.5, 1, { dx: 6, dy: -8, color: ink.ink2 }),
    }),
    {
      id: "dots",
      label: "The draws as dots that never move, with a size for the weight",
      height: 120,
      span: 12,
      draw(p, t) {
        const { ctx, ink } = p;
        heading(p, "The draws. They never move");
        const x = (v: number) => p.w / 2 + (v / 4.6) * (p.w / 2 - 6);
        ctx.fillStyle = ink.random;
        ctx.globalAlpha = 0.5;
        for (let i = 0; i < DRAWS; i++) {
          const r = 1.9 * Math.sqrt(tilt(z[i], t * theta));
          ctx.beginPath();
          ctx.arc(x(z[i]), 32 + high[i] * (p.h - 46), Math.min(r, 13), 0, 7);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      },
    },
  ],
  readouts: ({ z }, { theta }, t) => {
    let [s, s2, m] = [0, 0, 0];
    for (const v of z) {
      const w = tilt(v, t * theta);
      s += w;
      s2 += w * w;
      m += w * v;
    }
    return [
      { label: "Weighted average of z", value: num(m / DRAWS, 2), theory: num(t * theta, 2), ink: "random" },
      { label: "Average weight", value: num(s / DRAWS, 2), theory: "1.00" },
      { label: "Worth this many draws", value: int((s * s) / s2), theory: int(DRAWS * Math.exp(-((t * theta) ** 2))) },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Draws with their weights" },
    { mark: "dash", ink: "ink", label: "Old bell" },
    { mark: "line", ink: "theory", label: "New bell, exact" },
  ],
});

const FUTURES = 10_000;
const CHECKS = 160;
const upTo = Float64Array.from({ length: CHECKS + 1 }, (_, i) => Math.round(50 * (FUTURES / 50) ** (i / CHECKS)));

/** A rare payoff, simulated where it happens and weighted back. */
const simulateTheCrash = scene<{ shift: number; seed: number }, { plain: Float64Array; moved: Float64Array; runs: { plain: Float64Array; moved: Float64Array }; seen: Int32Array }>({
  title: "Go where the crash is",
  description:
    "A cover pays if a price falls below 85 within a month. A plain simulation puts nearly all of its futures between 90 and 115, and only about 21 of 10,000 fall low enough. A second simulation shifts the bell so that half of its futures fall below 85, and gives each a small weight to make up for it. A chart shows both running estimates of the price. The plain one jumps with every rare hit. The weighted one settles at the exact price of 30 after a few hundred futures.",
  initial: { shift: 0, seed: 32 },
  seconds: 11,
  controls: [{ slider: "shift", label: "Shift of the bell", min: -6, max: 2, step: 0.5, text: (v) => num(v, 1) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A price of 100 moves for one month with a volatility of 20% a year. You simulate 10,000 futures. In how many of them does the price end below 85?",
        min: 0,
        max: 500,
        start: 100,
        truth: 21,
        format: int,
        why: "The chance is 0.21%. All that you learn about the cover comes from these 21 futures.",
      },
      caption: "The cover pays below 85. About 21 of 10,000 futures get there, so the estimate waits, **jumps at every hit**, and waits again.",
    },
    {
      from: 0,
      to: 1,
      params: { shift: -3 },
      caption: "Move the bell by −3 and simulate the crash itself. Each future gets the weight $e^{3z + 9/2}$ that takes the shift back. **The estimate settles at the exact price**, with the same number of futures.",
    },
    {
      from: 0,
      to: 1,
      params: { shift: 1 },
      predict: { question: "And if you shift the wrong way, by +1?", options: ["The estimate is biased", "It is right on average, but far worse", "Nothing changes"], answer: 1, reveal: "The weights still make it right on average. But hits are now even rarer, and each one counts a lot." },
      caption: "Any shift gives the right answer **on average**. Only a shift to the place where the money is paid gives it soon.",
    },
  ],
  time: { name: "Futures", text: (t) => int(upTo[Math.round(t * CHECKS)]) },
  world: ({ shift, seed }) => {
    const rng = createRng(seed);
    const z = Float64Array.from({ length: FUTURES }, () => rng.normal());
    const plain = z.map(endPrice);
    const moved = z.map((v) => endPrice(v + shift));
    const pay = (s: number) => COVER.book * Math.exp(-COVER.r * COVER.T) * Math.max(COVER.K - s, 0);
    const runs = { plain: new Float64Array(CHECKS + 1), moved: new Float64Array(CHECKS + 1) };
    const seen = new Int32Array(CHECKS + 1);
    let [a, b, hits, k] = [0, 0, 0, 0];
    for (let i = 0; i < FUTURES; i++) {
      a += pay(plain[i]);
      b += pay(moved[i]) * shiftBack(z[i] + shift, shift);
      if (moved[i] < COVER.K) hits++;
      while (k <= CHECKS && i + 1 === upTo[k]) {
        runs.plain[k] = a / (i + 1);
        runs.moved[k] = b / (i + 1);
        seen[k++] = hits;
      }
    }
    return { plain, moved, runs, seen };
  },
  panels: ({ plain, moved, runs }, { shift }) => {
    const exact = coverPrice();
    return [
      chart({
        id: "futures",
        label: "Where the simulated prices end",
        height: 330,
        span: 6,
        x: { min: 65, max: 120, label: "Price in one month", ticks: [70, 80, 90, 100, 110, 120] },
        y: { min: 0, max: 0.17, label: "Share of futures", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const n = upTo[Math.round(t * CHECKS)];
          const { ctx } = p.p;
          ctx.save();
          ctx.fillStyle = ink.wash;
          ctx.fillRect(p.box.left, p.box.top, p.x(COVER.K) - p.box.left, p.box.bottom - p.box.top);
          ctx.restore();
          const show = (v: Float64Array, color: string, alpha: number) => {
            const h = histogram(v.subarray(0, n), 65, 120, 33);
            p.bars(h.left, h.width, h.density.map((d) => d * h.width), color, { alpha });
          };
          show(plain, ink.random, 0.7);
          if (shift) show(moved, ink.drift, 0.7);
          p.rule("x", COVER.K, { color: ink.ink, width: 1.5 });
        },
        over: (p, _, ink) => p.note("the cover pays", COVER.K, 0.16, { dx: -7, align: "right", color: ink.ink }),
      }),
      chart({
        id: "estimates",
        label: "Running estimate of the price of the cover",
        height: 330,
        span: 6,
        scrub: true,
        x: { min: 50, max: FUTURES, log: true, label: "Futures simulated", ticks: [100, 1000, 10_000], format: int },
        y: { min: 0, max: 4.2 * exact, label: "Estimated price of the cover" },
        draw: (p, t, ink) => {
          const count = Math.round(t * CHECKS) + 1;
          p.rule("y", exact, { color: ink.theory, width: 2 });
          p.line(upTo, runs.plain, { color: ink.random, width: 2, count });
          if (shift) p.line(upTo, runs.moved, { color: ink.drift, width: 2.5, count });
        },
        over: (p, t, ink) => {
          const k = Math.round(t * CHECKS);
          p.dot(upTo[k], runs.plain[k], ink.random);
          if (shift && runs.moved[k] < 4.2 * exact) p.dot(upTo[k], runs.moved[k], ink.drift);
          p.note(`exact: ${num(exact, 1)}`, 50, exact, { dx: 6, dy: -8, color: ink.theory });
        },
      }),
    ];
  },
  readouts: ({ plain, runs, seen }, { shift }, t) => {
    const k = Math.round(t * CHECKS);
    let hits = 0;
    for (let i = 0; i < upTo[k]; i++) if (plain[i] < COVER.K) hits++;
    return [
      { label: "Plain: futures below 85", value: int(hits), theory: num(upTo[k] * coverChance(), 1), ink: "random" },
      { label: "Plain estimate", value: num(runs.plain[k], 1), theory: num(coverPrice(), 1), ink: "random" },
      ...(shift
        ? [
            { label: "Shifted: futures below 85", value: int(seen[k]), ink: "drift" as const },
            { label: "Weighted estimate", value: num(runs.moved[k], 1), theory: num(coverPrice(), 1), ink: "drift" as const },
          ]
        : []),
    ];
  },
  legend: ({ shift }) => [
    { mark: "bar", ink: "random", label: "Plain futures" },
    ...(shift ? [{ mark: "bar" as const, ink: "drift" as const, label: "Shifted futures, with weights" }] : []),
    { mark: "dash", ink: "theory", label: "Exact price" },
  ],
});

export const scenes = { "weights-on-patients": weightsOnPatients, "tilt-the-bell": tiltTheBell, "simulate-the-crash": simulateTheCrash };
