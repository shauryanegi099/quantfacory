import { chart, phase, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { breakEven, curves, HOURS, missed, N, newError, newR2, newR2Random, onReadings, ownR2, stillTrue, warmth } from "./maths";

const WORLDS = 60;
const GRID = range(7, 18, 88);
const MISSED = Array.from({ length: N + 1 }, (_, p) => (p ? missed(p) : 0));
const shownWorlds = (t: number) => Math.max(1, Math.round(t * WORLDS));

/** Twelve readings of a warm afternoon, a curve through them, and then the same again. */
const greenhouse = scene<{ numbers: string; sigma: number; seed: number }, { readings: Float64Array[]; fits: Float64Array[]; mean: Float64Array[]; miss: Float64Array }>({
  title: "The same afternoon, sixty times",
  description:
    "On the left, a smooth curve shows the true temperature in a greenhouse from seven in the morning to six in the evening. Dots are twelve readings of an inexact thermometer, and a line is fitted to them. The afternoon is repeated sixty times with new reading errors, and each fit stays on the screen. Straight lines lie close together and are all wrong in the same places. Curves that go through every dot swing wildly, but their average lies on the truth. On the right, bars split the average squared miss on new readings into the part from the stiffness of the curve and the part from following the errors.",
  initial: { numbers: "12", sigma: 2, seed: 5 },
  seconds: 11,
  controls: [
    {
      choice: "numbers",
      label: "The curve",
      options: [
        { value: "2", label: "straight line, 2 numbers" },
        { value: "3", label: "parabola, 3 numbers" },
        { value: "4", label: "4 numbers" },
        { value: "6", label: "6 numbers" },
        { value: "9", label: "9 numbers" },
        { value: "12", label: "through every point, 12 numbers" },
      ],
    },
    { slider: "sigma", label: "Error of the thermometer", min: 0.5, max: 4, step: 0.5, text: (v) => `${num(v, 1)}°` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A thermometer is off by 2 degrees, up or down. A curve with 12 numbers goes exactly through all 12 readings of today. Tomorrow is the same kind of day. By how much does the curve typically miss tomorrow's readings, at the same hours?",
        min: 0,
        max: 6,
        step: 0.05,
        start: 2,
        truth: 2.83,
        format: (v) => `${num(v, 2)}°`,
        why: "The curve has copied today's errors, 2 degrees. Tomorrow brings new errors, again 2. The squares add up: $\\sqrt{4 + 4} = 2.83$. A forecast that knew the truth would miss by 2.",
      },
      caption: "Each orange curve is **perfect on its own day** and wrong on the next. Only their average, in blue, finds the truth, and nobody has sixty equal afternoons.",
    },
    { from: 0, to: 1, params: { numbers: "2" }, caption: "The straight line hardly moves from day to day. It is wrong in the same way each time: too cold in the afternoon, too warm in the evening. It misses new readings by 2.92 degrees, **about as much as the wild curve, for the opposite reason**." },
    { from: 0, to: 1, params: { numbers: "3" }, caption: "Three numbers. The curve can bend, and it has little freedom to follow the errors. It misses by 2.27, close to the 2.00 of the thermometer itself. **The best curve is neither the stiffest nor the one that fits best.**" },
    {
      from: 0,
      to: 1,
      params: { numbers: "4", sigma: 0.5 },
      predict: { question: "A better thermometer with an error of 0.5 degrees. How many numbers should the curve have now?", options: ["Still 3, the afternoon has not changed", "4, because errors are cheap now", "2, the simplest"], answer: 1, reveal: "The parabola misses the truth by 0.17 in squares. That was a detail beside an error of 4. Beside 0.25 it is worth one more number." },
      caption: "The truth is the same and the best curve is another one. **How flexible a model should be depends on the noise.** Keep this in mind for returns, where nearly everything is noise.",
    },
  ],
  time: { name: "Afternoons", text: (t) => `${shownWorlds(t)} of ${WORLDS}` },
  world: ({ numbers, sigma, seed }) => {
    const rng = createRng(seed);
    const p = Number(numbers);
    const columns = curves(GRID);
    const truth = HOURS.map(warmth);
    const readings: Float64Array[] = [];
    const fits: Float64Array[] = [];
    const mean: Float64Array[] = [];
    const miss = new Float64Array(WORLDS + 1);
    let total = 0;
    for (let w = 0; w < WORLDS; w++) {
      const y = Float64Array.from(truth, (m) => m + sigma * rng.normal());
      const fit = new Float64Array(N + GRID.length);
      for (const q of columns.slice(0, p)) {
        const size = onReadings(q, y);
        for (let i = 0; i < fit.length; i++) fit[i] += size * q[i];
      }
      for (let i = 0; i < N; i++) total += (truth[i] + sigma * rng.normal() - fit[i]) ** 2 / N;
      miss[w + 1] = total / (w + 1);
      const line = fit.slice(N);
      const before = mean[w - 1];
      mean.push(line.map((v, i) => (before ? (before[i] * w + v) / (w + 1) : v)));
      readings.push(y);
      fits.push(line);
    }
    return { readings, fits, mean, miss };
  },
  panels: ({ readings, fits, mean, miss }, { numbers, sigma }) => {
    const chosen = Number(numbers);
    const sizes = Array.from({ length: N - 1 }, (_, i) => i + 2);
    return [
      chart({
        id: "afternoon",
        label: "Temperature against the hour, readings and fitted curves",
        height: 340,
        span: 7,
        x: { min: 6.7, max: 18.3, ticks: [7, 9, 11, 13, 15, 17], format: (v) => `${v}:00`, label: "Hour" },
        y: { min: 8, max: 36, label: "Temperature, °C" },
        draw: (p, t, ink) => {
          const n = shownWorlds(t);
          for (let w = 0; w < n - 1; w++) p.line(GRID, fits[w], { color: ink.random, width: 1, alpha: 0.22 });
          p.curve(warmth, { from: 7, to: 18, color: ink.theory, width: 2.5, dash: [7, 4] });
          p.line(GRID, fits[n - 1], { color: ink.random, width: 2.5 });
          if (n > 1) p.line(GRID, mean[n - 1], { color: ink.drift, width: 3 });
        },
        over: (p, t, ink) => HOURS.forEach((h, i) => p.dot(h, Math.min(Math.max(readings[shownWorlds(t) - 1][i], 8), 36), ink.ink, 3.5)),
      }),
      chart({
        id: "parts",
        label: "Average squared miss on new readings for curves with 2 to 12 numbers, in three parts",
        height: 340,
        span: 5,
        x: { min: 1.4, max: 12.6, ticks: [2, 4, 6, 8, 10, 12], label: "Numbers in the curve" },
        y: { min: 0, max: newError(2, sigma) * 1.25 > 2.4 * sigma ** 2 ? newError(2, sigma) * 1.25 : 2.4 * sigma ** 2, label: "Squared miss, new readings" },
        draw: (p, t, ink) => {
          const grow = phase(t, 0.45, 0.85);
          if (!grow) return;
          for (const k of sizes) {
            const alpha = k === chosen ? 1 : 0.32;
            const floor = sigma ** 2 * grow;
            const stiff = MISSED[k] * grow;
            const luck = ((sigma ** 2 * k) / N) * grow;
            p.bars([k - 0.4], 0.8, [floor], ink.ink3, { alpha: alpha * 0.5 });
            p.bars([k - 0.4], 0.8, [floor + stiff], ink.drift, { alpha, base: floor });
            p.bars([k - 0.4], 0.8, [floor + stiff + luck], ink.random, { alpha, base: floor + stiff });
          }
        },
        over: (p, t, ink) => {
          if (phase(t, 0.45, 0.85) === 1) p.dot(chosen, Math.min(miss[shownWorlds(t)], p.ys.max), ink.ink);
        },
      }),
    ];
  },
  readouts: ({ miss }, { numbers, sigma }, t) => {
    const p = Number(numbers);
    return [
      { label: "Miss on new readings, so far", value: `${num(Math.sqrt(miss[shownWorlds(t)]), 2)}°`, theory: num(Math.sqrt(newError(p, sigma)), 2), ink: "random" },
      { label: "Squared, from stiffness", value: num(MISSED[p], 2), ink: "drift" },
      { label: "Squared, from following errors", value: num((sigma ** 2 * p) / N, 2), ink: "random" },
    ];
  },
  legend: [
    { mark: "dash", ink: "theory", label: "True temperature" },
    { mark: "line", ink: "random", label: "Fits, today's one bold" },
    { mark: "line", ink: "drift", label: "Average of the fits" },
    { mark: "bar", ink: "drift", label: "Too stiff" },
    { mark: "bar", ink: "random", label: "Followed errors" },
    { mark: "bar", ink: "ink3", label: "Error of the thermometer" },
  ],
});

const MOST = 40;
const REAL = 20;
const columnsAt = (t: number) => Math.round(t * MOST);
const TRUE_R2: Record<string, number> = { none: 0, returns: 0.005, strong: 0.5 };

/** Columns join a regression one by one. The result on its own days, and on new days. */
const column = scene<{ signal: string; days: string; fresh: boolean; seed: number }, { own: Float64Array[]; next: Float64Array[]; r2: number; n: number }>({
  title: "One more column",
  description:
    "Columns are added to a regression one after the other, up to forty. An upper line shows the share of the variance that the regression explains on the days it was fitted to, and it climbs with every column. A lower line shows the same share on new days. If the columns hold random numbers, it falls below zero as fast as the other one rises. If the first twenty columns hold a strong signal, both rise at first and then part. If the signal is as weak as in returns, the lower line falls from the first column on.",
  initial: { signal: "none", days: "250", fresh: false, seed: 11 },
  seconds: 9,
  controls: [
    {
      choice: "signal",
      label: "What the first 20 columns can explain",
      options: [
        { value: "none", label: "nothing, all 40 are random numbers" },
        { value: "returns", label: "0.5%, a good set of signals for returns" },
        { value: "strong", label: "50%, something like the greenhouse" },
      ],
    },
    {
      choice: "days",
      label: "Days in the regression",
      options: [
        { value: "250", label: "250, one year" },
        { value: "1000", label: "1,000, four years" },
        { value: "2520", label: "2,520, ten years" },
      ],
    },
    { toggle: "fresh", label: "Show new days too" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.5,
      guess: {
        question: "You fill 20 columns with random numbers and regress 250 daily returns on them. The columns have nothing to do with the returns. What share of the variance does the regression claim to explain, on average?",
        min: 0,
        max: 40,
        start: 0,
        truth: 8,
        format: (v) => `${num(v, 0)}%`,
        why: "Each free slope lets the fit follow $1/250$ of the noise. Twenty slopes follow $20/250 = 8\\%$. By the rule of lesson 19.1 this looks like a yearly ratio of $\\sqrt{0.08 \\times 252} = 4.5$.",
      },
      caption: "Every column adds a little, **although none of them knows anything**. The thin lines are other samples of 250 days.",
    },
    {
      from: 0,
      to: 0.5,
      params: { fresh: true },
      predict: { question: "The 20 slopes now forecast the next 250 days. What is R² there, measured against forecasting zero?", options: ["Also about 8%", "About 0%, noise cannot be forecast", "About −9%"], answer: 2, reveal: "The slopes are luck of last year. Their forecasts add an error of their own to days that cannot be forecast." },
      caption: "On new days the line falls about as fast as the other one rises. A useless forecast is not harmless. **It is worse than saying nothing.**",
    },
    { from: 0, to: 1, params: { fresh: true, signal: "strong" }, caption: "Now the first 20 columns explain half of the variance. On new days the line climbs with them, and only the 20 useless ones after them cost something. With a strong signal you can **afford flexibility**." },
    { from: 0, to: 1, params: { fresh: true, signal: "returns", days: "2520" }, caption: "The same with 0.5%, like good signals for returns, and with ten years of days. All 20 are real, and on average **each one still costs more than it brings**. Single samples wander, so look at the dashed lines." },
  ],
  time: { name: "Columns", text: (t) => `${columnsAt(t)} columns` },
  world: ({ signal, days, seed }) => {
    const rng = createRng(seed);
    const n = Number(days);
    const r2 = TRUE_R2[signal];
    const slope = Math.sqrt(r2 / (1 - r2) / REAL);
    const samples = n === 250 ? 12 : n === 1000 ? 3 : 2;
    const own: Float64Array[] = [];
    const next: Float64Array[] = [];
    for (let s = 0; s < samples; s++) {
      // Rows 0 to n − 1 are the old days, rows n to 2n − 1 the new ones.
      const x = Array.from({ length: MOST }, () => Float64Array.from({ length: 2 * n }, () => rng.normal()));
      const y = Float64Array.from({ length: 2 * n }, () => rng.normal());
      for (let j = 0; j < REAL; j++) for (let i = 0; i < 2 * n; i++) y[i] += slope * x[j][i];
      const rest = Float64Array.from(y);
      const size = (from: number) => {
        let sum = 0;
        for (let i = from; i < from + n; i++) sum += rest[i] ** 2;
        return sum;
      };
      const [start, startNew] = [size(0), size(n)];
      const [a, b] = [new Float64Array(MOST + 1), new Float64Array(MOST + 1)];
      for (let j = 0; j < MOST; j++) {
        // Make the column stand at a right angle to those before it, on the old days, and carry the new days along.
        const c = x[j];
        for (let k = 0; k < j; k++) {
          const q = x[k];
          let share = 0;
          for (let i = 0; i < n; i++) share += c[i] * q[i];
          for (let i = 0; i < 2 * n; i++) c[i] -= share * q[i];
        }
        let length = 0;
        for (let i = 0; i < n; i++) length += c[i] ** 2;
        length = Math.sqrt(length);
        let along = 0;
        for (let i = 0; i < 2 * n; i++) c[i] /= length;
        for (let i = 0; i < n; i++) along += c[i] * rest[i];
        for (let i = 0; i < 2 * n; i++) rest[i] -= along * c[i];
        a[j + 1] = 1 - size(0) / start;
        b[j + 1] = 1 - size(n) / startNew;
      }
      own.push(a);
      next.push(b);
    }
    return { own, next, r2, n };
  },
  panels: ({ own, next, r2, n }, { signal, fresh }) => {
    const k = range(0, MOST, MOST);
    const has = (j: number) => (r2 * Math.min(j, REAL)) / REAL;
    const exactOwn = k.map((j) => ownR2(has(j), j, n));
    const exactNew = k.map((j) => newR2Random(has(j), j, n));
    const top = signal === "strong" ? 0.7 : exactOwn[MOST] * 1.35;
    const low = signal === "strong" ? -0.1 : exactNew[MOST] * 1.35;
    return [
      chart({
        id: "columns",
        label: "Share of the variance explained, on old and on new days, against the number of columns",
        height: 350,
        x: { min: 0, max: MOST, label: "Columns in the regression" },
        y: { min: low, max: top, label: "Share of the variance explained", format: (v) => pct(v, n > 2000 && signal !== "strong" ? 1 : 0) },
        draw: (p, t, ink) => {
          const count = columnsAt(t) + 1;
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1.25 });
          if (signal !== "none") p.rule("x", REAL, { color: ink.ink3, width: 1 });
          own.slice(1).forEach((line) => p.line(k, line, { color: ink.drift, width: 1, alpha: 0.28, count }));
          if (fresh) next.slice(1).forEach((line) => p.line(k, line, { color: ink.random, width: 1, alpha: 0.28, count }));
          p.line(k, exactOwn, { color: ink.theory, width: 2, dash: [6, 4], count });
          if (fresh) p.line(k, exactNew, { color: ink.theory, width: 2, dash: [6, 4], count });
          p.line(k, own[0], { color: ink.drift, width: 2.75, count });
          if (fresh) p.line(k, next[0], { color: ink.random, width: 2.75, count });
        },
        over: (p, t, ink) => {
          const j = columnsAt(t);
          if (signal !== "none") p.note("the real ones end here", REAL, low, { dx: 6, dy: -8, color: ink.ink2, weight: 500 });
          p.dot(j, own[0][j], ink.drift);
          if (fresh) p.dot(j, Math.max(next[0][j], low), ink.random);
        },
      }),
    ];
  },
  readouts: ({ own, next, r2, n }, { fresh }, t) => {
    const j = columnsAt(t);
    const has = (r2 * Math.min(j, REAL)) / REAL;
    return [
      { label: "On its own days", value: pct(own[0][j], 1), theory: pct(ownR2(has, j, n), 1), ink: "drift" },
      { label: "On new days", value: fresh ? pct(next[0][j], 1) : "not shown", theory: fresh ? pct(newR2Random(has, j, n), 1) : undefined, ink: "random" },
      { label: "Truly explained by these columns", value: pct(has, 1), ink: "theory" },
    ];
  },
  legend: ({ fresh }) => [
    { mark: "line", ink: "drift", label: "Days used for the fit" },
    ...(fresh ? [{ mark: "line" as const, ink: "random" as const, label: "New days" }] : []),
    { mark: "dash", ink: "theory", label: "Expected" },
  ],
});

const TEAMS = 30;
const LAST = 40;
const QUARTERS = LAST * 4;
const DAYS = 252;
const HALF = 5;
const SHARE = 0.005;

/** Thirty teams learn the same true signals from more and more years. */
const pays = scene<{ signals: string; drift: boolean; seed: number }, { years: Float64Array; score: Float64Array[]; exact: Float64Array }>({
  title: "Years until it pays",
  description:
    "Thirty research teams each fit slopes for the same number of true but weak signals, on a record that grows from half a year to forty years. A line for each team shows how much its forecasts would explain on new days. All lines start far below zero and climb. The exact average crosses zero after about sixteen years for twenty signals and after about four for five. If the true slopes change slowly over time, the lines stay below zero for twenty signals, however long the record is.",
  initial: { signals: "20", drift: false, seed: 4 },
  seconds: 10,
  controls: [
    {
      choice: "signals",
      label: "Signals that share an R² of 0.5%",
      options: [
        { value: "20", label: "20 signals" },
        { value: "10", label: "10 signals" },
        { value: "5", label: "5 signals" },
        { value: "1", label: "1 signal" },
      ],
    },
    { toggle: "drift", label: "The true slopes change slowly" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Twenty real signals together explain 0.5% of the variance of daily returns, which is a good set. You fit the 20 slopes by least squares. After how many years of data do your forecasts beat the forecast \"always zero\", on average?",
        min: 0,
        max: 40,
        step: 0.1,
        start: 3,
        truth: 15.8,
        format: (v) => `${num(v, 1)} years`,
        why: "Each slope costs $1/n$ and brings $0.5\\%/20$. They balance at $n = 20 \\times 0.995/0.005 = 3{,}980$ days.",
      },
      caption: "Every team has the right signals and the right method, and **for almost 16 years they would do better by saying nothing**. After 40 years they have 0.3 of the 0.5 points.",
    },
    { from: 0, to: 1, params: { signals: "5" }, caption: "The same 0.5%, held by 5 signals and not by 20. Now the average crosses zero after 3.9 years. **A few columns that you can defend are worth more than many that you can only fit.**" },
    {
      from: 0,
      to: 1,
      params: { drift: true },
      predict: { question: "Again 20 signals. But now the true slopes change, and lose half of their link with today every 5 years. When do the forecasts beat zero, on average?", options: ["After about 16 years, as before", "After about 30 years", "Never"], answer: 2, reveal: "Few years mean noisy slopes, and many years mean slopes of the past. With 20 signals there is no length in between that works." },
      caption: "At first more data help. Then old days pull the slopes towards a world that has gone. The average climbs to about −0.17% and stays below zero. **More data cure the noise and not the change.**",
    },
  ],
  time: { name: "Years of data", text: (t) => `${num(0.25 + t * (LAST - 0.25), 1)} years` },
  world: ({ signals, drift, seed }) => {
    const rng = createRng(seed);
    const p = Number(signals);
    const size = SHARE / (1 - SHARE) / p;
    const keep = 0.5 ** (0.25 / HALF);
    const years = Float64Array.from({ length: QUARTERS }, (_, q) => (q + 1) / 4);
    const score = Array.from({ length: TEAMS }, () => {
      const line = new Float64Array(QUARTERS);
      for (let j = 0; j < p; j++) {
        let truth = Math.sqrt(size) * (drift ? rng.normal() : 1);
        let sum = 0;
        for (let q = 0; q < QUARTERS; q++) {
          const before = truth;
          if (drift && q) truth = keep * truth + Math.sqrt(size * (1 - keep * keep)) * rng.normal();
          sum += (DAYS / 4) * (q ? (truth + before) / 2 : truth) + Math.sqrt(DAYS / 4) * rng.normal();
          const slope = sum / ((DAYS / 4) * (q + 1));
          line[q] += (truth * truth - (slope - truth) ** 2) / (1 + size * p);
        }
      }
      return line;
    });
    const exact = years.map((y) => (drift ? SHARE * stillTrue(y, HALF) - ((1 - SHARE) * p) / (DAYS * y) : newR2(SHARE, p, DAYS * y)));
    return { years, score, exact };
  },
  panels: ({ years, score, exact }, { signals, drift }) => [
    chart({
      id: "years",
      label: "R² on new days against the years of data used for the slopes",
      height: 350,
      scrub: true,
      x: { min: 0, max: LAST, label: "Years of daily data" },
      y: { min: -0.015, max: 0.0075, label: "Share explained on new days", ticks: [-0.015, -0.01, -0.005, 0, 0.005], format: (v) => pct(v, 1) },
      draw: (p, t, ink) => {
        const count = Math.max(2, Math.round(t * (QUARTERS - 1)) + 1);
        p.rule("y", 0, { color: ink.ink, dash: [], width: 1.25 });
        p.rule("y", SHARE, { color: ink.drift, width: 1.5 });
        for (const line of score) p.line(years, line, { color: ink.random, width: 1, alpha: 0.4, count });
        p.line(years, exact, { color: ink.theory, width: 3, count });
        const at = breakEven(SHARE, Number(signals)) / DAYS;
        if (!drift && years[count - 1] >= at) p.dot(at, 0, ink.theory, 6);
      },
      over: (p, _, ink) => {
        p.note("if you knew the slopes", LAST, SHARE, { dx: -4, dy: -7, align: "right", color: ink.drift });
        p.note("always zero", LAST, 0, { dx: -4, dy: 15, align: "right", color: ink.ink2 });
      },
    }),
  ],
  readouts: ({ score, exact }, { signals, drift }, t) => {
    const q = Math.max(1, Math.round(t * (QUARTERS - 1)));
    const at = breakEven(SHARE, Number(signals)) / DAYS;
    return [
      { label: "Average on new days", value: pct(score.reduce((s, l) => s + l[q], 0) / TEAMS, 2), theory: pct(exact[q], 2), ink: "random" },
      { label: "Teams better than zero", value: `${score.filter((l) => l[q] > 0).length} of ${TEAMS}`, ink: "random" },
      { label: "Break-even", value: drift ? "depends on the change" : (q + 1) / 4 >= at ? `${num(at, 1)} years` : "not yet", ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Thirty teams" },
    { mark: "line", ink: "theory", label: "Exact average" },
    { mark: "dash", ink: "drift", label: "All that can be explained" },
  ],
});

export const scenes = { "greenhouse-worlds": greenhouse, "one-more-column": column, "years-until-it-pays": pays };
