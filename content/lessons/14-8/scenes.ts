import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { along, below, butterfly, call, endRates, FLAT, RATE, RATES, smile, STEEP, type Sabr } from "./maths";

const signed = (v: number, digits = 1) => `${v > 0 ? "+" : ""}${num(v, digits)}`;

/* ------------------------------------------------------------------ four knobs */
const STRIKES = range(60, 150, 90);
const LAW = range(40, 180, 140);
type Knobs = { beta: number; rho: number; nu: number; turn: string };
const knobs = scene<Knobs, { at: (t: number) => Sabr }>({
  title: "Four numbers, one smile",
  description:
    "On the left, the implied volatility for strikes from 60 to 150, with the forward price at 100. A dashed grey line shows a flat smile at 20 percent. One of three numbers is turned from its neutral value to the chosen one, and the smile changes as it turns. A smaller beta tilts the smile gently down to the right. A larger nu lifts both sides into a bowl. A negative rho tilts the bowl. The value at the forward stays close to 20 percent. On the right, the law of the price after one year that belongs to the smile. A tilt makes it lean, and a bowl makes it narrow in the middle with longer tails.",
  initial: { beta: 0, rho: 0, nu: 0, turn: "beta" },
  seconds: 5,
  controls: [
    {
      choice: "turn",
      label: "The knob that is turned",
      options: [
        { value: "beta", label: "β, from 1" },
        { value: "nu", label: "ν, from 0" },
        { value: "rho", label: "ρ, from 0" },
      ],
    },
    { slider: "beta", label: "β", min: 0, max: 1, step: 0.1, text: (v) => num(v, 1) },
    { slider: "nu", label: "ν", min: 0, max: 1, step: 0.05, text: (v) => num(v, 2) },
    { slider: "rho", label: "ρ", min: -0.8, max: 0.8, step: 0.1, text: (v) => signed(v) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A price of 100 moves by about 20 points in a year, and by 20 points also when it has fallen to 80. (With β = 1 the moves would shrink along with the price.) The implied volatility at the strike 100 is 20%. What is it at the strike 80, in percent?",
        min: 10,
        max: 40,
        step: 0.1,
        start: 20,
        truth: 22.4,
        format: (v) => `${num(v, 1)}%`,
        why: "At 80 a move of 20 points is a volatility of 25%, and at 100 it is 20%. On the way from 100 to 80 the price meets about the average of the two.",
      },
      caption: "β goes from 1 to 0. The smile **tilts by itself**, although no volatility is random. The strike goes down by 20%, and the volatility up by about half of that.",
    },
    {
      from: 0,
      to: 1,
      params: { beta: 1, nu: 0.6, turn: "nu" },
      predict: {
        question: "Now β = 1 again, and the size of the moves becomes random itself: ν grows from 0 to 0.6. What happens to the smile?",
        options: ["The whole line moves up", "Both sides rise, the middle hardly moves", "It tilts like before"],
        answer: 1,
        reveal: "Restless years go far, to both sides. The middle contains restless and calm years, and they nearly cancel.",
      },
      caption: "A bowl. On the right the law gets a higher middle **and** longer tails: many calm years, a few wild ones.",
    },
    { from: 0, to: 1, params: { beta: 1, nu: 0.6, rho: -0.6, turn: "rho" }, caption: "ρ goes from 0 to −0.6: a falling price becomes restless. The bowl tilts. Look back at step 1: **a negative ρ and a small β do nearly the same thing.**" },
  ],
  time: { name: "The knob", text: (t) => (t === 0 ? "neutral" : `turned ${pct(t, 0)}`) },
  world: ({ beta, rho, nu, turn }) => ({
    at: (t) => {
      const b = turn === "beta" ? 1 - t * (1 - beta) : beta;
      return { alpha: 0.2 * 100 ** (1 - b), beta: b, rho: turn === "rho" ? t * rho : rho, nu: turn === "nu" ? t * nu : nu };
    },
  }),
  panels: ({ at }) => [
    chart({
      id: "smile",
      label: "Implied volatility at each strike",
      height: 330,
      span: 7,
      x: { min: 60, max: 150, ticks: [60, 80, 100, 120, 140], label: "Strike" },
      y: { min: 10, max: 45, ticks: [10, 20, 30, 40], label: "Implied volatility", format: (v) => `${num(v, 0)}%` },
      margin: { left: 38 },
      draw: (p, t, ink) => {
        const s = at(t);
        p.rule("y", 20, { color: ink.ink3, width: 1.25, dash: [4, 4] });
        p.line(STRIKES, STRIKES.map((K) => 100 * smile(K, 100, 1, s)), { color: ink.drift, width: 3 });
        p.dot(100, 100 * smile(100, 100, 1, s), ink.drift);
      },
    }),
    chart({
      id: "law",
      label: "Law of the price after one year",
      height: 330,
      span: 5,
      x: { min: 40, max: 180, ticks: [50, 100, 150], label: "Price at expiry" },
      y: { min: 0, max: 0.036, ticks: [0, 0.01, 0.02, 0.03], label: "Chance per point", format: (v) => pct(v, 0) },
      margin: { left: 30 },
      draw: (p, t, ink) => {
        const s = at(t);
        const c = LAW.map((K) => call(K, 100, 1, s));
        p.line(LAW.slice(1, -1), LAW.slice(1, -1).map((_, i) => c[i] - 2 * c[i + 1] + c[i + 2]), { color: ink.random, width: 2.5 });
      },
    }),
  ],
  readouts: ({ at }, _, t) => [80, 100, 120].map((K) => ({ label: `Volatility at ${K}`, value: pct(smile(K, 100, 1, at(t)), 1), ink: "drift" as const })),
  legend: [
    { mark: "line", ink: "drift", label: "The smile" },
    { mark: "line", ink: "random", label: "The law in the prices" },
    { mark: "dash", ink: "ink3", label: "A flat 20%" },
  ],
});

/* ------------------------------------------------------------------ the forward walks */
type Walk = { end: number; moves: boolean };
const walker = scene<Walk, { place: (t: number) => number; sets: [Sabr, Sabr] }>({
  title: "The same smile today, another one tomorrow",
  description:
    "Two sets of SABR numbers, one with beta 0 and one with beta 1, give nearly the same smile while the forward price is at 100. Then the forward walks to 90. If the size of the moves alpha stays where it is, the first smile rises to 22.2 percent at the new forward and the second slides along and keeps 20 percent. On the right, the volatility of the option with strike 100 goes up in the first and down in the second. If alpha moves along as it does on average, given the correlation, the two smiles stay together.",
  initial: { end: 90, moves: false },
  seconds: 7,
  controls: [
    { slider: "end", label: "The forward walks from 100 to", min: 85, max: 115, step: 1, text: (v) => `${v}` },
    { toggle: "moves", label: "α moves along on average" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Two models give the same smile, with 20% at the forward price of 100. In the first the moves have a fixed size in points (β = 0). The forward falls to 90 and the size stays the same. By how many points does the volatility at the forward rise?",
        min: 0,
        max: 10,
        step: 0.1,
        start: 0,
        truth: 2.2,
        format: (v) => num(v, 1),
        why: "Twenty points a year were 20% of 100. They are 22.2% of 90.",
      },
      caption: "The blue model (β = 0) climbs to the left. The orange one (β = 1) takes its smile along and keeps 20% at the forward. Two models that agreed on **every** price disagree after one move.",
    },
    {
      from: 0,
      to: 1,
      params: { moves: true },
      predict: {
        question: "The orange model has a negative correlation: when the forward falls, the size of its moves tends to grow. We now let it grow by its average. What happens to the gap between the two smiles?",
        options: ["It gets wider", "It stays", "It closes almost completely"],
        answer: 2,
        reveal: "The blue model gets its tilt from β and the orange one from ρ. On average both raise the volatility at the forward by the same amount.",
      },
      caption: "The two stay together. What the volatility does **on average** when the forward moves can be read from today's smile: it is twice the slope. No choice of β is needed for that.",
    },
    { from: 0, to: 1, params: { end: 112, moves: true }, caption: "The same on the way up. The gap in step 1 came from a question that is asked wrongly: \"the forward moves and the volatility does not\". With a correlation of −0.41 that is not what happens on average." },
  ],
  time: { name: "Forward price", text: (t, { place }) => num(place(t), 1) },
  world: ({ end, moves }) => ({ place: (t) => 100 + t * (end - 100), sets: [FLAT, STEEP].map((s) => (moves ? along(s, end) : s)) as [Sabr, Sabr] }),
  panels: (_, { end, moves }) => {
    const now = (t: number) => 100 + t * (end - 100);
    const pick = (F: number) => [FLAT, STEEP].map((s) => (moves ? along(s, F) : s));
    return [
      chart({
        id: "smiles",
        label: "Two smiles while the forward walks",
        height: 330,
        span: 7,
        x: { min: 60, max: 140, ticks: [60, 80, 100, 120, 140], label: "Strike" },
        y: { min: 15, max: 32, ticks: [15, 20, 25, 30], label: "Implied volatility", format: (v) => `${num(v, 0)}%` },
        margin: { left: 38 },
        draw: (p, t, ink) => {
          const F = now(t);
          const inks = [ink.drift, ink.random];
          p.rule("x", F, { color: ink.ink3, width: 1.25, dash: [4, 4] });
          pick(F).forEach((s, i) => {
            p.line(WALK, WALK.map((K) => 100 * smile(K, F, 1, s)), { color: inks[i], width: 3 });
            p.dot(F, 100 * smile(F, F, 1, s), inks[i]);
          });
        },
      }),
      chart({
        id: "fixed",
        label: "Volatility of the option with strike 100",
        height: 330,
        span: 5,
        x: { min: 85, max: 115, ticks: [85, 100, 115], label: "Forward price" },
        y: { min: 17, max: 23, ticks: [17, 19, 21, 23], label: "Implied volatility at 100", format: (v) => `${num(v, 0)}%` },
        margin: { left: 38 },
        draw: (p, t, ink) => {
          const F = now(t);
          const inks = [ink.drift, ink.random];
          const xs = range(100, F, 24);
          [0, 1].forEach((i) => {
            p.line(xs, xs.map((f) => 100 * smile(100, f, 1, pick(f)[i])), { color: inks[i], width: 3 });
            p.dot(F, 100 * smile(100, F, 1, pick(F)[i]), inks[i]);
          });
        },
      }),
    ];
  },
  readouts: ({ place }, { moves }, t) => {
    const F = place(t);
    return [FLAT, STEEP].map((s, i) => ({ label: `At the forward, β = ${i}`, value: pct(smile(F, F, 1, moves ? along(s, F) : s), 1), ink: i ? ("random" as const) : ("drift" as const) }));
  },
  legend: [
    { mark: "line", ink: "drift", label: "β = 0, ρ = 0, ν = 0.40" },
    { mark: "line", ink: "random", label: "β = 1, ρ = −0.41, ν = 0.49" },
    { mark: "dash", ink: "ink3", label: "Forward price" },
  ],
});
const WALK = range(60, 140, 80);

/* ------------------------------------------------------------------ fewer than nobody */
const LINES = range(0.1, 3, 58);
const WINGS = Array.from({ length: 12 }, (_, i) => 0.25 * (i + 2));
const nobody = scene<{ years: number; nu: number; seed: number }, { formula: Float64Array; paths: Float64Array; ends: Float64Array; fly: number[] }>({
  title: "A chance that falls when the line rises",
  description:
    "An interest rate stands at 3 percent. On the left, the chance that it ends below a line, for lines from 0.1 to 3 percent. The teal curve counts simulated futures: it starts at about 15 percent, because some rates have reached zero and stay there, and rises. The orange curve comes from the prices of Hagan's formula. Below 0.6 percent it falls as the line rises, which no chance can do. On the right, the prices of butterflies from the formula. The one around 0.5 percent has a negative price. For two years the two curves agree.",
  initial: { years: 10, nu: 0.35, seed: 8 },
  seconds: 7,
  controls: [
    { slider: "years", label: "Years", min: 1, max: 20, step: 1, text: (v) => `${v}` },
    { slider: "nu", label: "ν", min: 0.1, max: 0.6, step: 0.05, text: (v) => num(v, 2) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A contract on a rate in ten years pays up to 250,000 if the rate ends between 0.25% and 0.75%, and nothing otherwise. It never costs you anything later. In a simulation it is worth about 5,000. What does Hagan's formula say, with the same four numbers?",
        min: -10_000,
        max: 10_000,
        step: 100,
        start: 5000,
        truth: -2300,
        format: (v) => int(v),
        why: "It says that you *receive* 2,300 for accepting a present. A formula that is good near 3% is not a law of anything near 0.5%.",
      },
      caption: "Left: the chance to end below each line. Simulated futures (teal) can only rise. The formula (orange) **falls** between 0.1% and 0.6%, as if fewer futures ended below 0.6% than below 0.1%.",
    },
    { from: 0, to: 1, params: { years: 2 }, caption: "Two years. Now the two curves lie together, and every butterfly has a price above zero. The formula is made for a **short time**, and this is short enough." },
    {
      from: 0,
      to: 1,
      params: { years: 20 },
      predict: {
        question: "And for twenty years, with the same numbers? Up to which line is the formula impossible?",
        options: ["Up to 0.6%, as before", "Up to about 1.3%", "It is fine again, because errors cancel"],
        answer: 1,
        reveal: "The hole grows with the time. It eats its way from zero towards the forward price.",
      },
      caption: "Every butterfly up to 1.25% is negative. The formula gives numbers for all strikes and all times, and **no warning**.",
    },
  ],
  time: { name: "Lines looked at", text: (t) => `down to ${num(3 - 2.9 * t, 1)}%` },
  world: ({ years, nu, seed }) => {
    const s = { ...RATES, nu };
    const ends = endRates(years, s, seed);
    return {
      ends,
      formula: LINES.map((K) => 100 * below(K, RATE.F, years, s)),
      paths: LINES.map((K) => (100 * countBelow(ends, K)) / ends.length),
      fly: WINGS.map((K) => butterfly(K, 0.25, years, s) / 1000),
    };
  },
  panels: ({ formula, paths, fly }) => [
    chart({
      id: "chance",
      label: "Chance to end below a line",
      height: 330,
      span: 7,
      x: { min: 0, max: 3, ticks: [0, 1, 2, 3], label: "Line", format: (v) => `${v}%` },
      y: { min: 0, max: 80, ticks: [0, 20, 40, 60, 80], label: "Chance to end below", format: (v) => `${num(v, 0)}%` },
      margin: { left: 38 },
      draw: (p, t, ink) => {
        const from = Math.round((1 - t) * (LINES.length - 1));
        p.line(LINES.slice(from), paths.slice(from), { color: ink.theory, width: 3 });
        p.line(LINES.slice(from), formula.slice(from), { color: ink.random, width: 3 });
      },
    }),
    chart({
      id: "flies",
      label: "Prices of butterflies from the formula",
      height: 330,
      span: 5,
      x: { min: 0.25, max: 3.5, ticks: [0.5, 1.5, 2.5, 3.5], label: "Middle strike", format: (v) => `${v}%` },
      y: { min: Math.min(-6, 1.15 * Math.min(...fly)), max: Math.max(12, 1.15 * Math.max(...fly)), label: "Price, thousands" },
      margin: { left: 38 },
      draw: (p, t, ink) => {
        p.rule("y", 0, { color: ink.ink3, width: 1.25 });
        WINGS.forEach((K, i) => {
          const f = Math.min(Math.max((t * 2.9 - (3 - K)) / 0.25 + 1, 0), 1);
          p.bars([K - 0.1], 0.2, [fly[i] * f], fly[i] < 0 ? ink.random : ink.drift, { alpha: 0.85 });
        });
      },
    }),
  ],
  readouts: ({ ends, fly }, { years, nu }) => [
    { label: "Below 0.1%, formula", value: pct(below(0.1, RATE.F, years, { ...RATES, nu }), 1), ink: "random" },
    { label: "Below 0.5%, formula", value: pct(below(0.5, RATE.F, years, { ...RATES, nu }), 1), ink: "random" },
    { label: "Below 0.5%, counted", value: pct(countBelow(ends, 0.5) / ends.length, 1), ink: "theory" },
    { label: "Butterfly around 0.5%", value: int(1000 * fly[0]) },
  ],
  legend: [
    { mark: "line", ink: "theory", label: "4,000 simulated rates" },
    { mark: "line", ink: "random", label: "From the formula" },
    { mark: "bar", ink: "drift", label: "Price above zero" },
    { mark: "bar", ink: "random", label: "Price below zero" },
  ],
});
function countBelow(sorted: Float64Array, x: number) {
  let [lo, hi] = [0, sorted.length];
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid] < x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

export const scenes = { "four-numbers-one-smile": knobs, "same-smile-other-habits": walker, "fewer-than-nobody": nobody };
