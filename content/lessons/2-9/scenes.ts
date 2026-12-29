import { chart, histogram, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normCdf, normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { corner, CORNER_RHO, cornerBoth, normalBoth, strange } from "./maths";

const CHILDREN = 900;
const START = 1.5;
const weightAt = (t: number) => START - 2 * START * t;
const alone = (z: number) => 1 / (2 * (1 - normCdf(Math.abs(z))));
/** 77,000 or 5.9 billion: large numbers in words. */
const large = (x: number) => (x < 20 ? num(x, 1) : x < 1e6 ? int(x) : x < 1e9 ? `${num(x / 1e6, 1)} million` : x < 1e12 ? `${num(x / 1e9, 1)} billion` : `10${superscript(Math.floor(Math.log10(x)))}`);
const superscript = (k: number) => String(k).replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]);

/** One coordinate stays, the other slides down: each ordinary alone, very strange together. */
const oddPair = scene<{ rho: number; height: number; seed: number }, { x: Float64Array; y: Float64Array; far: Float64Array }>({
  title: "Ordinary, ordinary, and very strange",
  description:
    "A cloud of children, each a point with a height and a weight, leans upwards because taller children are heavier. One child is followed. The height stays above average while the weight slides from above average to below. An ellipse through the child grows as the child moves away from the cloud. On the right, a curve on a log scale shows how rare such a pair is. It climbs to one in tens of thousands, while the dashed line for each number alone hardly moves.",
  initial: { rho: 0.8, height: 1.5, seed: 26 },
  seconds: 9,
  controls: [
    { slider: "rho", label: "Correlation of height and weight", min: 0, max: 0.9, step: 0.05, text: (v) => num(v, 2) },
    { slider: "height", label: "Height of the child", min: 0, max: 2.5, step: 0.1, text: (v) => `${num(v, 1)} sd` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A child is 1.5 standard deviations taller than average, and 1.5 lighter than average. Each number alone is as unusual as 1 in 7. Height and weight have a correlation of 0.8. How rare is a pair as strange as this? One in …",
        min: 2,
        max: 1_000_000,
        log: true,
        start: 50,
        truth: 76_880,
        format: int,
        why: "Tall children are usually heavy. This child is not far from the average in either number, but very far from the cloud.",
      },
      caption: "The height never changed. The weight went from high to low, and passed through ordinary values all the way. The ellipse through the child shows how far out the **pair** is.",
    },
    { from: 0, to: 1, params: { rho: 0 }, caption: "If height and weight had nothing to do with each other, the ellipses would be circles. Tall and light would be exactly as common as tall and heavy: one in 9.5." },
    { from: 0, to: 1, params: { rho: 0.9 }, caption: "The closer the link, the more a break in it means. With a correlation of 0.9 the same child would be one in 5.9 billion. In practice that says: **look for an error first**." },
  ],
  time: { name: "Weight", text: (t) => `weight ${num(weightAt(t), 1)} sd` },
  world: ({ rho, seed }) => {
    const rng = createRng(seed);
    const x = new Float64Array(CHILDREN);
    const y = new Float64Array(CHILDREN);
    const far = new Float64Array(CHILDREN);
    for (let i = 0; i < CHILDREN; i++) {
      x[i] = rng.normal();
      y[i] = rho * x[i] + Math.sqrt(1 - rho * rho) * rng.normal();
      far[i] = strange(x[i], y[i], rho);
    }
    return { x, y, far };
  },
  panels: ({ x, y, far }, { rho, height }) => {
    const rarity = (w: number) => Math.exp(strange(height, w, rho) / 2);
    const top = Math.ceil(Math.log10(Math.max(rarity(-2), rarity(2), alone(2.5)))) + 0.3;
    const gap = Math.max(1, Math.ceil(top / 5));
    return [
      chart({
        id: "children",
        label: "Height and weight of many children, and the ellipse through one child",
        height: 340,
        span: 6,
        x: { min: -3.6, max: 3.6, label: "Height, in standard deviations" },
        y: { min: -3.6, max: 3.6, label: "Weight, in standard deviations" },
        draw: (p, t, ink) => {
          const w = weightAt(t);
          const d2 = strange(height, w, rho);
          const d = Math.sqrt(d2);
          const angle = Float64Array.from({ length: 121 }, (_, k) => (2 * Math.PI * k) / 120);
          const ex = angle.map((a) => d * Math.cos(a));
          const ey = angle.map((a) => d * (rho * Math.cos(a) + Math.sqrt(1 - rho * rho) * Math.sin(a)));
          p.rule("x", 0, { color: ink.line, dash: [], width: 1 });
          p.rule("y", 0, { color: ink.line, dash: [], width: 1 });
          for (let i = 0; i < CHILDREN; i++) p.dot(x[i], y[i], ink.random, far[i] > d2 ? 2.8 : 1.6);
          p.line(ex, ey, { color: ink.theory, width: 2.5 });
          p.line([height, height], [START, w], { color: ink.ink, width: 1.75, dash: [4, 3] });
        },
        over: (p, t, ink) => {
          p.dot(height, weightAt(t), ink.ink, 6);
          p.note("the child", height, weightAt(t), { dx: 9, dy: 4, color: ink.ink });
        },
      }),
      chart({
        id: "rarity",
        label: "How rare is a pair this strange? One in so many, log scale",
        height: 340,
        span: 6,
        x: { min: -2, max: 2, label: "Weight of the child, in standard deviations" },
        y: { min: 1, max: 10 ** top, log: true, ticks: Array.from({ length: Math.floor(top / gap) + 1 }, (_, k) => 10 ** (k * gap)), format: (v) => (v < 1e4 ? int(v) : `10${superscript(Math.round(Math.log10(v)))}`), label: "One child in …" },
        draw: (p, t, ink) => {
          p.curve((w) => alone(Math.max(Math.abs(w), Math.abs(height), 0.01)), { color: ink.ink3, width: 2, dash: [6, 4] });
          p.curve(rarity, { color: ink.theory, width: 1.75, alpha: 0.4 });
          p.curve(rarity, { color: ink.theory, width: 3, from: weightAt(t), to: START });
        },
        over: (p, t, ink) => p.dot(weightAt(t), rarity(weightAt(t)), ink.ink, 5.5),
      }),
    ];
  },
  readouts: ({ far }, { rho, height }, t) => {
    const w = weightAt(t);
    const d2 = strange(height, w, rho);
    return [
      { label: "The pair: one child in", value: large(Math.exp(d2 / 2)), ink: "theory" },
      { label: "Each number alone: one in", value: int(alone(Math.max(Math.abs(w), height))) },
      { label: "Children outside the ellipse", value: int(far.reduce((n, f) => n + (f > d2 ? 1 : 0), 0)), theory: num(CHILDREN * Math.exp(-d2 / 2), 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Children" },
    { mark: "line", ink: "theory", label: "The pair, height and weight" },
    { mark: "dash", ink: "ink", label: "The stranger of the two numbers alone" },
  ],
});

const PAIRS = 60_000;
const SHOWN = 1400;
const HALF = 0.12;
const knownAt = (t: number) => -2.5 + 5 * t;

/** A thin slice moves through the cloud: the average follows a line, the spread never changes. */
const slice = scene<{ rho: number; seed: number }, { x: Float64Array; y: Float64Array }>({
  title: "What one tells you about the other",
  description:
    "A thin vertical slice moves through a leaning cloud of points, from low to high values of the first quantity. On the right, the points inside the slice form a histogram of the second quantity. Its middle moves along with the slice, but more slowly than the slice itself. Its width stays the same everywhere, and it is narrower than the bell of all points together.",
  initial: { rho: 0.8, seed: 16 },
  seconds: 10,
  controls: [{ slider: "rho", label: "Correlation, ρ", min: -0.95, max: 0.95, step: 0.05, text: (v) => num(v, 2) }, { seed: true }],
  steps: [
    {
      from: 0.5,
      to: 0.9,
      guess: {
        question: "Height and weight have a correlation of 0.8. A child is 2 standard deviations taller than average. How many standard deviations above average do you expect the weight to be?",
        min: 0,
        max: 3,
        step: 0.05,
        start: 2,
        truth: 1.6,
        format: (v) => `${num(v, 1)} sd`,
        why: "It is 0.8 × 2. Part of what makes the child tall has nothing to do with weight, and that part is not passed on.",
      },
      caption: "The slice went from the middle to $+2$. The bell on the right followed, but only to $+1.6$. The best guess is always a little less extreme than what you know.",
    },
    {
      from: 0,
      to: 1,
      predict: {
        question: "The slice now runs from very short to very tall. Where is the weight least certain?",
        options: ["At the edges, where children are unusual", "In the middle, where there are most children", "It is equally uncertain everywhere"],
        answer: 2,
        reveal: "The spread inside the slice is 0.6 at every height.",
      },
      caption: "The middle of the bell moves on a **straight line**, and its width does not change. A joint normal guarantees both. In real data, check them.",
    },
    { from: 0, to: 1, params: { rho: 0.3 }, caption: "A correlation of 0.3 sounds like something. It narrows the spread from 1 to 0.95. The bell on the right hardly knows where the slice is." },
    { from: 0, to: 1, params: { rho: 0.95 }, caption: "Even a correlation of 0.95 leaves a spread of 0.31, almost a third. The leftover is $\\sqrt{1-\\rho^2}$, and it falls slowly." },
  ],
  time: { name: "Known value", text: (t) => `first quantity at ${num(knownAt(t), 1)} sd` },
  world: ({ rho, seed }) => {
    const rng = createRng(seed);
    const x = new Float64Array(PAIRS);
    const y = new Float64Array(PAIRS);
    for (let i = 0; i < PAIRS; i++) {
      x[i] = rng.normal();
      y[i] = rho * x[i] + Math.sqrt(1 - rho * rho) * rng.normal();
    }
    return { x, y };
  },
  panels: ({ x, y }, { rho }) => {
    const left = Math.sqrt(1 - rho * rho);
    return [
      chart({
        id: "cloud",
        label: "The cloud and the slice",
        height: 340,
        span: 6,
        x: { min: -3.6, max: 3.6, label: "What you know, in standard deviations" },
        y: { min: -3.6, max: 3.6, label: "What you want to know" },
        draw: (p, t, ink) => {
          const k = knownAt(t);
          p.band([k - HALF, k + HALF], [-3.6, -3.6], [3.6, 3.6], ink.random, 0.18);
          for (let i = 0; i < SHOWN; i++) p.dot(x[i], y[i], ink.random, Math.abs(x[i] - k) < HALF ? 3 : 1.4);
          p.curve((v) => rho * v, { color: ink.theory, width: 1.75, alpha: 0.5 });
          p.curve((v) => rho * v, { color: ink.theory, width: 3, from: -3.6, to: k });
        },
        over: (p, t, ink) => p.dot(knownAt(t), rho * knownAt(t), ink.theory, 6),
      }),
      chart({
        id: "inside",
        label: "The second quantity, for the points inside the slice",
        height: 340,
        span: 6,
        x: { min: -3.6, max: 3.6, label: "What you want to know, in standard deviations" },
        y: { min: 0, max: (normPdf(0) / left) * 1.3, ticks: [], label: "Points inside the slice" },
        margin: { left: 16 },
        draw: (p, t, ink) => {
          const k = knownAt(t);
          const inside = y.filter((_, i) => Math.abs(x[i] - k) < HALF);
          const bars = histogram(inside, -3.6, 3.6, 36);
          p.curve(normPdf, { color: ink.ink3, width: 1.75, dash: [6, 4] });
          p.bars(bars.left, bars.width, bars.density, ink.random, { alpha: 0.7 });
          p.curve((v) => normPdf((v - rho * k) / left) / left, { color: ink.theory, width: 2.5 });
          p.rule("x", rho * k, { color: ink.theory, width: 1.5 });
        },
      }),
    ];
  },
  readouts: ({ x, y }, { rho }, t) => {
    const k = knownAt(t);
    const inside = y.filter((_, i) => Math.abs(x[i] - k) < HALF);
    const m = inside.reduce((a, b) => a + b, 0) / Math.max(1, inside.length);
    const s = Math.sqrt(inside.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, inside.length - 1));
    return [
      { label: "Average inside the slice", value: num(m, 2), theory: num(rho * k, 2), ink: "random" },
      { label: "Spread inside the slice", value: num(s, 2), theory: num(Math.sqrt(1 - rho * rho), 2), ink: "random" },
      { label: "Spread of all points", value: "1.00" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Simulated points" },
    { mark: "line", ink: "theory", label: "Best guess, and exact bell in the slice" },
    { mark: "dash", ink: "ink", label: "Bell of all points" },
  ],
});

const DAYS = 6000;
const LOW = -2;

/** Two perfect bells, joined in three ways. Only one of them is a bivariate normal. */
const twoBells = scene<{ link: string; seed: number }, { x: Float64Array; y: Float64Array }>({
  title: "Two bells do not make a bell",
  description:
    "Points for two quantities that are each exactly normal, joined in three ways. In the first the cloud is an ellipse and the sum of the two is a bell. In the second the correlation is the same but the points crowd together in the lower left corner, so that both fall far on the same day more than twice as often. In the third the points form a cross, and the sum is exactly zero half of the time.",
  initial: { link: "ellipse", seed: 39 },
  seconds: 8,
  controls: [
    {
      choice: "link",
      label: "The two bells are linked by",
      options: [
        { value: "ellipse", label: "an ellipse (joint normal)" },
        { value: "corner", label: "a crash corner" },
        { value: "cross", label: "a cross" },
      ],
    },
    { seed: true },
  ],
  steps: [
    { from: 0, to: 1, caption: "A joint normal with a correlation of 0.68. The cloud is an ellipse, and the sum of the two follows the dashed bell. Both fall by more than 2 standard deviations on 0.7% of days." },
    {
      from: 0,
      to: 1,
      params: { link: "corner" },
      caption: "Each quantity alone is still a perfect bell, and the correlation is still 0.68. But the points crowd into the lower left corner. Both fall far on 1.6% of days, **more than twice as often**.",
    },
    {
      from: 0,
      to: 1,
      params: { link: "cross" },
      predict: {
        question: "Now the second is the first one with its sign turned by a coin toss. Both are still exactly normal. What about their sum?",
        options: ["It is normal too", "It is exactly 0 half of the time", "It is normal, but wider"],
        answer: 1,
        reveal: "Whenever the coin turns the sign, the two cancel completely.",
      },
      caption: "Here the correlation is 0, yet the size of one tells you the size of the other. For a joint normal, zero correlation would mean independence. **Two bells are not enough for that.**",
    },
  ],
  time: { name: "Days", text: (t) => (t * DAYS < 1.5 ? "1 day" : `${int(t * DAYS)} days`) },
  world: ({ link, seed }) => {
    const rng = createRng(seed);
    const x = new Float64Array(DAYS);
    const y = new Float64Array(DAYS);
    for (let i = 0; i < DAYS; i++) {
      if (link === "corner") [x[i], y[i]] = corner(rng.uniform(), rng.uniform());
      else {
        x[i] = rng.normal();
        y[i] = link === "cross" ? (rng.uniform() < 0.5 ? -x[i] : x[i]) : CORNER_RHO * x[i] + Math.sqrt(1 - CORNER_RHO ** 2) * rng.normal();
      }
    }
    return { x, y };
  },
  panels: ({ x, y }, { link }) => {
    const sd = Math.sqrt(2 + 2 * (link === "cross" ? 0 : CORNER_RHO));
    const sums = x.map((v, i) => v + y[i]);
    return [
      chart({
        id: "cloud",
        label: "Every day a point",
        height: 340,
        span: 6,
        x: { min: -4.2, max: 4.2, label: "First, in standard deviations" },
        y: { min: -4.2, max: 4.2, label: "Second" },
        draw: (p, t, ink) => {
          const n = Math.max(1, Math.round(t * DAYS));
          p.band([-4.2, LOW], [-4.2, -4.2], [LOW, LOW], ink.drift, 0.16);
          for (let i = 0; i < n; i++) {
            const deep = x[i] < LOW && y[i] < LOW;
            if (deep || i % 3 === 0) p.dot(x[i], y[i], deep ? ink.drift : ink.random, deep ? 2.8 : 1.3);
          }
        },
        over: (p, t, ink) => p.note("both fall far", -4.2, LOW, { dx: 5, dy: -7, color: ink.drift }),
      }),
      chart({
        id: "sum",
        label: "The sum of the two",
        height: 340,
        span: 6,
        x: { min: -6.5, max: 6.5, label: "First plus second" },
        y: { min: 0, max: link === "cross" ? 0.6 : 0.29, ticks: [], label: "Days" },
        margin: { left: 16 },
        draw: (p, t, ink) => {
          const n = Math.max(1, Math.round(t * DAYS));
          const { left, width, density } = histogram(sums.subarray(0, n), -6.5, 6.5, 65);
          p.bars(left, width, density.map((v) => Math.min(v, 0.6)), ink.random, { alpha: 0.7 });
          p.curve((v) => normPdf(v / sd) / sd, { color: ink.theory, width: 2.25, dash: [6, 4] });
        },
        over: (p, t, ink) => {
          if (link === "cross" && t > 0.05) p.note("half of all days are exactly 0", 0, 0.57, { dx: 10, dy: 4, color: ink.random });
        },
      }),
    ];
  },
  readouts: ({ x, y }, { link }, t) => {
    const n = Math.max(2, Math.round(t * DAYS));
    let [xy, xx, yy, both] = [0, 0, 0, 0];
    for (let i = 0; i < n; i++) {
      xy += x[i] * y[i];
      xx += x[i] * x[i];
      yy += y[i] * y[i];
      if (x[i] < LOW && y[i] < LOW) both++;
    }
    const chance = link === "corner" ? cornerBoth(LOW) : link === "cross" ? normCdf(LOW) / 2 : normalBoth(LOW, CORNER_RHO);
    return [
      { label: "Correlation", value: num(xy / Math.sqrt(xx * yy), 2), theory: num(link === "cross" ? 0 : CORNER_RHO, 2), ink: "random" },
      { label: "Both below −2", value: pct(both / n, 2), theory: pct(chance, 2), ink: "drift" },
      { label: "A joint normal would give", value: pct(normalBoth(LOW, link === "cross" ? 0 : CORNER_RHO), 2) },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Simulated days" },
    { mark: "bar", ink: "drift", label: "Both fell far" },
    { mark: "dash", ink: "theory", label: "Bell with the same spread" },
  ],
});

export const scenes = { "odd-pair": oddPair, "the-slice": slice, "two-bells": twoBells };
