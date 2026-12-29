import { chart, histogram, range, scene } from "@/lib/engine/scene";
import type { Painter } from "@/lib/engine/draw";
import { int, num, pct } from "@/lib/format";
import { normCdf, normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { std } from "@/lib/quant/stats";
import { eigen2, eigenvalues3, lowestThird } from "./maths";

type Point = [number, number];

function arrow({ ctx }: Painter, [x0, y0]: Point, [x1, y1]: Point, color: string, width = 3) {
  const length = Math.hypot(x1 - x0, y1 - y0);
  if (length < 1) return;
  const [ux, uy] = [(x1 - x0) / length, (y1 - y0) / length];
  const head = Math.min(11, length * 0.6);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1 - ux * head * 0.8, y1 - uy * head * 0.8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 - ux * head - uy * head * 0.5, y1 - uy * head + ux * head * 0.5);
  ctx.lineTo(x1 - ux * head + uy * head * 0.5, y1 - uy * head - ux * head * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function trace({ ctx }: Painter, points: Point[], color: string, { width = 2, dash = [] as number[], alpha = 1 } = {}) {
  if (points.length < 2) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.setLineDash(dash);
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  ctx.restore();
}

function write({ ctx, ink }: Painter, text: string, x: number, y: number, color: string, align: CanvasTextAlign = "left") {
  ctx.save();
  ctx.font = `600 13px ${ink.font}`;
  ctx.textAlign = align;
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  ctx.strokeStyle = ink.sheet;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

const DEG = Math.PI / 180;
const degrees = (v: number) => `${int(v)}°`;

/** An arrow turns through half a circle, and the matrix moves it. */
const keepDirection = scene<{ a: number; d: number; b: number; view: string }, { high: number; low: number; at: number; turned: (deg: number) => number; variance: (deg: number) => number; most: number }>({
  title: "Arrows that keep their direction",
  description: "A short arrow turns through half a circle. A matrix sends it to a second, longer arrow. Most of the time the two arrows point in different directions. At two angles, a right angle apart, they lie on one line. A chart beside it shows by how many degrees the matrix turns the arrow, and touches zero at those two angles.",
  initial: { a: 2, d: 2, b: 1, view: "turn" },
  seconds: 9,
  controls: [
    {
      choice: "view",
      label: "The chart shows",
      options: [
        { value: "turn", label: "How far the arrow is turned" },
        { value: "variance", label: "The variance in that direction" },
      ],
    },
    { slider: "a", label: "Top left number", min: 0.5, max: 3, step: 0.1, text: (v) => num(v, 1) },
    { slider: "d", label: "Bottom right number", min: 0.5, max: 3, step: 0.1, text: (v) => num(v, 1) },
    { slider: "b", label: "The two numbers off the diagonal", min: -3, max: 3, step: 0.1, text: (v) => num(v, 1) },
  ],
  steps: [
    {
      from: 0,
      to: 0.25,
      guess: {
        question: "The matrix has 2 and 2 on the diagonal and 1 and 1 beside it. It moves an arrow of length 1. How long can the new arrow be at most?",
        min: 1,
        max: 6,
        step: 0.1,
        start: 2,
        truth: 3,
        format: (v) => num(v, 1),
        why: "In the direction (1, 1) both numbers of a row pull the same way, 2 + 1 = 3. No single entry shows this.",
      },
      caption: "The grey arrow has length 1. The blue one is where the matrix sends it. At first it is swung round. At 45° the two lie on one line, and the blue arrow is exactly 3 long.",
    },
    { from: 0.25, to: 0.75, caption: "Keep turning. Up to 45° the matrix pushed the arrow forward, and now it pulls it back. At 135° they line up again, and this time the length does not change: a factor of 1. There is no third direction." },
    { from: 0, to: 1, params: { view: "variance" }, caption: "Now read the matrix as a table of variances. The curve is the variance of a mix that points in each direction. Its highest and lowest points are the same two angles, and the heights are the same two factors, 3 and 1." },
    {
      from: 0.25,
      to: 0.75,
      params: { b: 2.5 },
      predict: { question: "Push the numbers beside the diagonal up to 2.5, above the 2 on it. What happens to the arrow at 135°?", options: ["It gets shorter and keeps its direction", "It shrinks to nothing", "It points backwards"], answer: 2, reveal: "The factor is 2 − 2.5 = −0.5. A negative factor turns the arrow round." },
      caption: "The factor at 135° is $-0.5$. For a matrix of variances that would be a mix with a **negative variance**. Nothing in the world has one, so this table cannot describe anything.",
    },
  ],
  time: { name: "Angle of the arrow", text: (t) => degrees(180 * t) },
  world: ({ a, d, b }) => {
    const { high, low, angle } = eigen2(a, b, d);
    const image = (deg: number): Point => {
      const [x, y] = [Math.cos(deg * DEG), Math.sin(deg * DEG)];
      return [a * x + b * y, b * x + d * y];
    };
    const turned = (deg: number) => {
      const [x, y] = image(deg);
      const [c, s] = [Math.cos(deg * DEG), Math.sin(deg * DEG)];
      return Math.abs(Math.atan2(c * y - s * x, c * x + s * y)) / DEG;
    };
    const variance = (deg: number) => {
      const [x, y] = image(deg);
      return x * Math.cos(deg * DEG) + y * Math.sin(deg * DEG);
    };
    return { high, low, at: angle / DEG, turned, variance, most: Math.max(...range(0, 180, 360).map(turned)) };
  },
  panels: ({ high, low, at, turned, variance, most }, { a, d, b, view }) => {
    const other = (at + 90) % 180;
    const reach = Math.max(1, Math.abs(high), Math.abs(low)) * 1.1;
    const turn = view === "turn";
    const top = turn ? Math.max(12, most * 1.15) : high * 1.15;
    const foot = turn ? 0 : Math.min(0, low * 1.4);
    return [
      {
        id: "arrows",
        label: "An arrow of length 1 and the arrow the matrix turns it into",
        height: 320,
        span: 6,
        draw: (p, t) => {
          const scale = Math.min(p.w, p.h) / 2 / reach;
          const at2 = (x: number, y: number): Point => [p.w / 2 + x * scale, p.h / 2 - y * scale];
          const image = (deg: number) => {
            const [x, y] = [Math.cos(deg * DEG), Math.sin(deg * DEG)];
            return at2(a * x + b * y, b * x + d * y);
          };
          const origin = at2(0, 0);
          const now = 180 * t;
          const circle = Array.from(range(0, 360, 90), (v) => at2(Math.cos(v * DEG), Math.sin(v * DEG)));
          trace(p, [at2(-reach, 0), at2(reach, 0)], p.ink.line, { width: 1 });
          trace(p, [at2(0, -reach), at2(0, reach)], p.ink.line, { width: 1 });
          trace(p, circle, p.ink.ink3, { width: 1.25, dash: [3, 4] });
          for (const deg of [at, other]) {
            const [x, y] = [Math.cos(deg * DEG) * reach * 1.4, Math.sin(deg * DEG) * reach * 1.4];
            if (now >= deg - 0.01) trace(p, [at2(-x, -y), at2(x, y)], p.ink.theory, { width: 1.75, dash: [6, 4] });
          }
          trace(p, Array.from(range(0, now, 90), image), p.ink.drift, { width: 1.75, alpha: 0.55 });
          arrow(p, origin, image(now), p.ink.drift, 3.5);
          arrow(p, origin, at2(Math.cos(now * DEG), Math.sin(now * DEG)), p.ink.ink2, 3);
        },
      },
      chart({
        id: "by-angle",
        label: turn ? "Degrees by which the matrix turns the arrow, by direction" : "Variance of a mix, by direction",
        height: 320,
        span: 6,
        scrub: true,
        x: { min: 0, max: 180, ticks: [0, 45, 90, 135, 180], format: degrees, label: "Direction of the grey arrow" },
        y: { min: foot, max: top, label: turn ? "Turned by, degrees" : "Variance in that direction", format: (v) => num(v, turn || Number.isInteger(v) ? 0 : 1) },
        draw: (p, t, ink) => {
          const f = turn ? turned : variance;
          p.rule("y", 0, { color: ink.ink3, dash: [] });
          for (const deg of [at, other]) p.rule("x", deg, { color: ink.theory });
          if (!turn) for (const v of [high, low]) p.rule("y", v, { color: ink.theory, alpha: 0.6 });
          p.curve(f, { color: ink.drift, width: 1.5, alpha: 0.3, points: 720 });
          p.curve(f, { color: ink.drift, width: 2.75, to: 180 * t, points: 720 });
        },
        over: (p, t, ink) => {
          p.dot(180 * t, (turn ? turned : variance)(180 * t), ink.drift);
          if (!turn) {
            p.note(`highest ${num(high, 1)}`, at > 90 ? 4 : 176, high, { dy: -6, color: ink.theory, align: at > 90 ? "left" : "right" });
            p.note(`lowest ${num(low, 1)}`, at > 90 ? 176 : 4, low, { dy: low < 0 ? 16 : -6, color: ink.theory, align: at > 90 ? "right" : "left" });
          }
        },
      }),
    ];
  },
  readouts: ({ high, low, turned, variance }, { a, b, d }, t) => {
    const deg = 180 * t;
    const [x, y] = [Math.cos(deg * DEG), Math.sin(deg * DEG)];
    return [
      { label: "Turned by", value: `${num(turned(deg), 1)}°`, ink: "drift" },
      { label: "Length of the new arrow", value: num(Math.hypot(a * x + b * y, b * x + d * y), 2), ink: "drift" },
      { label: "Variance in that direction", value: num(variance(deg), 2), theory: `between ${num(low, 2)} and ${num(high, 2)}`, ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "ink", label: "Arrow of length 1" },
    { mark: "line", ink: "drift", label: "Where the matrix sends it" },
    { mark: "dash", ink: "theory", label: "Directions that are kept" },
  ],
});

/** Correlation as the cosine of an angle: C swings round A while B stands still. */
const threeCorrelations = scene<{ ab: number; ac: number }, { a: number; c: number; bc: (deg: number) => number; lowest: number }>({
  title: "Two correlations limit the third",
  description: "Three arrows of length 1 start at the centre of a globe. The angle between two arrows stands for their correlation: a small angle means that they move together. A and B stand still. C swings round A at a fixed angle, from the side of B to the far side. A chart shows the smallest eigenvalue of the table of correlations, which falls to zero when the three arrows lie in one plane.",
  initial: { ab: 0.9, ac: 0.9 },
  seconds: 7,
  controls: [
    { slider: "ab", label: "Correlation of A and B", min: -0.95, max: 0.95, step: 0.05, text: (v) => num(v, 2) },
    { slider: "ac", label: "Correlation of A and C", min: -0.95, max: 0.95, step: 0.05, text: (v) => num(v, 2) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A moves with B, with a correlation of 0.9. A also moves with C, at 0.9. What is the lowest correlation B and C can have?",
        min: -1,
        max: 1,
        step: 0.01,
        start: 0,
        truth: 0.62,
        format: (v) => num(v, 2),
        why: "A correlation of 0.9 is an angle of 25.8°. B and C can be at most twice that apart, 51.7°, and the cosine of 51.7° is 0.62.",
      },
      caption: "The angle between two arrows is their correlation: 0.9 is 25.8°. C must stay 25.8° from A, so it can only swing round it. On the far side B and C are 51.7° apart, and that is a correlation of 0.62.",
    },
    { from: 0.35, to: 1, caption: "Look at the chart. As C swings away, the smallest eigenvalue of the table falls. It reaches **zero** at the moment the three arrows lie flat in one plane. To the left of that point lie tables that nobody can draw arrows for." },
    {
      from: 0,
      to: 1,
      params: { ab: 0.5, ac: 0.5 },
      predict: { question: "Now both correlations with A are 0.5. Can B and C move against each other?", options: ["No, both follow A", "Yes, down to −0.5", "Yes, down to −1"], answer: 1, reveal: "0.5 is an angle of 60°. Twice that is 120°, and its cosine is −0.5." },
      caption: "Weak links leave a lot of room. Both follow A, and still B and C can have a correlation of $-0.5$.",
    },
  ],
  time: { name: "C has swung round A by", text: (t) => degrees(180 * t) },
  world: ({ ab, ac }) => {
    const [a, c] = [Math.acos(ab), Math.acos(ac)];
    return { a, c, bc: (deg) => ab * ac + Math.sin(a) * Math.sin(c) * Math.cos(deg * DEG), lowest: lowestThird(ab, ac) };
  },
  panels: ({ a, c, bc }, { ab, ac }) => {
    const smallest = (r: number) => eigenvalues3(ab, ac, r)[0];
    return [
      {
        id: "globe",
        label: "Three arrows in space whose angles are the correlations",
        height: 330,
        span: 6,
        draw: (p, t) => {
          const { ink } = p;
          // When every arrow points upwards, the upper half of the globe is enough and can be drawn larger.
          const dome = a <= Math.PI / 2 && c <= Math.PI / 2;
          const size = dome ? Math.min(p.w * 0.46, p.h * 0.76) : Math.min(p.w * 0.42, p.h * 0.42);
          const centre: Point = [p.w / 2, p.h * (dome ? 0.93 : 0.52)];
          const [turn, tilt] = [-22 * DEG, 24 * DEG];
          /** A point in space, seen from a little above. */
          const see = ([x, y, z]: number[], far = 1): Point => {
            const right = x * Math.cos(turn) - y * Math.sin(turn);
            const deep = x * Math.sin(turn) + y * Math.cos(turn);
            return [centre[0] + right * size * far, centre[1] - (z * Math.cos(tilt) + deep * Math.sin(tilt)) * size * far];
          };
          const onGlobe = (down: number, round: number) => [Math.sin(down) * Math.cos(round), Math.sin(down) * Math.sin(round), Math.cos(down)];
          const [A, B, C] = [[0, 0, 1], onGlobe(a, 0), onGlobe(c, Math.PI * t)];
          /** The shortest way over the globe between two arrow tips. */
          const between = (u: number[], v: number[]) => {
            const angle = Math.acos(Math.min(1, Math.max(-1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2])));
            if (angle < 1e-6) return [see(u), see(v)];
            return Array.from(range(0, 1, 40), (f) => see([0, 1, 2].map((i) => (Math.sin((1 - f) * angle) * u[i] + Math.sin(f * angle) * v[i]) / Math.sin(angle))));
          };
          const circle = Array.from(range(0, dome ? 180 : 360, 90), (v): Point => [centre[0] + Math.cos(v * DEG) * size, centre[1] - Math.sin(v * DEG) * size]);
          trace(p, circle, ink.line, { width: 1.5 });
          if (!dome) trace(p, Array.from(range(0, 360, 90), (v) => see(onGlobe(Math.PI / 2, v * DEG))), ink.line, { width: 1 });
          trace(p, Array.from(range(0, 360, 90), (v) => see(onGlobe(c, v * DEG))), ink.ink3, { width: 1.25, dash: [3, 4] });
          trace(p, between(B, C), ink.random, { width: 7, alpha: 0.85 });
          trace(p, between(A, B), ink.drift, { width: 2.5 });
          trace(p, between(A, C), ink.drift, { width: 2.5 });
          const origin = see([0, 0, 0]);
          for (const [name, v] of [["A", A], ["B", B], ["C", C]] as const) {
            arrow(p, origin, see(v), ink.ink2, 3);
            const [x, y] = see(v, dome ? 1.09 : 1.13);
            write(p, name, x, y + 5, ink.ink, "center");
          }
        },
      },
      chart({
        id: "smallest",
        label: "Smallest eigenvalue of the table, by the correlation of B and C",
        height: 330,
        span: 6,
        x: { min: -1, max: 1, ticks: [-1, -0.5, 0, 0.5, 1], label: "Correlation of B and C", format: (v) => num(v, v % 1 ? 1 : 0) },
        y: { min: -1, max: 0.6, label: "Smallest eigenvalue", format: (v) => num(v, v % 1 ? 1 : 0) },
        draw: (p, t, ink) => {
          const xs = range(-1, 1, 200);
          const ys = xs.map(smallest);
          p.band(xs, xs.map(() => -1), xs.map(() => 0), ink.ink3, 0.12);
          p.rule("y", 0, { color: ink.ink2, dash: [] });
          p.line(xs, ys, { color: ink.theory, width: 1.75, alpha: 0.45 });
          const passed = range(bc(180 * t), bc(0), 100);
          p.line(passed, passed.map(smallest), { color: ink.theory, width: 3 });
        },
        over: (p, t, ink) => {
          p.note("no such world", 0.97, -0.88, { align: "right", color: ink.ink2 });
          p.dot(bc(180 * t), smallest(bc(180 * t)), ink.random, 5.5);
        },
      }),
    ];
  },
  readouts: ({ bc, lowest }, { ab, ac }, t) => {
    const r = bc(180 * t);
    return [
      { label: "Correlation of B and C", value: num(r, 2), theory: `lowest possible ${num(lowest, 2)}`, ink: "random" },
      { label: "Angle between B and C", value: `${num(Math.acos(Math.min(1, Math.max(-1, r))) / DEG, 1)}°`, ink: "random" },
      { label: "Smallest eigenvalue", value: num(Math.max(0, eigenvalues3(ab, ac, r)[0]), 3), theory: "0 at the edge", ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "The two fixed correlations" },
    { mark: "line", ink: "random", label: "B with C" },
    { mark: "line", ink: "theory", label: "Smallest eigenvalue" },
    { mark: "band", ink: "ink", label: "Impossible tables" },
  ],
});

const VOL = 20;
const LIMIT = -30;
const DRAWS = 6000;
const DOTS = 900;

/** Independent draws are mixed until they are correlated, and the portfolio's losses change with them. */
const mixingLuck = scene<{ rho: number; root: boolean; seed: number }, { one: Float64Array; two: Float64Array }>({
  title: "Mixing luck to order",
  description: "On the left, a round cloud of simulated yearly returns of two shares is drawn out into a slanted ellipse as part of the first share's luck is mixed into the second. On the right, the spread of a portfolio holding half of each grows wider at the same time, and more of it falls below a loss of 30%.",
  initial: { rho: 0.8, root: true, seed: 197 },
  seconds: 7,
  controls: [
    { slider: "rho", label: "Correlation wanted", min: -0.9, max: 0.9, step: 0.1, text: (v) => num(v, 1) },
    { toggle: "root", label: "Use the square root in the recipe" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Two shares each have a volatility of 20%, and you hold half of each. If they are unrelated, you lose over 30% in 1.7% of years. In what share of years when their correlation is 0.8?",
        min: 0,
        max: 20,
        step: 0.1,
        start: 2,
        truth: 5.7,
        format: (v) => `${num(v, 1)}%`,
        why: "The spread of the mix only grows from 14.1% to 19.0%. But a loss of 30% was 2.1 spreads away before and is 1.6 spreads away now, and there is far more of the bell out there.",
      },
      caption: "Every dot is one simulated year. Nothing new is drawn while the picture moves. A growing part of share 1's luck is mixed into share 2, and the round cloud becomes a slanted one. On the right the losses beyond 30% swell.",
    },
    { from: 1, to: 1, caption: "Read the numbers below. Share 2 still has a spread of 20%, as before. Only the **link** has changed. A check of each share on its own would have found nothing new." },
    {
      from: 0,
      to: 1,
      params: { root: false },
      predict: { question: "The recipe is 0.8 of share 1's luck plus 0.6 of fresh luck, because √(1 − 0.8²) = 0.6. What goes wrong if you forget the 0.6 and add the fresh luck in full?", options: ["Nothing much, the correlation is still 0.8", "Share 2 swings more than it should", "The correlation comes out too high"], answer: 1, reveal: "Its spread grows to 20% × √(1 + 0.8²) = 25.6%, and the correlation comes out as 0.62." },
      caption: "The cloud climbs out of its ellipse. Share 2 now has a spread of 25.6%, and the correlation is 0.62. Both are wrong, and the picture still looks reasonable. That is why the code below checks them.",
    },
  ],
  time: { name: "Correlation so far", text: (t, _, { rho }) => num(t * rho, 2) },
  world: ({ seed }) => {
    const rng = createRng(seed);
    return { one: Float64Array.from({ length: DRAWS }, rng.normal), two: Float64Array.from({ length: DRAWS }, rng.normal) };
  },
  panels: ({ one, two }, { rho, root }) => {
    const second = (t: number, i: number) => {
      const r = rho * t;
      return VOL * (r * one[i] + (root ? Math.sqrt(1 - r * r) : 1) * two[i]);
    };
    const percent = (v: number) => `${num(v, 0)}%`;
    return [
      chart({
        id: "cloud",
        label: "Simulated yearly returns of the two shares",
        height: 330,
        span: 6,
        x: { min: -75, max: 75, ticks: [-50, 0, 50], format: percent, label: "Share 1" },
        y: { min: -75, max: 75, ticks: [-50, 0, 50], format: percent, label: "Share 2" },
        draw: (p, t, ink) => {
          const { ctx } = p.p;
          ctx.save();
          ctx.fillStyle = ink.random;
          ctx.globalAlpha = 0.55;
          for (let i = 0; i < DOTS; i++) ctx.fillRect(p.x(VOL * one[i]) - 1.2, p.y(second(t, i)) - 1.2, 2.4, 2.4);
          ctx.restore();
          const r = rho * t;
          const ring = range(0, 2 * Math.PI, 120);
          p.line(ring.map((v) => 2 * VOL * Math.cos(v)), ring.map((v) => 2 * VOL * (r * Math.cos(v) + Math.sqrt(1 - r * r) * Math.sin(v))), { color: ink.theory, width: 2.25 });
        },
      }),
      chart({
        id: "mix",
        label: "Spread of the yearly return of a portfolio with half in each share",
        height: 330,
        span: 6,
        x: { min: -75, max: 75, ticks: [-60, -30, 0, 30, 60], format: percent, label: "Return of the mix" },
        y: { min: 0, max: 0.034, ticks: [], label: "How often, half in each" },
        margin: { left: 14 },
        draw: (p, t, ink) => {
          const mix = Float64Array.from({ length: DRAWS }, (_, i) => (VOL * one[i] + second(t, i)) / 2);
          const { left, width, density } = histogram(mix, -75, 75, 50);
          p.bars(left, width, density, ink.random, { alpha: 0.4 });
          const beyond = left.findIndex((v) => v >= LIMIT);
          p.bars(left.slice(0, beyond), width, density, ink.random);
          const sd = VOL * Math.sqrt((1 + rho * t) / 2);
          p.curve((v) => normPdf(v / sd) / sd, { color: ink.theory, width: 2.25 });
          p.rule("x", LIMIT, { color: ink.ink2 });
        },
        over: (p, _, ink) => p.note("lost over 30%", LIMIT, 0.03, { dx: -6, align: "right", color: ink.ink2 }),
      }),
    ];
  },
  readouts: ({ one, two }, { rho, root }, t) => {
    const r = rho * t;
    const fresh = root ? Math.sqrt(1 - r * r) : 1;
    const second = one.map((v, i) => r * v + fresh * two[i]);
    const [s1, s2] = [std(one), std(second)];
    let product = 0;
    let lost = 0;
    for (let i = 0; i < DRAWS; i++) {
      product += one[i] * second[i];
      if ((VOL * (one[i] + second[i])) / 2 < LIMIT) lost++;
    }
    return [
      { label: "Correlation", value: num(product / DRAWS / (s1 * s2), 2), theory: num(r, 2), ink: "random" },
      { label: "Spread of share 2", value: pct((VOL * s2) / 100, 1), theory: "20.0%", ink: "random" },
      { label: "Years that lose over 30%", value: pct(lost / DRAWS, 1), theory: pct(normCdf(LIMIT / (VOL * Math.sqrt((1 + r) / 2))), 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "cross", ink: "random", label: "Simulated years" },
    { mark: "line", ink: "theory", label: "What the correlation asks for" },
  ],
});

export const scenes = { "keep-direction": keepDirection, "three-correlations": threeCorrelations, "mixing-luck": mixingLuck };
