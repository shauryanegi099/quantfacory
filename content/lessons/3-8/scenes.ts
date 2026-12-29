import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { ASSETS, assetDays, covariances, CURVE, curveDay, dot, ownDirections, WORKERS, YEARS } from "./maths";

const PEOPLE = 160;
const UNITS: Record<string, { stretch: [number, number]; names: [string, string] }> = {
  cm: { stretch: [1, 1], names: ["sleeve, cm", "trousers, cm"] },
  inch: { stretch: [1, 1 / 2.54], names: ["sleeve, cm", "trousers, inches"] },
  own: { stretch: [1 / 3, 1 / Math.sqrt(21)], names: ["sleeve, in its own spread", "trousers, in their own spread"] },
};

/** A cloud whose measured covariance table is exactly WORKERS. */
function cloud(seed: number): [number, number][] {
  const rng = createRng(seed);
  const raw = Array.from({ length: PEOPLE }, () => [rng.normal(), rng.normal()]);
  const mean = [0, 1].map((j) => raw.reduce((s, p) => s + p[j] / PEOPLE, 0));
  const sum = (i: number, j: number) => raw.reduce((s, p) => s + ((p[i] - mean[i]) * (p[j] - mean[j])) / (PEOPLE - 1), 0);
  const [a, b, d] = [sum(0, 0), sum(0, 1), sum(1, 1)];
  const down = Math.sqrt(d - (b * b) / a);
  const [l, m, k] = [3, 8 / 3, Math.sqrt(21 - 64 / 9)];
  return raw.map((p) => {
    const z1 = (p[0] - mean[0]) / Math.sqrt(a);
    const z2 = (p[1] - mean[1] - (b / a) * (p[0] - mean[0])) / down;
    return [l * z1, m * z1 + k * z2];
  });
}

interface Workers {
  points: [number, number][];
  table: [number, number, number];
  total: number;
  best: number;
  names: [string, string];
  half: number;
}
const RAD = Math.PI / 180;
const shareAt = ({ table: [a, b, d], total }: Workers, degrees: number) => {
  const [c, s] = [Math.cos(degrees * RAD), Math.sin(degrees * RAD)];
  return (c * c * a + 2 * c * s * b + s * s * d) / total;
};

/** A line turns through a cloud. Where do the shadows spread out the most? */
const workers = scene<{ unit: string; seed: number }, Workers>({
  title: "One number for each worker",
  description:
    "On the left, 160 workers are drawn as dots, by the length of their sleeves and of their trousers, counted from the average. A line turns through the middle of the cloud, and every dot drops a shadow on it at a right angle. On the right, a curve follows how much of the total spread the shadows keep. It is 30% when the line follows the sleeves, 70% when it follows the trousers, and 83% at the best angle in between, which leans towards both. The line at a right angle to the best one keeps the least, 17%.",
  initial: { unit: "cm", seed: 5 },
  seconds: 9,
  controls: [
    {
      choice: "unit",
      label: "Trousers measured in",
      options: [
        { value: "cm", label: "centimetres" },
        { value: "inch", label: "inches" },
        { value: "own", label: "own spread (both)" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.3524,
      guess: {
        question: "Sleeves have a variance of 9 and trousers one of 21, so the total is 30. With the trousers alone you keep 70% of it. You may mix both lengths into one number per worker: the shadow of each dot on one line. How much of the total can one number keep?",
        min: 30,
        max: 100,
        start: 70,
        truth: 83,
        format: (v) => `${num(v, 0)}%`,
        why: "Long arms and long legs come together. A line that leans towards both follows the cloud, and its shadows keep 83%.",
      },
      caption: "The line starts along the sleeves and turns until the orange shadows are spread out the most. That is at 63 degrees, along the length of the cloud.",
    },
    {
      from: 0.3524,
      to: 0.8524,
      predict: {
        question: "The line keeps turning. Where do the shadows keep the least?",
        options: ["Along the sleeves", "Along the trousers", "At a right angle to the best line"],
        answer: 2,
        reveal: "The worst line is always at a right angle to the best one. What one of them loses, the other keeps: 83% and 17%.",
      },
      caption: "Now the shadows crowd together in the middle. The best and the worst line are the two **own directions** of the table of covariances.",
    },
    {
      from: 0,
      to: 0.1323,
      params: { unit: "inch" },
      caption: "The same people, with trousers in inches. Their numbers are smaller, so the cloud is flatter, and the best line has turned to 24 degrees, towards the sleeves. **The answer depends on the units.**",
    },
    {
      from: 0,
      to: 0.25,
      params: { unit: "own" },
      caption: "Count each length in its own standard deviation, and the units are gone. For two lengths that rise together the best line is then at 45 degrees, for any correlation. It keeps 79%.",
    },
  ],
  time: { name: "Angle of the line", text: (t) => `${num(180 * t, 0)}°` },
  world: ({ unit, seed }) => {
    const { stretch, names } = UNITS[unit];
    const points = cloud(seed).map(([x, y]): [number, number] => [x * stretch[0], y * stretch[1]]);
    const a = WORKERS[0][0] * stretch[0] ** 2;
    const b = WORKERS[0][1] * stretch[0] * stretch[1];
    const d = WORKERS[1][1] * stretch[1] ** 2;
    return { points, table: [a, b, d], total: a + d, best: (0.5 * Math.atan2(2 * b, a - d)) / RAD, names, half: 1.03 * Math.max(...points.map(([x, y]) => Math.hypot(x, y))) };
  },
  panels: (world) => {
    const angles = range(0, 180, 180);
    const { points, names, half } = world;
    return [
      {
        id: "cloud",
        label: "Workers by sleeve and trouser length, with a line that turns and the shadows on it",
        height: 340,
        span: 6,
        draw(p, t) {
          const { ctx, w, h, ink } = p;
          const scale = Math.min(w, h) / (2 * half);
          const at = (x: number, y: number): [number, number] => [w / 2 + x * scale, h / 2 - y * scale];
          const stroke = (from: [number, number], to: [number, number], color: string, width: number, alpha = 1) => {
            ctx.strokeStyle = color;
            ctx.lineWidth = width;
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.moveTo(...from);
            ctx.lineTo(...to);
            ctx.stroke();
            ctx.globalAlpha = 1;
          };
          stroke(at(-half, 0), at(half, 0), ink.line, 1);
          stroke(at(0, -half), at(0, half), ink.line, 1);
          const [c, s] = [Math.cos(180 * t * RAD), Math.sin(180 * t * RAD)];
          const shadows = points.map(([x, y]) => x * c + y * s);
          points.forEach(([x, y], i) => stroke(at(x, y), at(shadows[i] * c, shadows[i] * s), ink.ink3, 1, 0.35));
          stroke(at(-half * c, -half * s), at(half * c, half * s), ink.theory, 2.5);
          const disc = (x: number, y: number, r: number, color: string, alpha = 1) => {
            ctx.globalAlpha = alpha;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(...at(x, y), r, 0, 2 * Math.PI);
            ctx.fill();
            ctx.globalAlpha = 1;
          };
          for (const [x, y] of points) disc(x, y, 2.6, ink.drift, 0.85);
          for (const v of shadows) disc(v * c, v * s, 2.6, ink.random, 0.9);
          ctx.font = `500 12px ${ink.font}`;
          ctx.fillStyle = ink.ink2;
          ctx.textAlign = "right";
          ctx.fillText(names[0], w - 4, h / 2 + 16);
          ctx.textAlign = "left";
          ctx.fillText(names[1], w / 2 + 6, 12);
        },
      },
      chart({
        id: "share",
        label: "Share of the total variance that the shadows keep, by angle",
        height: 340,
        span: 6,
        scrub: true,
        x: { min: 0, max: 180, label: "Angle of the line", ticks: [0, 45, 90, 135, 180], format: (v) => `${num(v, 0)}°` },
        y: { min: 0, max: 1, label: "Share kept", format: (v) => pct(v, 0) },
        reveal: true,
        still: (p, ink) => p.line(angles, angles.map((a) => shareAt(world, a)), { color: ink.random, width: 2.5 }),
        over: (p, t, ink) => p.dot(180 * t, shareAt(world, 180 * t), ink.random),
      }),
    ];
  },
  readouts: (world, _, t) => [
    { label: "Weights of sleeve and trousers", value: `${num(Math.cos(180 * t * RAD), 2)} and ${num(Math.sin(180 * t * RAD), 2)}`, ink: "theory" },
    { label: "Share kept by one number", value: pct(shareAt(world, 180 * t), 0), ink: "random" },
    { label: "Lost", value: pct(1 - shareAt(world, 180 * t), 0) },
  ],
  legend: [
    { mark: "dot", ink: "drift", label: "A worker" },
    { mark: "dot", ink: "random", label: "The worker's shadow on the line" },
    { mark: "line", ink: "theory", label: "The line that turns" },
  ],
});

const OWN = ownDirections(CURVE);
const TOTAL = OWN.values.reduce((s, v) => s + v, 0);
const NAMES = ["level", "slope", "bend"];
const KEEP = 3;
/** How much of direction k is added at time t. */
const part = (t: number, k: number) => Math.min(1, Math.max(0, KEEP * t - k));
const yearsLabel = (i: number) => (YEARS[Math.round(i)] < 1 ? "6 m" : `${YEARS[Math.round(i)]} y`);

/** One day of the curve, rebuilt from the strongest directions. */
const rates = scene<{ day: number; seed: number }, { change: number[]; scores: number[]; top: number }>({
  title: "Ten rates, three moves",
  description:
    "On the left, ten orange dots show how much ten interest rates, from half a year to thirty years, changed on one made-up day. A teal curve rebuilds the day. It starts flat at zero, then adds the first own direction, in which all rates move together, then the second, in which short and long rates move against each other, then the third, in which the middle moves against both ends. After three directions the curve runs through nearly all dots. On the right, the shapes of the three directions are drawn as they are added.",
  initial: { day: 36, seed: 4 },
  seconds: 9,
  controls: [{ slider: "day", label: "Day", min: 1, max: 40, step: 1, text: (v) => `${int(v)}` }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Ten interest rates change every day, from the half-year to the 30-year rate. How many numbers a day do you need to keep 99% of the total variance of these changes?",
        min: 1,
        max: 10,
        step: 1,
        start: 8,
        truth: 3,
        format: (v) => num(v, 0),
        why: "Neighbouring rates move almost together, so ten changes are far from ten separate pieces of news. Three directions keep 99.4%.",
      },
      caption: "The teal curve first moves as a whole (**level**), then tilts (**slope**), then bends (**bend**, also called curvature). On this day the first two do nearly all the work.",
    },
    {
      from: 0,
      to: 1,
      params: { day: 2 },
      predict: {
        question: "On another day short rates fall and long rates rise. Which direction carries this day?",
        options: ["The level", "The slope", "The bend"],
        answer: 1,
        reveal: "93% of this day is slope. The level is the strongest direction on average, and not on every day.",
      },
      caption: "Look at the teal curve while the level is added: it hardly moves. The second direction then brings it onto the dots.",
    },
    {
      from: 0,
      to: 1,
      params: { day: 28 },
      caption: "Here both ends rise and the middle falls. Level and slope leave the day almost unexplained, and the bend fits it. The third direction has a small share on average. **On some days it does most of the work.**",
    },
  ],
  time: { name: "Directions added", text: (t) => num(KEEP * t, 1) },
  world: ({ day, seed }) => {
    const rng = createRng(seed);
    let change: number[] = [];
    for (let d = 0; d < day; d++) change = curveDay(rng);
    const scores = OWN.vectors.slice(0, KEEP).map((v) => dot(v, change));
    return { change, scores, top: 1.15 * Math.max(5, ...change.map(Math.abs)) };
  },
  panels: ({ change, scores, top }) => {
    const at = range(0, 9, 9);
    const x = { min: -0.4, max: 9.4, label: "Maturity", ticks: [0, 2, 4, 6, 9], format: yearsLabel };
    return [
      chart({
        id: "day",
        label: "Change of ten interest rates on one day, and the day rebuilt",
        height: 330,
        span: 6,
        x,
        y: { min: -top, max: top, label: "Change, basis points", format: (v) => num(v, 0) },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.line, dash: [] });
          p.line(at, at.map((i) => scores.reduce((s, score, k) => s + part(t, k) * score * OWN.vectors[k][i], 0)), { color: ink.theory, width: 2.75 });
          change.forEach((c, i) => p.dot(i, c, ink.random, 4));
        },
      }),
      chart({
        id: "shapes",
        label: "The shapes of the three directions",
        height: 330,
        span: 6,
        x,
        y: { min: -0.65, max: 0.75, label: "Weight of each rate", format: (v) => num(v, 1) },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.line, dash: [] });
          const looks = [
            { color: ink.drift, dash: [] as number[] },
            { color: ink.theory, dash: [7, 4] },
            { color: ink.ink, dash: [2, 4] },
          ];
          looks.forEach(({ color, dash }, k) => {
            const alpha = part(t, k);
            if (alpha > 0) p.line(at, OWN.vectors[k], { color, dash, width: 2.5, alpha });
          });
        },
      }),
    ];
  },
  readouts: ({ change, scores }, _, t) => {
    const used = Math.floor(KEEP * t + 1e-9);
    const today = dot(change, change);
    return [
      { label: "Directions used", value: used ? NAMES.slice(0, used).join(", ") : "none yet", ink: "theory" },
      { label: "Kept of an average day", value: pct(OWN.values.slice(0, used).reduce((s, v) => s + v, 0) / TOTAL, 1), ink: "theory" },
      { label: "Kept of this day", value: pct(scores.slice(0, used).reduce((s, v) => s + v * v, 0) / today, 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Change of a rate" },
    { mark: "line", ink: "theory", label: "The day rebuilt" },
    { mark: "line", ink: "drift", label: "Level" },
    { mark: "dash", ink: "theory", label: "Slope" },
    { mark: "dash", ink: "ink", label: "Bend" },
  ],
});

const FEW = 10;
const MANY = 1000;
const COUNTS = Array.from({ length: 41 }, (_, i) => Math.round(FEW * (MANY / FEW) ** (i / 40)));
const countAt = (t: number) => Math.min(COUNTS.length - 1, Math.max(0, Math.round(t * (COUNTS.length - 1))));
const timeOf = (days: number) => Math.log(days / FEW) / Math.log(MANY / FEW);

/** The strongest direction in a sample, when there is none in truth. */
const luck = scene<{ common: number; seed: number }, { shares: number[][] }>({
  title: "A direction made of luck",
  description:
    "Twenty shares are equally volatile and have nothing in common, so every direction has the same true share of 5%. On the left, twenty bars show the eigenvalues of the table estimated from the days so far, from the largest to the smallest, as shares of the total. With ten days they fall steeply and more than half are zero. With more days they slowly level out towards 5%. On the right, a line follows the largest bar as days come in, from about a quarter down to 6% after a thousand days. When a real common move is added, the first bar stands far above all others and stays there.",
  initial: { common: 0, seed: 7 },
  seconds: 9,
  controls: [{ slider: "common", label: "Variance that all shares have in common", min: 0, max: 0.6, step: 0.05, text: (v) => pct(v, 0) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: timeOf(60),
      guess: {
        question: "Twenty shares are equally volatile and have nothing in common. In truth no direction is stronger than another, and each has a share of 5%. You estimate the table from 60 days. What share does the strongest direction seem to have, on average over many such samples?",
        min: 5,
        max: 30,
        step: 0.5,
        start: 5,
        truth: 11.5,
        format: (v) => `${num(v, 1)}%`,
        why: "The method looks for the direction in which these 60 days happened to vary the most, and luck always offers one. It looks more than twice as strong as it is.",
      },
      caption: "The teal line marks the truth, 5% for every direction. The first bars stand far above it and the last ones far below. **None of these differences are real.**",
    },
    {
      from: timeOf(60),
      to: 1,
      predict: {
        question: "How large does the first direction look after 1,000 days?",
        options: ["Still about 11%", "About 6%", "Exactly 5%"],
        answer: 1,
        reveal: "The estimate gets better, and slowly. Even 1,000 days for 20 shares leave the first bar above the truth.",
      },
      caption: "The staircase of bars flattens with more days, and the orange line falls towards the teal one. It comes from above, because the largest of many noisy numbers is too large.",
    },
    {
      from: 0,
      to: 1,
      params: { common: 0.3 },
      caption: "Now 30% of each share's variance is a move that all of them have in common. The first direction has a true share of 33.5%, and it stands out with a few dozen days. This is what a real direction looks like.",
    },
  ],
  time: { name: "Days in the sample", text: (t) => int(COUNTS[countAt(t)]) },
  world: ({ common, seed }) => {
    const rows = assetDays(MANY, common, seed);
    return {
      shares: covariances(rows, COUNTS).map((table) => {
        const { values } = ownDirections(table, false);
        const total = values.reduce((s, v) => s + v, 0);
        return values.map((v) => Math.max(0, v) / total);
      }),
    };
  },
  panels: ({ shares }, { common }) => {
    const truth = (1 + (ASSETS - 1) * common) / ASSETS;
    const top = Math.max(0.3, 1.08 * shares[0][0]);
    const logs = COUNTS.map(Math.log10);
    return [
      chart({
        id: "bars",
        label: "Share of each of the twenty directions in the estimated table",
        height: 320,
        span: 6,
        x: { min: 0, max: ASSETS, label: "Directions, the strongest first", ticks: [] },
        y: { min: 0, max: top, label: "Share of the variance", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          p.bars(range(0, ASSETS - 1, ASSETS - 1), 1, shares[countAt(t)], ink.random, { alpha: 0.75, gap: 2 });
          p.line([0, 1], [truth, truth], { color: ink.theory, width: 2.5 });
          p.line([1, ASSETS], [(1 - common) / ASSETS, (1 - common) / ASSETS], { color: ink.theory, width: 2.5 });
        },
      }),
      chart({
        id: "first",
        label: "Share of the first direction, by the number of days",
        height: 320,
        span: 6,
        scrub: true,
        x: { min: 1, max: 3, label: "Days in the sample", ticks: [1, 1.7782, 2.3979, 3], format: (v) => int(Math.round(10 ** v)) },
        y: { min: 0, max: top, label: "Share of the first", format: (v) => pct(v, 0) },
        reveal: true,
        still: (p, ink) => p.line(logs, shares.map((s) => s[0]), { color: ink.random, width: 2.5 }),
        over: (p, t, ink) => {
          p.rule("y", truth, { color: ink.theory, width: 2 });
          p.dot(logs[countAt(t)], shares[countAt(t)][0], ink.random);
        },
      }),
    ];
  },
  readouts: ({ shares }, { common }, t) => [
    { label: "First direction in the sample", value: pct(shares[countAt(t)][0], 1), theory: pct((1 + (ASSETS - 1) * common) / ASSETS, 1), ink: "random" },
    { label: "Last direction in the sample", value: pct(shares[countAt(t)][ASSETS - 1], 1), theory: pct((1 - common) / ASSETS, 1), ink: "random" },
  ],
  legend: [
    { mark: "bar", ink: "random", label: "Estimated from the days so far" },
    { mark: "line", ink: "theory", label: "The truth" },
  ],
});

export const scenes = { "one-number-per-worker": workers, "ten-rates-three-moves": rates, "a-direction-made-of-luck": luck };
