import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { createRng, type Rng } from "@/lib/quant/rng";
import { waitDensity, waitPhi, waitTail } from "./maths";

interface Shape {
  name: string;
  top: number;
  draw: (r: Rng) => number;
  across: (u: number) => number;
  up: (u: number) => number;
}

const SHAPES: Record<string, Shape> = {
  normal: { name: "Standard normal", top: 4, draw: (r) => r.normal(), across: (u) => Math.exp((-u * u) / 2), up: () => 0 },
  wait: { name: "Waiting time, 1 on average", top: 8, draw: (r) => -Math.log(r.uniform()), across: (u) => 1 / (1 + u * u), up: (u) => u / (1 + u * u) },
  coin: { name: "Coin: +1 or −1", top: 2 * Math.PI, draw: (r) => (r.uniform() < 0.5 ? 1 : -1), across: Math.cos, up: () => 0 },
  cauchy: { name: "Cauchy (no mean)", top: 4, draw: (r) => Math.tan(Math.PI * (r.uniform() - 0.5)), across: (u) => Math.exp(-u), up: () => 0 },
};
const GRID = 240;

/** Every draw turns an arrow. The average arrow is the characteristic function. */
const wrappedDraws = scene<{ shape: string; draws: number; seed: number }, { x: Float64Array; ring: Float64Array; u: Float64Array; across: Float64Array; up: Float64Array; top: number }>({
  title: "Arrows round a circle",
  description: "On the left, each random draw is a dot on a circle, turned from the right-hand side by u times its value. As u grows the dots spread round the circle. An arrow from the centre points to their average, and gets shorter. On the right, the sideways and the upward part of that average arrow are drawn against u, on top of the exact characteristic function.",
  initial: { shape: "normal", draws: 1000, seed: 2 },
  seconds: 9,
  controls: [
    { choice: "shape", label: "Each number comes from", options: Object.entries(SHAPES).map(([value, s]) => ({ value, label: s.name })) },
    { slider: "draws", label: "How many draws", min: 20, max: 2000, step: 20 },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.5,
      guess: {
        question: "1,000 people each hold an arrow of length 1 and turn it by twice their own standard normal number, in radians. Average the arrows. How long is the average?",
        min: 0,
        max: 1,
        step: 0.01,
        start: 0.5,
        truth: 0.14,
        format: (v) => num(v, 2),
        why: "Turned by 2Z, the arrows already point almost everywhere, and opposite arrows cancel. The exact answer is e to the power −2, which is 0.135.",
      },
      caption: "Every dot starts on the right. As $u$ grows, large draws turn faster than small ones and the dots fan out. The orange arrow is their average. It shrinks, because arrows that point in opposite directions cancel.",
    },
    { from: 0.5, to: 1, caption: "Now the dots go right round the circle and the exact length falls to 0.0003. The arrow you see does not get that short. With 1,000 draws it keeps trembling at about $1/\\sqrt{1000} = 0.03$. That is sampling noise." },
    { from: 0, to: 1, params: { shape: "wait" }, caption: "Waiting times are never negative, so every arrow turns the same way. The average now points **up** as well as across. The upward part stays at zero only for a distribution that is symmetric around 0." },
    {
      from: 0,
      to: 1,
      params: { shape: "coin" },
      predict: { question: "A coin gives +1 or −1. What does the average arrow do as u keeps growing?", options: ["It shrinks to nothing, as before", "It comes back to full length", "It settles at half its length"], answer: 1, reveal: "At u = π both kinds of draw point to the left, and the average has length 1 again." },
      caption: "There are only two places a dot can be, mirror images of each other. The average is $\\cos u$. An arrow that keeps coming back is the mark of values on an even grid.",
    },
    { from: 0, to: 1, params: { shape: "cauchy" }, caption: "Look at the very start. The other curves leave 1 along a flat top. This one drops at once, with a **corner**. The exact curve is $e^{-|u|}$. A corner at zero is what a missing mean looks like." },
  ],
  time: { name: "Turning speed u", text: (t, { top }) => `u = ${num(t * top, 2)}` },
  world: ({ shape, draws, seed }) => {
    const s = SHAPES[shape];
    const rng = createRng(seed);
    const x = Float64Array.from({ length: draws }, () => s.draw(rng));
    const ring = Float64Array.from({ length: draws }, () => 1 + 0.13 * rng.uniform());
    const u = range(0, s.top, GRID);
    const across = new Float64Array(GRID + 1);
    const up = new Float64Array(GRID + 1);
    for (let i = 0; i <= GRID; i++) {
      for (let j = 0; j < draws; j++) {
        across[i] += Math.cos(u[i] * x[j]) / draws;
        up[i] += Math.sin(u[i] * x[j]) / draws;
      }
    }
    return { x, ring, u, across, up, top: s.top };
  },
  panels: ({ x, ring, u, across, up, top }, { shape }) => {
    const s = SHAPES[shape];
    return [
      {
        id: "circle",
        label: "One dot on a circle for each draw, and the average arrow",
        height: 330,
        span: 6,
        draw(p, t) {
          const { ctx, w, h, ink } = p;
          const at = t * top;
          const i = Math.round(t * GRID);
          const r = Math.min(w, h - 20) / 2 / 1.2;
          const cx = w / 2;
          const cy = 20 + (h - 20) / 2;
          ctx.save();
          ctx.strokeStyle = ink.line;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx - r * 1.14, cy);
          ctx.lineTo(cx + r * 1.14, cy);
          ctx.moveTo(cx, cy - r * 1.14);
          ctx.lineTo(cx, cy + r * 1.14);
          ctx.stroke();
          ctx.strokeStyle = ink.ink3;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, 7);
          ctx.stroke();
          ctx.fillStyle = ink.random;
          ctx.globalAlpha = x.length > 300 ? 0.4 : 0.75;
          for (let j = 0; j < x.length; j++) {
            ctx.beginPath();
            ctx.arc(cx + r * ring[j] * Math.cos(at * x[j]), cy - r * ring[j] * Math.sin(at * x[j]), 1.9, 0, 7);
            ctx.fill();
          }
          // where the average has been, then the average itself
          ctx.globalAlpha = 0.55;
          ctx.strokeStyle = ink.random;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          for (let k = 0; k <= i; k++) ctx.lineTo(cx + r * across[k], cy - r * up[k]);
          ctx.stroke();
          ctx.globalAlpha = 1;
          const ax = cx + r * across[i];
          const ay = cy - r * up[i];
          ctx.lineWidth = 4;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(ax, ay);
          ctx.stroke();
          ctx.fillStyle = ink.random;
          ctx.beginPath();
          ctx.arc(ax, ay, 6, 0, 7);
          ctx.fill();
          ctx.strokeStyle = ink.theory;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(cx + r * s.across(at), cy - r * s.up(at), 10, 0, 7);
          ctx.stroke();
          ctx.fillStyle = ink.ink2;
          ctx.font = `500 12px ${ink.font}`;
          ctx.textAlign = "left";
          ctx.fillText("Each dot: one draw, turned by u × its value", 2, 13);
          ctx.restore();
        },
      },
      chart({
        id: "average",
        label: "The average arrow, across and up, against u",
        height: 330,
        span: 6,
        scrub: true,
        x: { min: 0, max: top, label: "Turning speed u" },
        y: { min: -1.1, max: 1.1, label: "Average arrow: across, and up", ticks: [-1, -0.5, 0, 0.5, 1], format: (v) => num(v, 1) },
        draw: (p, t, ink) => {
          const n = Math.round(t * GRID) + 1;
          p.line(u, across, { color: ink.random, width: 3, count: n });
          p.line(u, up, { color: ink.random, width: 1.75, alpha: 0.75, count: n });
          p.curve(s.across, { color: ink.theory, dash: [6, 4], width: 1.75 });
          p.curve(s.up, { color: ink.theory, dash: [2, 4], width: 1.75 });
        },
        over: (p, t, ink) => {
          const i = Math.round(t * GRID);
          const side = t > 0.7 ? { align: "right" as const, dx: -9 } : { align: "left" as const, dx: 9 };
          const over = across[i] >= up[i];
          p.dot(u[i], up[i], ink.random, 3.5);
          p.dot(u[i], across[i], ink.random);
          p.note("across", u[i], across[i], { ...side, dy: over ? -9 : 18, color: ink.random });
          p.note("up", u[i], up[i], { ...side, dy: over ? 18 : -9, color: ink.random });
        },
      }),
    ];
  },
  readouts: ({ across, up }, { shape }, t) => {
    const s = SHAPES[shape];
    const i = Math.round(t * GRID);
    const at = (i / GRID) * s.top;
    return [
      { label: "Length of the average arrow", value: num(Math.hypot(across[i], up[i]), 3), theory: num(Math.hypot(s.across(at), s.up(at)), 3), ink: "random" },
      { label: "Across: average of cos(uX)", value: num(across[i], 3), theory: num(s.across(at), 3), ink: "random" },
      { label: "Up: average of sin(uX)", value: num(up[i], 3), theory: num(s.up(at), 3), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Average of the draws" },
    { mark: "dash", ink: "theory", label: "Exact characteristic function" },
  ],
});

const TOP = 6;
const XS = 220;
const US = 240;

/** The density of a total waiting time, put together from its characteristic function. */
const densityFromWaves = scene<{ patients: number; sims: boolean }, { x: Float64Array; built: Float64Array; tail: Float64Array; exact: Float64Array; bars: ReturnType<typeof histogram>; end: number; peak: number }>({
  title: "A density built from waves",
  description: "On the left, waves of higher and higher frequency are stacked above each other. Their heights come from the characteristic function of a waiting time, and get smaller as the frequency rises. On the right, the sum of the waves so far turns from one broad swell into the density of the waiting time.",
  initial: { patients: 3, sims: false },
  seconds: 10,
  controls: [
    { slider: "patients", label: "Patients ahead of you", min: 1, max: 8, step: 1 },
    { toggle: "sims", label: "Show 5,000 simulated waits" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Three patients are ahead of you. A consultation takes 10 minutes on average, so you expect to wait 30. How likely is a wait of more than 45 minutes?",
        min: 0,
        max: 60,
        step: 0.1,
        start: 5,
        truth: 17.4,
        format: (v) => `${num(v, 1)}%`,
        why: "Consultations vary a lot, and the total of three has a long right tail. The answer is read from the waves alone, and it matches the exact 17.36%.",
      },
      caption: "Each new wave is faster and smaller than the one before. Their sizes and starting points come from the characteristic function. On the right they are added up, and the density takes shape.",
    },
    { from: 0, to: 0.17, caption: "Stop early, with slow waves only. There is a hump, but it is too low and stands too far to the right, and part of it lies over **negative** waits, which cannot happen. The fast waves carry the detail." },
    {
      from: 0,
      to: 1,
      params: { patients: 1 },
      predict: { question: "Now one patient. The density jumps from 0 to its highest point at zero minutes, like a cliff. What will the waves make of it?", options: ["The same clean picture", "Ripples around the cliff", "Nothing like it at all"], answer: 1, reveal: "A cliff needs endlessly fast waves, and we stopped at a frequency of 6." },
      caption: "The characteristic function of one wait shrinks slowly, like $1/u$, so the waves that were left out still matter. In pricing code this is called truncation error.",
    },
    { from: 0, to: 1, params: { patients: 8, sims: true }, caption: "Eight patients. The function is multiplied by itself eight times, so it dies quickly and a few slow waves are enough. The orange bars are 5,000 simulated waits. No list of pairs was ever written down." },
  ],
  time: { name: "Highest frequency used", text: (t) => `${num(t * TOP, 1)} per 10 min` },
  world: ({ patients: k }) => {
    const end = Math.ceil((k + 4.2 * Math.sqrt(k)) / 2) * 2;
    const x = range(-2, end, XS);
    const built = new Float64Array((US + 1) * (XS + 1));
    const tail = new Float64Array(US + 1);
    tail[0] = 0.5;
    const du = TOP / US;
    for (let i = 1; i <= US; i++) {
      const u = (i - 0.5) * du;
      const { size, angle } = waitPhi(u, k);
      for (let j = 0; j <= XS; j++) built[i * (XS + 1) + j] = built[(i - 1) * (XS + 1) + j] + (size * Math.cos(angle - u * x[j]) * du) / Math.PI / 10;
      tail[i] = tail[i - 1] + (size * Math.sin(angle - 4.5 * u) * du) / u / Math.PI;
    }
    const rng = createRng(12);
    const waits = Float64Array.from({ length: 5000 }, () => {
      let s = 0;
      for (let j = 0; j < k; j++) s -= Math.log(rng.uniform());
      return s;
    });
    const h = histogram(waits, 0, end, end * 2);
    const exact = x.map((v) => waitDensity(v, k) / 10);
    return { x: x.map((v) => 10 * v), built, tail, exact, bars: { left: h.left.map((v) => 10 * v), width: 10 * h.width, density: h.density.map((v) => v / 10) }, end: 10 * end, peak: Math.max(...exact) };
  },
  panels: ({ x, built, exact, bars, end, peak }, { patients: k, sims }) => {
    const axis = { min: -20, max: end, label: "Minutes" };
    return [
      chart({
        id: "waves",
        label: "Waves of rising frequency, each with the height the characteristic function gives it",
        height: 330,
        span: 6,
        x: axis,
        y: { min: -0.5, max: TOP + 1, label: "One wave for each frequency", ticks: [1, 2, 3, 4, 5, 6] },
        draw: (p, t, ink) => {
          for (let u = 0.5; u <= TOP + 1e-9; u += 0.5) {
            const seen = Math.min(Math.max((t * TOP - u + 0.5) / 0.5, 0), 1);
            if (!seen) break;
            const { size, angle } = waitPhi(u, k);
            const newest = t * TOP < u + 0.25;
            p.line(x, x.map((v) => u + 0.75 * size * Math.cos(angle - (u * v) / 10)), { color: ink.drift, width: newest ? 2.5 : 1.75, alpha: seen * (newest ? 1 : 0.65) });
          }
        },
      }),
      chart({
        id: "sum",
        label: "The sum of the waves so far, beside the exact density",
        height: 330,
        span: 6,
        x: axis,
        y: { min: -0.25 * peak, max: 1.3 * peak, label: "Chance per minute", format: (v) => (v === 0 ? "0" : num(v, 3)) },
        margin: { left: 54 },
        draw: (p, t, ink) => {
          if (sims) p.bars(bars.left, bars.width, bars.density, ink.random, { alpha: 0.4 });
          p.rule("y", 0, { color: ink.ink3, dash: [] });
          p.rule("x", 45, { color: ink.ink3, width: 1 });
          p.line(x, exact, { color: ink.theory, dash: [6, 4], width: 2 });
          const i = Math.round(t * US);
          p.line(x, built.subarray(i * (XS + 1), (i + 1) * (XS + 1)), { color: ink.drift, width: 2.75 });
        },
        over: (p, _, ink) => p.note("45 min", 45, 1.3 * peak, { dx: 5, dy: 12, color: ink.ink2 }),
      }),
    ];
  },
  readouts: ({ tail }, { patients: k }, t) => [
    { label: "Chance of more than 45 minutes", value: pct(tail[Math.round(t * US)], 2), theory: pct(waitTail(4.5, k), 2), ink: "drift" },
    { label: "Size of the newest wave", value: num(waitPhi(t * TOP, k).size, 4), ink: "drift" },
    { label: "Average wait", value: `${10 * k} minutes`, ink: "theory" },
  ],
  legend: ({ sims }) => [
    { mark: "line", ink: "drift", label: "Waves, and their sum" },
    { mark: "dash", ink: "theory", label: "Exact density" },
    ...(sims ? [{ mark: "bar" as const, ink: "random" as const, label: "5,000 simulated waits" }] : []),
  ],
});

export const scenes = { "wrapped-draws": wrappedDraws, "density-from-waves": densityFromWaves };
