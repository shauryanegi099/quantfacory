import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { mostLate, pushLate, SHAPES } from "./maths";

const CALLS = 100;

/** Markov: a fixed total of minutes, and as many late calls as it can pay for. */
const markovBudget = scene<{ mean: number; line: number }, { late: number; leaves: Float64Array }>({
  title: "How many can be late?",
  description: "One hundred balls, one for each ambulance call, stand in a stack at the average of 8 minutes. One after another, balls move out to the 20 minute line. For every ball that goes out, others have to slide back to zero, because the average may not move. When the stack at 8 is used up, 40 balls are at the line and no more can follow.",
  initial: { mean: 8, line: 20 },
  seconds: 9,
  controls: [
    { slider: "mean", label: "Average response time", min: 2, max: 15, step: 1, text: (v) => `${v} min` },
    { slider: "line", label: "Late means at least", min: 16, max: 40, step: 1, text: (v) => `${v} min` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "An ambulance service takes 8 minutes on average. At the very most, how many of 100 calls can have taken 20 minutes or longer?",
        min: 0,
        max: 100,
        start: 10,
        truth: 40,
        format: (v) => int(v),
        why: "100 calls at 8 minutes are 800 minutes in total. Forty late calls use up all of them. A 41st does not fit, even if every other call took no time at all.",
      },
      caption: "The balls stand at their number of minutes and balance on the average. Each ball that moves out to 20 has to be paid for by others that slide back to 0.",
    },
    { from: 0, to: 0.5, caption: "Halfway. Twenty late calls use $20 \\times 20 = 400$ of the 800 minutes. Thirty others had to go to zero to pay for them. The balance point has not moved." },
    { from: 0, to: 1, params: { line: 40 }, caption: "Now late means 40 minutes. Each late call costs twice as much, so only half as many fit: **20**. The cap is the average divided by the line." },
    { from: 0.4, to: 1, params: { line: 20 }, caption: "Look on the right. The green curve is the cap for every line you could draw. The thin curve is an ordinary service with the same average and exponential times, where only 8% of calls take 20 minutes or more. The cap is a promise, not a forecast." },
  ],
  time: { name: "Late calls", text: (t, { late }) => `${Math.floor(t * late + 1e-9)} late` },
  world: ({ mean, line }) => {
    const late = mostLate(CALLS, mean, line);
    // when each ball leaves the stack, in units of late calls. Later leavers stand lower
    const when = Float64Array.from({ length: CALLS }, (_, i) => (i < late ? i : ((CALLS - 1 - i) * mean) / (line - mean)));
    const order = [...when.keys()].sort((a, b) => when[b] - when[a] || b - a);
    const leaves = new Float64Array(CALLS);
    order.forEach((ball, place) => (leaves[ball] = place));
    return { late, leaves };
  },
  panels: ({ late, leaves }, { mean, line }) => [
    {
      id: "balls",
      label: "One ball for each call, standing at its number of minutes",
      height: 320,
      span: 7,
      draw(p, t) {
        const { ctx, w, h, ink } = p;
        const x = pushLate(CALLS, mean, line, t * late);
        const max = Math.max(line * 1.25, 25);
        const left = 34;
        const right = w - 26;
        const floor = h - 62;
        const at = (v: number) => left + (v / max) * (right - left);
        const wide = 5;
        const r = Math.min(5.2, (floor - 26) / 20 / 2.05, (at(mean) - at(0)) / wide / 2.1);
        const spot = (slot: number) => [((slot % wide) - (wide - 1) / 2) * 2.1 * r, floor - r - Math.floor(slot / wide) * 2.05 * r];
        ctx.save();
        ctx.font = `500 12px ${ink.font}`;
        ctx.textAlign = "center";
        ctx.fillStyle = ink.ink3;
        ctx.strokeStyle = ink.ink3;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(left - 22, floor + 1);
        ctx.lineTo(w - 6, floor + 1);
        ctx.stroke();
        for (let m = 0; m <= max + 1e-9; m += 10) ctx.fillText(String(m), at(m), floor + 18);
        ctx.textAlign = "right";
        ctx.fillText("Minutes", w - 6, floor + 34);
        ctx.setLineDash([6, 4]);
        ctx.strokeStyle = ink.theory;
        ctx.beginPath();
        ctx.moveTo(at(line), 18);
        ctx.lineTo(at(line), floor);
        ctx.stroke();
        ctx.setLineDash([]);
        for (let i = 0; i < CALLS; i++) {
          const goal = i < late ? line : 0;
          const f = Math.abs(x[i] - mean) / Math.abs(goal - mean);
          const [ax, ay] = spot(leaves[i]);
          const [bx, by] = spot(i < late ? i : CALLS - 1 - i);
          const cx = at(x[i]) + ax + (bx - ax) * f;
          const cy = ay + (by - ay) * f - 60 * f * (1 - f);
          ctx.fillStyle = i < late && f > 0 ? ink.random : ink.drift;
          ctx.globalAlpha = f > 0 ? 1 : 0.8;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, 7);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = ink.drift;
        ctx.beginPath();
        ctx.moveTo(at(mean), floor + 3);
        ctx.lineTo(at(mean) - 9, floor + 20);
        ctx.lineTo(at(mean) + 9, floor + 20);
        ctx.fill();
        ctx.font = `600 12.5px ${ink.font}`;
        ctx.textAlign = "center";
        ctx.fillText(`average ${num(mean, 0)}`, at(mean), floor + 36);
        ctx.fillStyle = ink.theory;
        ctx.fillText(`late: ${line} or more`, at(line), 12);
        ctx.restore();
      },
    },
    chart({
      id: "caps",
      label: "The largest possible share of late calls for every line, beside an ordinary service",
      height: 320,
      span: 5,
      x: { min: 0, max: 50, label: "Line, in minutes" },
      y: { min: 0, max: 1, label: "Share of calls at the line or beyond", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        p.curve((a) => Math.min(1, mean / Math.max(a, 1e-6)), { color: ink.theory, width: 2.5 });
        p.curve((a) => Math.exp(-a / mean), { color: ink.ink2, width: 1.5 });
        p.line([line, line], [0, (t * late) / CALLS], { color: ink.random, width: 6 });
      },
      over: (p, t, ink) => {
        p.dot(line, Math.exp(-line / mean), ink.ink2, 4);
        p.dot(line, (t * late) / CALLS, ink.random);
      },
    }),
  ],
  readouts: ({ late }, { mean, line }, t) => {
    const x = pushLate(CALLS, mean, line, t * late);
    const count = x.reduce((s, v) => s + (v >= line - 1e-9 ? 1 : 0), 0);
    return [
      { label: "Late calls out of 100", value: int(count), theory: `${num((100 * mean) / line, 1)} at most`, ink: "random" },
      { label: "Average time", value: `${num(x.reduce((s, v) => s + v, 0) / CALLS, 2)} min`, ink: "drift" },
      { label: "Late in an ordinary service", value: num(100 * Math.exp(-line / mean), 1) },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Late calls" },
    { mark: "bar", ink: "drift", label: "All other calls" },
    { mark: "line", ink: "theory", label: "Cap: average ÷ line" },
    { mark: "line", ink: "ink", label: "An ordinary service, same average" },
  ],
});

interface Curve {
  name: string;
  f: (x: number) => number;
  mean: number;
  most: number;
  x: { min: number; max: number; label: string };
  y: { min: number; max: number; label: string };
  digits: number;
  /** what the gap should be when the spread is s: for two values, and for a bell curve */
  gap: (s: number, two: boolean) => number;
}

const CURVES: Record<string, Curve> = {
  drive: { name: "Minutes for 60 km, by speed", f: (v) => 3600 / v, mean: 60, most: 30, x: { min: 15, max: 105, label: "Speed, km per hour" }, y: { min: 0, max: 180, label: "Minutes for 60 km" }, digits: 1, gap: (s) => (3600 * 60) / (3600 - s * s) - 60 },
  call: { name: "Payoff of a call, by price", f: (v) => Math.max(v - 100, 0), mean: 100, most: 20, x: { min: 40, max: 160, label: "Price at expiry" }, y: { min: -6, max: 60, label: "Payoff" }, digits: 2, gap: (s, two) => (two ? s / 2 : s * normPdf(0)) },
  log: { name: "Log of wealth, by wealth", f: Math.log, mean: 1, most: 0.5, x: { min: 0.3, max: 1.9, label: "Wealth after a bet" }, y: { min: -1.2, max: 0.7, label: "Log of wealth" }, digits: 3, gap: (s) => Math.log(1 - s * s) / 2 },
};

/** Jensen: move the outcomes apart, keep their average, and watch the average of f. */
const jensenGap = scene<{ curve: string; cloud: boolean; seed: number }, { z: Float64Array; spreads: Float64Array; gaps: Float64Array }>({
  title: "The average of a curve",
  description: "A curved line with points on it. The points start together at their average and move apart, while their average stays where it is. A blue mark shows the height of the curve at the average. An orange mark shows the average height of the points. For a curve that bends upwards the orange mark rises above the blue one, and the gap grows faster and faster as the points spread.",
  initial: { curve: "drive", cloud: false, seed: 3 },
  seconds: 7,
  controls: [
    { choice: "curve", label: "The curve", options: Object.entries(CURVES).map(([value, c]) => ({ value, label: c.name })) },
    { toggle: "cloud", label: "300 random values, not two", when: (p) => p.curve === "call" },
    { seed: true, when: (p) => p.cloud && p.curve === "call" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You drive 60 km to the coast at 30 km per hour, stuck behind lorries, and back at 90. What is your average speed for the whole trip?",
        min: 30,
        max: 90,
        start: 60,
        truth: 45,
        format: (v) => `${int(v)} km/h`,
        why: "The slow half takes 120 minutes and the fast half 40. That is 120 km in 160 minutes. You spend most of your time being slow.",
      },
      caption: "Both speeds start at 60 and move apart. The slow trip gets longer much faster than the fast one gets shorter, so the average time climbs from 60 minutes to 80.",
    },
    {
      from: 0,
      to: 1,
      params: { curve: "call" },
      predict: { question: "A stock at 100 will end at 80 or at 120, each with chance one half. A call with strike 100 pays nothing at the average price of 100. What does it pay on average?", options: ["Nothing", "5", "10"], answer: 2, reveal: "It pays 20 half of the time and 0 the other half." },
      caption: "The payoff has a floor. When the outcomes spread, the upper one gains and the lower one has nothing to lose. The whole value of this option is the gap.",
    },
    { from: 0, to: 1, params: { curve: "call", cloud: true }, caption: "The same with 300 random outcomes and a spread of 20. The average payoff is close to 8, against $20 \\times 0.399 = 7.98$ in theory. More spread, more value. That is why option traders speak of buying volatility." },
    { from: 0, to: 1, params: { curve: "log" }, caption: "This curve bends the other way, so the gap turns over. Win or lose 50% with equal chances: the average wealth stays at 1, but the average **log** falls to $-0.144$. Typical growth is lost to spread." },
  ],
  time: { name: "Spread", text: (t, _, { curve }) => `± ${num(t * CURVES[curve].most, CURVES[curve].most < 1 ? 2 : 1)}` },
  world: ({ curve, cloud, seed }) => {
    const c = CURVES[curve];
    let z = Float64Array.of(-1, 1);
    if (cloud && curve === "call") {
      const rng = createRng(seed);
      // drawn in opposite pairs, so that the average stays exactly in place
      const one = Float64Array.from({ length: 150 }, () => rng.normal());
      const size = Math.sqrt(one.reduce((s, v) => s + v * v, 0) / 150);
      z = Float64Array.from({ length: 300 }, (_, i) => ((i % 2 ? -1 : 1) * one[i >> 1]) / size);
    }
    const spreads = range(0, c.most, 60);
    const gaps = spreads.map((s) => z.reduce((sum, v) => sum + c.f(c.mean + s * v), 0) / z.length - c.f(c.mean));
    return { z, spreads, gaps };
  },
  panels: ({ z, spreads, gaps }, { curve, cloud: many }) => {
    const c = CURVES[curve];
    const cloud = many && curve === "call";
    const top = Math.max(...gaps.map(Math.abs), ...spreads.map((s) => Math.abs(c.gap(s, !cloud)))) * 1.15;
    const down = gaps[60] < 0;
    return [
      chart({
        id: "curve",
        label: "The curve, the outcomes on it, and two averages",
        height: 330,
        span: 8,
        x: c.x,
        y: c.y,
        margin: { left: 50 },
        draw: (p, t, ink) => {
          const s = t * c.most;
          const low = c.f(c.mean);
          const high = low + gaps[Math.round(t * 60)];
          p.curve(c.f, { color: ink.ink2, width: 2 });
          p.line([c.mean, c.mean], [c.y.min, low], { color: ink.drift, width: 1.5, dash: [5, 4] });
          p.line([c.x.min, c.mean], [low, low], { color: ink.drift, width: 1.5, dash: [5, 4] });
          p.line([c.x.min, c.mean], [high, high], { color: ink.random, width: 1.5, dash: [5, 4] });
          p.line([c.mean, c.mean], [low, high], { color: ink.random, width: 5 });
          if (!cloud) {
            p.line([c.mean - s, c.mean + s], [c.f(c.mean - s), c.f(c.mean + s)], { color: ink.random, width: 1.5 });
            for (const v of z) p.line([c.mean + s * v, c.mean + s * v], [c.y.min, c.f(c.mean + s * v)], { color: ink.random, width: 1, alpha: 0.5 });
          }
        },
        over: (p, t, ink) => {
          const s = t * c.most;
          const low = c.f(c.mean);
          const high = low + gaps[Math.round(t * 60)];
          for (const v of z) {
            const x = c.mean + s * v;
            const y = c.f(x);
            if (x < c.x.min || x > c.x.max || y > c.y.max || y < c.y.min) continue;
            p.dot(x, y, ink.random, cloud ? 2.6 : 5.5);
          }
          p.dot(c.mean, low, ink.drift);
          p.dot(c.mean, high, ink.random);
          if (t > 0.35) p.note("average outcome", c.x.min, high, { dx: 5, dy: down ? 15 : -6, color: ink.random });
          p.note("outcome of the average", c.x.min, low, { dx: 5, dy: down || t < 0.35 ? -6 : 15, color: ink.drift });
        },
      }),
      chart({
        id: "gap",
        label: "The gap between the two averages, for every spread",
        height: 330,
        span: 4,
        scrub: true,
        x: { min: 0, max: c.most, label: "Spread" },
        y: down ? { min: -top, max: 0, label: "Gap" } : { min: 0, max: top, label: "Gap" },
        draw: (p, t, ink) => {
          p.curve((s) => c.gap(s, !cloud), { color: ink.theory, dash: [6, 4], width: 2 });
          p.line(spreads, gaps, { color: ink.random, width: 2.5, count: Math.round(t * 60) + 1 });
        },
        over: (p, t, ink) => p.dot(spreads[Math.round(t * 60)], gaps[Math.round(t * 60)], ink.random),
      }),
    ];
  },
  readouts: ({ gaps }, { curve, cloud: many }, t) => {
    const cloud = many && curve === "call";
    const c = CURVES[curve];
    const low = c.f(c.mean);
    const i = Math.round(t * 60);
    const last = curve === "drive" ? { label: "Average speed of the round trip", value: `${num(3600 / (low + gaps[i]), 1)} km/h` } : { label: "The gap", value: num(gaps[i], c.digits), theory: num(c.gap((i / 60) * c.most, !cloud), c.digits) };
    return [
      { label: "Outcome of the average", value: num(low, c.digits), ink: "drift" },
      { label: "Average outcome", value: num(low + gaps[i], c.digits), ink: "random" },
      { ...last, ink: "random" },
    ];
  },
  legend: ({ curve }) => [
    { mark: "line", ink: "ink", label: CURVES[curve as string].name },
    { mark: "bar", ink: "random", label: "Average outcome, and the gap" },
    { mark: "bar", ink: "drift", label: "Outcome of the average" },
    { mark: "dash", ink: "theory", label: "Exact gap" },
  ],
});

const KMAX = 6;
const share = (v: number) => (v >= 0.01 ? pct(v, 2) : v >= 1e-4 ? pct(v, 3) : `1 in ${int(1 / v)}`);

/** Chebyshev: one cap over four shapes with the same standard deviation. */
const tailCaps = scene<{ shape: string }, { ks: Float64Array }>({
  title: "What a standard deviation can promise",
  description: "On the left, one of four distributions that all have the same mean and the same standard deviation, with two lines that move outwards from the centre and the part beyond them shaded. On the right, the chance of landing beyond the lines, on a scale where each step is ten times smaller. All four stay under the curve one over k squared. Only a made-up worst case touches it.",
  initial: { shape: "worst" },
  seconds: 8,
  controls: [{ choice: "shape", label: "Shape", options: Object.entries(SHAPES).map(([value, s]) => ({ value, label: s.name })) }],
  steps: [
    {
      from: 0,
      to: 0.6,
      guess: {
        question: "A day's profit has a known mean and standard deviation. You know nothing about the shape. How often, at the very most, can it land 4 or more standard deviations from the mean?",
        min: 0,
        max: 25,
        step: 0.01,
        start: 0.01,
        truth: 6.25,
        format: (v) => `${num(v, 2)}%`,
        why: "At most 1 in 4², so 6.25% of days. For a bell curve it would be 0.006%, a thousand times less. The standard deviation alone cannot rule out the first.",
      },
      caption: "This shape is built to be as bad as possible. It sits still at the mean, and now and then jumps to exactly $k$ standard deviations. As $k$ grows the jumps must get rarer, or the spread would grow.",
    },
    { from: 0, to: 0.6, params: { shape: "normal" }, caption: "The same mean and the same spread, but a bell curve. Its tail falls off a cliff. At 4 it is already a thousand times below the cap." },
    { from: 0, to: 0.6, params: { shape: "fat" }, caption: "Fat tails, still with the same spread. At 2 this shape is **below** the bell curve. At 4 it is about 100 times above it. The spread does not tell you which one you have." },
    { from: 0, to: 1, params: { shape: "wait" }, caption: "A lopsided shape. It obeys the same cap. No shape can break it, because the proof never asks for one." },
  ],
  time: { name: "Distance from the mean", text: (t) => `${num(1 + t * (KMAX - 1), 2)} standard deviations` },
  world: () => ({ ks: range(1, KMAX, 200) }),
  panels: ({ ks }, { shape }) => {
    const s = SHAPES[shape];
    return [
      chart({
        id: "shape",
        label: "The distribution, with the part beyond k standard deviations shaded",
        height: 330,
        span: 6,
        x: { min: -6.5, max: 6.5, label: "Standard deviations from the mean", ticks: [-6, -4, -2, 0, 2, 4, 6] },
        y: { min: 0, max: shape === "wait" || shape === "worst" ? 1.05 : 0.7, label: s.density ? "Density" : "Chance of each value" },
        draw: (p, t, ink) => {
          const k = 1 + t * (KMAX - 1);
          for (const v of [-k, k]) p.rule("x", v, { color: ink.theory });
          if (s.density) {
            const f = s.density;
            const xs = range(-6.5, 6.5, 520);
            p.area(xs, xs.map(f), ink.drift, 0.18);
            for (const part of [range(-6.5, -k, 160), range(k, 6.5, 160)]) if (part[160] > part[0]) p.area(part, part.map(f), ink.random, 0.85);
            p.curve(f, { color: ink.drift, width: 2, points: 520 });
          } else {
            p.bars([-0.12], 0.24, [1 - 1 / (k * k)], ink.drift);
            p.bars([-k - 0.12, k - 0.12], 0.24, [0.5 / (k * k), 0.5 / (k * k)], ink.random);
          }
        },
        over: (p, t, ink) => {
          const k = 1 + t * (KMAX - 1);
          p.note(`k = ${num(k, 1)}`, k, p.ys.max, k > 4.5 ? { dx: -6, dy: 13, align: "right", color: ink.theory } : { dx: 6, dy: 13, color: ink.theory });
        },
      }),
      chart({
        id: "tails",
        label: "Chance of landing at least k standard deviations away, for all four shapes",
        height: 330,
        span: 6,
        scrub: true,
        x: { min: 1, max: KMAX, label: "Distance k" },
        y: { min: 1e-6, max: 1, log: true, label: "Chance of landing further out", format: (v) => (v >= 0.01 ? pct(v, 0) : v === 0.001 ? "0.1%" : v === 1e-4 ? "0.01%" : v < 5e-6 ? "0.0001%" : "0.001%") },
        margin: { left: 62 },
        draw: (p, t, ink) => {
          p.curve((k) => 1 / (k * k), { color: ink.theory, width: 2.5 });
          for (const [id, other] of Object.entries(SHAPES)) if (id !== shape && id !== "worst") p.line(ks, ks.map((k) => Math.max(other.tail(k), 1e-9)), { color: ink.ink3, width: 1.25, alpha: 0.6 });
          p.line(ks, ks.map((k) => Math.max(s.tail(k), 1e-9)), { color: ink.random, width: 3, count: Math.round(t * 200) + 1 });
        },
        over: (p, t, ink) => {
          const k = 1 + t * (KMAX - 1);
          p.note("cap 1/k²", 3.4, 1 / 3.4 ** 2, { dx: 4, dy: -9, color: ink.theory });
          const y = s.tail(k);
          if (y >= 1e-6) p.dot(k, y, ink.random);
        },
      }),
    ];
  },
  readouts: (_, { shape }, t) => {
    const k = 1 + t * (KMAX - 1);
    const tail = SHAPES[shape].tail(k);
    return [
      { label: `Beyond ${num(k, 1)} standard deviations`, value: share(tail), ink: "random" },
      { label: "Cap for any shape", value: share(1 / (k * k)), ink: "theory" },
      { label: "Bell curve", value: share(SHAPES.normal.tail(k)) },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Chance of landing beyond k" },
    { mark: "line", ink: "theory", label: "Chebyshev's cap" },
    { mark: "line", ink: "ink", label: "The other shapes" },
  ],
});

export const scenes = { "markov-budget": markovBudget, "jensen-gap": jensenGap, "tail-caps": tailCaps };
