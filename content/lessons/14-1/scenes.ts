import { chart, histogram, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { std } from "@/lib/quant/stats";
import { independent, MONTH, months, priceAt, QUOTES, realised, shortfall, SIGMA, standsFor, typicalError, YEAR } from "./maths";

const COUNT = 600;
const shown = (t: number) => Math.max(1, Math.round(COUNT * t * t));

/** A quote that is exactly right, and the volatility that is then measured. */
const fairQuote = scene<{ days: number; tails: string; seed: number }, { moves: Float64Array[]; vol: Float64Array }>({
  title: "The right quote, the wrong month",
  description:
    "The true volatility is 20% a year and an option is quoted at exactly 20%. On the left, bars show the daily moves of one stretch of days after another, and a line gives the volatility measured from them. On the right, each measured volatility drops into a histogram. The histogram is wide: with 21 days, more than half of the results miss 20% by over two points. With more days it narrows, and with fatter tails it widens.",
  initial: { days: MONTH, tails: "normal", seed: 4 },
  seconds: 11,
  controls: [
    { slider: "days", label: "Days measured", min: 5, max: 126, step: 1, text: (v) => `${num(v, 0)} days` },
    {
      choice: "tails",
      label: "The daily moves",
      options: [
        { value: "normal", label: "follow a bell curve" },
        { value: "fat", label: "have more large days" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A share moves with a volatility of exactly 20% a year, every day, and an option on it is quoted at exactly 20%. You wait 21 days and measure. In how many of 100 such months are you more than 2 points away from 20%?",
        min: 0,
        max: 100,
        step: 1,
        start: 10,
        truth: 52,
        format: (v) => `${num(v, 0)} of 100`,
        why: "Twenty-one squares are few. The volatility measured from them is typically off by 15% of its size, and that is **3 points**. The quote was perfect in every one of these months.",
      },
      caption: "Each stretch of 21 days on the left becomes one number on the right. The quote never changes and is always right. The numbers run from below 14% to above 26%.",
    },
    { from: 0, to: 1, params: { days: 63 }, caption: "Three months in place of one. The histogram is narrower by $\\sqrt3$, and about a quarter of the results are still more than two points off." },
    { from: 0, to: 1, params: { tails: "fat" }, caption: "Same volatility, more large days. Now the result depends on whether one of the few wild days falls into your 21. Most months come out **too low**, and a few far too high." },
  ],
  time: { name: "Stretches measured", text: (t) => int(shown(t)) },
  world: ({ days, tails, seed }) => {
    const moves = months(COUNT, days, tails === "fat", seed);
    return { moves, vol: Float64Array.from(moves, (m) => realised(m)) };
  },
  panels: ({ moves, vol }, { days, tails }) => {
    const high = 0.4;
    const width = typicalError(SIGMA, days);
    const top = 0.55 / width;
    return [
      chart({
        id: "moves",
        label: "Daily moves of one stretch of days",
        height: 320,
        span: 6,
        x: { min: 0, max: days, label: "Day" },
        y: { min: -5, max: 5, label: "Daily move, %" },
        draw: (p, t, ink) => {
          const m = moves[shown(t) - 1];
          p.band([0, days], [-1.26, -1.26], [1.26, 1.26], ink.theory, 0.13);
          p.bars(Float64Array.from(m, (_, i) => i), 1, Float64Array.from(m, (v) => 100 * v), ink.random, { gap: days > 60 ? 0.5 : 2 });
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
        },
        over: (p, t, ink) => p.text(`measured: ${pct(vol[shown(t) - 1], 1)}`, p.box.right, p.box.top + 14, { align: "right", color: ink.random }),
      }),
      chart({
        id: "results",
        label: "Histogram of the measured volatilities",
        height: 320,
        span: 6,
        x: { min: 0, max: high, label: "Measured volatility", format: (v) => pct(v, 0) },
        y: { min: 0, max: top, ticks: [], label: "How often" },
        margin: { left: 14 },
        draw: (p, t, ink) => {
          const n = shown(t);
          const bars = histogram(vol.subarray(0, n), 0, high, 40);
          // Early on a few results fill single boxes, so the bars grow into their place.
          const scale = Math.min(1, n / 60);
          p.band([0.18, 0.22], [0, 0], [top, top], ink.theory, 0.13);
          p.bars(bars.left, bars.width, bars.density.map((d) => Math.min(d * scale, top)), ink.random, { alpha: 0.75 });
          if (tails === "normal") p.curve((x) => normPdf((x - SIGMA) / width) / width, { color: ink.theory, dash: [6, 4], alpha: phase(t, 0.5, 0.7) });
          p.rule("x", SIGMA, { color: ink.drift, width: 2, dash: [] });
        },
        over: (p, t, ink) => {
          p.dot(Math.min(vol[shown(t) - 1], high), 0, ink.random, 5);
          p.note("quoted 20%", SIGMA, top, { dx: 7, dy: 12, color: ink.drift });
        },
      }),
    ];
  },
  readouts: ({ vol }, { days, tails }, t) => {
    const seen = vol.subarray(0, shown(t));
    const off = seen.filter((v) => Math.abs(v - SIGMA) > 0.02).length;
    return [
      { label: "This stretch", value: pct(seen[seen.length - 1], 1), theory: "20% true", ink: "random" },
      { label: "Off by more than 2 points", value: `${num((100 * off) / seen.length, 0)} of 100`, ink: "random" },
      { label: "Typical miss", value: seen.length > 9 ? `${num(100 * std(seen), 1)} points` : "not yet", theory: `about ${num(100 * typicalError(SIGMA, days, tails === "fat" ? 6 : 3), 1)}`, ink: "theory" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Daily moves, and what is measured" },
    { mark: "line", ink: "drift", label: "The quote" },
    { mark: "band", ink: "theory", label: "One typical day (left), within 2 points (right)" },
  ],
});

const VOLS = QUOTES.map(standsFor);
const ORDER = [...QUOTES.keys()].sort((a, b) => VOLS[b] - VOLS[a]);

/** Four prices walk through their own curves and arrive on one scale. */
const oneScale = scene<{ step: number }, null>({
  title: "Four prices on one scale",
  description:
    "Four options on the same share have four prices between 0.91 and 10.45. On the left, each price travels to the right until it meets the curve of its own option, price against volatility, and then drops down to the axis. Where it lands is its implied volatility. On the right, the four are listed twice: by price in money, and by implied volatility. The order changes. The option that costs most money has one of the lowest volatilities.",
  initial: { step: 0 },
  seconds: 10,
  controls: [{ slider: "step", label: "Add to every price", min: 0, max: 0.5, step: 0.05, text: (v) => `+${num(v, 2)}` }],
  steps: [
    {
      from: 0,
      to: 0.25,
      guess: {
        question: "A one-year call costs 10.45. That is the price for a volatility of 20%. What does a one-week call with the same strike cost, at the same 20%?",
        min: 0,
        max: 5,
        step: 0.01,
        start: 0.2,
        truth: 1.15,
        format: (v) => num(v, 2),
        why: "Not a 52nd part. A typical move grows with the *root* of the time, so a week has about a seventh of the move of a year. (The interest of the year explains the rest.)",
      },
      caption: "The price 10.45 goes to the right until it meets the curve of its option, and then down. It lands on **20%**. That is all an implied volatility is: the same price, read on another scale.",
    },
    { from: 0.25, to: 0.5, caption: "The one-week call costs 1.38 on this screen. At 20% it would cost 1.15, so it must land further right, at 24%." },
    {
      from: 0.5,
      to: 1,
      predict: {
        question: "The three-month put at 90 costs 1.34 and the three-month call at 110 costs 0.91. Which of the four is the dearest, in volatility?",
        options: ["The one-year call, at 10.45", "The one-week call, at 1.38", "The put at 90, at 1.34"],
        answer: 2,
        reveal: "The put lands at 27%. In money it is only the third.",
      },
      caption: "In money, the one-year call is by far the dearest. In volatility it is third. Now four contracts that had nothing in common can be **compared**.",
    },
  ],
  time: { name: "Prices read", text: (t) => `${Math.min(4, Math.floor(4 * t + 1e-9))} of 4` },
  world: () => null,
  panels: (_, { step }) => {
    const prices = QUOTES.map((q) => q.price + step);
    const vols = QUOTES.map((q, i) => (step ? standsFor({ ...q, price: prices[i] }) : VOLS[i]));
    const order = step ? [...QUOTES.keys()].sort((a, b) => vols[b] - vols[a]) : ORDER;
    const done = (t: number, i: number) => phase(t, i / 4, (i + 0.92) / 4);
    return [
      chart({
        id: "curves",
        label: "Price of each option against volatility, on a logarithmic price axis",
        height: 340,
        span: 7,
        x: { min: 0, max: 0.4, label: "Volatility", format: (v) => pct(v, 0) },
        y: { min: 0.4, max: 24, log: true, ticks: [0.5, 1, 2, 5, 10, 20], label: "Price, log scale", format: (v) => num(v, v < 1 ? 1 : 0) },
        draw: (p, t, ink) => {
          QUOTES.forEach((q, i) => {
            const f = done(t, i);
            if (!f) return;
            p.curve((s) => Math.max(priceAt(q, Math.max(s, 1e-3)), 1e-3), { color: ink.theory, width: 2, alpha: 0.25 + 0.6 * Math.min(1, 4 * f), points: 160 });
            const across = phase(f, 0.15, 0.6);
            const down = phase(f, 0.6, 1);
            p.line([0, vols[i] * across], [prices[i], prices[i]], { color: ink.random, width: 2, dash: [5, 4] });
            if (down) p.line([vols[i], vols[i]], [prices[i], prices[i] * (0.4 / prices[i]) ** down], { color: ink.random, width: 2, dash: [5, 4] });
          });
        },
        over: (p, t, ink) =>
          QUOTES.forEach((q, i) => {
            const f = done(t, i);
            if (!f) return;
            p.dot(vols[i] * phase(f, 0.15, 0.6), prices[i] * (0.4 / prices[i]) ** phase(f, 0.6, 1), ink.random, 5);
          }),
      }),
      {
        id: "lists",
        label: "The four options sorted by price and by implied volatility",
        height: 340,
        span: 5,
        draw: (p, t) => {
          const { ctx, w, h, ink } = p;
          ctx.save();
          const half = h / 2;
          const row = (half - 34) / 4;
          const write = (text: string, x: number, y: number, color: string, align: CanvasTextAlign = "left", weight = 500) => {
            ctx.font = `${weight} 12.5px ${ink.font}`;
            ctx.textAlign = align;
            ctx.fillStyle = color;
            ctx.fillText(text, x, y);
          };
          const name = Math.min(130, w * 0.42);
          const list = (title: string, top: number, items: number[], size: (i: number) => number, text: (i: number) => string, color: string) => {
            write(title, 2, top + 13, ink.ink2, "left", 600);
            const longest = Math.max(...items.map(size));
            items.forEach((i, k) => {
              const y = top + 24 + k * row;
              const f = done(t, i);
              ctx.globalAlpha = f ? 1 : 0.28;
              write(QUOTES[i].short, 2, y + row * 0.62, ink.ink);
              if (f === 1 || color === ink.drift) {
                const long = (size(i) / longest) * (w - name - 60);
                ctx.fillStyle = color;
                ctx.fillRect(name + 6, y + row * 0.2, long, row * 0.58);
                write(text(i), name + 12 + long, y + row * 0.64, ink.ink2, "left", 600);
              }
              ctx.globalAlpha = 1;
            });
          };
          list("In money", 0, [0, 1, 2, 3], (i) => prices[i], (i) => num(prices[i], 2), ink.drift);
          // Before all four have landed, the second list keeps the order of the first, so that it gives nothing away.
          list("In volatility", half, t >= 0.995 ? order : [0, 1, 2, 3], (i) => vols[i], (i) => pct(vols[i], 0), ink.random);
          ctx.restore();
        },
      },
    ];
  },
  readouts: (_, { step }, t) => {
    const i = Math.min(3, Math.floor(4 * t - 1e-9 < 0 ? 0 : 4 * t - 1e-9));
    const q = QUOTES[i];
    const landed = phase(t, i / 4, (i + 0.92) / 4) === 1;
    return [
      { label: "Option", value: q.name },
      { label: "Price", value: num(q.price + step, 2), ink: "drift" },
      { label: "Stands for a volatility of", value: landed ? pct(standsFor({ ...q, price: q.price + step }), 1) : "not yet", ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Price of one option at each volatility" },
    { mark: "dash", ink: "random", label: "The quoted price on its way" },
    { mark: "bar", ink: "drift", label: "Price in money" },
  ],
});

const DAYS = YEAR;

/** A gap measured every day, and how little of it is new each day. */
const neighbours = scene<{ window: number; seed: number }, { r: Float64Array; gap: Float64Array }>({
  title: "Neighbours share their days",
  description:
    "On the left, bars show the squared daily moves of a year and a shaded window covers the 21 days after today. On the right, a line shows the quoted volatility minus the volatility measured in that window, one value a day. As the window slides, one bar leaves and one enters, so the line moves in slow waves. Twelve dots mark windows that do not overlap. Only those are separate measurements.",
  initial: { window: MONTH, seed: 11 },
  seconds: 12,
  controls: [{ slider: "window", label: "Days in the window", min: 5, max: 63, step: 1, text: (v) => `${num(v, 0)} days` }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Every day for a year you note the quoted volatility and, 21 days later, the volatility that came. That makes 252 gaps. Their average is about as precise as an average of how many *independent* gaps?",
        min: 1,
        max: 252,
        step: 1,
        start: 252,
        truth: 12,
        format: (v) => num(v, 0),
        why: "The window of tomorrow shares 20 of its 21 days with the window of today. A year has only 252/21 = **12 windows** that do not overlap.",
      },
      caption: "The window slides by one day. One bar leaves, one enters, and 20 stay. So the gap hardly changes from one day to the next, and it runs in waves although the moves have **no memory at all**.",
    },
    { from: 0.263, to: 0.378, caption: "Two large bars, on days 90 and 91, enter the window, and the gap falls by six points in two days. Three weeks later they leave on the other side, and it jumps back by five. **Two days have marked more than twenty numbers.**" },
    { from: 0, to: 1, params: { window: 5 }, caption: "With a window of five days the waves are shorter, and there are 50 separate windows. But each number is now far noisier. The average over the year is no more precise than before." },
  ],
  time: { name: "Day", text: (t) => `day ${int(1 + t * (DAYS - 1))}` },
  world: ({ window, seed }) => {
    const r = months(1, DAYS + 64, false, seed + 900)[0];
    return { r, gap: Float64Array.from({ length: DAYS }, (_, d) => 100 * (SIGMA - realised(r, d + 1, d + 1 + window))) };
  },
  panels: ({ r, gap }, { window }) => {
    const days = range(0, DAYS - 1, DAYS - 1);
    const at = (t: number) => Math.round(t * (DAYS - 1));
    const squares = Float64Array.from(r, (v) => 1e4 * v * v);
    const top = 14;
    const size = Math.max(9, ...gap.map((g) => Math.abs(g) * 1.08));
    return [
      chart({
        id: "window",
        label: "Squared daily moves and the window after today",
        height: 320,
        span: 6,
        scrub: true,
        x: { min: 0, max: DAYS + 63, ticks: [0, 100, 200, 300], label: "Day" },
        y: { min: 0, max: top, label: "Squared move, %²" },
        draw: (p, t, ink) => {
          const d = at(t);
          p.band([d + 1, d + 1 + window], [0, 0], [top, top], ink.drift, 0.2);
          for (const [from, to, alpha] of [[0, d + 1, 0.3], [d + 1, d + 1 + window, 1], [d + 1 + window, r.length, 0.3]]) {
            const list = [...squares.keys()].slice(from, to);
            p.bars(list, 1, list.map((i) => Math.min(squares[i], top)), ink.random, { alpha, gap: 0.2 });
          }
        },
      }),
      chart({
        id: "gap",
        label: "Quoted volatility minus the volatility measured afterwards",
        height: 320,
        span: 6,
        scrub: true,
        x: { min: 0, max: DAYS, label: "Day" },
        y: { min: -size, max: size, label: "Quoted minus measured, points" },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.theory });
          p.line(days, gap, { color: ink.random, width: 2.25, count: at(t) + 1 });
        },
        over: (p, t, ink) => {
          for (let d = 0; d <= at(t) && d + window <= DAYS + 1e-9; d += window) p.dot(d, gap[d], ink.drift, 4.5);
          p.dot(at(t), gap[at(t)], ink.random, 5.5);
        },
      }),
    ];
  },
  readouts: ({ gap }, { window }, t) => {
    const n = Math.round(t * (DAYS - 1)) + 1;
    const seen = gap.subarray(0, n);
    return [
      { label: "Average gap so far", value: `${num(seen.reduce((a, b) => a + b, 0) / n, 2)} points`, theory: num(100 * SIGMA * (1 - shortfall(window)), 2), ink: "random" },
      { label: "Numbers so far", value: int(n) },
      { label: "Worth, as independent ones", value: num(n < window ? 1 : independent(n, window), 0), ink: "drift" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Squared daily moves" },
    { mark: "band", ink: "drift", label: "The days that are measured" },
    { mark: "line", ink: "random", label: "The gap, one value a day" },
    { mark: "dot", ink: "drift", label: "Windows that do not overlap" },
  ],
});

export const scenes = { "fair-quote-wrong-month": fairQuote, "four-prices-one-scale": oneScale, "windows-that-overlap": neighbours };
