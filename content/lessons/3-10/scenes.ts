import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { changes, comeback, gap, LATER, LEARN, market, type Market, ONE_SERIES, regress, series, SHARES, TWO_STEP } from "./maths";

const PAIRS = 400;

interface Strangers {
  y: Float64Array;
  x: Float64Array;
  ratios: number[];
}

/** Two walks that have nothing to do with each other, and what a regression says about them. */
const strangers = scene<{ use: string; days: number; seed: number }, Strangers>({
  title: "Two strangers",
  description:
    "The first chart shows two random walks over 250 days. They are drawn from separate random numbers, so neither knows of the other. The second chart plots one against the other, with the fitted line. The points form long snakes, and the line looks convincing. The third chart repeats this for 400 unrelated pairs and shows how large the t ratio of the slope is. Most of them are far beyond 1.96, the usual limit. When the daily changes are used in place of the levels, the cloud is round and only about one pair in twenty passes the limit.",
  initial: { use: "levels", days: 250, seed: 9 },
  seconds: 9,
  controls: [
    {
      choice: "use",
      label: "Compare",
      options: [
        { value: "levels", label: "the levels" },
        { value: "changes", label: "the daily changes" },
      ],
    },
    { slider: "days", label: "Days", min: 50, max: 1000, step: 50, text: (v) => int(v) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Two random walks of 250 days have nothing to do with each other. You regress one on the other and test the slope at 5%. In how many of 100 such pairs does the test report a link?",
        min: 0,
        max: 100,
        start: 5,
        truth: 85,
        format: (v) => `${num(v, 0)} of 100`,
        why: "The test counts 250 separate pieces of evidence. But a walk stays near where it was yesterday, so there are only a few.",
      },
      caption: "This pair has an R² of 66%. Its slope is 22 standard errors away from 0, a **t ratio** of 22. And the two have never met.",
    },
    {
      from: 0,
      to: 1,
      params: { days: 1000 },
      predict: {
        question: "Would four times as many days protect you?",
        options: ["Yes, luck averages out", "No, it gets worse", "It makes no difference"],
        answer: 1,
        reveal: "The t ratios grow with the number of days, about as fast as its square root. Now 93 of 100 pairs pass.",
      },
      caption: "More data usually cures bad luck. Here it does not, because the walks drift further and further and never settle.",
    },
    {
      from: 0,
      to: 1,
      params: { use: "changes" },
      caption: "The same first pair, but now with the daily **changes**. The cloud is round, and about 5 of 100 pairs pass, as a 5% test promises. For walks, compare changes.",
    },
  ],
  time: { name: "Day", text: (t, _, p) => int(1 + t * (p.days - 1)) },
  world: ({ use, days, seed }) => {
    const rng = createRng(seed);
    const pick = (a: Float64Array) => (use === "levels" ? a : changes(a));
    let first: { x: Float64Array; y: Float64Array } | null = null;
    const ratios = Array.from({ length: PAIRS }, () => {
      const x = series(rng, days, 1);
      const y = series(rng, days, 1);
      first ??= { x, y };
      return regress(pick(y), pick(x)).ratio;
    });
    return { ...first!, ratios };
  },
  panels: ({ x, y, ratios }, { use, days }) => {
    const times = range(1, days, days - 1);
    const top = Math.max(...x, ...y);
    const low = Math.min(...x, ...y);
    const [a, b] = use === "levels" ? [x, y] : [changes(x), changes(y)];
    const fit = regress(b, a);
    const [left, right] = [Math.min(...a), Math.max(...a)];
    const [down, up] = [Math.min(...b), Math.max(...b)];
    const far = use === "levels" ? 60 : 6;
    const bins = 30;
    const width = far / bins;
    return [
      chart({
        id: "walks",
        label: "Two unrelated random walks",
        height: 330,
        span: 4,
        scrub: true,
        x: { min: 0, max: days, label: "Day" },
        y: { min: low - 1, max: top + 1, label: "Level", format: (v) => num(v, 0) },
        reveal: true,
        still: (p, ink) => {
          p.line(times, y, { color: ink.random, width: 2 });
          p.line(times, x, { color: ink.drift, width: 2 });
        },
      }),
      chart({
        id: "cloud",
        label: use === "levels" ? "One against the other, by day" : "Change against change, by day",
        height: 330,
        span: 4,
        x: { min: left, max: right, label: "Blue walk", format: (v) => num(v, 0) },
        y: { min: down, max: up, label: "Orange walk", format: (v) => num(v, 0) },
        draw: (p, t, ink) => {
          const n = Math.max(3, Math.round(t * a.length));
          for (let i = 0; i < n; i++) p.dot(a[i], b[i], ink.ink3, 2);
          const now = regress(b, a, n);
          p.line([left, right], [now.level + now.slope * left, now.level + now.slope * right], { color: ink.random, width: 2.5 });
        },
      }),
      chart({
        id: "ratios",
        label: "Size of the t ratio in 400 unrelated pairs",
        height: 330,
        span: 4,
        x: { min: 0, max: far, label: "Size of the t ratio" },
        y: { min: 0, max: use === "levels" ? 0.3 : 0.24, label: "Share of pairs", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const n = Math.max(1, Math.round(t * PAIRS));
          const heights = new Float64Array(bins);
          for (let k = 0; k < n; k++) {
            const at = Math.floor(Math.abs(ratios[k]) / width);
            if (at < bins) heights[at] += 1 / n;
          }
          p.bars(Array.from({ length: bins }, (_, i) => i * width), width, heights, ink.random, { alpha: 0.75 });
          p.rule("x", 1.96, { color: ink.theory, width: 2 });
          p.note("limit 1.96", 1.96, use === "levels" ? 0.3 : 0.24, { dx: 6, dy: 14, color: ink.theory });
          if (t > 0.98) p.rule("x", Math.abs(fit.ratio), { color: ink.ink2 });
        },
      }),
    ];
  },
  readouts: ({ x, y, ratios }, { use }, t) => {
    const [a, b] = use === "levels" ? [x, y] : [changes(x), changes(y)];
    const fit = regress(b, a, Math.max(4, Math.round(t * a.length)));
    const n = Math.max(1, Math.round(t * PAIRS));
    return [
      { label: "R² of this pair", value: pct(fit.r2, 0), ink: "random" },
      { label: "Its t ratio", value: num(fit.ratio, 1), ink: "random" },
      { label: "Pairs beyond 1.96", value: pct(ratios.slice(0, n).filter((v) => Math.abs(v) > 1.96).length / n, 0), theory: "5% promised", ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "First walk" },
    { mark: "line", ink: "random", label: "Second walk, and the fitted line" },
    { mark: "line", ink: "theory", label: "Usual limit for t" },
  ],
});

const TESTS = 2000;
const DRAWN = 8;

interface Table {
  paths: Float64Array[];
  ratios: number[];
}

/** The ratio of the Dickey-Fuller test, and the two tables you could read it with. */
const ownTable = scene<{ limit: string; phi: number; days: number; seed: number }, Table>({
  title: "A table of its own",
  description:
    "The first chart shows eight series of 250 days. Some of them end far from where they began, others seem to swing around a level. Those that a test calls returning are drawn in orange. The second chart shows the ratio of that test for 2,000 series. For random walks the ratios do not follow the bell curve around zero. The whole pile is moved to the left, with its middle near minus 1.5. The usual limit of minus 1.65 cuts through the middle of the pile and calls almost half of all random walks returning. The correct limit is minus 2.87.",
  initial: { limit: "usual", phi: 1, days: 250, seed: 3 },
  seconds: 9,
  controls: [
    {
      choice: "limit",
      label: "Limit for the ratio",
      options: [
        { value: "usual", label: "usual, −1.65" },
        { value: "own", label: "Dickey-Fuller, −2.87" },
      ],
    },
    { slider: "phi", label: "Share φ kept from day to day", min: 0.85, max: 1, step: 0.01, text: (v) => num(v, 2) },
    { slider: "days", label: "Days", min: 100, max: 750, step: 50, text: (v) => int(v) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You test whether a series is pulled back to its average. The usual table for a 5% test says: yes, if the ratio is below −1.65. All series here are random walks, with no pull at all. How many of 100 does the test call returning?",
        min: 0,
        max: 100,
        start: 5,
        truth: 46,
        format: (v) => `${num(v, 0)} of 100`,
        why: "The average is taken from the same data, so every walk looks as if it swings around it. The whole pile of ratios sits to the left of the bell curve.",
      },
      caption: "The teal curve is the usual table, a normal curve around zero. The real ratios are nowhere near it.",
    },
    {
      from: 0,
      to: 1,
      params: { limit: "own" },
      caption: "Dickey and Fuller made a table for exactly this case. With the limit at **−2.87**, only 5 in 100 random walks are called returning. It is the same ratio, read with the right table.",
    },
    {
      from: 0,
      to: 1,
      params: { limit: "own", phi: 0.97 },
      predict: {
        question: "Now every series really comes back, with φ = 0.97: half of a gap is closed in 23 days. How many does the correct test find in one year of data?",
        options: ["Nearly all", "About half", "About one in five"],
        answer: 2,
        reveal: "Most of them look like random walks for a whole year.",
      },
      caption: "The pile has moved only a little. **Not found does not mean not there.** Move φ to 0.90 in Explore, and nearly all of them are found.",
    },
  ],
  time: { name: "Series tested", text: (t) => int(Math.max(1, Math.round(t * TESTS))) },
  world: ({ phi, days, seed }) => {
    const rng = createRng(seed);
    const paths: Float64Array[] = [];
    const ratios = Array.from({ length: TESTS }, (_, k) => {
      const x = series(rng, days, phi);
      if (k < DRAWN) paths.push(x.map((v) => v - x[0]));
      return comeback(x).ratio;
    });
    return { paths, ratios };
  },
  panels: ({ paths, ratios }, { limit, days }) => {
    const cut = limit === "usual" ? -1.645 : ONE_SERIES;
    const times = range(1, days, days - 1);
    const high = Math.max(...paths.map((p) => Math.max(...p.map(Math.abs)))) + 1;
    const [from, to, bins] = [-7, 3, 40];
    const width = (to - from) / bins;
    return [
      chart({
        id: "series",
        label: "Eight of the series. Orange: called returning",
        height: 330,
        span: 5,
        x: { min: 0, max: days, label: "Day" },
        y: { min: -high, max: high, label: "Distance from the start", format: (v) => num(v, 0) },
        reveal: true,
        still: (p, ink) => {
          paths.forEach((path, k) => ratios[k] >= cut && p.line(times, path, { color: ink.ink3, width: 1.4, alpha: 0.8 }));
          paths.forEach((path, k) => ratios[k] < cut && p.line(times, path, { color: ink.random, width: 2 }));
        },
      }),
      chart({
        id: "table",
        label: "The ratio in all series, and the usual table",
        height: 330,
        span: 7,
        x: { min: from, max: to, label: "Ratio of the test" },
        y: { min: 0, max: 0.75, label: "Density", format: (v) => num(v, 1) },
        draw: (p, t, ink) => {
          const n = Math.max(1, Math.round(t * TESTS));
          const heights = new Float64Array(bins);
          for (let k = 0; k < n; k++) {
            const at = Math.floor((ratios[k] - from) / width);
            if (at >= 0 && at < bins) heights[at] += 1 / (n * width);
          }
          p.bars(Array.from({ length: bins }, (_, i) => from + i * width), width, heights, ink.random, { alpha: 0.7 });
          p.curve((v) => normPdf(v), { color: ink.theory, width: 2.25, alpha: limit === "usual" ? 1 : 0.45 });
          p.rule("x", cut, { color: ink.ink, width: 2 });
          p.note(limit === "usual" ? "limit −1.65" : "limit −2.87", cut, 0.75, { dx: -6, dy: 14, align: "right", color: ink.ink });
        },
      }),
    ];
  },
  readouts: ({ ratios }, { limit, phi }, t) => {
    const cut = limit === "usual" ? -1.645 : ONE_SERIES;
    const n = Math.max(1, Math.round(t * TESTS));
    const seen = ratios.slice(0, n);
    return [
      { label: "Called returning", value: pct(seen.filter((v) => v < cut).length / n, 0), ...(phi === 1 ? { theory: "5% promised" } : {}), ink: "random" },
      { label: "Average ratio", value: num(seen.reduce((s, v) => s + v, 0) / n, 2), ink: "random" },
      { label: "Half of a gap is gone after", value: phi < 1 ? `${num(Math.log(2) / -Math.log(phi), 1)} days` : "never", ink: "theory" },
    ];
  },
  legend: ({ limit }) => [
    { mark: "bar", ink: "random", label: "Ratios of the series" },
    { mark: "line", ink: "theory", label: "The usual table" },
    { mark: "line", ink: "ink", label: limit === "usual" ? "Usual limit" : "Correct limit" },
  ],
});

interface Search extends Market {
  /** gap of the best pair, in units of its spread in the first year */
  gap: Float64Array;
}

/** All pairs of 20 shares, and what the best one does afterwards. */
const manyPairs = scene<{ tied: boolean; seed: number }, Search>({
  title: "190 pairs, none of them real",
  description:
    "A triangle of small squares stands for all 190 pairs that can be made from 20 shares. Every pair is tested on one year of data, and a square lights up when the test finds a link. All shares are unrelated random walks, and still ten squares light up. The chart below follows the gap of the best pair. During the year of the search it swings nicely around zero. In the following year it leaves its range and moves away to many times its earlier spread. When two shares are really tied together, the gap of that pair stays in its range in the second year too.",
  initial: { tied: false, seed: 7 },
  seconds: 10,
  controls: [{ toggle: "tied", label: "Tie shares 1 and 2 together" }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.5,
      guess: {
        question: "20 shares are unrelated random walks. You test all 190 pairs for a link, with the correct table, at 5%. How many links do you find on average?",
        min: 0,
        max: 40,
        step: 0.5,
        start: 1,
        truth: 9.5,
        format: (v) => `${num(v, 1)} pairs`,
        why: "5% of 190 is 9.5. Each single test is correct. The search is not.",
      },
      caption: "This market gives 10 pairs. The best has a ratio of −4.7, and its gap in the chart looks like a gift.",
    },
    {
      from: 0.5,
      to: 1,
      predict: {
        question: "You trade the best pair in the following year. What will its gap do?",
        options: ["Swing around zero as before", "Leave its range and not come back", "Shrink to nothing"],
        answer: 1,
        reveal: "There was never a pull. The search picked the walk that happened to look calm.",
      },
      caption: "The gap runs away to more than ten times its old spread. We picked this market for a clear picture. But in 89% of such markets the spread of the best gap more than doubles in the second year.",
    },
    {
      from: 0,
      to: 1,
      params: { tied: true, seed: 4 },
      caption: "Here shares 1 and 2 are really tied. Their ratio is −6.2, and the gap stays in its range in the second year. The other squares that light up are false, and the test cannot tell you so. **New data can.**",
    },
  ],
  time: { name: "Day", text: (t) => int(1 + t * (LEARN + LATER - 1)) },
  world: ({ tied, seed }) => {
    const m = market(seed, tied);
    const [y, x] = [m.paths[m.best[0]], m.paths[m.best[1]]];
    const raw = gap(y, x, regress(y, x, LEARN));
    const spread = Math.sqrt(raw.slice(0, LEARN).reduce((s, v) => s + v * v, 0) / LEARN);
    return { ...m, gap: raw.map((v) => v / spread) };
  },
  panels: ({ ratios, best, gap: g }) => {
    const days = range(1, LEARN + LATER, LEARN + LATER - 1);
    const far = Math.max(4, ...g.map(Math.abs)) * 1.08;
    return [
      {
        id: "pairs",
        label: "All pairs of 20 shares. Orange: a link is found",
        height: 330,
        span: 4,
        draw: (p, t) => {
          const { ctx, w, h, ink } = p;
          const size = Math.min((h - 26) / SHARES, (w - 40) / SHARES);
          const left = (w - size * SHARES) / 2;
          const upto = Math.min(1, t / 0.45) * 190;
          let k = 0;
          for (let i = 0; i < SHARES; i++)
            for (let j = i + 1; j < SHARES; j++) {
              const seen = k++ < upto;
              const hit = seen && ratios[i][j] < TWO_STEP;
              ctx.globalAlpha = hit ? 1 : seen ? 0.28 : 0.1;
              ctx.fillStyle = hit ? ink.random : ink.ink3;
              ctx.fillRect(left + j * size + 1, 4 + i * size + 1, size - 2, size - 2);
              ctx.globalAlpha = 1;
              if (upto >= 190 && i === best[0] && j === best[1]) {
                ctx.strokeStyle = ink.ink;
                ctx.lineWidth = 2;
                ctx.strokeRect(left + j * size, 4 + i * size, size, size);
              }
            }
          ctx.fillStyle = ink.ink2;
          ctx.font = "12px system-ui, sans-serif";
          ctx.textAlign = "left";
          ctx.fillText("Frame: the best pair", left, h - 8);
        },
      },
      chart({
        id: "gap",
        label: "Gap of the best pair, in units of its spread in the first year",
        height: 330,
        span: 8,
        scrub: true,
        x: { min: 0, max: LEARN + LATER, label: "Day", ticks: [0, 125, 250, 375, 500] },
        y: { min: -far, max: far, label: "Gap / its first spread", format: (v) => num(v, 0) },
        draw: (p, t, ink) => {
          const n = Math.max(2, Math.round(t * (LEARN + LATER)));
          p.band([0, LEARN + LATER], [-2, -2], [2, 2], ink.drift, 0.18);
          p.rule("y", 0, { color: ink.ink3, dash: [] });
          p.rule("x", LEARN, { color: ink.ink2 });
          p.note("search", LEARN, far, { dx: -8, dy: 14, align: "right", color: ink.ink2 });
          p.note("afterwards", LEARN, far, { dx: 8, dy: 14, color: ink.ink2 });
          p.line(days.slice(0, n), g.slice(0, n), { color: ink.random, width: 2.25 });
        },
      }),
    ];
  },
  readouts: ({ ratios, best, found, gap: g }, _, t) => {
    const n = Math.round(t * (LEARN + LATER));
    const after = g.slice(LEARN, Math.max(LEARN, n));
    return [
      { label: "Links found", value: t >= 0.45 ? `${int(found.length)} of 190` : "searching", theory: "9.5 by luck", ink: "random" },
      { label: "Ratio of the best pair", value: t >= 0.45 ? num(ratios[best[0]][best[1]], 1) : "searching", ink: "random" },
      { label: "Spread of its gap afterwards", value: after.length > 20 ? `${num(Math.sqrt(after.reduce((s, v) => s + v * v, 0) / after.length), 1)} times as large` : "not yet", ink: "random" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Link found, and the gap of the best pair" },
    { mark: "band", ink: "drift", label: "±2 spreads of the first year" },
  ],
});

export const scenes = { "two-strangers": strangers, "a-table-of-its-own": ownTable, "many-pairs": manyPairs };
