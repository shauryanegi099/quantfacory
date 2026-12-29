import { chart, ease, phase, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { DAYS, GRID, type MarketName, readAt, RULERS, runDown, type Smile, smileOf, three, unchanged, volAt } from "./maths";

const EXPIRIES = [7, 30, 91];
const COLORS = ["random", "drift", "theory"] as const;

/** Which ruler is on, and how far the points are on the way to the next. */
function ruler(t: number) {
  const u = Math.min(3 * t, 3);
  const i = Math.min(2, Math.floor(u + 1e-9));
  return { i, f: ease(phase(u - i, 0.12, 0.88)) };
}
const nowRuler = (t: number) => {
  const { i, f } = ruler(t);
  return RULERS[f > 0.5 ? i + 1 : i];
};

const fourRulers = scene<{ market: MarketName; below: number }, Smile[]>({
  title: "One market, four rulers",
  description:
    "Three smiles of the same market, for expiries in 7, 30 and 91 days. The heights of the points never change, only the horizontal axis does. In strikes the three curves lie beside each other. Measured in percent of the forward they fall nearly onto one line. Measured in typical moves the short one becomes the flattest. On the axis of delta all three stretch from one side to the other. A marked option 3% below the forward moves from half a typical move to one and a half as the expiry gets shorter.",
  initial: { market: "random", below: 3 },
  seconds: 13,
  controls: [
    {
      choice: "market",
      label: "The market",
      options: [
        { value: "random", label: "volatility is random" },
        { value: "jumps", label: "the price can jump" },
        { value: "moves", label: "only typical moves count" },
      ],
    },
    { slider: "below", label: "Marked option", min: 1, max: 4, step: 0.5, text: (v) => `${num(v, 1)}% below` },
  ],
  steps: [
    {
      from: 0,
      to: 1 / 3,
      guess: {
        question: "An option 3% below the forward has 91 days left. Until then the index typically moves by 6.6%, so the strike is 0.46 typical moves away. How many typical moves away is a strike 3% below with 7 days left?",
        min: 0,
        max: 4,
        step: 0.02,
        start: 0.46,
        truth: 1.58,
        format: (v) => `${num(v, 2)} moves`,
        why: "In 7 days the index typically moves by 1.9% only. The same 3% is now a long way.",
      },
      caption: "First in strikes: each smile sits around its own forward. Then the points slide to **percent of the forward**, and the three fall nearly onto one line. On this ruler they are equally steep.",
    },
    { from: 1 / 3, to: 2 / 3, caption: "The heights stay, the distance is now counted in **typical moves**. The 7-day smile is stretched and looks flat. The 91-day smile looks steep. No price has changed." },
    { from: 2 / 3, to: 1, caption: "On the ruler of **delta** every smile runs from 1 to 0. This is how dealers quote: a strike is named by its delta, whatever the expiry." },
    { from: 0, to: 2 / 3, params: { market: "moves" }, caption: "Another market. Here the three curves are **one** curve in typical moves, and disagreed in percent. **Which ruler makes smiles agree is a property of the market.** It is something to find out." },
  ],
  time: { name: "Ruler", text: (t) => nowRuler(t).name },
  world: ({ market, below }) =>
    EXPIRIES.map((d) => {
      const s = smileOf(market, d);
      const k = Math.log(1 - below / 100);
      return below === 3 ? s : { ...s, mark: { k, vol: volAt(market, k, d) } };
    }),
  panels: (smiles) => [
    chart({
      id: "smiles",
      label: "Implied volatility of three expiries, on an axis that changes",
      height: 360,
      span: 12,
      x: { min: 0, max: 1, ticks: [], label: "" },
      y: { min: 0.1, max: 0.2, ticks: [0.1, 0.12, 0.14, 0.16, 0.18, 0.2], label: "Implied volatility", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        const { i, f } = ruler(t);
        const place = (s: Smile, k: number, vol: number) => {
          const [a, b] = [RULERS[i], RULERS[i + 1]].map((r) => (r.at(s, k, vol) - r.min) / (r.max - r.min));
          return a + f * (b - a);
        };
        smiles.forEach((s, j) => {
          const xs = s.k.map((k, n) => place(s, k, s.vol[n]));
          p.line(xs, s.vol, { color: ink[COLORS[j]], width: 2.5 });
          xs.forEach((x, n) => p.dot(x, s.vol[n], ink[COLORS[j]], 2.5));
        });
      },
      over: (p, t, ink) => {
        const { i, f } = ruler(t);
        const { ctx } = p.p;
        for (const [r, alpha] of [[RULERS[i], 1 - 2 * f], [RULERS[i + 1], 2 * f - 1]] as const) {
          if (alpha <= 0) continue;
          ctx.save();
          ctx.globalAlpha = alpha;
          for (const [v, text] of r.ticks) p.text(text, p.x((v - r.min) / (r.max - r.min)), p.box.bottom + 16, { align: "center", color: ink.ink3, weight: 500 });
          p.text(r.axis, p.box.right, p.box.top + 14, { align: "right", color: ink.ink2 });
          ctx.restore();
        }
        smiles.forEach((s, j) => {
          const [a, b] = [RULERS[i], RULERS[i + 1]].map((r) => (r.at(s, s.mark.k, s.mark.vol) - r.min) / (r.max - r.min));
          const x = Math.min(Math.max(a + f * (b - a), 0), 1);
          p.dot(x, s.mark.vol, ink.ink, 7);
          p.dot(x, s.mark.vol, ink[COLORS[j]], 5);
        });
      },
    }),
  ],
  readouts: (smiles, { market, below }) =>
    smiles.map((s, j) => ({
      label: `${s.days} days: ${num(below, 1)}% is ${num(Math.abs(s.mark.k) / s.step, 2)} moves. Skew over two moves`,
      value: `${num(three(market, s.days).skew, 1)} points`,
      ink: COLORS[j],
    })),
  legend: [
    { mark: "line", ink: "random", label: "7 days" },
    { mark: "line", ink: "drift", label: "30 days" },
    { mark: "line", ink: "theory", label: "91 days" },
    { mark: "dot", ink: "ink", label: "The marked option" },
  ],
});

const LONG = 91;
const SHORT = 5;
const daysAt = (t: number) => Math.exp(Math.log(LONG) + t * (Math.log(SHORT) - Math.log(LONG)));
const track = DAYS.toReversed();
const timeOf = (days: number) => (Math.log(LONG) - Math.log(days)) / (Math.log(LONG) - Math.log(SHORT));
const dayAt = (days: number) => timeOf(days);

const twoCauses = scene<{ below: number }, { wing: Record<"random" | "jumps", number[]> }>({
  title: "Two causes, one approaching expiry",
  description:
    "Two made-up markets have nearly the same smile three months before expiry. In one the volatility is random, in the other the price can jump. The calendar runs from 91 days down to 5. On the left, the smile of the jump market bends up steeply at both ends, and the smile of the random-volatility market hardly changes. On the right, a line for each market shows how many points a strike below the forward costs more than the one at the forward. One line rises from 0.6 to above 11, the other stays near 3.",
  initial: { below: 6 },
  seconds: 12,
  controls: [{ slider: "below", label: "Strike below the forward", min: 2, max: 7.5, step: 0.5, text: (v) => `${num(v, 1)}%` }],
  steps: [
    {
      from: 0,
      to: timeOf(30),
      predict: {
        question: "In which market will a strike 6% below the forward gain most volatility, compared with the strike at the forward, as expiry comes closer?",
        options: ["Where the volatility is random", "Where the price can jump", "The same in both"],
        answer: 1,
        reveal: "A jump needs no time. A path without jumps does, and it runs out of it.",
      },
      caption: "Three months to one month. In the market with random volatility the strike 6% below stays about 3 points above the middle. In the market with jumps it climbs from 0.6 to 2.",
    },
    { from: timeOf(30), to: timeOf(7), caption: "One month to one week. The jump market goes from 2 to **9 points**, the other from 3.2 to 3.3. The far strikes now cost what a jump costs, and a jump can come on any day." },
    { from: timeOf(7), to: 1, caption: "In the last days the picture goes on: one side grows and has no limit, the other settles. This is a statement about **these two models**, at a **fixed percentage** below the forward." },
  ],
  time: { name: "Days left", text: (t) => num(daysAt(t), 0) },
  world: ({ below }) => {
    const k = Math.log(1 - below / 100);
    const wing = (m: "random" | "jumps") => track.map((d) => 100 * (readAt(runDown(m, d), k) - volAt(m, 0, d)));
    return { wing: { random: wing("random"), jumps: wing("jumps") } };
  },
  panels: ({ wing }, { below }) => {
    const k = Math.log(1 - below / 100);
    return [
      chart({
        id: "smile",
        label: "The two smiles with the days that are left",
        height: 330,
        span: 6,
        x: { min: -0.08, max: 0.05, ticks: [-0.08, -0.06, -0.04, -0.02, 0, 0.02, 0.04], label: "log(K/F)", format: (v) => num(v, 2) },
        y: { min: 0.1, max: 0.3, label: "Implied volatility", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          p.line(GRID, runDown("random", daysAt(t)), { color: ink.drift, width: 2.75 });
          p.line(GRID, runDown("jumps", daysAt(t)), { color: ink.random, width: 2.75 });
          p.rule("x", k, { color: ink.ink3 });
        },
        over: (p, t, ink) => {
          p.dot(k, readAt(runDown("random", daysAt(t)), k), ink.drift, 5);
          p.dot(k, readAt(runDown("jumps", daysAt(t)), k), ink.random, 5);
        },
      }),
      chart({
        id: "wing",
        label: "Extra volatility below the forward, against the days left",
        height: 330,
        span: 6,
        scrub: true,
        x: { min: 0, max: 1, ticks: [91, 30, 14, 7, 5].map(dayAt), label: "Days left", format: (v) => num(daysAt(v), 0) },
        y: { min: 0, max: Math.max(6, 1.08 * wing.jumps[wing.jumps.length - 1]), label: "Above the middle, points" },
        draw: (p, t, ink) => {
          const xs = track.map(dayAt);
          p.clip(
            () => {
              p.line(xs, wing.random, { color: ink.drift, width: 2.5 });
              p.line(xs, wing.jumps, { color: ink.random, width: 2.5 });
            },
            p.x(t),
          );
        },
        over: (p, t, ink) => {
          const at = (m: "random" | "jumps") => 100 * (readAt(runDown(m, daysAt(t)), k) - readAt(runDown(m, daysAt(t)), 0));
          p.dot(t, at("random"), ink.drift, 5);
          p.dot(t, at("jumps"), ink.random, 5);
        },
      }),
    ];
  },
  readouts: (_, { below }, t) => {
    const k = Math.log(1 - below / 100);
    const at = (m: "random" | "jumps") => 100 * (readAt(runDown(m, daysAt(t)), k) - readAt(runDown(m, daysAt(t)), 0));
    return [
      { label: "Days left", value: num(daysAt(t), 0) },
      { label: "Random volatility", value: `${num(at("random"), 1)} points`, ink: "drift" },
      { label: "Jumps", value: `${num(at("jumps"), 1)} points`, ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Volatility is random, no jumps" },
    { mark: "line", ink: "random", label: "The price can jump, constant volatility" },
  ],
});

const MONTHS = 5;
const LENGTH = 30 * MONTHS;

const sawtooth = scene<{ market: "random" | "jumps"; fixed: boolean }, ReturnType<typeof unchanged>>({
  title: "Nothing happened here",
  description:
    "A market in which nothing changes for five months. Options expire every 30 days. On the left, the skew is drawn against the days to expiry, and the expiries on offer slide along this fixed curve to the left as days pass. On the right, the skew of the nearest expiry against the calendar is a sawtooth: it falls every month and jumps back when the next expiry takes over. The skew for a fixed 30 days, made from two expiries, stays almost flat.",
  initial: { market: "random", fixed: true },
  seconds: 13,
  controls: [
    {
      choice: "market",
      label: "The market",
      options: [
        { value: "random", label: "volatility is random" },
        { value: "jumps", label: "the price can jump" },
      ],
    },
    { toggle: "fixed", label: "Show the fixed 30 days" },
  ],
  steps: [
    {
      from: 0,
      to: 29.5 / LENGTH,
      params: { fixed: false },
      predict: {
        question: "For five months nothing changes in this market. Every day you note the skew of the nearest expiry, over two typical moves. What will your chart show?",
        options: ["A flat line", "A line that falls every month and jumps back", "A line that rises slowly"],
        answer: 1,
        reveal: "The market stands still, but your option gets older every day.",
      },
      caption: "The first month. The nearest expiry slides to the left along a curve that does not move. Its skew falls from 4 points to below 1.",
    },
    { from: 29.5 / LENGTH, to: 1, params: { fixed: false }, caption: "Then the next expiry takes over, and the skew is back at 4 within a day. Who reads this chart as news sees five crises and five recoveries. **There were none.**" },
    { from: 0, to: 1, params: { fixed: true }, caption: "The blue line asks for the skew at **30 days**, every day. It is made from the expiry before and the one after. It is not quite flat, because the two have slightly different smiles, but the sawtooth is gone." },
  ],
  time: { name: "Day", text: (t) => num(t * (LENGTH - 1), 0) },
  world: ({ market }) => unchanged(market),
  panels: (month, { market, fixed }) => {
    const top = market === "random" ? 5.6 : 2;
    const curve = market === "random" ? CURVES.random : CURVES.jumps;
    const day = (t: number) => t * (LENGTH - 1);
    const days = Array.from({ length: LENGTH }, (_, i) => i);
    return [
      chart({
        id: "ladder",
        label: "Skew against the days to expiry, with the expiries on offer",
        height: 320,
        span: 5,
        x: { min: 0, max: 95, ticks: [0, 30, 60, 90], label: "Days to expiry" },
        y: { min: 0, max: top, label: "Skew, points" },
        draw: (p, t, ink) => {
          p.line(curve.days, curve.skew, { color: ink.ink, width: 2, alpha: 0.6 });
          if (fixed) p.rule("x", 30, { color: ink.drift });
        },
        over: (p, t, ink) => {
          const left = 30 - (day(t) % 30);
          for (let n = 0; n < 4; n++) {
            const d = left + 30 * n;
            if (d > 95) break;
            const y = curveAt(curve, d);
            p.dot(d, y, n === 0 ? ink.random : ink.ink3, n === 0 ? 6 : 4.5);
          }
          if (fixed) p.dot(30, month[Math.min(29, Math.floor(day(t) % 30))].fixed, ink.drift, 6);
        },
      }),
      chart({
        id: "diary",
        label: "The skew noted every day",
        height: 320,
        span: 7,
        scrub: true,
        x: { min: 0, max: LENGTH, ticks: [0, 30, 60, 90, 120, 150], label: "Day" },
        y: { min: 0, max: top, label: "Skew, points" },
        draw: (p, t, ink) => {
          const count = Math.floor(day(t)) + 1;
          p.line(days, days.map((d) => month[d % 30].nearest), { color: ink.random, width: 2.25, count });
          if (fixed) p.line(days, days.map((d) => month[d % 30].fixed), { color: ink.drift, width: 2.75, count });
        },
        over: (p, t, ink) => {
          const d = Math.floor(day(t));
          p.dot(d, month[d % 30].nearest, ink.random, 5);
          if (fixed) p.dot(d, month[d % 30].fixed, ink.drift, 5);
        },
      }),
    ];
  },
  readouts: (month, { fixed }, t) => {
    const m = month[Math.floor(t * (LENGTH - 1)) % 30];
    return [
      { label: "Nearest expiry", value: m.left === 1 ? "1 day left" : `${m.left} days left` },
      { label: "Its skew", value: `${num(m.nearest, 2)} points`, ink: "random" },
      { label: "Skew at 30 days", value: fixed ? `${num(m.fixed, 2)} points` : "not shown", ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "ink", label: "The market: skew for every expiry" },
    { mark: "dot", ink: "random", label: "Nearest expiry" },
    { mark: "dot", ink: "drift", label: "Fixed 30 days" },
  ],
});

interface Curve {
  days: number[];
  skew: number[];
}
const LADDER = [1, 2, 4, 7, 10, 14, 19, 24, 30, 37, 45, 55, 65, 80, 95];
const CURVES = {} as Record<"random" | "jumps", Curve>;
for (const m of ["random", "jumps"] as const) {
  let kept: Curve | undefined;
  Object.defineProperty(CURVES, m, { get: () => (kept ??= { days: LADDER, skew: LADDER.map((d) => three(m, d).skew) }) });
}
function curveAt(c: Curve, d: number): number {
  let i = 1;
  while (i < c.days.length - 1 && c.days[i] < d) i++;
  return c.skew[i - 1] + ((d - c.days[i - 1]) / (c.days[i] - c.days[i - 1])) * (c.skew[i] - c.skew[i - 1]);
}

export const scenes = { "one-market-four-rulers": fourRulers, "jumps-or-random-volatility": twoCauses, "nothing-happened-here": sawtooth };

