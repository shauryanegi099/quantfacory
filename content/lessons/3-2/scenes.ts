import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { DROP, lakeRange, logShare, logStudent, lossLimit, NU, nuRange, region, returns, ridge, SCALE, shareError, shareRange, studentPdf, TAGGED, type Ridge } from "./maths";

const FIRST = 110;
const LAST = 2000;
const lakeAt = (t: number) => FIRST * (LAST / FIRST) ** t;
const timeOf = (N: number) => Math.log(N / FIRST) / Math.log(LAST / FIRST);

type Lake = { looks: number; seen: number; ways: Float64Array; best: number; ends: [number, number]; top: number };
const chance = ({ looks, ways }: Lake, k: number, N: number) => Math.exp(ways[k] + k * Math.log(TAGGED / N) + (looks - k) * Math.log(1 - TAGGED / N));

const lakeScene = scene<{ looks: number; share: number }, Lake>({
  title: "Which lake fits the catch?",
  description: "One hundred fish in a lake carry a tag. On the left, bars show how likely every possible catch is for one size of the lake, and the bar of the catch that was really made is highlighted. The size of the lake grows from 110 to 2,000 fish, so the bars slide to the left and pass over the real catch. On the right, the height of the highlighted bar is drawn against the size of the lake. It rises to a peak at 500 fish and falls again. A shaded range marks the lakes that explain the catch almost as well. With ten times more fish caught the peak is much narrower.",
  initial: { looks: 60, share: 20 },
  seconds: 10,
  controls: [
    { slider: "looks", label: "Fish you catch", min: 20, max: 600, step: 20 },
    { slider: "share", label: "Share with a tag", min: 10, max: 50, step: 5, text: (v) => `${int(v)}%` },
  ],
  steps: [
    {
      from: 0,
      to: timeOf(500),
      guess: {
        question: "You tag 100 fish and let them go. A week later you catch a fish and put it back, 60 times. 12 of the 60 have a tag. How many fish live in the lake?",
        min: 100,
        max: 2000,
        step: 20,
        start: 100,
        truth: 500,
        format: (v) => int(v),
        why: "12 out of 60 is a fifth. If the 100 tagged fish are a fifth of the lake, it holds 500. At 500 the orange bar is at its **highest**: no other lake makes this catch more likely.",
      },
      caption: "Every lake gives your catch a chance. Follow the orange bar.",
    },
    {
      from: timeOf(500),
      to: 1,
      predict: { question: "Suppose the lake holds exactly 500 fish. How likely is a catch with exactly 12 tags?", options: ["Almost certain", "About 1 in 2", "About 1 in 8"], answer: 2, reveal: "It is 12.8%, because 11 or 13 tags are nearly as likely." },
      caption: "The height says how well a lake explains the catch. It is not the chance that this lake is the true one. Lakes from 320 to 888 fish explain it almost as well.",
    },
    { from: 0, to: 1, params: { looks: 600 }, caption: "Ten times the catch, with the same share of tags. The peak stays at 500 and gets **narrower**: now 429 to 590 fish. The place of the peak is the estimate. Its width is the error." },
  ],
  time: { name: "Fish in the lake", text: (t) => `${int(lakeAt(t))} fish` },
  world: ({ looks, share }) => {
    const seen = Math.round((looks * share) / 100);
    const ways = new Float64Array(looks + 1);
    for (let k = 1; k <= looks; k++) ways[k] = ways[k - 1] + Math.log((looks - k + 1) / k);
    const best = (TAGGED * looks) / seen;
    const lake = { looks, seen, ways, best, ends: lakeRange(looks, seen), top: 0 };
    return { ...lake, top: chance(lake, seen, best) };
  },
  panels: (lake) => {
    const { looks, seen, ends } = lake;
    const high = 1.95 / Math.sqrt(looks);
    const ks = range(0, looks, looks);
    const digits = high > 0.1 ? 0 : 1;
    const y = { min: 0, max: high, format: (v: number) => pct(v, digits) };
    return [
      chart({
        id: "catches",
        label: "Chance of every possible catch, for one size of the lake",
        height: 330,
        span: 6,
        x: { min: 0, max: 1, label: "Share of tags in the catch", format: (v) => pct(v, 0) },
        y: { ...y, label: "Chance of each catch" },
        draw: (p, t, ink) => {
          const N = lakeAt(t);
          const heights = ks.map((k) => chance(lake, k, N));
          const gap = looks > 100 ? 0 : 1;
          p.bars(ks.map((k) => (k - 0.5) / looks), 1 / looks, heights, ink.theory, { alpha: 0.55, gap });
          const wide = Math.max(1 / looks, 0.008);
          p.bars([seen / looks - wide / 2], wide, [heights[seen]], ink.random, { gap: 0 });
          p.line([seen / looks, 1], [heights[seen], heights[seen]], { color: ink.random, dash: [3, 4], width: 1.25, alpha: 0.7 });
        },
        over: (p, _, ink) => p.text(`your catch: ${seen} of ${looks}`, p.x(seen / looks) + 8, p.box.top + 12, { color: ink.random }),
      }),
      chart({
        id: "likelihood",
        label: "Chance of the real catch, against the size of the lake",
        height: 330,
        span: 6,
        x: { min: FIRST, max: LAST, log: true, label: "Fish in the lake", ticks: [125, 250, 500, 1000, 2000], format: int },
        y: { ...y, label: "Chance of your catch" },
        draw: (p, t, ink) => {
          const N = lakeAt(t);
          const to = Math.min(ends[1], N);
          if (to > ends[0]) p.band([ends[0], to], [0, 0], [high, high], ink.drift, 0.16);
          p.curve((v) => chance(lake, seen, v), { to: N, color: ink.random, width: 2.75, points: 300 });
        },
        over: (p, t, ink) => {
          const N = lakeAt(t);
          p.dot(N, chance(lake, seen, N), ink.random, 5.5);
        },
      }),
    ];
  },
  readouts: (lake, _, t) => {
    const N = lakeAt(t);
    return [
      { label: `Chance of exactly ${lake.seen} tags`, value: pct(chance(lake, lake.seen, N), 1), ink: "random" },
      { label: "Best lake", value: t >= timeOf(Math.min(lake.best, LAST)) - 1e-9 ? int(lake.best) : "not reached" },
      { label: "Lakes that fit almost as well", value: `${int(Math.ceil(lake.ends[0]))} to ${int(Math.floor(lake.ends[1]))}`, ink: "drift" },
    ];
  },
  legend: [
    { mark: "bar", ink: "theory", label: "Chance of each catch" },
    { mark: "bar", ink: "random", label: "Your catch" },
    { mark: "band", ink: "drift", label: "Fit almost as well" },
  ],
});

const LOW = 2;
const HIGH = 40;
const nuAt = (t: number) => LOW * (HIGH / LOW) ** t;

type Hill = { days: number; x: Float64Array; hill: Ridge; ends: [number, number]; area: { nu: number[]; low: number[]; high: number[] }; bins: { at: number[]; height: number[] } };
const along = (values: Float64Array, t: number) => {
  const s = t * (values.length - 1);
  const i = Math.min(Math.floor(s), values.length - 2);
  return values[i] + (s - i) * (values[i + 1] - values[i]);
};
const upTo = (v: number) => (v >= HIGH ? "more than 40" : num(v, 1));

const ridgeScene = scene<{ days: number; seed: number }, Hill>({
  title: "A long ridge",
  description: "On the left a map has the degrees of freedom on one axis and the scale on the other. A long, thin, slanted region shows all pairs that explain one year of made-up returns almost as well as the best pair. A point walks along the middle of it from fat tails to thin tails, and the scale grows on the way. On the right the density of that pair is drawn over the data on a scale of powers of ten. In the middle the curve hardly moves, while far out it falls by a large factor. With ten years of data the region shrinks to a small spot around the true pair.",
  initial: { days: 250, seed: 35 },
  seconds: 11,
  controls: [{ slider: "days", label: "Days of data", min: 250, max: 2500, step: 250 }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "One year of returns comes from a Student t with 4 degrees of freedom. The best fit says 4.2. Up to which value do the data fit almost as well?",
        min: 4,
        max: 20,
        step: 0.1,
        start: 4,
        truth: 7.8,
        format: (v) => num(v, 1),
        why: "Everything from 2.6 to 7.8 fits almost as well. Thinner tails with a larger scale give nearly the same ordinary days, and one year holds too few extreme days to tell them apart.",
      },
      caption: "The point walks along the ridge. Watch how little the middle of the curve moves.",
    },
    {
      from: 0,
      to: Math.log(7.77 / LOW) / Math.log(HIGH / LOW),
      predict: { question: "Take the two ends of the ridge, 2.6 and 7.8. How far apart are they on the loss that is passed on one day in 1,000?", options: ["Nearly equal, since both fit", "About 20% apart", "More than a factor of 2"], answer: 2, reveal: "It is 9.0% at one end and 4.0% at the other." },
      caption: "The data are silent where the decision is made. A single best value hides that.",
    },
    { from: 0, to: 1, params: { days: 2500 }, caption: "Ten years. The region is now a small spot, with ν from 3.5 to 4.8. The rare loss lies between 5.0% and 6.5%, and the truth, 5.7%, is inside." },
  ],
  time: { name: "Degrees of freedom", text: (t) => `ν = ${num(nuAt(t), 1)}` },
  world: ({ days, seed }) => {
    const x = returns(days, seed);
    const hill = ridge(x, LOW, HIGH);
    const { left, width, density } = histogram(x, -8.25, 8.25, 33);
    const at: number[] = [];
    const height: number[] = [];
    density.forEach((v, i) => {
      if (v > 0) {
        at.push(left[i] + width / 2);
        height.push(v);
      }
    });
    return { days, x, hill, ends: nuRange(hill), area: region(x, hill), bins: { at, height } };
  },
  panels: ({ hill, area, bins }) => [
    chart({
      id: "map",
      label: "Pairs of degrees of freedom and scale that explain the data almost as well as the best pair",
      height: 330,
      span: 6,
      x: { min: LOW, max: HIGH, log: true, label: "Degrees of freedom ν", ticks: [2, 4, 8, 16, 32], format: int },
      y: { min: 0.5, max: 1.25, label: "Scale s, percent", ticks: [0.6, 0.8, 1, 1.2], format: (v) => num(v, 1) },
      draw: (p, t, ink) => {
        p.band(area.nu, area.low, area.high, ink.drift, 0.35);
        p.line(hill.nu, hill.s, { color: ink.ink3, width: 1.25, dash: [3, 4] });
        const n = Math.floor(t * (hill.nu.length - 1)) + 1;
        p.line(hill.nu, hill.s, { color: ink.drift, width: 2.5, count: n });
      },
      over: (p, t, ink) => {
        p.dot(NU, SCALE, ink.theory, 5);
        p.note("truth", NU, SCALE, { dx: 10, dy: 16, color: ink.theory });
        p.dot(nuAt(t), along(hill.s, t), ink.drift, 6);
      },
    }),
    chart({
      id: "density",
      label: "Density of the returns with the curve of the chosen pair, in powers of ten",
      height: 330,
      span: 6,
      margin: { left: 54 },
      x: { min: -8, max: 8, label: "Daily return, percent" },
      y: { min: 3e-4, max: 1, log: true, label: "Density", ticks: [1e-3, 1e-2, 1e-1, 1], format: (v) => String(Number(v.toPrecision(1))) },
      draw: (p, t, ink) => {
        const nu = nuAt(t);
        const s = along(hill.s, t);
        p.curve((v) => studentPdf(v, NU, SCALE), { color: ink.theory, width: 1.75, dash: [6, 4], points: 160 });
        p.curve((v) => studentPdf(v, nu, s), { color: ink.drift, width: 2.75, points: 160 });
        for (let i = 0; i < bins.at.length; i++) p.dot(bins.at[i], bins.height[i], ink.random, 3.5);
      },
    }),
  ],
  readouts: ({ x, hill, ends }, _, t) => {
    const nu = nuAt(t);
    const s = along(hill.s, t);
    return [
      { label: "Log-likelihood below the best", value: num(Math.max(hill.top - logStudent(x, nu, s), 0), 1), ink: "drift" },
      { label: "Loss passed on 1 day in 1,000", value: `${num(lossLimit(0.001, nu, s), 1)}%`, theory: `${num(lossLimit(0.001, NU, SCALE), 1)}%` },
      { label: "Range for ν", value: `${num(ends[0], 1)} to ${upTo(ends[1])}`, theory: String(NU), ink: "drift" },
    ];
  },
  legend: [
    { mark: "band", ink: "drift", label: "Fit almost as well" },
    { mark: "line", ink: "drift", label: "The chosen pair" },
    { mark: "dash", ink: "theory", label: "The truth" },
    { mark: "dot", ink: "random", label: "The data" },
  ],
});

type Loans = { loans: number; failedAt: number[] };
const countAt = (t: number, { loans, failedAt }: Loans) => {
  const n = Math.max(1, Math.round(t * loans));
  return { n, k: failedAt.filter((i) => i <= n).length };
};
const COLUMNS = 25;

const edgeScene = scene<{ loans: number; failures: number; bars: boolean }, Loans>({
  title: "A peak at the edge",
  description: "Loans appear one after another as small squares, and none of them fails. On the right the log-likelihood of every failure rate is a falling line that starts at its highest point at zero, so the best estimate is zero from the first loan on. As loans are added the line becomes steeper, and the range of rates that fit almost as well shrinks towards zero without ever reaching it. When one loan fails, the line turns into a hill with its peak just above zero. A symmetric range around that peak would reach below zero.",
  initial: { loans: 200, failures: 0, bars: false },
  seconds: 10,
  controls: [
    { slider: "loans", label: "Loans", min: 50, max: 500, step: 50 },
    { slider: "failures", label: "Loans that fail", min: 0, max: 4, step: 1 },
    { toggle: "bars", label: "Show ± 1.96 errors" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "200 loans ran for a year, and not one failed. The best estimate of the failure rate is 0%. Which is the highest yearly rate, in percent, that fits almost as well?",
        min: 0,
        max: 5,
        step: 0.01,
        start: 0,
        truth: 0.96,
        format: (v) => `${num(v, 2)}%`,
        why: "At a rate of 0.96%, 200 loans without a failure still happen in 15 of 100 cases. A clean record rules out high rates. It does not rule out small ones.",
      },
      caption: "The best estimate is zero from the first loan on. Only the range learns something.",
    },
    {
      from: 0,
      to: 1,
      params: { loans: 250, failures: 1 },
      predict: { question: "Loan 200 fails, and 50 more go well. What does the highest rate that fits do, compared with 0.96%?", options: ["It falls, because there are more loans", "It rises to 1.75%", "It stays the same"], answer: 1, reveal: "One failure is news, and it outweighs the 50 good loans. The peak moves to 0.4%." },
      caption: "Now there is a peak inside. It leans to one side: the right slope is much gentler than the left one.",
    },
    { from: 0.8, to: 1, params: { loans: 250, failures: 1, bars: true }, caption: "The usual error is computed from the bend at the peak, as if the hill were the dashed **parabola**. Then ± 1.96 errors runs from −0.4% to 1.2%. No loan book has a negative failure rate. Use the hill itself." },
  ],
  time: { name: "Loans", text: (t, w) => (countAt(t, w).n === 1 ? "1 loan" : `${countAt(t, w).n} loans`) },
  world: ({ loans, failures }) => ({ loans, failedAt: Array.from({ length: failures }, (_, i) => Math.round((loans * (i + 0.8)) / failures)) }),
  panels: (w, { bars }) => {
    const { loans, failedAt } = w;
    const rows = Math.ceil(loans / COLUMNS);
    const widest = shareRange(failedAt.length, loans)[1];
    return [
      chart({
        id: "loans",
        label: "The loans so far, one square each",
        height: 330,
        span: 5,
        margin: { left: 14 },
        x: { min: 0, max: COLUMNS, ticks: [], label: "One square is one loan" },
        y: { min: 0, max: Math.max(rows, 8), ticks: [], label: "Loans" },
        draw: (p, t, ink) => {
          const { n } = countAt(t, w);
          const gap = rows > 14 ? 1.5 : 3;
          for (let r = 0; r * COLUMNS < n; r++) {
            const many = Math.min(COLUMNS, n - r * COLUMNS);
            p.bars(range(0, many - 1, Math.max(many - 1, 1)).slice(0, many), 1, new Array(many).fill(r + 0.86), ink.drift, { base: r + 0.1, gap, alpha: 0.75 });
          }
          for (const i of failedAt) {
            const r = Math.floor((i - 1) / COLUMNS);
            if (i <= n) p.bars([(i - 1) % COLUMNS], 1, [r + 0.86], ink.random, { base: r + 0.1, gap });
          }
        },
      }),
      chart({
        id: "hill",
        label: "Log-likelihood of every failure rate, measured from the best one",
        height: 330,
        span: 7,
        x: { min: bars ? -0.35 * widest : 0, max: 1.6 * widest, label: "Failure rate a year", format: (v) => pct(v, 1) },
        y: { min: -6, max: 0.6, label: "Log-likelihood, best = 0", ticks: [-6, -4, -2, 0] },
        draw: (p, t, ink) => {
          const { n, k } = countAt(t, w);
          const top = k === 0 ? 0 : logShare(k / n, k, n);
          const [a, b] = shareRange(k, n);
          p.band([a, Math.min(b, p.xs.max)], [-6, -6], [0.6, 0.6], ink.drift, 0.16);
          p.rule("y", -DROP, { color: ink.ink3 });
          const from = k === 0 ? 0 : Math.min(1e-6, p.xs.max / 1000);
          p.curve((v) => Math.max(logShare(v, k, n) - top, -60), { from, color: ink.theory, width: 2.75, points: 400 });
          if (bars && k > 0) {
            const error = shareError(k, n);
            p.curve((v) => Math.max((-0.5 * (v - k / n) ** 2) / error ** 2, -60), { color: ink.ink2, width: 2, dash: [6, 4] });
          }
        },
        over: (p, t, ink) => {
          const { n, k } = countAt(t, w);
          p.dot(k / n > p.xs.max ? p.xs.max : k / n, 0, ink.theory, 5.5);
          p.text("1.92 below the best", p.box.right, p.y(-DROP) - 7, { align: "right", color: ink.ink2 });
        },
      }),
    ];
  },
  readouts: (w, { bars }, t) => {
    const { n, k } = countAt(t, w);
    const [a, b] = shareRange(k, n);
    const list = [
      { label: "Best estimate", value: pct(k / n, 2), ink: "theory" as const },
      { label: "Rates that fit almost as well", value: `${pct(a, 2)} to ${pct(b, 2)}`, ink: "drift" as const },
    ];
    if (!bars || k === 0) return list;
    const wide = 1.96 * shareError(k, n);
    return [...list, { label: "± 1.96 errors", value: `${pct(k / n - wide, 2)} to ${pct(k / n + wide, 2)}` }];
  },
  legend: ({ bars }) => [
    { mark: "band", ink: "drift", label: "Fit almost as well" },
    { mark: "line", ink: "theory", label: "Log-likelihood" },
    ...(bars ? [{ mark: "dash" as const, ink: "ink" as const, label: "Parabola at the peak" }] : []),
    { mark: "bar", ink: "random", label: "A loan that failed" },
  ],
});

export const scenes = { "which-lake": lakeScene, "a-long-ridge": ridgeScene, "a-peak-at-the-edge": edgeScene };
