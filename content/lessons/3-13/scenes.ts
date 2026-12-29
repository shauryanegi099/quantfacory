import { chart, ease, histogram, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { normInv } from "@/lib/quant/normal";
import { BAD, correlation, draw, funds, limit, shareCurve, t4Inv, type Link } from "./maths";

const YEAR = 250;
const DAYS = 40 * YEAR;
const EDGE = normInv(BAD);

/** Two funds without any link on ordinary days, and with or without a storm that hits both. */
const nothing = scene<{ link: string; seed: number }, { x: Float64Array; y: Float64Array; both: Float64Array; days: Float64Array }>({
  title: "Two funds with nothing in common",
  description:
    "Each point is one day of two funds, over forty years of 250 trading days. Without a link the cloud is round, and the corner in which both funds have a terrible day stays empty for about forty years. With a common storm the rest of the cloud looks the same and its correlation is still zero, but the points of all terrible days lie together in the corner. On the right, the number of days that are terrible for both is counted.",
  initial: { link: "none", seed: 19 },
  seconds: 10,
  controls: [
    { choice: "link", label: "On the terrible days", options: [{ value: "none", label: "still no link" }, { value: "storm", label: "one storm hits both" }] },
    { seed: true, label: "New days" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Each of two funds has a terrible day on 1 of 100 trading days. Nothing links them. How long does it take, on average, until both have a terrible day on the same day? A year has 250 trading days.",
        min: 0,
        max: 100,
        step: 1,
        start: 2,
        truth: 40,
        format: (v) => `${num(v, 0)} years`,
        why: "One day in 100 × 100 = 10,000 is terrible for both. That is 40 years of trading.",
      },
      caption: "Watch the shaded corner. This is why people hold two funds: **if nothing links them**, the double disaster is a thing for the next generation.",
    },
    {
      from: 0,
      to: 1,
      params: { link: "storm", seed: 2 },
      predict: {
        question: "Now one storm hits both funds, on 1 day in 100. Each fund alone behaves exactly as before. Which of these will show the difference?",
        options: ["The volatility of each fund", "The correlation on all the other days", "Neither of the two"],
        answer: 2,
        reveal: "Both stay where they were. Only the terrible days have moved to the same dates.",
      },
      caption: "The middle of the cloud is the same. The corner has about a hundred points. **Disaster now comes two or three times a year** and not once in forty years.",
    },
    { from: 0, to: 1 / 40, params: { link: "storm", seed: 2 }, caption: "The first year alone. Three points out of 250 hold the whole message. Somebody who looks at one number for the cloud sees nothing unusual." },
  ],
  time: { name: "Time", text: (t) => (t * DAYS < 1.5 ? "1 day" : t * DAYS < 2 * YEAR ? `${num(Math.round(t * DAYS), 0)} days` : `${num((t * DAYS) / YEAR, 1)} years`) },
  world: ({ link, seed }) => {
    const { u, v } = funds(link === "storm", DAYS, seed);
    const both = new Float64Array(DAYS + 1);
    for (let i = 0; i < DAYS; i++) both[i + 1] = both[i] + (u[i] < BAD && v[i] < BAD ? 1 : 0);
    return { x: u.map(normInv), y: v.map(normInv), both, days: range(0, DAYS / YEAR, DAYS) };
  },
  panels: ({ x, y, both, days }, { link }) => {
    const top = link === "storm" ? 125 : 5;
    const upTo = (t: number) => Math.max(1, Math.round(t * DAYS));
    return [
      chart({
        id: "cloud",
        label: "Every day a point: the return of fund A and of fund B",
        height: 340,
        span: 6,
        x: { min: -4.4, max: 4.4, ticks: [-4, -2, 0, 2, 4], label: "Fund A, in standard deviations" },
        y: { min: -4.4, max: 4.4, ticks: [-4, -2, 0, 2, 4], label: "Fund B" },
        draw: (p, t, ink) => {
          const n = upTo(t);
          p.band([-4.4, EDGE], [-4.4, -4.4], [EDGE, EDGE], ink.drift, 0.18);
          const thin = n > 2000 ? 4 : 1;
          for (let i = 0; i < n; i++) {
            const deep = x[i] < EDGE && y[i] < EDGE;
            if (deep || i % thin === 0) p.dot(x[i], y[i], deep ? ink.drift : ink.random, deep ? 3 : 1.3);
          }
        },
        over: (p) => p.note("terrible for both", -4.4, EDGE, { dx: 5, dy: -7 }),
      }),
      chart({
        id: "count",
        label: "Number of days so far that were terrible for both funds",
        height: 340,
        span: 6,
        scrub: true,
        x: { min: 0, max: 40, label: "Years" },
        y: { min: 0, max: top, ticks: link === "storm" ? [0, 25, 50, 75, 100, 125] : [0, 1, 2, 3, 4, 5], label: "Days terrible for both, so far" },
        draw: (p, t, ink) => {
          p.line([0, 40], [0, 1], { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(days, both, { color: ink.drift, width: 2.5, count: upTo(t) + 1 });
        },
        over: (p, t, ink) => p.dot(days[upTo(t)], both[upTo(t)], ink.drift),
      }),
    ];
  },
  readouts: ({ x, y, both }, _, t) => {
    const n = Math.max(1, Math.round(t * DAYS));
    let a = 0;
    let b = 0;
    for (let i = 0; i < n; i++) {
      if (x[i] < EDGE) a++;
      if (y[i] < EDGE) b++;
    }
    return [
      { label: "Terrible days of A, of B", value: `${a}, ${b}`, ink: "random" },
      { label: "On the same day", value: num(both[n], 0), ink: "drift" },
      { label: "Correlation on the other days", value: n < 30 ? "not yet" : num(correlation(x, y, n, (i) => x[i] < EDGE || y[i] < EDGE), 2), ink: "random" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "A day" },
    { mark: "dot", ink: "drift", label: "Terrible for both" },
    { mark: "line", ink: "theory", label: "Expected without a link" },
  ],
});

const POINTS = 1600;
/** Where a rank u stands on the axis from 0 to 1, for three distributions. */
const PLACE: Record<string, (u: number) => number> = {
  bell: (u) => (normInv(u) + 4) / 8,
  waits: (u) => -Math.log(1 - u) / 8,
  heavy: (u) => (t4Inv(u) + 10) / 20,
};
const inside = (v: number) => Math.min(Math.max(v, 0.002), 0.998);

/** From two returns to their ranks. */
const squeeze = scene<{ link: string; margin: string; rho: number; seed: number }, { a: Float64Array; b: Float64Array; u: Float64Array; v: Float64Array; share: number }>({
  title: "Squeeze the bells flat",
  description:
    "A cloud of points for two quantities is slowly squeezed until each quantity is spread evenly between zero and one. The histogram on the right flattens from a heap into a level line. The pattern that is left in the square is the link, called the copula. If the bells are replaced by waiting times or by heavy tails, the cloud at the start looks different, and the square at the end is the same. If the link is changed from normal to Student t, the square gets more points in its corners.",
  initial: { link: "normal", margin: "bell", rho: 0.6, seed: 114 },
  seconds: 6,
  controls: [
    { choice: "margin", label: "Each quantity alone", options: [{ value: "bell", label: "a bell" }, { value: "waits", label: "a waiting time" }, { value: "heavy", label: "heavy tails" }] },
    { choice: "link", label: "Link", options: [{ value: "normal", label: "normal" }, { value: "t", label: "Student t, 4 degrees of freedom" }] },
    { slider: "rho", label: "Correlation of the link", min: -0.9, max: 0.9, step: 0.1, text: (v) => num(v, 1) },
    { seed: true, label: "New points" },
  ],
  steps: [
    { from: 0, to: 1, caption: "Every value moves to its rank: the lowest to 0, the middle to one half, the highest to 1. Now both quantities are spread evenly, and nothing is left of the two bells. **The pattern in the square is the link alone.**" },
    {
      from: 0,
      to: 1,
      params: { margin: "waits" },
      predict: {
        question: "The same link, but the two quantities are now waiting times. The cloud looks completely different. What will the square show?",
        options: ["A crowd in one corner", "No pattern at all", "The same picture as before, point for point"],
        answer: 2,
        reveal: "A waiting time and a bell with the same rank land on the same place. Ranks do not care how the values were spread.",
      },
      caption: "At the start the correlation was 0.54, and with the bells it was 0.60. In the square both end at 0.58, and the crowd in the corner is the same.",
    },
    { from: 0, to: 1, params: { link: "t" }, caption: "Two bells again, with the same correlation in the link, but another link. Look at the corner at the lower left: when the first is in its lowest 5%, the second is there in 41% of cases and not in 31%. A few points also sit in the two other corners, where one is very low and the other very high." },
  ],
  time: { name: "Squeezed", text: (t) => pct(t, 0) },
  world: ({ link, margin, rho, seed }) => {
    const { u, v } = draw(link as Link, rho, POINTS, seed);
    let bad = 0;
    let both = 0;
    for (let i = 0; i < POINTS; i++) {
      if (u[i] < 0.05) {
        bad++;
        if (v[i] < 0.05) both++;
      }
    }
    const place = (w: number) => inside(PLACE[margin](w));
    return { a: u.map(place), b: v.map(place), u, v, share: bad ? both / bad : 0 };
  },
  panels: ({ a, b, u, v }) => {
    const at = (from: Float64Array, to: Float64Array, t: number) => {
      const s = ease(t);
      return from.map((w, i) => (1 - s) * w + s * to[i]);
    };
    return [
      chart({
        id: "square",
        label: "The two quantities, on their way from values to ranks",
        height: 380,
        span: 6,
        x: { min: 0, max: 1, ticks: [], label: "First quantity, low to high" },
        y: { min: 0, max: 1, ticks: [], label: "Second quantity" },
        draw: (p, t, ink) => {
          const x = at(a, u, t);
          const y = at(b, v, t);
          for (let i = 0; i < POINTS; i++) {
            const deep = u[i] < 0.05 && v[i] < 0.05;
            p.dot(x[i], y[i], deep ? ink.drift : ink.random, deep ? 3 : 1.6);
          }
        },
      }),
      chart({
        id: "alone",
        label: "The first quantity alone",
        height: 380,
        span: 6,
        x: { min: 0, max: 1, ticks: [], label: "First quantity, low to high" },
        y: { min: 0, max: 5.2, ticks: [], label: "How many points" },
        draw: (p, t, ink) => {
          const { left, width, density } = histogram(at(a, u, t), 0, 1, 25);
          p.bars(left, width, density.map((d) => Math.min(d, 5.2)), ink.random, { alpha: 0.7 });
          p.line([0, 1], [1, 1], { color: ink.theory, width: 2, dash: [6, 4] });
        },
      }),
    ];
  },
  readouts: ({ a, b, u, v, share }, _, t) => {
    const s = ease(t);
    const mix = (from: Float64Array, to: Float64Array) => from.map((w, i) => (1 - s) * w + s * to[i]);
    return [
      { label: "Correlation of the points you see", value: num(correlation(mix(a, u), mix(b, v)), 2), ink: "random" },
      { label: "First in its lowest 5%: second too", value: pct(share, 0), ink: "drift" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "A pair" },
    { mark: "dot", ink: "drift", label: "Both in their lowest 5%" },
    { mark: "line", ink: "theory", label: "Spread evenly" },
  ],
});

const LONG = 40_000;
const rare = (k: number) => (k < 0.02 ? "every day" : `1 in ${num(10 ** k, 0)}`);

/** The share of A's bad days on which B is bad as well, for rarer and rarer days. */
const corner = scene<{ link: string; rho: number; seed: number }, { x: Float64Array; y: Float64Array; ks: Float64Array; exact: Float64Array; seen: Float64Array; far: number }>({
  title: "Into the corner",
  description:
    "On the left, days on which fund A is in its worst tenth are drawn on a scale of powers of ten, and a box shrinks towards days that come once in ten, a hundred, a thousand and ten thousand. On the right, a line shows how often fund B is in the box when fund A is. With a normal link and a correlation of one half the line falls from a third towards zero. With a Student t link it levels off at one quarter. With a Student t link and a correlation of zero it levels off near 8 percent.",
  initial: { link: "normal", rho: 0.5, seed: 79 },
  seconds: 9,
  controls: [
    { choice: "link", label: "Link", options: [{ value: "normal", label: "normal" }, { value: "t", label: "Student t, 4 degrees of freedom" }] },
    { slider: "rho", label: "Correlation of the link", min: -0.5, max: 0.9, step: 0.1, text: (v) => num(v, 1) },
    { seed: true, label: "New days" },
  ],
  steps: [
    {
      from: 0,
      to: 2 / 3,
      guess: {
        question: "Two funds have a correlation of 0.5 and a normal link. Fund A has a day as bad as 1 in 1,000. How likely is it that fund B has a day that bad for itself?",
        min: 0,
        max: 60,
        step: 0.5,
        start: 40,
        truth: 5.4,
        format: (v) => `${num(v, 1)}%`,
        why: "On ordinary bad days the two fall together often: for the worst tenth it is 32%. But with a normal link the worst days separate, the rarer the more.",
      },
      caption: "The box shrinks towards rarer days, and the line falls. **With a normal link, two disasters avoid each other in the end**, even at a correlation of 0.5.",
    },
    { from: 0, to: 2 / 3, params: { link: "t" }, caption: "The same two funds, the same correlation, a Student t link. In the same place the chance is now 26%, **five times as high**. No report with volatilities and a correlation would show it." },
    {
      from: 0,
      to: 1,
      params: { link: "t", rho: 0 },
      predict: {
        question: "Keep the Student t link and set the correlation to 0. What happens to the chance for the very rarest days?",
        options: ["It falls to 0, as without a link", "It levels off at about 8%", "It stays at 26%"],
        answer: 1,
        reveal: "On a wild day both funds move far, each in a direction of its own. In about one of four such cases both fall. Correlation 0 is not the same as no link.",
      },
      caption: "Without a link the line would reach 0.01% at the right edge. Here it is 770 times higher, at a correlation of exactly 0.",
    },
  ],
  time: { name: "Days as bad as", text: (t) => rare(1 + 3 * t) },
  world: ({ link, rho, seed }) => {
    const { u, v } = draw(link as Link, rho, LONG, seed);
    const pick = Array.from(u.keys()).filter((i) => u[i] < 0.1);
    const x = Float64Array.from(pick, (i) => -Math.log10(u[i]));
    const y = Float64Array.from(pick, (i) => -Math.log10(v[i]));
    const ks = range(1, 4, 90);
    const seen = ks.map((k) => {
      let a = 0;
      let b = 0;
      for (let i = 0; i < x.length; i++) if (x[i] >= k) {
        a++;
        if (y[i] >= k) b++;
      }
      return a >= 20 ? b / a : NaN;
    });
    return { x, y, ks, exact: shareCurve(link as Link, rho, ks.map((k) => -k)), seen, far: limit(link as Link, rho) };
  },
  panels: ({ x, y, ks, exact, seen, far }) => {
    const top = Math.max(0.3, exact[0]) * 1.15;
    const ticks = [1, 2, 3, 4];
    const last = seen.findIndex((s) => Number.isNaN(s));
    return [
      chart({
        id: "bad",
        label: "Days on which fund A is in its worst tenth, on a scale of powers of ten",
        height: 350,
        span: 6,
        x: { min: 1, max: 4.6, ticks, label: "Fund A: how rare is its day?", format: rare },
        y: { min: 0, max: 4.6, ticks: [0, ...ticks], label: "Fund B: how rare is its day?", format: rare },
        margin: { left: 74 },
        draw: (p, t, ink) => {
          const k = 1 + 3 * t;
          p.band([k, 4.6], [k, k], [4.6, 4.6], ink.drift, 0.16);
          for (let i = 0; i < x.length; i++) {
            const a = x[i] >= k;
            const both = a && y[i] >= k;
            p.dot(x[i], y[i], both ? ink.drift : a ? ink.random : ink.ink3, both ? 3 : a ? 1.9 : 1);
          }
        },
      }),
      chart({
        id: "share",
        label: "Chance that B is in the box when A is",
        height: 350,
        span: 6,
        scrub: true,
        x: { min: 1, max: 4, ticks, label: "Days as bad as", format: rare },
        y: { min: 0, max: top, label: "If A is that bad, B is too", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const n = Math.round(t * 90) + 1;
          if (far > 0) p.rule("y", far, { color: ink.ink2, width: 1.5, dash: [2, 4] });
          p.line(ks, exact, { color: ink.theory, width: 2.5, count: n });
          p.line(ks, seen, { color: ink.random, width: 2, count: Math.min(n, last < 0 ? n : last) });
        },
        over: (p, t, ink) => {
          const n = Math.round(t * 90);
          p.dot(ks[n], exact[n], ink.theory);
          if (far > 0) p.note("limit", 4, far, { dx: -4, dy: 14, align: "right" });
        },
      }),
    ];
  },
  readouts: ({ x, y, exact }, _, t) => {
    const k = 1 + 3 * t;
    let a = 0;
    let b = 0;
    for (let i = 0; i < x.length; i++) if (x[i] >= k) {
      a++;
      if (y[i] >= k) b++;
    }
    return [
      { label: "In 160 years, A that bad", value: `${num(a, 0)} days`, ink: "random" },
      { label: "B too", value: `${num(b, 0)} days`, ink: "drift" },
      { label: "Exact chance", value: pct(exact[Math.round(t * 90)], 1), ink: "theory" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "A that bad, and the share counted" },
    { mark: "dot", ink: "drift", label: "Both that bad" },
    { mark: "line", ink: "theory", label: "Exact chance" },
  ],
});

export const scenes = { "nothing-in-common": nothing, "squeeze-the-bells-flat": squeeze, "into-the-corner": corner };
