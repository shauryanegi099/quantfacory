import { drawSurface } from "@/lib/engine/surface";
import { chart, ease, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { allFits, audit, CALM, EARLY, F, g, lateTotal, MISS, QUOTES, type Slice, STRIKES, total, unitCall, volAt } from "./maths";

const OUT = -0.3;
const RIGHT = 0.1;
const VIEW = Array.from(range(OUT, RIGHT, 100));
const span = (fits: Slice[], k: number) => {
  const v = fits.map((p) => volAt(p, k));
  return [Math.min(...v), Math.max(...v)];
};

/** All curves of one family that pass every quote. What do they say where there is no quote? */
const fan = scene<{ only: boolean; extra: boolean }, { fits: Slice[]; harmless: boolean[]; ks: number[]; vols: number[] }>({
  title: "All of these curves fit",
  description:
    "Eight quotes lie on a smile between a log-moneyness of −10% and +4%. More than a hundred curves pass through all of them, so close together that they look like one line. Then the picture opens to the left, where there are no quotes, and the bundle spreads into a wide fan. Curves that would give away free money are orange, the others blue. The blue ones stay close together in the lower part of the fan. With one more quote at −15%, the orange curves disappear and the fan is nearly closed.",
  initial: { only: false, extra: false },
  seconds: 8,
  controls: [
    { toggle: "only", label: "Leave out the curves that give away free money" },
    { toggle: "extra", label: "One more quote, at −15%" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Eight quotes, the lowest at −10%. On our search grid, 171 curves of one family pass within 0.2 points of all of them. How many points lie between the lowest and the highest curve at −30%?",
        min: 0,
        max: 50,
        step: 0.1,
        start: 2,
        truth: 23.3,
        format: (v) => `${num(v, 1)} points`,
        why: "At −30% the curves say anything from 44% to 67%. The quotes do not reach that far, and the family is flexible enough to do what it likes there.",
      },
      caption: "Between the quotes the curves are one line. Outside they part. All of them have the same right to be called **the fit**.",
    },
    { from: 0, to: 1, params: { only: true }, caption: "Now without the curves on which somebody could make free money. 44 of 171 are left, and at −30% they lie between 44% and 53%. The rule against free money knows something about places **without** quotes." },
    { from: 0, to: 1, params: { extra: true }, caption: "One more quote at −15% does more than any rule. 22 curves pass all nine quotes, all of them harmless, and at −30% only 3 points lie between them." },
  ],
  time: { name: "Shown down to", text: (t) => pct(STRIKES[0] + (OUT - STRIKES[0]) * ease(t), 0) },
  world: ({ only, extra }) => {
    const ks = extra ? [-0.15, ...STRIKES] : STRIKES;
    const vols = extra ? [0.315, ...QUOTES] : QUOTES;
    const fits = allFits(ks, vols, MISS);
    const flags = fits.map((p) => audit(p).least >= 0);
    const keep = fits.filter((_, i) => !only || flags[i]);
    return { fits: keep, harmless: flags.filter((f) => !only || f), ks, vols };
  },
  panels: ({ fits, harmless, ks, vols }) => [
    chart({
      id: "fan",
      label: "Implied volatility against log-moneyness: quotes, and all curves that pass them",
      height: 380,
      span: 8,
      x: { min: OUT, max: RIGHT, label: "Log-moneyness", format: (v) => pct(v, 0) },
      y: { min: 0, max: 0.8, label: "Implied volatility", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        const left = STRIKES[0] + (OUT - STRIKES[0]) * ease(t);
        const xs = [left, ...VIEW.filter((k) => k > left)];
        for (const kind of [false, true]) fits.forEach((f, i) => harmless[i] === kind && p.line(xs, xs.map((k) => volAt(f, k)), { color: kind ? ink.drift : ink.random, width: 1.25, alpha: kind ? 0.6 : 0.4 }));
      },
      over: (p, _, ink) => ks.forEach((k, i) => p.dot(k, vols[i], ink.ink, 4)),
    }),
    chart({
      id: "numbers",
      label: "Two of the five numbers of each curve",
      height: 380,
      span: 4,
      x: { min: 0, max: 0.36, label: "Roundness s" },
      y: { min: 0, max: 0.22, label: "Opening b", format: (v) => num(v, 2) },
      draw: () => {},
      over: (p, _, ink) => {
        for (const kind of [false, true]) fits.forEach((f, i) => harmless[i] === kind && p.dot(f.s, f.b, kind ? ink.drift : ink.random, 3.5));
      },
    }),
  ],
  readouts: ({ fits, harmless }, _, t) => {
    const left = STRIKES[0] + (OUT - STRIKES[0]) * ease(t);
    const [low, high] = span(fits, left);
    return [
      { label: "Curves that pass all quotes", value: int(fits.length) },
      { label: "Harmless curves", value: int(harmless.filter(Boolean).length), ink: "drift" },
      { label: `Volatility at ${pct(left, 0)}`, value: `${pct(low, 1)} to ${pct(high, 1)}`, ink: "random" },
      { label: "Opening b", value: `${num(Math.min(...fits.map((f) => f.b)), 2)} to ${num(Math.max(...fits.map((f) => f.b)), 2)}` },
    ];
  },
  legend: [
    { mark: "dot", ink: "ink", label: "Quotes" },
    { mark: "line", ink: "random", label: "Fits the quotes, gives away free money" },
    { mark: "line", ink: "drift", label: "Fits the quotes, harmless" },
  ],
});

type Key = keyof Slice;
const SWEEPS: Record<Key, readonly [from: number, to: number, name: string, digits: number]> = {
  b: [0.04, 0.1, "Opening b", 3],
  rho: [-0.8, 0.8, "Tilt ρ", 2],
  m: [-0.04, -0.1, "Place m", 3],
  s: [0.12, 0.035, "Roundness s", 3],
  a: [0.0008, -0.0012, "Height a", 4],
};
const at = (which: string, t: number): Slice => {
  const [from, to] = SWEEPS[which as Key];
  return { ...CALM, [which]: from + (to - from) * t };
};
const WIDE = Array.from(range(-0.25, 0.15, 160));

/** One of the five numbers moves. The curve answers, and so does the test line. */
const five = scene<{ which: string }, Slice[]>({
  title: "Five numbers and a test line",
  description:
    "On the left, a curve of total variance, shaped like a rounded and tilted V. One of its five numbers changes at a time: the V opens, tilts, slides to the side, gets a sharper corner, or sinks. Pale copies show where it came from. On the right, the test line that belongs to the curve. Where the curve bends, the line has a hill that reaches over the top of the picture, and beside the hill it has a hollow. If the V opens wide, slides away from the middle, gets sharp or sinks, the hollow falls below zero and is filled with orange. When the curve only tilts, the hollow gets shallower.",
  initial: { which: "b" },
  seconds: 7,
  controls: [{ choice: "which", label: "Which number changes?", options: (Object.keys(SWEEPS) as Key[]).map((k) => ({ value: k, label: SWEEPS[k][2] })) }],
  steps: [
    { from: 0, to: 1, caption: "$b$ **opens** the V: both arms get steeper. The test line sinks on the left, and from $b = 0.061$ on it is below zero. Steep arms cost." },
    { from: 0, to: 1, params: { which: "rho" }, caption: "$\\rho$ **tilts** the V. At $-0.8$ the left arm is steep and the right one nearly flat, as for an index. At $+0.8$ it is the other way round. The bend stays where it is." },
    {
      from: 0,
      to: 1,
      params: { which: "m" },
      predict: {
        question: "$m$ slides the curve to the left. Its shape does not change at all. What does the test line do?",
        options: ["It slides along and keeps its shape", "It falls below zero", "It rises"],
        answer: 1,
        reveal: "The same shape can be harmless in one place and harmful in another.",
      },
      caption: "$m$ **moves** the V. The rule against free money knows where the forward is. Far to the left the curve is steep and has no bend to make up for it.",
    },
    { from: 0, to: 1, params: { which: "s" }, caption: "$s$ **rounds** the corner. A large $s$ is a wide bowl. With a small $s$ all of the bend is in one place: a hill in the test line, and a deep hollow beside it." },
    { from: 0, to: 1, params: { which: "a" }, caption: "$a$ **lifts or lowers** everything by the same amount. The slopes stay the same, but the curve they belong to is lower, and that alone is enough to break the rule." },
  ],
  time: { name: "Change", text: (t, _, { which }) => `${SWEEPS[which as Key][2]} = ${num(SWEEPS[which as Key][0] + (SWEEPS[which as Key][1] - SWEEPS[which as Key][0]) * t, SWEEPS[which as Key][3])}` },
  world: ({ which }) => Array.from({ length: 6 }, (_, i) => at(which, i / 5)),
  panels: (ghosts, { which }) => [
    chart({
      id: "curve",
      label: "Total implied variance against log-moneyness",
      height: 350,
      span: 6,
      x: { min: -0.25, max: 0.15, label: "Log-moneyness", format: (v) => pct(v, 0) },
      y: { min: 0, max: 0.024, label: "Total variance", format: (v) => num(v, 3) },
      draw: (p, t, ink) => {
        ghosts.forEach((s, i) => i / 5 < t && p.line(WIDE, WIDE.map((k) => total(s, k)), { color: ink.drift, width: 1.25, alpha: 0.3 }));
        p.line(WIDE, WIDE.map((k) => total(at(which, t), k)), { color: ink.drift, width: 3 });
      },
    }),
    chart({
      id: "test",
      label: "The test line g against log-moneyness. Below zero there is free money",
      height: 350,
      span: 6,
      x: { min: -0.25, max: 0.15, label: "Log-moneyness", format: (v) => pct(v, 0) },
      y: { min: -0.25, max: 1, ticks: [-0.25, 0, 0.25, 0.5, 0.75, 1], label: "Test line g, up to 1", format: (v) => num(v, 2) },
      draw: (p, t, ink) => {
        const y = WIDE.map((k) => Math.max(Math.min(g(at(which, t), k), 3), -1));
        p.band(WIDE, y.map((v) => Math.min(v, 0)), WIDE.map(() => 0), ink.random, 0.55);
        p.line(WIDE, y, { color: ink.theory, width: 2.75 });
        p.rule("y", 0, { color: ink.random });
      },
    }),
  ],
  readouts: (_, { which }, t) => {
    const p = at(which, t);
    const a = audit(p, -0.25, 0.15, 160);
    return [
      { label: SWEEPS[which as Key][2], value: num(p[which as Key], SWEEPS[which as Key][3]) },
      { label: "Volatility at the forward", value: pct(volAt(p, 0), 1), ink: "drift" },
      { label: "Volatility at −10%", value: pct(volAt(p, -0.1), 1), ink: "drift" },
      { label: "Lowest point of the test line", value: `${num(a.least, 3)} at ${pct(a.at, 0)}`, ink: a.least < 0 ? "random" : "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Total variance" },
    { mark: "line", ink: "theory", label: "Test line g" },
    { mark: "band", ink: "random", label: "Free money" },
  ],
});

const [FIRST, LAST] = [0.14, 0.09];
const FLOOR = Array.from(range(-0.2, 0.1, 30));
const ROWS = Array.from(range(0, 1, 16));
const volNow = (t: number) => FIRST + (LAST - FIRST) * t;
const spread = (k: number, vol: number) => F * (unitCall(k, lateTotal(k, vol)) - unitCall(k, total(EARLY, k)));

/** The far edge of the surface sinks. When it falls below the near one, more time costs less. */
const sag = scene<{ rows: string }, null>({
  title: "When more time costs less",
  description:
    "A surface in three dimensions turns slowly. One floor axis is the strike, the other the time to expiry, and the height is total implied variance. It rises from zero at expiry to a curve at 30 days and goes on to a curve at 60 days. The volatility of the 60-day options falls step by step. The far edge of the surface sinks, and the surface gets a crest at 30 days. On the right, the two curves are drawn over each other. The 60-day curve first dips below the 30-day curve far on the left, and then the crossing runs towards the forward. The part where it lies below is filled with orange.",
  initial: { rows: "both" },
  seconds: 10,
  controls: [{ choice: "rows", label: "Show", options: [{ value: "both", label: "The surface and the curves" }, { value: "prices", label: "The surface and the price of waiting" }] }],
  steps: [
    {
      from: 0,
      to: 0.45,
      guess: {
        question: "At the forward, 30-day options have a volatility of 14%. How low can the volatility of the 60-day options be, at the same strike, before somebody can make money for free?",
        min: 5,
        max: 14,
        step: 0.1,
        start: 14,
        truth: 9.9,
        format: (v) => `${num(v, 1)}%`,
        why: "Not volatility but volatility squared times time must not fall: $14^2 \\times 30 = 9.9^2 \\times 60$. So 9.9% would still be allowed, if only the forward mattered.",
      },
      caption: "The 60-day volatility at the forward falls from 14% to 11.8%. In the middle all is well. But far on the left the 60-day curve is **already below** the 30-day curve.",
    },
    { from: 0.45, to: 1, caption: "The crossing runs to the right. At 9.9% it reaches the forward. The surface now has a crest at 30 days and falls behind it: 60 days of insurance cost less than the first 30 of them." },
    { from: 0, to: 1, params: { rows: "prices" }, caption: "The same in money. \"The price of waiting\" is a 60-day call minus a 30-day call, both with the same distance to their forward. Below zero, somebody **pays you** to take the longer one." },
  ],
  time: { name: "60-day volatility", text: (t) => pct(volNow(t), 1) },
  world: () => null,
  panels: (_, { rows }) => [
    {
      id: "surface",
      label: "Total variance over strike and time to expiry, turning slowly",
      height: 380,
      span: 7,
      draw: (p, t) => {
        const vol = volNow(t);
        drawSurface(p, {
          z: ROWS.map((r) => FLOOR.map((k) => (r <= 0.5 ? 2 * r * total(EARLY, k) : total(EARLY, k) + (2 * r - 1) * (lateTotal(k, vol) - total(EARLY, k))))),
          zMin: 0,
          zMax: 0.0095,
          xLabel: "Strike",
          yLabel: "Days",
          zLabel: "Total variance",
          xEnds: ["−20%", "+10%"],
          yEnds: ["0", "60"],
          turn: 118 + 34 * t,
          color: p.ink.theory,
          path: FLOOR.map((k, i) => ({ x: i / 30, y: 0.5, z: total(EARLY, k) })),
          pathColor: p.ink.drift,
        });
      },
    },
    rows === "both"
      ? chart({
          id: "curves",
          label: "Total variance of the 30-day and the 60-day options",
          height: 380,
          span: 5,
          x: { min: -0.2, max: 0.1, label: "Log-moneyness", format: (v) => pct(v, 0) },
          y: { min: 0, max: 0.0095, ticks: [0, 0.002, 0.004, 0.006, 0.008], label: "Total variance", format: (v) => num(v, 3) },
          draw: (p, t, ink) => {
            const [w1, w2] = [FLOOR.map((k) => total(EARLY, k)), FLOOR.map((k) => lateTotal(k, volNow(t)))];
            p.band(FLOOR, w2.map((v, i) => Math.min(v, w1[i])), w1, ink.random, 0.4);
            p.line(FLOOR, w1, { color: ink.drift, width: 2.75 });
            p.line(FLOOR, w2, { color: ink.theory, width: 2.75 });
          },
        })
      : chart({
          id: "waiting",
          label: "Price of a 60-day call minus a 30-day call, in points on a forward of 25,000",
          height: 380,
          span: 5,
          x: { min: -0.2, max: 0.1, label: "Log-moneyness", format: (v) => pct(v, 0) },
          y: { min: -80, max: 180, ticks: [-50, 0, 50, 100, 150], label: "The price of waiting" },
          draw: (p, t, ink) => {
            const y = FLOOR.map((k) => spread(k, volNow(t)));
            p.band(FLOOR, y.map((v) => Math.min(v, 0)), FLOOR.map(() => 0), ink.random, 0.4);
            p.line(FLOOR, y, { color: ink.theory, width: 2.75 });
            p.rule("y", 0, { color: ink.random });
          },
        }),
  ],
  readouts: (_, __, t) => {
    const vol = volNow(t);
    const bad = Array.from(range(-0.2, 0.1, 300)).filter((k) => lateTotal(k, vol) < total(EARLY, k));
    return [
      { label: "Volatility at the forward, 30 and 60 days", value: `${pct(volAt(EARLY, 0), 1)} and ${pct(vol, 1)}`, ink: "theory" },
      { label: "The price of waiting at the forward", value: num(spread(0, vol), 0) },
      { label: "Free money at strikes", value: bad.length ? `${pct(bad[0], 0)} to ${pct(bad[bad.length - 1], 0)}` : "none", ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "30 days" },
    { mark: "line", ink: "theory", label: "60 days, and the surface" },
    { mark: "band", ink: "random", label: "Free money" },
  ],
});

export const scenes = { "every-curve-fits": fan, "five-numbers-test-line": five, "more-time-costs-less": sag };
