import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { average, BASE, cutOf, DATES, DAYS, evaluate, futures, halfLine, learn, onTree, runs, shop, unit, worth, type Learned } from "./maths";

const N = DAYS.customers.length;
const seenDays = (t: number) => Math.min(N, Math.floor(phase(t, 0.02, 0.5) * N + 0.001));

const eveningsFromANotebook = scene<{ hotel: number; best: boolean }, ReturnType<typeof shop>>({
  title: "Eight evenings from a notebook",
  description:
    "Eight past days of a flower shop: customers until five o'clock against the takings of the evening. The points climb with a lot of scatter. A straight line is fitted through them. A hotel offers a fixed amount for the flowers that are left. Where the line is below the offer the shop takes it, where the line is above the offer it stays open. On two of the eight days this rule takes the worse side.",
  initial: { hotel: DAYS.hotel, best: false },
  seconds: 7,
  controls: [
    { slider: "hotel", label: "The hotel offers", min: 20, max: 90, step: 5, text: (v) => num(v, 0) },
    { toggle: "best", label: "Choose in hindsight" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "At five o'clock a flower shop can sell what is left to a hotel for **60**, or stay open for the evening. A line through eight past days says from how many customers on it should stay open. On how many of these eight days does this rule take the **worse** side?",
        min: 0,
        max: 8,
        step: 1,
        start: 0,
        truth: 2,
        format: (v) => num(v, 0),
        why: "On the day with 26 customers the evening would have brought 75, and with 30 customers it brought only 45. The line gives the **average** evening. A good rule is still wrong on single days.",
      },
      caption: "The line gives the average evening for each number of customers. Above the offer the shop stays open.",
    },
    {
      from: 0,
      to: 1,
      params: { best: true },
      caption: "Now each day takes the better side. That makes **68.75** a day instead of 65. But this choice reads the evening before it has happened. No shop can do that.",
    },
    {
      from: 0,
      to: 1,
      params: { hotel: 40 },
      predict: {
        question: "The hotel offers 40 instead of 60. What has to be worked out again?",
        options: ["The line through the points", "Only where the line crosses the offer", "Nothing"],
        answer: 1,
        reveal: "The line describes the evenings, and they do not depend on the hotel. Only the comparison changes.",
      },
      caption: "The same line, a lower offer: the shop now stays open from 18 customers on.",
    },
  ],
  time: { name: "Notebook", text: (t) => `${seenDays(t)} of 8 days` },
  world: ({ hotel }) => shop(hotel),
  panels: ({ c, line }, { hotel, best }) => [
    chart({
      id: "notebook",
      label: "Takings of the evening against customers until five",
      height: 330,
      span: 12,
      x: { min: 6, max: 42, label: "Customers until five o'clock" },
      y: { min: 0, max: 100, label: "Takings after five" },
      draw: (p, t, ink) => {
        if (t < 0.004) return;
        const grown = ease(phase(t, 0.52, 0.72));
        if (grown > 0) p.curve((x) => evaluate(c, x), { from: 6, to: 6 + 36 * grown, color: ink.drift, width: 3 });
        p.rule("y", hotel, { color: ink.theory, width: 2 });
        if (t > 0.75) p.rule("x", (hotel - c[0]) / c[1], { color: ink.ink3, width: 1.5 });
      },
      over: (p, t, ink) => {
        const n = seenDays(t);
        for (let i = 0; i < n; i++) {
          const [x, y] = [DAYS.customers[i], DAYS.evening[i]];
          p.dot(x, y, ink.random, 6);
          if (t < 0.8) continue;
          const open = best ? y > hotel : line[i] > hotel;
          if (open === y > hotel) continue;
          p.line([x, x], [y, hotel], { color: ink.random, width: 3 });
          p.note("worse side", x, y, { dy: y > hotel ? -14 : 16, align: "center", color: ink.random });
        }
        if (t > 0.004) p.note("hotel", 6.6, hotel + 5, { color: ink.theory });
      },
    }),
  ],
  readouts: ({ rule, best: top, from }, { hotel, best }, t) => {
    const done = t > 0.75;
    return [
      { label: "Stays open from", value: done && !best ? `${num(from, 0)} customers` : done ? "known afterwards" : "not yet", ink: "drift" },
      { label: "Hotel every day", value: num(hotel, 2), ink: "theory" },
      { label: best ? "The better side, every day" : "The rule, on average", value: done ? num(average(best ? top : rule), 2) : "not yet", ink: "random" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "One past day" },
    { mark: "line", ink: "drift", label: "The average evening, by least squares" },
    { mark: "dash", ink: "theory", label: "The offer of the hotel" },
  ],
});

const PATHS = 3000;
const SHOWN = 45;
const CLOUD = 700;

interface World extends Learned {
  S: Float64Array;
  exact: ReturnType<typeof onTree>;
  decide: number;
  value: number[];
  asValue: number;
  cuts: number[];
}

const learnedFromTheLastDate = scene<{ m: number; line: boolean; seed: number }, World>({
  title: "A rule learned from the last date",
  description:
    "Paths of a share and a put with strike 100. On the right is one date: each point is a path that is in the money there, with the money that waiting brought on this path. A curve through the points gives the average, and the payoff of using the put is a falling line. Left of the crossing the rule acts. With many dates the work goes from the last date to the first. Each path is cut off where the rule stops it, and the price climbs from 5.6 to about 6.",
  initial: { m: 2, line: false, seed: 6 },
  seconds: 9,
  controls: [
    { slider: "m", label: "Dates on which it can be used", min: 2, max: 20, step: 1, text: (v) => num(v, 0) },
    { toggle: "line", label: "A straight line through all paths" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A put with strike 100 can be used after half a year or at the end. A rule says: after half a year, use it if the share is **below 90**. Take the paths on which this happens. On how many of 100 would waiting have brought more?",
        min: 0,
        max: 100,
        step: 1,
        start: 10,
        truth: 44,
        format: (v) => num(v, 0),
        why: "Nearly half of these decisions look wrong afterwards. The rule is right all the same: at 85 the put pays 15 now, and waiting brings 13.66 **on average**.",
      },
      caption: "Right: every path that is in the money after half a year. Orange points lie above the payoff although the rule acts.",
    },
    {
      from: 0,
      to: 1,
      params: { line: true },
      predict: {
        question: "Now a straight line goes through all paths, also those out of the money. It misses the average by a lot. What happens to the price that the rule brings?",
        options: ["It hardly changes", "It falls by about 1", "It rises by about 1"],
        answer: 0,
        reveal: "The line is a bad description of what waiting brings. But it crosses the payoff at nearly the right place, and the rule uses nothing else.",
      },
      caption: "If the line only **decides**, the price is right to a cent or two. If the line is taken as the **value**, the price is about 1 too high.",
    },
    {
      from: 0,
      to: 1,
      params: { m: 20 },
      caption: "Twenty dates, from the last one backward. At each date a new curve is fitted to the money that the later rule brings. The dots on the left are where it says stop.",
    },
  ],
  time: { name: "Working backward", text: (t, _, { m }) => (m === 2 ? (t < 0.6 ? `${int(phase(t, 0, 0.6) * CLOUD)} paths` : "the curve") : `date ${m - Math.round(t * (m - 1))} of ${m}`) },
  world: ({ m, line, seed }) => {
    const S = futures(createRng(seed), PATHS, m);
    const how = line ? { degree: 1, every: true } : { degree: 2 };
    const got = learn(S, m, { ...how, keep: true });
    const c = got.rules[0] ?? [0, 0];
    return {
      ...got,
      value: got.value ?? [],
      S,
      exact: onTree(m, { per: m === 2 ? 400 : 16 }),
      decide: m === 2 ? worth(c, "decision") : 0,
      asValue: m === 2 ? worth(c, "value", line) : 0,
      cuts: got.rules.map(cutOf),
    };
  },
  panels: ({ S, stops = [], later = [], rules, exact, cuts }, { m, line }) => {
    const months = range(0, 12, m);
    const at = (t: number) => (m === 2 ? (t < 0.004 ? 0 : 1) : Math.round(t * (m - 1)));
    return [
      chart({
        id: "paths",
        label: "Share prices over the year, cut off where the rule stops",
        height: 340,
        span: 6,
        x: { min: 0, max: 12, label: "Months" },
        y: { min: 60, max: 150, label: "Share price" },
        draw: (p, t, ink) => {
          const j = at(t);
          const k = m - 1 - j;
          const cut = m > 2 || t > 0.75;
          for (let i = 0; i < SHOWN; i++) {
            const end = cut ? stops[j][i] : m - 1;
            const y = new Float64Array(end + 2);
            y[0] = BASE.S;
            for (let d = 0; d <= end; d++) y[d + 1] = S[i * m + d];
            p.line(months.subarray(0, end + 2), y, { color: ink.ink3, width: 1.1, alpha: 0.5 });
            if (cut && end < m - 1) p.dot(months[end + 1], y[end + 1], ink.random, 3.5);
          }
          if (t > 0.004) p.rule("x", months[k + 1], { color: ink.drift, width: 2 });
        },
        over: (p, t, ink) => {
          if (m === 2 && t < 0.75) return;
          const k = m - 1 - at(t);
          for (let d = k; d < m - 1; d++) {
            if (Number.isFinite(cuts[d])) p.line([months[d + 1] - 0.22, months[d + 1] + 0.22], [cuts[d], cuts[d]], { color: ink.drift, width: 4 });
            if (m === 2) p.dot(months[1], halfLine, ink.theory, 4);
          }
          // at the first date the tree may have no price in reach at which to act
          const known = Math.max(k, exact.cut.findIndex(Number.isFinite));
          if (m > 2 && known < m - 2) p.line(months.subarray(known + 1, m), exact.cut.slice(known, m - 1), { color: ink.theory, width: 2.5 });
        },
      }),
      chart({
        id: "cloud",
        label: "Money from waiting against the share price, at one date",
        height: 340,
        span: 6,
        x: { min: 65, max: line ? 135 : 102, label: "Share price at this date" },
        y: { min: -5, max: 45, label: "Money from waiting" },
        draw: (p, t, ink) => {
          if (t < 0.004) return;
          const j = at(t);
          const k = m - 1 - j;
          const shown = m === 2 ? Math.round(phase(t, 0, 0.6) * CLOUD) : CLOUD;
          const c = rules[k];
          const colours = m > 2 || t > 0.78;
          for (let i = 0; i < shown; i++) {
            const s = S[i * m + k];
            if (!line && s >= BASE.K) continue;
            const y = later[j][i];
            const acts = c !== null && s < BASE.K && BASE.K - s >= evaluate(c, unit(s));
            p.dot(s, y, colours && acts && y > BASE.K - s ? ink.random : ink.ink3, 2.2);
          }
          p.curve((s) => Math.max(BASE.K - s, 0), { color: ink.ink, width: 2 });
          if (c && (m > 2 || t > 0.62)) p.curve((s) => evaluate(c, unit(s)), { to: m === 2 ? p.xs.min + (p.xs.max - p.xs.min) * ease(phase(t, 0.62, 0.75)) : p.xs.max, color: ink.drift, width: 3 });
          if (Number.isFinite(cuts[k]) && colours) p.rule("x", cuts[k], { color: ink.drift, width: 1.5 });
        },
      }),
    ];
  },
  readouts: ({ S, later = [], rules, exact, cuts, value, decide, asValue }, { m, line }, t) => {
    if (m > 2) {
      const j = Math.round(t * (m - 1));
      const cut = cuts[m - 1 - j];
      return [
        { label: "Acts at this date below", value: Number.isFinite(cut) ? num(cut, 1) : j ? "nowhere" : "100.0", ink: "drift" },
        { label: "Price of the rule so far", value: num(value[j], 2), theory: num(exact.price, 2), ink: "random" },
      ];
    }
    const done = t > 0.78;
    const c = rules[0];
    let [acts, more] = [0, 0];
    if (c) for (let i = 0; i < PATHS; i++) if (S[2 * i] < cuts[0]) {
      acts++;
      if (later[1][i] > BASE.K - S[2 * i]) more++;
    }
    const first = { label: "Acts after half a year below", value: done ? num(cuts[0], 1) : "not yet", theory: num(halfLine, 1), ink: "drift" as const };
    if (!line) return [first, { label: "Waiting would have paid more", value: done ? `${num((100 * more) / acts, 0)}% of these` : "not yet", ink: "random" as const }];
    return [
      first,
      { label: "Price if the line decides", value: done ? num(decide, 2) : "not yet", theory: num(exact.price, 2), ink: "random" as const },
      { label: "Price if the line is the value", value: done ? num(asValue, 2) : "not yet", theory: num(exact.price, 2), ink: "random" as const },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Left: the rule stops. Right: it acts, but waiting would have paid more" },
    { mark: "line", ink: "drift", label: "The fitted curve, and the prices where it says act" },
    { mark: "line", ink: "ink", label: "What using the put pays" },
    { mark: "line", ink: "theory", label: "The exercise line of a tree" },
  ],
});

const TOTAL = 12_000;

const twoSidesOfTheTruth = scene<{ n: number; carry: boolean; seed: number }, ReturnType<typeof runs> & { exact: number }>({
  title: "Two sides of the truth",
  description:
    "The same experiment many times: learn a rule from a few paths, then average what it brings. On the paths that taught it, the average settles above the true price. On new paths it settles below. With 800 paths in a run both come close. If the fitted curve itself is carried back as the value, the average stays more than 1 too high, however many paths there are.",
  initial: { n: 50, carry: false, seed: 7 },
  seconds: 9,
  controls: [
    { slider: "n", label: "Paths in one run", min: 50, max: 800, step: 50, text: (v) => num(v, 0) },
    { toggle: "carry", label: "Carry the curve back" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A put with ten dates is worth **6.03**. A program learns the rule from 50 paths and averages the money on the **same** 50 paths. It does this again and again with new paths. By how much is its price too high on average?",
        min: 0,
        max: 2,
        step: 0.05,
        start: 0,
        truth: 0.85,
        format: (v) => num(v, 2),
        why: "The rule was chosen after looking at these 50 paths, so it knows a little of their future. On 50 **new** paths it is no longer lucky, and brings about 0.45 less than the best rule.",
      },
      caption: "Orange: paid on the paths that taught the rule. Blue: paid on new paths. The truth lies between.",
    },
    {
      from: 0,
      to: 1,
      params: { n: 800 },
      caption: "With 800 paths in a run there is less luck to learn. Both averages end close to 6.03, still on their own sides.",
    },
    {
      from: 0,
      to: 1,
      params: { n: 800, carry: true },
      predict: {
        question: "Still 800 paths in a run. But now the program carries the larger of payoff and fitted curve back to the next date, and not the money of the path. Where does this price settle?",
        options: ["Close to 6.03", "About 1 too low", "About 1 too high"],
        answer: 2,
        reveal: "At each date the larger of the two is taken, and so the errors of the curve are kept where they point upward. Ten dates add them up.",
      },
      caption: "More paths do not help here. The error comes from the curve, which is fitted to all paths and does not have the right shape.",
    },
  ],
  time: { name: "Paths", text: (t, _, { n }) => `${int(Math.max(1, Math.round((t * TOTAL) / n)))} × ${n} paths` },
  world: ({ n, carry, seed }) => ({ ...runs(seed, { n, every: carry, total: TOTAL }), exact: onTree(DATES, { per: 30 }).price }),
  panels: ({ same, fresh, mix, exact }, { n, carry }) => {
    const x = Float64Array.from({ length: same.length }, (_, i) => (i + 1) * n);
    const shown = (t: number) => Math.max(1, Math.round(t * same.length));
    return [
      chart({
        id: "averages",
        label: "Average price so far, against the number of paths",
        height: 340,
        span: 12,
        x: { min: 0, max: TOTAL, label: "Paths so far" },
        y: { min: 5, max: 8, label: "Average price so far" },
        draw: (p, t, ink) => {
          p.rule("y", exact, { color: ink.theory, width: 2 });
          if (t < 0.004) return;
          const count = shown(t);
          p.line(x, fresh, { color: ink.drift, width: 3, count });
          p.line(x, same, { color: ink.random, width: 3, count });
          if (carry) p.line(x, mix, { color: ink.ink, width: 3, count });
        },
        over: (p, t, ink) => {
          if (t < 0.004) return;
          const i = shown(t) - 1;
          p.dot(x[i], fresh[i], ink.drift);
          p.dot(x[i], same[i], ink.random);
          if (carry) p.dot(x[i], mix[i], ink.ink);
        },
      }),
    ];
  },
  readouts: ({ same, fresh, mix, exact }, { carry }, t) => {
    const i = Math.max(1, Math.round(t * same.length)) - 1;
    const show = (v: Float64Array) => (t < 0.004 ? "not yet" : num(v[i], 2));
    return [
      { label: "Paid on the same paths", value: show(same), theory: num(exact, 2), ink: "random" },
      { label: "Paid on new paths", value: show(fresh), theory: num(exact, 2), ink: "drift" },
      ...(carry ? [{ label: "Curve carried back", value: show(mix), theory: num(exact, 2) }] : []),
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Paid on the paths that taught the rule" },
    { mark: "line", ink: "drift", label: "Paid on new paths" },
    { mark: "line", ink: "ink", label: "The curve is carried back as the value" },
    { mark: "dash", ink: "theory", label: "Price from a tree" },
  ],
});

export const scenes = {
  "evenings-from-a-notebook": eveningsFromANotebook,
  "learned-from-the-last-date": learnedFromTheLastDate,
  "two-sides-of-the-truth": twoSidesOfTheTruth,
};
