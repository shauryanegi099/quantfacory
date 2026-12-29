import { chart, range, scene } from "@/lib/engine/scene";
import { num } from "@/lib/format";
import { FORECAST, gap, owners, panels as sunPanels, STEPS, SUNNY, type Timing } from "./maths";

type Sun = ReturnType<typeof sunPanels>;
const dayEnds = range(0, SUNNY, SUNNY);

const sunshine = scene<{ who: string; shade: number; seed: number }, Sun>({
  title: "The same sun, two results",
  description:
    "On the left, the hours of sun on each of a hundred days, with a line at the five hours of the forecast. The first fifty days are sunnier than the forecast, the last fifty are darker, and the average is exactly five. On the right, the results of two people who rent a panel under this sky. Panel A stands in the open during the sunny half and in the shade during the dark half. Its line climbs to one hundred and then gives back forty. Panel B has it the other way round and ends sixty below zero. If neither panel is ever in the shade, both end at zero.",
  initial: { who: "a", shade: 40, seed: 3 },
  seconds: 9,
  controls: [
    {
      choice: "who",
      label: "Show",
      options: [
        { value: "a", label: "panel A" },
        { value: "both", label: "both panels" },
      ],
    },
    { slider: "shade", label: "Power of a panel in the shade", min: 0, max: 100, step: 10, text: (v) => `${v}%` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "You rent a solar panel for 100 days. It earns 1 for each hour of sun, and the rent is 5 a day, for the 5 hours of the forecast. On the last 50 days a tree shades the panel: it has 40% of its power, and you pay 40% of the rent. The sun shines 7 hours a day in the first half and 3 hours in the second. That is 5 on average, as forecast. What is left for you at the end?",
        min: -100,
        max: 100,
        step: 1,
        start: 0,
        truth: 60,
        format: (v) => num(v, 0),
        why: "The first half brings $50 \\times (7 - 5) = 100$. The second half costs only $50 \\times 0.4 \\times 2 = 40$. The dark days came when they counted less.",
      },
      caption: "Left, the sky. Right, your account. The line climbs quickly while the panel stands in the open, and falls slowly in the shade.",
    },
    {
      from: 0,
      to: 1,
      params: { who: "both" },
      predict: {
        question: "Your neighbour has rented panel B, under the same sky. It is in the shade in the first half and in the open in the second. What does the neighbour have at the end?",
        options: ["Also a gain of 60, because the sun was the same", "0, because the forecast was right", "A loss of 60"],
        answer: 2,
        reveal: "The sunny days brought only 40, and the dark days cost the full 100.",
      },
      caption: "One sky, one average, and two opposite results. **The total sunshine tells you nothing until you know when it counted.**",
    },
    { from: 0, to: 1, params: { who: "both", shade: 100 }, caption: "No tree, full power on every day. Now both lines are the same, and both end at 0. **Only with a constant weight does the result measure the sun.**" },
  ],
  time: { name: "Day", text: (t) => `${Math.round(t * SUNNY)} of ${SUNNY}` },
  world: ({ shade, seed }) => sunPanels(shade / 100, seed),
  panels: ({ sun, a, b }, { who }) => [
    chart({
      id: "sky",
      label: "Hours of sun on each day",
      height: 320,
      span: 6,
      x: { min: 0, max: SUNNY, ticks: [0, 25, 50, 75, 100], label: "Day" },
      y: { min: 0, max: 11, ticks: [0, 5, 10], label: "Hours of sun" },
      margin: { left: 30 },
      draw: (p, t, ink) => {
        const n = Math.round(t * SUNNY);
        p.bars(dayEnds.slice(0, n), 1, sun.slice(0, n), ink.random, { alpha: 0.8, gap: 0.5 });
        p.rule("y", FORECAST, { color: ink.drift, width: 2, dash: [] });
      },
    }),
    chart({
      id: "account",
      label: "Result so far",
      height: 320,
      span: 6,
      x: { min: 0, max: SUNNY, ticks: [0, 25, 50, 75, 100], label: "Day" },
      y: { min: -115, max: 115, ticks: [-100, -50, 0, 50, 100], label: "Result so far" },
      margin: { left: 38 },
      scrub: true,
      draw: (p, t, ink) => {
        const count = Math.round(t * SUNNY) + 1;
        p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
        if (who === "both") p.line(dayEnds, b, { color: ink.ink2, width: 2.5, count });
        p.line(dayEnds, a, { color: ink.theory, width: 3, count });
      },
      over: (p, t, ink) => {
        const i = Math.round(t * SUNNY);
        if (who === "both") p.dot(i, b[i], ink.ink2, 4.5);
        p.dot(i, a[i], ink.theory, 5.5);
      },
    }),
  ],
  readouts: ({ sun, a, b }, { who }, t) => {
    const i = Math.round(t * SUNNY);
    const seen = sun.slice(0, i).reduce((s, x) => s + x, 0);
    return [
      { label: "Average sun so far", value: i ? `${num(seen / i, 1)} hours` : "not yet", ink: "random" },
      { label: "Result of panel A", value: num(a[i], 0), ink: "theory" },
      { label: "Result of panel B", value: who === "both" ? num(b[i], 0) : "not shown" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Hours of sun" },
    { mark: "line", ink: "drift", label: "The forecast, paid for in the rent" },
    { mark: "line", ink: "theory", label: "Panel A" },
    { mark: "line", ink: "ink", label: "Panel B" },
  ],
});

const CROWD = 60;
const time = range(0, 12, STEPS);
type Owners = { all: ReturnType<typeof owners>; best: number; worst: number; mean: Float64Array };

const same = scene<{ real: number; timing: string; seed: number }, Owners>({
  title: "Sixty years with the same volatility",
  description:
    "On the left, sixty paths of a share over one year. All of them have exactly the same volatility. Two are drawn thick: one stays near the strike of 100, the other one runs far away from it. On the right, the results of sixty buyers who paid for a volatility of 20% and hedged at every moment. If the share really moves with 25%, all of them gain, but the one near the strike earns several times as much as the one far away. If the share moves with 20% on average, in one wild and one calm half, some gain and some lose.",
  initial: { real: 25, timing: "even", seed: 19 },
  seconds: 10,
  controls: [
    { slider: "real", label: "Volatility of the share over the year (20% was paid)", min: 12, max: 32, step: 1, text: (v) => `${v}%` },
    {
      choice: "timing",
      label: "The share is",
      options: [
        { value: "even", label: "equally wild all year" },
        { value: "early", label: "wild first, then calm" },
        { value: "late", label: "calm first, then wild" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "Two buyers each own a one-year call with strike 100. Both paid for a volatility of 20%, both hedge at every moment. Both shares then move with exactly 25%. The first share ends at 100, and its buyer earns 3.85 per call. The second share falls to 55. What does its buyer earn?",
        min: -2,
        max: 6,
        step: 0.01,
        start: 3.85,
        truth: 0.47,
        format: (v) => num(v, 2),
        why: "Far from the strike the option has no bend. The share went on moving with 25%, but the moves no longer brought anything.",
      },
      caption: "Sixty shares, all with exactly 25%. Teal is the buyer with the largest result, orange the one with the smallest. **Nobody loses, and nobody can tell from the 25% what they will earn.**",
    },
    {
      from: 0,
      to: 1,
      params: { real: 20 },
      predict: {
        question: "Now each share moves with exactly 20%, evenly over the year. That is what the buyers paid for. What do the results look like?",
        options: ["As wide as before, but around 0", "All of them are 0", "Half of them lose what the others gain"],
        answer: 1,
        reveal: "On each day the squares bring exactly what the rent takes. Then the weight of the day does not matter, wherever the share is.",
      },
      caption: "All sixty lines lie on top of each other, on zero. A weight can only make a difference if there is something to weigh.",
    },
    {
      from: 0,
      to: 1,
      params: { real: 20, timing: "early" },
      predict: {
        question: "Still 20% for the year as a whole. But the first half is wild, with 25%, and the second half is calm, with 13%. What happens now?",
        options: ["All results are 0 again, because the year has 20%", "All gain, because the wild half comes first", "Some gain and some lose"],
        answer: 2,
        reveal: "In the first half everybody gains, and in the second half everybody pays. How much depends on the weight in each half, and so on where the share is.",
      },
      caption: "The year has the volatility that was paid for, and yet hardly anybody ends at zero. **A hedged option does not measure the volatility of a year.** It measures it with weights that move.",
    },
  ],
  time: { name: "Time", text: (t) => `month ${num(12 * t, 1)}` },
  world: ({ real, timing, seed }) => {
    const all = owners(real / 100, timing as Timing, 0.2, CROWD, seed);
    const ends = all.map((o) => o.result[STEPS]);
    const mean = Float64Array.from({ length: STEPS + 1 }, (_, i) => all.reduce((s, o) => s + o.result[i], 0) / CROWD);
    return { all, best: ends.indexOf(Math.max(...ends)), worst: ends.indexOf(Math.min(...ends)), mean };
  },
  panels: ({ all, best, worst }) => {
    const reach = Math.max(1.5, ...all.map((o) => Math.max(...o.result) * 1.08), ...all.map((o) => -Math.min(...o.result) * 1.08));
    const down = Math.min(...all.map((o) => Math.min(...o.result))) < -0.02;
    const up = Math.max(...all.map((o) => Math.max(...o.result))) > 0.02;
    return [
      chart({
        id: "shares",
        label: "Sixty share prices",
        height: 340,
        span: 6,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months" },
        y: { min: 40, max: 200, log: true, ticks: [50, 75, 100, 150, 200], format: (v) => num(v, 0), label: "Share price" },
        margin: { left: 34 },
        reveal: true,
        still: (p, ink) => {
          for (const o of all) p.line(time, o.share, { color: ink.ink3, width: 0.8, alpha: 0.35 });
          p.line(time, all[worst].share, { color: ink.random, width: 2.5 });
          p.line(time, all[best].share, { color: ink.theory, width: 2.5 });
        },
        draw: (p, _, ink) => p.rule("y", 100, { color: ink.ink2, width: 1.25 }),
      }),
      chart({
        id: "results",
        label: "Results of the sixty buyers",
        height: 340,
        span: 6,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months" },
        y: { min: down || !up ? -reach : -0.12 * reach, max: up || !down ? reach : 0.12 * reach, label: "Result so far, in money of today" },
        margin: { left: 34 },
        reveal: true,
        still: (p, ink) => {
          for (const o of all) p.line(time, o.result, { color: ink.ink3, width: 0.8, alpha: 0.4 });
          p.line(time, all[worst].result, { color: ink.random, width: 2.75 });
          p.line(time, all[best].result, { color: ink.theory, width: 2.75 });
        },
        draw: (p, _, ink) => p.rule("y", 0, { color: ink.ink2, width: 1.25, dash: [] }),
      }),
    ];
  },
  readouts: ({ all, best, worst, mean }, _, t) => {
    const i = Math.round(t * STEPS);
    return [
      { label: "Average result so far", value: num(mean[i], 2) },
      { label: "Best buyer: share and result", value: `${num(all[best].share[i], 0)} and ${num(all[best].result[i], 2)}`, ink: "theory" },
      { label: "Last buyer: share and result", value: `${num(all[worst].share[i], 0)} and ${num(all[worst].result[i], 2)}`, ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Largest result" },
    { mark: "line", ink: "random", label: "Smallest result" },
    { mark: "line", ink: "ink", label: "The others" },
  ],
});

const FAN = 40;
const MARKS = 84;
const marks = range(0, 12, MARKS);
const which = scene<{ hedge: number; real: number; seed: number }, ReturnType<typeof owners>>({
  title: "Which volatility goes into the delta?",
  description:
    "Forty buyers paid for a volatility of 20%, and the share moves with 25%. Their results are drawn through the year. If they hedge with the 20% of the price, the lines rise without a fall, and they end at very different heights. If they hedge with the true 25%, the lines jump up and down on the way and all meet in one point at the end, at 1.89. If they hedge with a wrong 30%, the lines are rough and the ends are spread out as well. The average end is nearly the same in all three cases.",
  initial: { hedge: 20, real: 25, seed: 7 },
  seconds: 10,
  controls: [
    { slider: "hedge", label: "Volatility used for the delta", min: 14, max: 36, step: 1, text: (v) => `${v}%` },
    { slider: "real", label: "Volatility of the share (20% was paid)", min: 14, max: 32, step: 1, text: (v) => `${v}%` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      caption: "Forty buyers paid 20%, the share moves with 25%, and the delta is computed with **20%**, the volatility of the price. Each line only goes up. But where will it end? The dashed line is the difference between the two prices, 1.89.",
    },
    {
      from: 0,
      to: 1,
      params: { hedge: 25 },
      predict: {
        question: "Now the buyers know that the share moves with 25%, and compute the delta with 25%. The same shares as before. What changes?",
        options: ["The average gets larger, because they know more", "All end at the same value", "Nothing, because the option is the same"],
        answer: 1,
        reveal: "They hold the exact copy of an option that is worth 12.34, and they paid 10.45. The difference is theirs, whatever the share does.",
      },
      caption: "All lines meet in one point. The way there is rough: before expiry the option is marked at the 20% of the market, and the hedge does not fit that value.",
    },
    {
      from: 0,
      to: 1,
      params: { hedge: 30 },
      caption: "Somebody expects 30% and computes the delta with it. The share still moves with 25%. The ends are spread out again, and the way is rough too. **Over many buyers the average is the same.** With only forty it differs a little, by chance. The choice of the delta decides about the risk, and the price you paid decides about the average.",
    },
  ],
  time: { name: "Time", text: (t) => `month ${num(12 * t, 1)}` },
  world: ({ hedge, real, seed }) => owners(real / 100, "even", hedge / 100, FAN, seed, MARKS),
  panels: (all, { real }) => {
    const hi = Math.max(1, ...all.map((o) => Math.max(...o.result)));
    const lo = Math.min(-1, ...all.map((o) => Math.min(...o.result)));
    const goal = gap(real / 100);
    return [
      chart({
        id: "fan",
        label: "Results of forty buyers through the year",
        height: 350,
        span: 12,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months" },
        y: { min: 1.1 * lo, max: 1.08 * hi, label: "Result so far, option marked at 20%, in money of today" },
        margin: { left: 34 },
        reveal: true,
        still: (p, ink) => {
          for (const o of all) p.line(marks, o.result, { color: ink.random, width: 1.25, alpha: 0.6 });
        },
        draw: (p, _, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
          p.rule("y", goal, { color: ink.theory, width: 1.75, dash: [6, 5] });
        },
        over: (p, t, ink) => {
          if (t > 0.999) for (const o of all) p.dot(12, o.result[MARKS], ink.random, 3);
        },
      }),
    ];
  },
  readouts: (all, { real }, t) => {
    const now = all.map((o) => o.result[Math.round(t * MARKS)]);
    return [
      { label: "Average so far", value: num(now.reduce((s, x) => s + x, 0) / FAN, 2) },
      { label: "Lowest and highest", value: `${num(Math.min(...now), 2)} and ${num(Math.max(...now), 2)}`, ink: "random" },
      { label: "Price at the real volatility, less the price paid", value: num(gap(real / 100), 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "One buyer" },
    { mark: "dash", ink: "theory", label: "Difference of the two prices" },
  ],
});

export const scenes = { "sun-and-shade": sunshine, "same-volatility-other-result": same, "which-volatility-to-hedge-with": which };
