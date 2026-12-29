import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { createRng, mixSeed } from "@/lib/quant/rng";
import { mean, std } from "@/lib/quant/stats";
import { GAS, junkError, line, squares, TEMPS } from "./maths";

const MISREAD = 30;
const slopeAt = (t: number) => -8 * t;

/** A line turns around the middle point while the squares between it and the points grow and shrink. */
const squaresOnALine = scene<{ error: string }, { y: number[]; l: ReturnType<typeof line> }>({
  title: "Turn the line until the squares are smallest",
  description: "Five dots show the gas a house used on five days against the outside temperature. A line turns around the middle of the dots, and a square is drawn from each dot to the line. In a second chart a dot follows a curve shaped like a bowl: the total area of the squares against the slope of the line. The bowl has one lowest point, at a slope of minus 4. One wrong reading on the middle day does not move that point. The same wrong reading on the coldest day moves it to minus 6.",
  initial: { error: "none" },
  seconds: 8,
  controls: [
    {
      choice: "error",
      label: "One reading is 30 kWh too high",
      options: [
        { value: "none", label: "No, all are right" },
        { value: "middle", label: "Yes, on the 4 °C day" },
        { value: "cold", label: "Yes, on the −2 °C day" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 0.5,
      guess: {
        question: "Gas use on five days is spread around an average of 72 kWh. The squares from the dots to a flat line at 72 have a total area of 1,476. Now turn the line until the area is as small as possible. What is left?",
        min: 0,
        max: 1476,
        start: 700,
        truth: 36,
        format: int,
        why: "The dots lie close to a line that falls by 4 kWh per degree. It removes 97.6% of the area. That share is called $R^2$.",
      },
      caption: "The line turns around the middle of the dots. The squares shrink, and at a slope of −4 hardly anything is left of them.",
    },
    { from: 0.5, to: 1, caption: "Turn further and the squares grow again. The area as a function of the slope is a bowl, a parabola, with exactly **one** lowest point. So there is one best line and a formula for it." },
    {
      from: 0,
      to: 0.5,
      params: { error: "middle" },
      predict: { question: "Now the reading of the 4 °C day is 30 kWh too high. What happens to the slope of the best line?", options: ["It gets steeper", "It gets flatter", "Nothing"], answer: 2, reveal: "4 °C is exactly the average temperature. A dot there lifts the whole line, but it cannot turn it." },
      caption: "The best slope is still −4. The wrong reading shows up as a huge square, so you would notice it.",
    },
    { from: 0, to: 0.75, params: { error: "cold" }, caption: "The same mistake on the coldest day turns the line to a slope of **−6**. And look at the squares: 456 are left, against 996 before. The line has bent towards the wrong dot and hides it. Dots far from the average have **leverage**." },
  ],
  time: { name: "Slope of the line", text: (t) => `${num(slopeAt(t), 1)} kWh per degree` },
  world: ({ error }) => {
    const y = GAS.map((v, i) => v + (error === "middle" && i === 2 ? MISREAD : error === "cold" && i === 0 ? MISREAD : 0));
    return { y, l: line(TEMPS, y) };
  },
  panels: ({ y, l }) => [
    chart({
      id: "dots",
      label: "Gas use against temperature, with a line and the squares from each dot to it",
      height: 340,
      span: 7,
      x: { min: -5, max: 15, label: "Outside temperature, °C", ticks: [-5, 0, 5, 10, 15], format: int },
      y: { min: 10, max: 140, label: "Gas, kWh a day", format: int },
      draw: (p, t, ink) => {
        const b = slopeAt(t);
        const fit = (x: number) => l.my + b * (x - l.mx);
        const { ctx } = p.p;
        TEMPS.forEach((x, i) => {
          const [a, c] = [p.y(y[i]), p.y(fit(x))];
          const side = Math.abs(a - c);
          ctx.fillStyle = ink.random;
          ctx.strokeStyle = ink.random;
          ctx.globalAlpha = 0.2;
          ctx.fillRect(p.x(x), Math.min(a, c), side, side);
          ctx.globalAlpha = 0.85;
          ctx.strokeRect(p.x(x), Math.min(a, c), side, side);
        });
        ctx.globalAlpha = 1;
        p.curve(fit, { color: ink.drift, width: 2.75, points: 2 });
      },
      over: (p, _, ink) => TEMPS.forEach((x, i) => p.dot(x, y[i], ink.ink, 5)),
    }),
    chart({
      id: "bowl",
      label: "Total area of the squares against the slope of the line",
      height: 340,
      span: 5,
      x: { min: -8.4, max: 0.4, ticks: [-8, -6, -4, -2, 0], label: "Slope, kWh per degree", format: int },
      y: { min: 0, max: Math.max(squares(l, 0), squares(l, -8)) * 1.08, label: "Total area of the squares", format: int },
      margin: { left: 50, right: 18 },
      draw: (p, t, ink) => {
        const b = slopeAt(t);
        // Traced as the line turns, so that the lowest point is found and not given away.
        p.curve((v) => squares(l, v), { from: b, to: 0, color: ink.theory, width: 2.5 });
        if (b <= l.slope + 1e-9) p.rule("x", l.slope, { color: ink.theory });
        p.line([b, b], [0, squares(l, b)], { color: ink.random, width: 2 });
      },
      over: (p, t, ink) => p.dot(slopeAt(t), squares(l, slopeAt(t)), ink.random, 6),
    }),
  ],
  readouts: ({ l }, _, t) => [
    { label: "Slope", value: num(slopeAt(t), 1), theory: `${num(l.slope, 1)} is best`, ink: "drift" },
    { label: "Total area", value: int(squares(l, slopeAt(t))), theory: `${int(l.rest)} at the lowest`, ink: "random" },
    { label: "Share of the area removed", value: pct(1 - squares(l, slopeAt(t)) / l.yy, 0), theory: `${pct(l.r2, 0)} at most`, ink: "theory" },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "Line" },
    { mark: "bar", ink: "random", label: "Squares from the dots to it" },
    { mark: "line", ink: "theory", label: "Total area for each slope so far" },
  ],
});

const WINTERS = 400;
const NOISE = 6;
const shown = (t: number) => Math.min(WINTERS, Math.max(1, Math.ceil(WINTERS * t ** 2.5)));

/** Many months of the same house. Each gives a line, and the lines swing around the middle. */
const seesaw = scene<{ days: number; spread: number; seed: number }, { temps: Float64Array; slopes: Float64Array; middles: Float64Array; se: number; xx: number }>({
  title: "A seesaw of lines",
  description: "The same house is observed in many different months. Each month gives a cloud of dots and a fitted line, and all the lines are drawn on top of each other. They pass close to one point in the middle and fan out on both sides. When all days have nearly the same temperature the fan is very wide. A histogram collects the slopes around the true value of minus 4.",
  initial: { days: 30, spread: 1, seed: 5 },
  seconds: 10,
  controls: [
    { slider: "days", label: "Days in the sample", min: 10, max: 1080, step: 10 },
    { slider: "spread", label: "Spread of the temperatures, degrees", min: 1, max: 8, step: 0.5, text: (v) => num(v, 1) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "In a changeable month the temperature has a spread of 6 degrees, and 30 days give you the slope with a certain error. In a very even climate the spread is only 1 degree. How many days do you need there for the same error?",
        min: 10,
        max: 10_000,
        log: true,
        start: 180,
        truth: 1080,
        format: int,
        why: "The error of the slope is $\\sigma/(\\sqrt n \\times \\text{spread})$. A spread six times smaller needs $6^2 = 36$ times the days. What you see here is the even climate with only 30 days.",
      },
      caption: "Thirty days within a degree or two of each other. Every month gives a different line, and the slopes run from about −6 to −2.",
    },
    { from: 0, to: 1, params: { spread: 6 }, caption: "The same number of days, now spread over 20 degrees. The dots far left and far right hold the line in place, and 95 in 100 slopes lie within −4 ± 0.36. **Variety in the input is worth more than more rows.**" },
    { from: 0, to: 1, params: { spread: 1, days: 1080 }, caption: "The other way to get there: 1,080 days, three years, in the even climate. The slopes are as good as before. Outside the narrow range of temperatures you still know nothing for sure." },
    { from: 1, to: 1, caption: "Back to 30 days in the even climate. The teal band holds 95% of the lines, and it is narrowest at the average temperature. The further a forecast lies from there, the more an error in the slope costs." },
  ],
  time: { name: "Months", text: (t) => `${shown(t)} ${shown(t) === 1 ? "month" : "months"}` },
  world: ({ days, spread, seed }) => {
    const grid = range(-1, 1, days - 1);
    const size = Math.sqrt(grid.reduce((s, v) => s + v * v, 0) / days);
    const temps = grid.map((v) => 4 + (v * spread) / size);
    const slopes = new Float64Array(WINTERS);
    const middles = new Float64Array(WINTERS);
    const xx = days * spread ** 2;
    for (let w = 0; w < WINTERS; w++) {
      const rng = createRng(mixSeed(seed, w));
      let [sum, xy] = [0, 0];
      for (let i = 0; i < days; i++) {
        const e = NOISE * rng.normal();
        sum += e;
        xy += e * (temps[i] - 4);
      }
      slopes[w] = -4 + xy / xx;
      middles[w] = 72 + sum / days;
    }
    return { temps, slopes, middles, se: NOISE / Math.sqrt(xx), xx };
  },
  panels: ({ temps, slopes, middles, se, xx }, { days, seed }) => {
    // One axis for all settings, so that a sharper slope looks sharper.
    const reach = Math.max(4.2 * se, 4.6);
    const bins = Math.round((2 * reach) / (0.4 * se));
    return [
      chart({
        id: "fan",
        label: "The days of the latest month, and the lines of many months",
        height: 340,
        span: 7,
        x: { min: -8, max: 16, label: "Outside temperature, °C", ticks: [-5, 0, 5, 10, 15], format: int },
        y: { min: 0, max: 150, label: "Gas, kWh a day", format: int },
        draw: (p, t, ink) => {
          const m = shown(t);
          const xs = range(-8, 16, 48);
          const half = xs.map((x) => 1.96 * NOISE * Math.sqrt(1 / days + (x - 4) ** 2 / xx));
          p.band(xs, xs.map((x, i) => 72 - 4 * (x - 4) - half[i]), xs.map((x, i) => 72 - 4 * (x - 4) + half[i]), ink.theory, 0.2);
          for (let w = Math.max(0, m - 60); w < m; w++) p.line([-8, 16], [middles[w] - 12 * slopes[w], middles[w] + 12 * slopes[w]], { color: ink.random, width: 1, alpha: 0.3 });
          p.line([-8, 16], [120, 24], { color: ink.drift, width: 2.25, dash: [7, 4] });
          const rng = createRng(mixSeed(seed, m - 1));
          const { ctx } = p.p;
          ctx.fillStyle = ink.ink;
          ctx.globalAlpha = days > 300 ? 0.35 : 0.8;
          for (const x of temps) {
            ctx.beginPath();
            ctx.arc(p.x(x), p.y(72 - 4 * (x - 4) + NOISE * rng.normal()), days > 300 ? 1.6 : 2.8, 0, 7);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        },
      }),
      chart({
        id: "slopes",
        label: "The slopes of all months so far",
        height: 340,
        span: 5,
        x: { min: -4 - reach, max: -4 + reach, label: "Fitted slope", format: int },
        y: { min: 0, max: 0.52 / se, ticks: [], label: "How often it comes out" },
        margin: { left: 16 },
        draw: (p, t, ink) => {
          const h = histogram(slopes.subarray(0, shown(t)), -4 - reach, -4 + reach, bins);
          p.bars(h.left, h.width, h.density.map((v) => Math.min(v, p.ys.max)), ink.random, { alpha: 0.65 });
          p.curve((b) => normPdf((b + 4) / se) / se, { color: ink.theory, width: 2.25 });
          p.rule("x", -4, { color: ink.drift, width: 2 });
        },
      }),
    ];
  },
  readouts: ({ slopes, se }, _, t) => {
    const m = shown(t);
    const so = slopes.subarray(0, m);
    return [
      { label: "Average slope", value: num(mean(so), 2), theory: "−4.00", ink: "drift" },
      { label: "Spread of the slopes", value: m > 1 ? num(std(so), 2) : "one month", theory: num(se, 2), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Line of one month" },
    { mark: "dash", ink: "drift", label: "Truth" },
    { mark: "band", ink: "theory", label: "Exact: 95% of the lines" },
  ],
});

const MOST = 28;
const NEW_DAYS = 400;

/** Columns of random numbers are added to a regression, one at a time. */
const junkColumns = scene<{ days: number; fresh: boolean; seed: number }, { y: Float64Array; fits: Float64Array[]; inside: Float64Array; outside: Float64Array }>({
  title: "Fifteen random columns explain your returns",
  description: "Orange dots show thirty daily returns, which are pure chance. A line shows what a regression makes of them. With every column of random numbers that is added, the line comes closer to the dots, until it passes through nearly all of them. A second chart shows the share explained, which climbs in a straight line. For new days the same regressions do worse and worse than a plain average.",
  initial: { days: 30, fresh: false, seed: 1294 },
  seconds: 9,
  controls: [{ slider: "days", label: "Days in the regression", min: 30, max: 250 }, { toggle: "fresh", label: "Also forecast 400 new days" }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 15 / MOST,
      guess: {
        question: "You have 30 daily returns that are pure chance. You try to explain them with 15 columns of random numbers, also pure chance. Which share of the variance does the regression \"explain\"?",
        min: 0,
        max: 100,
        start: 5,
        truth: 52,
        format: (v) => `${int(v)}%`,
        why: "Each useless column explains $1/(n-1)$ of the variance on average, here 1/29. Fifteen of them make 52%, and none of it is real.",
      },
      caption: "Watch the line. Each new column gives it one more way to bend towards the dots.",
    },
    { from: 15 / MOST, to: 1, caption: "Keep adding. With 28 columns the line runs through almost every dot. One more column and $R^2$ would be 100%, on data that hold nothing at all. **A high share can be made from columns alone.**" },
    {
      from: 0,
      to: 15 / MOST,
      params: { fresh: true },
      predict: { question: "Now use the 15 columns to forecast 400 new days. Compared with always forecasting the average, how large is the squared error?", options: ["About half as large, since 52% was explained", "About the same", "More than twice as large"], answer: 2, reveal: "2.15 times as large on average. The line learned the noise of the old days and repeats it on the new ones." },
      caption: "The lower line is the same share for new days. It falls below zero, which means: worse than knowing nothing. **Only new data can tell you whether a regression has learned something.**",
    },
    { from: 0, to: 15 / MOST, params: { days: 250, fresh: true }, caption: "With 250 days the same 15 columns \"explain\" only 6%, and they do little harm on new days. What counts is the number of columns **compared with the number of days**." },
  ],
  time: { name: "Random columns", text: (t) => `${Math.round(t * MOST)} columns` },
  world: ({ days: n, seed }) => {
    const rng = createRng(seed);
    const all = n + NEW_DAYS;
    const y = Float64Array.from({ length: all }, () => rng.normal());
    const average = mean(y.subarray(0, n));
    let fit = new Float64Array(all).fill(average);
    const total = (k0: number, k1: number, f: Float64Array) => {
      let s = 0;
      for (let i = k0; i < k1; i++) s += (y[i] - f[i]) ** 2;
      return s;
    };
    const [base, baseNew] = [total(0, n, fit), total(n, all, fit)];
    const fits = [fit];
    const inside = new Float64Array(MOST + 1);
    const outside = new Float64Array(MOST + 1);
    // Each new column loses the part that the earlier ones already hold, measured on the first n days.
    const kept: { v: Float64Array; size: number }[] = [{ v: new Float64Array(all).fill(1), size: n }];
    for (let j = 1; j <= MOST; j++) {
      const v = Float64Array.from({ length: all }, () => rng.normal());
      for (const q of kept) {
        let c = 0;
        for (let i = 0; i < n; i++) c += v[i] * q.v[i];
        c /= q.size;
        for (let i = 0; i < all; i++) v[i] -= c * q.v[i];
      }
      let [size, xy] = [0, 0];
      for (let i = 0; i < n; i++) {
        size += v[i] ** 2;
        xy += v[i] * (y[i] - fit[i]);
      }
      kept.push({ v, size });
      const before = fit;
      fit = before.map((f, i) => f + (xy / size) * v[i]);
      fits.push(fit);
      inside[j] = 1 - total(0, n, fit) / base;
      outside[j] = 1 - total(n, all, fit) / baseNew;
    }
    return { y, fits, inside, outside };
  },
  panels: ({ y, fits, inside, outside }, { days: n, fresh }) => {
    const columns = range(0, MOST, MOST);
    const floor = fresh ? -2 : 0;
    const usable = columns.filter((p) => p < n - 2);
    return [
      chart({
        id: "returns",
        label: "Returns that are pure chance, and what the regression makes of them",
        height: 330,
        span: 7,
        x: { min: 0, max: Math.min(n, 60) + 1, label: "Day", format: int },
        y: { min: -3.2, max: 3.2, label: "Return, % (pure chance)" },
        draw: (p, t, ink) => {
          const at = t * MOST;
          const [a, b] = [Math.floor(at), Math.min(Math.floor(at) + 1, MOST)];
          const m = Math.min(n, 60);
          const now = range(1, m, m - 1).map((_, i) => fits[a][i] + (at - a) * (fits[b][i] - fits[a][i]));
          p.rule("y", 0, { color: ink.line, dash: [] });
          for (let i = 0; i < m; i++) p.line([i + 1, i + 1], [y[i], now[i]], { color: ink.random, width: 1.5, alpha: 0.5 });
          p.line(range(1, m, m - 1), now, { color: ink.drift, width: 2.25 });
        },
        over: (p, _, ink) => {
          for (let i = 0; i < Math.min(n, 60); i++) p.dot(i + 1, Math.max(-3.2, Math.min(3.2, y[i])), ink.random, n > 45 ? 3 : 4.5);
        },
      }),
      chart({
        id: "share",
        label: "Share of the variance explained, against the number of random columns",
        height: 330,
        span: 5,
        x: { min: 0, max: MOST, label: "Random columns", ticks: [0, 5, 10, 15, 20, 25], format: int },
        y: { min: floor, max: 1, label: "Share \"explained\"", format: (v) => pct(v, 0) },
        margin: { left: 52, right: 18 },
        draw: (p, t, ink) => {
          const k = Math.round(t * MOST) + 1;
          p.rule("y", 0, { color: ink.ink3, dash: [] });
          p.curve((c) => c / (n - 1), { to: t * MOST, color: ink.theory, dash: [6, 4] });
          p.line(columns, inside, { color: ink.drift, width: 2.5, count: k });
          if (fresh) {
            p.line(usable, usable.map((c) => 1 - junkError(n, c)), { color: ink.theory, dash: [6, 4], count: k });
            p.line(columns, outside, { color: ink.random, width: 2.5, count: k });
          }
        },
        over: (p, t, ink) => {
          const k = Math.round(t * MOST);
          p.dot(k, inside[k], ink.drift);
          if (fresh && outside[k] > floor) p.dot(k, outside[k], ink.random);
        },
      }),
    ];
  },
  readouts: ({ inside, outside }, { days: n, fresh }, t) => {
    const k = Math.round(t * MOST);
    return [
      { label: "Explained, old days", value: pct(inside[k], 0), theory: pct(k / (n - 1), 0), ink: "drift" },
      ...(fresh ? [{ label: "Squared error on new days, against the average", value: `${num(1 - outside[k], 2)} times`, theory: k < n - 3 ? num(junkError(n, k), 2) : "no limit", ink: "random" as const }] : []),
    ];
  },
  legend: ({ fresh }) => [
    { mark: "line", ink: "drift", label: "The regression, and the share it explains" },
    ...(fresh ? [{ mark: "line" as const, ink: "random" as const, label: "The same share on new days" }] : [{ mark: "dot" as const, ink: "random" as const, label: "Returns, pure chance" }]),
    { mark: "dash", ink: "theory", label: "Exact average" },
  ],
});

export const scenes = { "smallest-total-of-squares": squaresOnALine, "seesaw-of-lines": seesaw, "junk-columns": junkColumns };
