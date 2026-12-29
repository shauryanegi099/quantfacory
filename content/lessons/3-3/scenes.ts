import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normCdf, normInv, normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { cutoff, power, pValue, winners, Z95, type Rule } from "./maths";

/** A few slowly, then more and more. */
const seen = (t: number, all: number) => Math.min(all, Math.max(1, Math.ceil(all * t ** 3)));

const REPEATS = 2000;
const ROWS = 24;
const TRUE_SPEED = 54;

/** One range after another, compared with the truth or with the next average. */
const rangesThatMiss = scene<{ cars: number; level: string; against: string; seed: number }, { half: number; first: Float64Array; other: Float64Array; share: Float64Array; exact: number }>({
  title: "What a 95% range promises",
  description: "Each row is one survey of passing cars. A horizontal bar shows the 95% range for the average speed. In the first step a dot shows the average of a second survey, and about one dot in six lies outside its bar. In the later steps the bars are compared with the true average, a vertical line, and one bar in twenty misses it. A second chart follows the share of bars that hold what they are compared with.",
  initial: { cars: 100, level: "0.95", against: "next", seed: 4 },
  seconds: 12,
  controls: [
    { choice: "against", label: "Compare each range with", options: [{ value: "next", label: "The average of the next survey" }, { value: "truth", label: "The true average" }] },
    { slider: "cars", label: "Cars in a survey", min: 25, max: 400, step: 25 },
    { choice: "level", label: "Level", options: ["0.8", "0.9", "0.95", "0.99"].map((value) => ({ value, label: pct(Number(value), 0) })) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You time 100 cars and write down the 95% range for the average speed. Next week you time another 100. Nothing on the street has changed. How often does the new average land inside last week's range?",
        min: 50,
        max: 100,
        start: 95,
        truth: 83,
        format: (v) => `${int(v)}%`,
        why: "The range is built to catch the **true** average, which stands still. The next average carries luck of its own, so the distance between the two is larger by a factor of $\\sqrt2$.",
      },
      caption: "Each row is one pair of weeks: the bar is the first range, the dot is the second average. About one dot in six falls outside.",
    },
    { from: 0, to: 1, params: { against: "truth" }, caption: "Now compare the same bars with the truth, the blue line. **95 in 100 cross it.** The truth does not move, the bars do. You will only ever own one bar, and nothing on it says whether it is one of the five that miss." },
    {
      from: 0,
      to: 1,
      params: { against: "truth", cars: 400 },
      predict: { question: "Each survey now has 400 cars instead of 100. How many of 100 bars miss the truth?", options: ["About 1", "About 2 or 3", "Still about 5"], answer: 2, reveal: "The bars shrink to half their length, and they miss as often as before." },
      caption: "Four times the cars halve the bars. The share that miss stays at 5%. **More data buys a shorter range, not a safer one.**",
    },
    { from: 0, to: 1, params: { against: "truth", level: "0.8" }, caption: "You can also shorten the bars by promising less. At 80% they are a third shorter, and one in five misses." },
  ],
  time: { name: "Surveys", text: (t) => `${int(seen(t, REPEATS))} ${seen(t, REPEATS) === 1 ? "range" : "ranges"}` },
  world: ({ cars, level, against, seed }) => {
    const rng = createRng(seed);
    const se = 8 / Math.sqrt(cars);
    const z = normInv(0.5 + Number(level) / 2);
    const first = new Float64Array(REPEATS);
    const other = new Float64Array(REPEATS);
    const share = new Float64Array(REPEATS);
    let hits = 0;
    for (let i = 0; i < REPEATS; i++) {
      first[i] = TRUE_SPEED + se * rng.normal();
      const next = TRUE_SPEED + se * rng.normal();
      other[i] = against === "next" ? next : TRUE_SPEED;
      if (Math.abs(first[i] - other[i]) <= z * se) hits++;
      share[i] = hits / (i + 1);
    }
    return { half: z * se, first, other, share, exact: against === "next" ? 2 * normCdf(z / Math.SQRT2) - 1 : Number(level) };
  },
  panels: ({ half, first, other, share, exact }, { cars, against }) => {
    // The same axis from 100 cars on, so that shorter bars look shorter.
    const reach = Math.max(3.2 * (8 / Math.sqrt(cars)) + half, 4.2);
    const low = exact < 0.7 ? 0.4 : 0.6;
    return [
      chart({
        id: "ranges",
        label: "The latest ranges, one in each row",
        height: 330,
        span: 7,
        x: { min: TRUE_SPEED - reach, max: TRUE_SPEED + reach, label: "Average speed, km/h", format: (v) => num(v, Number.isInteger(v) ? 0 : 1) },
        y: { min: 0, max: ROWS, ticks: [], label: "The latest ranges, one in each row" },
        margin: { left: 14 },
        draw: (p, t, ink) => {
          const n = seen(t, REPEATS);
          const from = Math.max(0, n - ROWS);
          p.rule("x", TRUE_SPEED, { color: ink.drift, dash: [], width: 2.25 });
          for (let i = from; i < n; i++) {
            const y = ROWS - 0.5 - (i - from);
            const miss = Math.abs(first[i] - other[i]) > half;
            p.line([first[i] - half, first[i] + half], [y, y], { color: miss ? ink.random : ink.ink3, width: miss ? 4 : 2.5, alpha: miss ? 1 : 0.75 });
            if (against === "next") p.dot(other[i], y, miss ? ink.random : ink.ink2, miss ? 4.5 : 3.5);
          }
        },
        over: (p, _, ink) => p.note("truth", TRUE_SPEED, ROWS, { dx: 6, dy: 12, color: ink.drift }),
      }),
      chart({
        id: "share",
        label: "Share of the ranges that hold what they are compared with",
        height: 330,
        span: 5,
        x: { min: 1, max: REPEATS, log: true, ticks: [1, 10, 100, 1000], format: int, label: "Ranges so far" },
        y: { min: low, max: 1, label: "Share that hold", format: (v) => pct(v, 0) },
        margin: { right: 20 },
        draw: (p, t, ink) => {
          if (t > 0) p.rule("y", exact, { color: ink.theory, width: 2 });
          p.line(range(1, REPEATS, REPEATS - 1), share, { color: ink.random, width: 2.25, count: seen(t, REPEATS) });
        },
        over: (p, t, ink) => p.dot(seen(t, REPEATS), Math.max(share[seen(t, REPEATS) - 1], low), ink.random),
      }),
    ];
  },
  readouts: ({ half, share, exact }, { against }, t) => [
    { label: against === "next" ? "Ranges that hold the next average" : "Ranges that hold the truth", value: pct(share[seen(t, REPEATS) - 1], 0), theory: pct(exact, 0), ink: "random" },
    { label: "Each range is", value: `± ${num(half, 2)} km/h` },
  ],
  legend: ({ against }) => [
    { mark: "line", ink: "random", label: "Range that misses" },
    { mark: "line", ink: "drift", label: "True average" },
    { mark: "dash", ink: "theory", label: "Exact share" },
    ...(against === "next" ? [{ mark: "dot" as const, ink: "ink" as const, label: "Average of the next survey" }] : []),
  ],
});

const TOWNS = 800;
const STREETS = 20;
const EFFECT = 2.8;

/** Town after town tests 20 displays. Most or all of them do nothing. */
const testsOfNothing = scene<{ works: number; rule: string; seed: number }, { p: Float64Array; cut: Float64Array; alarm: Float64Array; found: Float64Array; wrong: Float64Array; exact: number }>({
  title: "Twenty tests of nothing",
  description: "A town tests twenty speed displays. Each street is a dot whose height is its p-value, and dots in the shaded strip at the bottom count as finds. Town after town is tested. A histogram collects all the p-values, and for displays that do nothing it becomes flat. A third chart follows the share of towns with at least one false alarm, which settles at 64 percent, or at 5 percent once the limit is divided by twenty.",
  initial: { works: 0, rule: "plain", seed: 2 },
  seconds: 12,
  controls: [
    { slider: "works", label: "Displays that really work", min: 0, max: 15 },
    {
      choice: "rule",
      label: "What counts as a find",
      options: [
        { value: "plain", label: "p below 5%" },
        { value: "bonferroni", label: "p below 5% / 20 (Bonferroni)" },
        { value: "bh", label: "Benjamini-Hochberg at 5%" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A town puts up 20 speed displays, and not one of them does anything. It tests each street at the usual 5%. How often does at least one street show a \"significant\" change?",
        min: 0,
        max: 100,
        start: 5,
        truth: 64,
        format: (v) => `${int(v)}%`,
        why: "Each test stays quiet with chance 0.95. All twenty stay quiet with chance $0.95^{20} = 0.36$. The other 64% of towns have something to report. Luck has no direction, so half of these changes are cars that got *faster*. If only slower cars count, it is still 40% of towns.",
      },
      caption: "Every dot is a street, and orange ones fall below 5%. Look at the histogram: **when nothing is going on, every p-value is equally likely.** One in twenty is below 5%, whatever you test.",
    },
    {
      from: 0,
      to: 1,
      params: { rule: "bonferroni" },
      predict: { question: "The town now counts a street only if p is below 5% divided by 20, which is 0.25%. How often does a town with 20 useless displays still have a false alarm?", options: ["In 64% of towns", "In about 5% of towns", "In 0.25% of towns"], answer: 1, reveal: "Twenty chances of 0.25% make about 5% for the whole town." },
      caption: "The strip has become so thin that you can hardly see it. Now **5% is the chance for the whole town**, and no longer for each street.",
    },
    { from: 0, to: 1, params: { works: 6, rule: "plain" }, caption: "Now 6 of the 20 displays really work (the blue dots). Their p-values pile up on the left. A town finds 4.8 of the 6 and adds 0.7 false ones, so more than one find in ten is wrong." },
    { from: 0, to: 1, params: { works: 6, rule: "bonferroni" }, caption: "The strict limit removes nearly all false alarms, and it costs you. A town finds only 2.5 of the 6. **A stricter test is also blinder.**" },
    { from: 0, to: 1, params: { works: 6, rule: "bh" }, caption: "A compromise: let the limit rise with the number of small p-values, and accept that a few finds are wrong. This rule keeps the average share of wrong finds below 5%, and it finds 3.5 of the 6." },
  ],
  time: { name: "Towns", text: (t) => `${int(seen(t, TOWNS))} ${seen(t, TOWNS) === 1 ? "town" : "towns"}` },
  world: ({ works, rule, seed }) => {
    const rng = createRng(seed);
    const p = new Float64Array(TOWNS * STREETS);
    const cut = new Float64Array(TOWNS);
    const alarm = new Float64Array(TOWNS);
    const found = new Float64Array(TOWNS);
    const wrong = new Float64Array(TOWNS);
    let alarms = 0;
    let good = 0;
    let share = 0;
    for (let i = 0; i < TOWNS; i++) {
      const row = p.subarray(i * STREETS, (i + 1) * STREETS);
      for (let k = 0; k < STREETS; k++) row[k] = pValue(rng.normal() + (k < works ? EFFECT : 0));
      cut[i] = cutoff(row, rule as Rule);
      let [right, bad] = [0, 0];
      row.forEach((v, k) => {
        if (v <= cut[i]) {
          if (k < works) right++;
          else bad++;
        }
      });
      if (bad) alarms++;
      good += right;
      share += bad ? bad / (bad + right) : 0;
      alarm[i] = alarms / (i + 1);
      found[i] = good / (i + 1);
      wrong[i] = share / (i + 1);
    }
    const quiet = STREETS - works;
    const each = rule === "bonferroni" ? 0.05 / STREETS : 0.05;
    // With no real effect at all, Benjamini-Hochberg has a false alarm in exactly 5% of towns.
    return { p, cut, alarm, found, wrong, exact: rule === "bh" ? (works ? NaN : 0.05) : 1 - (1 - each) ** quiet };
  },
  panels: ({ p, cut, alarm, exact }, { works }) => [
    chart({
      id: "town",
      label: "One town: the p-value of each of its 20 streets",
      height: 320,
      span: 5,
      x: { min: 0, max: STREETS + 1, ticks: [1, 5, 10, 15, 20], format: int, label: "Street" },
      y: { min: 0, max: 1, label: "One town: p-value of each street" },
      margin: { left: 36 },
      draw: (plot, t, ink) => {
        const i = seen(t, TOWNS) - 1;
        const row = p.subarray(i * STREETS, (i + 1) * STREETS);
        plot.band([0, STREETS + 1], [0, 0], [cut[i], cut[i]], ink.random, 0.22);
        plot.line([0, STREETS + 1], [cut[i], cut[i]], { color: ink.random, width: 1 });
        row.forEach((v, k) => {
          const hit = v <= cut[i];
          plot.line([k + 1, k + 1], [0, v], { color: hit ? ink.random : ink.ink3, width: 1, alpha: 0.4 });
        });
      },
      over: (plot, t, ink) => {
        const i = seen(t, TOWNS) - 1;
        p.subarray(i * STREETS, (i + 1) * STREETS).forEach((v, k) => {
          const hit = v <= cut[i];
          plot.dot(k + 1, v, k < works ? ink.drift : hit ? ink.random : ink.ink3, hit ? 6 : 4);
        });
      },
    }),
    chart({
      id: "all",
      label: "Histogram of all p-values so far",
      height: 320,
      span: 4,
      x: { min: 0, max: 1, ticks: [0, 0.5, 1], label: "p-value" },
      y: { min: 0, max: works ? 6 : 2, label: "All p-values so far", ticks: works ? [0, 1, 2, 4, 6] : [0, 1, 2] },
      margin: { left: 28 },
      draw: (plot, t, ink) => {
        const h = histogram(p.subarray(0, seen(t, TOWNS) * STREETS), 0, 1, 20);
        const heights = h.density.map((v) => Math.min(v, plot.ys.max));
        plot.bars(h.left, h.width, heights, ink.ink3, { alpha: 0.55 });
        plot.bars([0], h.width, [heights[0]], ink.random);
        plot.line([0, 1], [1 - works / STREETS, 1 - works / STREETS], { color: ink.theory, width: 2.25 });
      },
    }),
    chart({
      id: "alarms",
      label: "Share of towns with at least one false alarm",
      height: 320,
      span: 3,
      x: { min: 0, max: TOWNS, ticks: [0, 400, 800], format: int, label: "Towns" },
      y: { min: 0, max: 1, label: "Towns with a false alarm", ticks: [0, 0.25, 0.5, 0.75, 1], format: (v) => pct(v, 0) },
      margin: { left: 42, right: 18 },
      draw: (plot, t, ink) => {
        if (t > 0 && Number.isFinite(exact)) plot.rule("y", exact, { color: ink.theory, width: 2 });
        plot.line(range(1, TOWNS, TOWNS - 1), alarm, { color: ink.random, width: 2.25, count: seen(t, TOWNS) });
      },
      over: (plot, t, ink) => plot.dot(seen(t, TOWNS), alarm[seen(t, TOWNS) - 1], ink.random),
    }),
  ],
  readouts: ({ alarm, found, wrong, exact }, { works }, t) => {
    const i = seen(t, TOWNS) - 1;
    return [
      { label: "Towns with a false alarm", value: pct(alarm[i], 0), theory: Number.isFinite(exact) ? pct(exact, 0) : undefined, ink: "random" },
      ...(works ? [{ label: "Real effects found, per town", value: `${num(found[i], 1)} of ${works}`, ink: "drift" as const }, { label: "Share of finds that are wrong", value: pct(wrong[i], 0), ink: "random" as const }] : []),
    ];
  },
  legend: ({ works }) => [
    { mark: "dot", ink: "random", label: "Found, but false" },
    ...(works ? [{ mark: "dot" as const, ink: "drift" as const, label: "Display that works" }] : []),
    { mark: "line", ink: "theory", label: "Exact, for displays that do nothing" },
  ],
});

const TESTS = 3000;

/** A strategy with a real but modest edge is tested again and again on a short record. */
const realEdge = scene<{ years: number; sharpe: number; report: boolean; seed: number }, { measured: Float64Array; passed: Float64Array; sum: Float64Array }>({
  title: "A real edge, tested on a short record",
  description: "Many researchers test the same strategy, which has a true Sharpe ratio of 0.5, each on five years of returns. Their measured Sharpe ratios collect in a histogram around 0.5. Only those beyond a limit of 0.88 count as significant, and these are coloured. They are one in five, and their average lies far above the truth. A second chart shows how the chance of passing grows with the number of years.",
  initial: { years: 5, sharpe: 0.5, report: false, seed: 3 },
  seconds: 10,
  controls: [
    { slider: "years", label: "Years of returns", min: 1, max: 60 },
    { slider: "sharpe", label: "True Sharpe ratio", min: 0, max: 1.5, step: 0.1, text: (v) => num(v, 1) },
    { toggle: "report", label: "Show what the tests that pass report" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A strategy really works: over a year it earns half as much as its volatility (a Sharpe ratio of 0.5). You test it on five years of returns, at 5%. How often does the test find it?",
        min: 0,
        max: 100,
        start: 80,
        truth: 20,
        format: (v) => `${int(v)}%`,
        why: "After five years the edge is only $0.5\\times\\sqrt5 = 1.1$ standard errors large, and the test asks for 1.96. Four times out of five a real edge is reported as \"not significant\".",
      },
      caption: "Every bar is a group of researchers who tested the **same** strategy on different five-year records. Only the coloured ones got past the limit of 0.88.",
    },
    {
      from: 0,
      to: 1,
      params: { report: true },
      predict: { question: "The true Sharpe ratio is 0.5. What do the researchers who passed the test report, on average?", options: ["0.5", "About 0.9", "About 1.1"], answer: 2, reveal: "More than twice the truth. To pass with five years of data, you have to be lucky as well as right." },
      caption: "The limit only lets through results that are too good. So **a significant result from a weak test overstates the effect**, even when the effect is real.",
    },
    { from: 0, to: 1, params: { years: 31, report: true }, caption: "With 31 years the limit moves down to 0.35, below the truth. Now 80% pass, and they report 0.56 on average. The exaggeration is nearly gone, because luck is no longer needed." },
    { from: 0, to: 1, params: { years: 5, sharpe: 0, report: true }, caption: "The same test on a strategy that does nothing. 5% pass, as promised, and those that pass report a Sharpe ratio of about 1, up or down. On one record you cannot tell these from the lucky ones before." },
  ],
  time: { name: "Tests", text: (t) => `${int(seen(t, TESTS))} ${seen(t, TESTS) === 1 ? "test" : "tests"}` },
  world: ({ years, sharpe, seed }) => {
    const rng = createRng(seed);
    const measured = Float64Array.from({ length: TESTS }, () => sharpe + rng.normal() / Math.sqrt(years));
    const passed = new Float64Array(TESTS);
    const sum = new Float64Array(TESTS);
    let [n, s] = [0, 0];
    measured.forEach((v, i) => {
      if (Math.abs(v) * Math.sqrt(years) > Z95) {
        n++;
        s += sharpe ? v : Math.abs(v);
      }
      passed[i] = n;
      sum[i] = s;
    });
    return { measured, passed, sum };
  },
  panels: ({ measured }, { years, sharpe }) => {
    const se = 1 / Math.sqrt(years);
    const limit = Z95 * se;
    const [lo, hi] = [-1.2, 2.4];
    const bins = Math.min(72, Math.max(24, Math.round((hi - lo) / (0.3 * se))));
    const top = 0.47 / se;
    return [
      chart({
        id: "measured",
        label: "Measured Sharpe ratios, with those that pass the test in colour",
        height: 330,
        span: 7,
        x: { min: lo, max: hi, label: "Measured Sharpe ratio", ticks: [-1, 0, 1, 2], format: (v) => num(v, 0) },
        y: { min: 0, max: top, ticks: [], label: "How often it is measured" },
        margin: { left: 14 },
        draw: (p, t, ink) => {
          const h = histogram(measured.subarray(0, seen(t, TESTS)), lo, hi, bins);
          p.bars(h.left, h.width, h.density.map((v) => Math.min(v, top)), ink.ink3, { alpha: 0.5 });
          // The same bars again, only where the test passes.
          const { ctx } = p.p;
          for (const [a, b] of [[lo, -limit], [limit, hi]]) {
            if (b <= a) continue;
            ctx.save();
            ctx.beginPath();
            ctx.rect(p.x(a), p.box.top, p.x(b) - p.x(a), p.box.bottom - p.box.top);
            ctx.clip();
            p.bars(h.left, h.width, h.density.map((v) => Math.min(v, top)), ink.random);
            ctx.restore();
          }
          p.curve((x) => normPdf((x - sharpe) / se) / se, { color: ink.theory, width: 2.25 });
          p.rule("x", limit, { color: ink.random, width: 1.75 });
          p.rule("x", sharpe, { color: ink.drift, width: 2.25, dash: [] });
        },
        over: (p, _, ink) => {
          const outer = limit > sharpe;
          p.note("truth", sharpe, top, { dx: outer ? -6 : 6, dy: 13, align: outer ? "right" : "left", color: ink.drift });
          p.note(`limit ${num(limit, 2)}`, Math.min(limit, 1.6), top, { dx: outer ? 6 : -6, dy: 13, align: outer ? "left" : "right", color: ink.random });
        },
      }),
      chart({
        id: "power",
        label: "Chance that the test finds the strategy, against years of data",
        height: 330,
        span: 5,
        x: { min: 0, max: 60, label: "Years of returns", ticks: [0, 20, 40, 60] },
        y: { min: 0, max: 1, label: "Chance of being found", format: (v) => pct(v, 0) },
        margin: { right: 18 },
        draw: (p, t, ink) => {
          p.rule("y", 0.8, { color: ink.ink3 });
          if (!t) return; // the curve answers the opening question
          p.curve((y) => power(sharpe * Math.sqrt(y)), { color: ink.theory, width: 2.5 });
          p.line([years, years], [0, power(sharpe * Math.sqrt(years))], { color: ink.random, width: 2 });
        },
        over: (p, t, ink) => {
          if (t) p.dot(years, power(sharpe * Math.sqrt(years)), ink.random, 6);
          p.note("80%", 60, 0.8, { dx: -2, dy: -6, align: "right", color: ink.ink2 });
        },
      }),
    ];
  },
  readouts: ({ passed, sum }, { years, sharpe, report }, t) => {
    const i = seen(t, TESTS) - 1;
    const d = sharpe * Math.sqrt(years);
    // For a strategy that does nothing, the size of the result is reported, whichever way it points.
    const size = sharpe ? winners(d) : normPdf(Z95) / normCdf(-Z95);
    return [
      { label: "Tests that find it", value: pct(passed[i] / (i + 1), 0), theory: pct(power(d), 0), ink: "random" },
      ...(report ? [{ label: sharpe ? "Average result of those" : "Average size of those results", value: passed[i] ? num(sum[i] / passed[i], 2) : "none yet", theory: num(size / Math.sqrt(years), 2), ink: "random" as const }] : []),
      { label: "Truth", value: num(sharpe, 1), ink: "drift" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Significant at 5%" },
    { mark: "line", ink: "drift", label: "True Sharpe ratio" },
    { mark: "line", ink: "theory", label: "Exact" },
  ],
});

export const scenes = { "ranges-that-miss": rangesThatMiss, "tests-of-nothing": testsOfNothing, "a-real-edge": realEdge };
