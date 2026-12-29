import type { Painter } from "@/lib/engine/draw";
import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng, mixSeed } from "@/lib/quant/rng";
import { geometric, MINUTES, overloaded, poisson, rateAt } from "./maths";

/** The title of a panel that has no axes, in the same place as the title of a chart. */
function heading({ ctx, ink }: Painter, text: string) {
  ctx.globalAlpha = 1;
  ctx.font = `500 12px ${ink.font}`;
  ctx.fillStyle = ink.ink2;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, 2, 13);
}

const SLICES = [8, 12, 24, 60, 240];
const NIGHTS = 3000;
const ROWS = 14;
const MOST = 13;
/** Which cut we are at, and how many nights have been counted with it. */
function stageAt(t: number) {
  const s = Math.min(Math.floor(t * SLICES.length), SLICES.length - 1);
  return { s, nights: Math.max(1, Math.round(NIGHTS * phase(t * SLICES.length - s, 0, 0.85) ** 3)) };
}

/** A night cut into slices, each with a small chance of a ship. */
const thinSlices = scene<{ mean: number; seed: number }, { ships: Uint8Array[]; counts: Uint8Array[]; exact: Float64Array }>({
  title: "Cut the night into slices",
  description: "Each row is one night, cut into slices of equal length. In every slice a ship arrives with a small chance, chosen so that the average is 3 ships a night. The slices get thinner: 8, 12, 24, 60 and then 240 in a night. Beside it, bars show in how many of 3,000 nights there were 0, 1, 2 and more ships. As the slices get thinner the bars settle on the Poisson probabilities.",
  initial: { mean: 3, seed: 1 },
  seconds: 14,
  controls: [{ slider: "mean", label: "Ships a night, on average", min: 1, max: 6, step: 0.5, text: (v) => num(v, 1) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "On average 3 ships reach a harbour in a night, at random times. In how many nights out of 100 does no ship come at all?",
        min: 0,
        max: 50,
        start: 20,
        truth: 5,
        format: int,
        why: "With thinner and thinner slices, the chance that all of them stay empty settles at e to the power −3, which is 5.0%.",
      },
      caption: "Every slice holds a ship or not. With thinner slices, two ships in one slice stop being a worry, and the bars settle on the teal marks.",
    },
    {
      from: 0.8,
      to: 1,
      params: { mean: 1 },
      predict: { question: "Now only 1 ship a night on average. In what share of nights does none come?", options: ["Almost never", "37%", "50%"], answer: 1, reveal: "e to the power −1 is 0.37. An average of 1 is not \"one every night\"." },
      caption: "37% of nights have no ship, 37% have one, and 26% have two or more. **One number, the average, fixes the whole distribution.**",
    },
    { from: 0.8, to: 1, params: { mean: 6 }, caption: "With 6 ships a night, the bars form a wide hill. The variance of a Poisson count equals its average, so the standard deviation is $\\sqrt 6 = 2.4$ ships." },
  ],
  time: { name: "Slices in a night", text: (t) => `${SLICES[stageAt(t).s]} slices` },
  world: ({ mean, seed }) => {
    const ships: Uint8Array[] = [];
    const counts: Uint8Array[] = [];
    SLICES.forEach((n, s) => {
      const rng = createRng(mixSeed(seed, s));
      const shown = new Uint8Array(ROWS * n);
      const count = new Uint8Array(NIGHTS);
      const chance = mean / n;
      for (let i = 0; i < NIGHTS; i++)
        for (let k = 0; k < n; k++)
          if (rng.uniform() < chance) {
            count[i]++;
            if (i < ROWS) shown[i * n + k] = 1;
          }
      ships.push(shown);
      counts.push(count);
    });
    return { ships, counts, exact: poisson(mean, MOST) };
  },
  panels: ({ ships, counts, exact }) => [
    {
      id: "nights",
      label: "Fourteen nights as rows, cut into slices, with a dot for every ship",
      height: 310,
      span: 6,
      draw(p, t) {
        heading(p, "A row is a night, a dot is a ship");
        const { ctx, ink } = p;
        const { s, nights } = stageAt(t);
        const n = SLICES[s];
        const top = 24;
        const rowHeight = (p.h - top) / ROWS;
        const width = p.w / n;
        const dot = Math.min(rowHeight * 0.3, 6);
        for (let i = 0; i < ROWS; i++) {
          const y = top + (i + 0.5) * rowHeight;
          ctx.fillStyle = ink.line;
          const gap = width > 5 ? 2 : width > 2.5 ? 1 : 0;
          if (gap) for (let k = 0; k < n; k++) ctx.fillRect(k * width, y - rowHeight * 0.32, width - gap, rowHeight * 0.64);
          else ctx.fillRect(0, y - rowHeight * 0.32, p.w, rowHeight * 0.64);
          if (i >= nights) continue;
          ctx.fillStyle = ink.random;
          for (let k = 0; k < n; k++) {
            if (!ships[s][i * n + k]) continue;
            ctx.beginPath();
            ctx.arc(Math.min(Math.max((k + 0.5) * width, dot), p.w - dot), y, dot, 0, 2 * Math.PI);
            ctx.fill();
          }
        }
      },
    },
    chart({
      id: "counts",
      label: "Share of nights with each number of ships",
      height: 310,
      span: 6,
      x: { min: -0.6, max: MOST + 0.4, ticks: [0, 2, 4, 6, 8, 10, 12], label: "Ships in a night" },
      y: { min: 0, max: Math.max(1.35 * Math.max(...exact), 0.2), label: "Share of nights", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        const { s, nights } = stageAt(t);
        const share = new Float64Array(MOST + 1);
        for (let i = 0; i < nights; i++) if (counts[s][i] <= MOST) share[counts[s][i]] += 1 / nights;
        p.bars(share.map((_, k) => k - 0.4), 0.8, share, ink.random, { alpha: 0.6 });
        exact.forEach((v, k) => p.line([k - 0.4, k + 0.4], [v, v], { color: ink.theory, width: 2.5 }));
      },
    }),
  ],
  readouts: ({ counts }, { mean }, t) => {
    const { s, nights } = stageAt(t);
    const n = SLICES[s];
    let [none, sum] = [0, 0];
    for (let i = 0; i < nights; i++) {
      sum += counts[s][i];
      if (!counts[s][i]) none++;
    }
    return [
      { label: "Chance of a ship in one slice", value: pct(mean / n, 1), ink: "drift" },
      { label: "Nights without a ship", value: pct(none / nights), theory: pct((1 - mean / n) ** n), ink: "random" },
      { label: "Ships a night, average", value: num(sum / nights, 2), theory: num(mean, 2), ink: "random" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Simulated ships" },
    { mark: "line", ink: "theory", label: "Poisson probabilities" },
  ],
});

const KEYS = 19;
/** tries on the axis, and tries we keep so that the bars still fill it after the slide */
const AXIS = 40;
const LONGEST = 60;

/** Cut off those who succeeded early, slide the rest back, and compare the shapes. */
const noMemory = scene<{ kind: string; waited: number }, { chance: Float64Array; left: number; mean: number; rest: number }>({
  title: "Ten failures later",
  description: "Bars show on which try somebody succeeds. First the bars grow from left to right. Then everybody who succeeded within the first ten tries is taken out. The remaining bars slide back to the start and are scaled up to a full 100%. For independent tries with a chance of 10% they land exactly on the original shape: the wait starts anew. For a bunch of 19 keys, where a wrong key is not tried again, they do not, and the remaining wait is shorter.",
  initial: { kind: "calls", waited: 10 },
  seconds: 10,
  controls: [
    {
      choice: "kind",
      label: "What is tried",
      options: [
        { value: "calls", label: "A phone line, 10% each time" },
        { value: "keys", label: "19 keys, one fits" },
      ],
    },
    { slider: "waited", label: "Failures so far", min: 1, max: 15 },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You call a busy line. Each call gets through with a chance of 10%, whatever happened before. You have failed 10 times. How many more calls do you need, on average?",
        min: 1,
        max: 30,
        start: 3,
        truth: 10,
        format: int,
        why: "The same 10 as at the start. Take out all who got through early, slide the rest back, and the shape is the old one.",
      },
      caption: "Those who got through early are taken out, and the others slide back to the start.",
    },
    {
      from: 0,
      to: 1,
      params: { kind: "keys" },
      predict: { question: "Now 19 keys, of which one fits, and you never try a key twice. That also takes 10 tries on average. After 10 wrong keys, how many more?", options: ["10", "5", "1"], answer: 1, reveal: "Nine keys are left, each equally likely to be the one. The average of 1 to 9 is 5." },
      caption: "With keys, every failure brings you closer, because the wrong ones are used up. **Failures only help when something is used up.** A coin, a phone line and a market keep no such list.",
    },
    { from: 0, to: 1, params: { kind: "calls", waited: 15 }, caption: "Back to the phone line, after 15 failures. Only 21% of callers have to wait that long. They are unlucky, and for them the expected wait is still 10 more calls." },
  ],
  time: { name: "Stage", text: (t) => (t < 0.45 ? `try ${int(1 + phase(t, 0, 0.42) * (AXIS - 1))}` : t < 0.62 ? "take out the early ones" : t < 1 ? "slide back" : "compare") },
  world: ({ kind, waited }) => {
    const chance = Float64Array.from({ length: LONGEST }, (_, i) => (kind === "calls" ? geometric(0.1, i + 1) : i < KEYS ? 1 / KEYS : 0));
    const left = kind === "calls" ? 0.9 ** waited : (KEYS - waited) / KEYS;
    return { chance, left, mean: 10, rest: kind === "calls" ? 10 : (KEYS - waited + 1) / 2 };
  },
  panels: ({ chance, left, rest }, { kind, waited }) => {
    const top = kind === "calls" ? 0.125 : Math.min(1.15 / (KEYS - waited), 0.31);
    return [
      chart({
        id: "tries",
        label: "Chance of success on each try, before and after the early ones are taken out",
        height: 330,
        x: { min: 0.3, max: kind === "calls" ? 40.7 : 24.7, ticks: kind === "calls" ? [1, 10, 20, 30, 40] : [1, 5, 10, 15, 19], label: "Successful on try number" },
        y: { min: 0, max: top, label: "Share of people", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const known = t < 0.42 ? 1 + phase(t, 0, 0.42) * (AXIS - 1) : LONGEST;
          const out = phase(t, 0.47, 0.6);
          const slide = ease(phase(t, 0.62, 0.97));
          const shown = chance.map((v, i) => (i < known ? v : 0));
          const early = shown.map((v, i) => (i < waited ? v : 0));
          const late = shown.map((v, i) => (i >= waited ? v * (1 + slide * (1 / left - 1)) : 0));
          const at = (shift: number) => chance.map((_, i) => i + 1 - 0.42 - shift);
          if (out < 1) p.bars(at(0), 0.84, early, ink.random, { alpha: 0.6 * (1 - out) });
          p.bars(at(slide * waited), 0.84, late, ink.random, { alpha: 0.6 + 0.25 * out });
          // The original shape stays as marks.
          chance.forEach((v, i) => i < known && v > 0 && p.line([i + 0.6, i + 1.4], [v, v], { color: ink.theory, width: 2.25 }));
          if (t > 0.45 && slide < 1) p.rule("x", waited + 0.5 - slide * waited, { color: ink.drift, width: 1.75 });
        },
        over: (p, t, ink) => {
          if (t > 0.47 && t < 0.62) p.note(`${waited} failures so far`, waited + 0.5, top, { dx: 7, dy: 14, color: ink.drift });
          if (t >= 0.97) p.note(`${num(rest, rest % 1 ? 1 : 0)} more tries on average`, kind === "calls" ? 14 : 12, top * 0.86, { color: ink.random });
        },
      }),
    ];
  },
  readouts: ({ mean, rest, left }) => [
    { label: "Tries needed, from the start", value: num(mean, 1), ink: "theory" },
    { label: "Share still trying after the failures", value: pct(left, 0) },
    { label: "More tries needed from there", value: num(rest, 1), ink: "random" },
  ],
  legend: [
    { mark: "bar", ink: "random", label: "People, by the try that worked" },
    { mark: "line", ink: "theory", label: "The shape at the start" },
  ],
});

const WINDOW = 12;
/** One trading day of orders that arrive at random moments. */
const ordersAMinute = scene<{ capacity: number; busy: boolean; seed: number }, { times: Float64Array; counts: Uint8Array; rate: Float64Array; most: number }>({
  title: "A trading day of orders",
  description: "Orders arrive at random moments. At the top a window of 12 minutes slides through the day, with a dot for every order. Below, a chart counts the orders in every minute of the day, with a line at the capacity of the system. Minutes above the line are overloaded and drawn strongly. Beside it, bars show how often each count came up, next to the Poisson probabilities for an average of 3. In a day with a busy open and close, the average is the same but the overloaded minutes multiply and the bars no longer fit.",
  initial: { capacity: 6, busy: false, seed: 1 },
  seconds: 14,
  controls: [{ slider: "capacity", label: "Orders the system can take in a minute", min: 3, max: 15 }, { toggle: "busy", label: "Busy open and close" }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Orders arrive at random, 3 a minute on average. Your system can take 6 in a minute. In how many of the 390 minutes of a trading day is that not enough?",
        min: 0,
        max: 60,
        start: 1,
        truth: 13,
        format: int,
        why: "More than 6 orders come in 3.4% of minutes, and 3.4% of 390 minutes is 13. Twice the average is not much room.",
      },
      caption: "Orders bunch together by pure chance. Every minute above the line is one in which somebody waits.",
    },
    {
      from: 0,
      to: 1,
      params: { capacity: 9 },
      predict: { question: "How much capacity do you need for less than one overloaded minute a day?", options: ["7", "9", "18"], answer: 1, reveal: "With 9 it is 0.4 minutes a day on average, and with 8 it is still 1.5." },
      caption: "Three times the average is enough, **if** the orders really come at a steady rate.",
    },
    { from: 0, to: 1, params: { capacity: 9, busy: true }, caption: "Real days are busy at the open and the close. The day's average is still 3 a minute, and the same system is now overloaded for about 25 minutes. **The average was right and the steady rate was not.**" },
  ],
  time: { name: "Minute of the day", text: (t) => `minute ${int(Math.max(1, t * MINUTES))}` },
  world: ({ busy, seed }) => {
    const rng = createRng(seed);
    const rate = Float64Array.from({ length: MINUTES }, (_, m) => rateAt(m, 3, busy));
    const counts = new Uint8Array(MINUTES);
    const times: number[] = [];
    // Waits between orders are drawn in units of "expected orders" and then turned into minutes.
    let m = 0;
    let room = rate[0];
    for (;;) {
      let step = -Math.log(1 - rng.uniform());
      while (m < MINUTES && step > room) {
        step -= room;
        room = rate[++m] ?? 0;
      }
      if (m >= MINUTES) break;
      room -= step;
      counts[m]++;
      times.push(m + 1 - room / rate[m]);
    }
    return { times: Float64Array.from(times), counts, rate, most: Math.max(...counts, 9) };
  },
  panels: ({ times, counts, most }, { capacity }) => {
    const exact = poisson(3, 17);
    return [
      {
        id: "window",
        label: "The orders of twelve minutes, as dots on a time line that slides through the day",
        height: 74,
        span: 12,
        draw(p, t) {
          heading(p, "Every order in a window of 12 minutes");
          const { ctx, ink } = p;
          const from = t * (MINUTES - WINDOW);
          const x = (v: number) => ((v - from) / WINDOW) * p.w;
          const [top, bottom] = [24, p.h - 4];
          for (let m = Math.floor(from); m < from + WINDOW; m++) {
            const over = counts[m] > capacity;
            ctx.globalAlpha = over ? 0.28 : 1;
            ctx.fillStyle = over ? ink.random : ink.line;
            ctx.fillRect(x(m) + 1, top, p.w / WINDOW - 2, bottom - top);
          }
          ctx.globalAlpha = 1;
          ctx.fillStyle = ink.random;
          for (const v of times) {
            if (v < from || v > from + WINDOW) continue;
            ctx.beginPath();
            ctx.arc(x(v), (top + bottom) / 2, 3.6, 0, 2 * Math.PI);
            ctx.fill();
          }
        },
      },
      chart({
        id: "day",
        label: "Orders in every minute of the day, with the capacity",
        height: 250,
        span: 7,
        scrub: true,
        x: { min: 0, max: MINUTES, ticks: [0, 100, 200, 300, 390], label: "Minute of the day" },
        y: { min: 0, max: Math.max(most, capacity) + 1, label: "Orders in the minute", format: int },
        draw: (p, t, ink) => {
          const n = Math.max(1, Math.round(t * MINUTES));
          const left = range(0, n - 1, Math.max(n - 1, 1)).subarray(0, n);
          const done = counts.subarray(0, n);
          p.bars(left, 1, Array.from(done, (c) => (c > capacity ? 0 : c)), ink.random, { alpha: 0.45, gap: 0 });
          p.bars(left, 1, Array.from(done, (c) => (c > capacity ? c : 0)), ink.random, { gap: -0.8 });
          p.rule("y", capacity, { color: ink.drift, width: 2 });
        },
        over: (p, _, ink) => p.note(`capacity ${capacity}`, MINUTES / 2, capacity, { dy: -7, align: "center", color: ink.drift }),
      }),
      chart({
        id: "counts",
        label: "Share of minutes with each number of orders, beside the Poisson probabilities for an average of 3",
        height: 250,
        span: 5,
        x: { min: -0.6, max: 17.6, ticks: [0, 3, 6, 9, 12, 15], label: "Orders in a minute" },
        y: { min: 0, max: 0.32, label: "Share of minutes", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const n = Math.max(1, Math.round(t * MINUTES));
          const share = new Float64Array(18);
          for (let i = 0; i < n; i++) if (counts[i] < 18) share[counts[i]] += 1 / n;
          p.bars(share.map((_, k) => k - 0.4), 0.8, share, ink.random, { alpha: 0.6 });
          exact.forEach((v, k) => p.line([k - 0.4, k + 0.4], [v, v], { color: ink.theory, width: 2.5 }));
          p.rule("x", capacity + 0.5, { color: ink.drift, width: 1.5 });
        },
      }),
    ];
  },
  readouts: ({ counts }, { capacity, busy }, t) => {
    const n = Math.max(1, Math.round(t * MINUTES));
    let [sum, square, over] = [0, 0, 0];
    for (let i = 0; i < n; i++) {
      sum += counts[i];
      square += counts[i] ** 2;
      if (counts[i] > capacity) over++;
    }
    const mean = sum / n;
    return [
      { label: "Overloaded minutes so far", value: int(over), theory: `${num(overloaded(3, capacity, busy), 1)} in a whole day`, ink: "random" },
      { label: "Orders a minute, average", value: num(mean, 2), theory: "3.00 for the day", ink: "random" },
      { label: "Variance over average", value: sum ? num((square / n - mean * mean) / mean, 2) : "0", theory: "1 for Poisson", ink: "random" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Orders" },
    { mark: "line", ink: "theory", label: "Poisson with an average of 3" },
    { mark: "dash", ink: "drift", label: "Capacity" },
  ],
});

export const scenes = { "thin-slices": thinSlices, "no-memory": noMemory, "orders-a-minute": ordersAMinute };
