import { chart, histogram, phase, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { std } from "@/lib/quant/stats";
import { call, farPrice, FIVE, type Kind, KNOWN, line, moments, pays, reach, saving, valley, weight, WOOL } from "./maths";

const [VISITS, SAMPLE] = [600, 40];
interface Visit { sheep: Float64Array; wool: Float64Array; plain: number; better: number; slope: number; mx: number }

/** A sample with too many sheep has too much wool, and the known number of sheep tells by how much. */
const wool = scene<{ view: string; rho: number; seed: number }, { visits: Visit[]; plain: Float64Array; better: Float64Array }>({
  title: "What the sheep know about the wool",
  description:
    "On the left, a dot is drawn for each visited farm, with its sheep to the right and its wool upwards. A line goes through the dots. The visited farms have more sheep on average than all farms together, so the estimate slides down the line to the known number of sheep. On the right, the whole visit is repeated many times. The plain averages of the wool spread widely. The corrected ones stand close together around the same middle. If sheep and wool hardly move together, the two spreads are almost equal.",
  initial: { view: "five", rho: 0.98, seed: 7 },
  seconds: 7,
  controls: [
    {
      choice: "view",
      label: "Visited farms",
      options: [
        { value: "five", label: "the five farms of the story" },
        { value: "many", label: "forty farms, again and again" },
      ],
    },
    { slider: "rho", label: "Correlation, for the forty farms", min: 0, max: 0.99, step: 0.01, text: (v) => num(v, 2) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A valley has 400 farms. Five of them are visited: on average they have 70 sheep and 210 kg of wool. From a register it is known that all 400 farms together have 60 sheep on average. How much wool does an average farm have?",
        min: 120,
        max: 240,
        step: 1,
        start: 210,
        truth: 180,
        format: (v) => `${num(v, 0)} kg`,
        why: "The five farms are too large by 10 sheep. In this sample, one sheep more goes with 3 kg more wool. So 30 kg of the 210 are the luck of the sample. **What you know about the sheep repairs what you do not know about the wool.**",
      },
      caption: "The line through the five farms rises by 3 kg per sheep. Walk along it from 70 sheep back to 60.",
    },
    { from: 0, to: 1, params: { view: "many" }, caption: "Now 40 farms are visited, 600 times over. Both estimates have the right middle. The corrected ones have a fifth of the spread." },
    {
      from: 0,
      to: 1,
      params: { view: "many", rho: 0.5 },
      predict: {
        question: "In another valley the correlation of sheep and wool is only 0.5. By how much does the correction shrink the spread of the estimate?",
        options: ["By half", "By about 13%", "Not at all"],
        answer: 1,
        reveal: "The spread shrinks by the factor $\\sqrt{1 - 0.5^2} = 0.87$. A correlation of 0.5 sounds like much and saves only a quarter of the farms.",
      },
      caption: "The two heaps are almost the same. **A control must follow the payoff very closely, or it is of little use.**",
    },
  ],
  time: { name: "Visits", text: (t, _, { view }) => (view === "five" ? "one visit" : `${int(Math.max(2, t * VISITS))} visits`) },
  world: ({ rho, seed }) => {
    const rng = createRng(seed);
    const all = valley(rng, rho);
    const visits: Visit[] = [];
    for (let v = 0; v < VISITS; v++) {
      const [sheep, kilos] = [new Float64Array(SAMPLE), new Float64Array(SAMPLE)];
      for (let i = 0; i < SAMPLE; i++) {
        const j = Math.floor(rng.uniform() * all.sheep.length);
        sheep[i] = all.sheep[j];
        kilos[i] = all.wool[j];
      }
      const { mx, my, slope } = line(sheep, kilos);
      visits.push({ sheep, wool: kilos, plain: my, better: my - slope * (mx - KNOWN), slope, mx });
    }
    return { visits, plain: Float64Array.from(visits, (v) => v.plain), better: Float64Array.from(visits, (v) => v.better) };
  },
  panels: ({ visits, plain, better }, { view }) => {
    const five = view === "five";
    const farms = chart({
      id: "farms",
      label: "Sheep and wool of the visited farms, with the line through them",
      height: 330,
      span: five ? 12 : 6,
      x: { min: 0, max: 120, ticks: [0, 20, 40, 60, 80, 100, 120], label: "Sheep on the farm" },
      y: { min: 0, max: 360, label: "Wool of the farm, in kg" },
      draw: (p, t, ink) => {
        const now = visits[Math.min(VISITS - 1, Math.floor(t * VISITS))];
        const sheep: ArrayLike<number> = five ? FIVE.sheep : now.sheep;
        const kilos: ArrayLike<number> = five ? FIVE.wool : now.wool;
        const { mx, my, slope } = line(sheep, kilos);
        const seen = five ? Math.ceil(phase(t, 0, 0.3) * 5) : sheep.length;
        const drawn = five ? phase(t, 0.35, 0.55) : 1;
        const slid = five ? phase(t, 0.65, 0.9) : 1;
        p.rule("x", KNOWN, { color: ink.theory, width: 2 });
        if (drawn > 0) {
          const to = 30 + 80 * drawn;
          p.line([30, to], [my + slope * (30 - mx), my + slope * (to - mx)], { color: ink.drift, width: 2.5 });
        }
        for (let i = 0; i < seen; i++) p.dot(sheep[i], kilos[i], ink.random, five ? 6 : 3.2);
        if (seen === sheep.length && (!five || t > 0.3)) {
          p.dot(mx, my, ink.ink, five ? 7 : 5);
          if (slid > 0) p.dot(mx + slid * (KNOWN - mx), my + slid * slope * (KNOWN - mx), ink.drift, five ? 8 : 6);
        }
      },
      over: (p, t, ink) => {
        p.note("all farms: 60 sheep", KNOWN, 14, { dx: 6, color: ink.theory });
        if (five && t > 0.32) p.note("70 sheep, 210 kg", 70, 210, { dx: 12, dy: 14, color: ink.ink });
        if (five && t > 0.9) p.note("60 sheep, 180 kg", KNOWN, 180, { dx: -12, dy: -10, align: "right", color: ink.drift });
      },
    });
    if (five) return [farms];
    const bins = 60;
    const heap = chart({
      id: "heaps",
      label: "Estimates of the wool per farm from many visits, plain and corrected",
      height: 330,
      span: 6,
      x: { min: 145, max: 215, ticks: [150, 165, 180, 195, 210], label: "Estimated wool per farm, in kg" },
      y: { min: 0, max: Math.min(0.3, 0.46 / std(better) + 0.02), label: "Share of visits per kg" },
      draw: (p, t, ink) => {
        const n = Math.max(2, Math.round(t * VISITS));
        const [a, b] = [histogram(plain.subarray(0, n), 145, 215, bins), histogram(better.subarray(0, n), 145, 215, bins)];
        p.bars(b.left, b.width, b.density, ink.drift, { alpha: 0.55 });
        p.bars(a.left, a.width, a.density, ink.random, { alpha: 0.55 });
        p.rule("x", WOOL, { color: ink.theory, width: 2 });
      },
    });
    return [farms, heap];
  },
  readouts: ({ plain, better }, { view, rho }, t) => {
    if (view === "five")
      return [
        { label: "Average of the five farms", value: t > 0.3 ? "210 kg" : "not yet" },
        { label: "Kilograms per sheep", value: t > 0.55 ? num(line(FIVE.sheep, FIVE.wool).slope, 1) : "not yet" },
        { label: "Corrected to 60 sheep", value: t > 0.9 ? "180 kg" : "not yet", ink: "drift" },
      ];
    const n = Math.max(2, Math.round(t * VISITS));
    const [a, b] = [std(plain.subarray(0, n)), std(better.subarray(0, n))];
    return [
      { label: "Spread of the plain average", value: `${num(a, 1)} kg`, theory: num(55 / Math.sqrt(SAMPLE), 1), ink: "random" },
      { label: "Spread after the correction", value: `${num(b, 1)} kg`, theory: num((55 * Math.sqrt(1 - rho * rho)) / Math.sqrt(SAMPLE), 1), ink: "drift" },
      { label: "Farms needed for the same spread", value: `${num((100 * b * b) / (a * a), 0)}%`, theory: num(100 * (1 - rho * rho), 0) },
    ];
  },
  legend: ({ view }) =>
    view === "five"
      ? [
          { mark: "dot", ink: "random", label: "Visited farm" },
          { mark: "line", ink: "drift", label: "Line through the farms" },
          { mark: "dash", ink: "theory", label: "Known average" },
        ]
      : [
          { mark: "bar", ink: "random", label: "Plain average" },
          { mark: "bar", ink: "drift", label: "Corrected average" },
          { mark: "dash", ink: "theory", label: "All farms" },
        ],
});

const PAIRS = 6000;
type Shown = Exclude<Kind, "call160">;
const NAMES: Record<Shown, string> = { call80: "call 80", call100: "call 100", straddle: "straddle 100" };
const pairsAt = (t: number) => Math.max(1, Math.round(PAIRS ** t));

/** A draw and its mirror image: their luck cancels only if the payoff goes one way. */
const mirror = scene<{ kind: Shown; seed: number }, { z: Float64Array; pair: Float64Array; two: Float64Array }>({
  title: "Each path and its mirror image",
  description:
    "On the left, the payoff is drawn against the random number behind it. A dot and its mirror image on the other side of zero move over the curve, and a short level line marks the average of their two payoffs. On the right, two histograms are drawn: averages of such pairs, and averages of two independent payoffs. For a call with a low strike the pairs stand close together. For a straddle, which pays on both sides, a pair is either high twice or low twice, and the histogram of the pairs is the wider one.",
  initial: { kind: "call80", seed: 2 },
  seconds: 9,
  controls: [
    {
      choice: "kind",
      label: "The option",
      options: [
        { value: "call80", label: "call, strike 80" },
        { value: "call100", label: "call, strike 100" },
        { value: "straddle", label: "straddle, strike 100" },
      ],
    },
    { seed: true },
  ],
  steps: [
    { from: 0, to: 1, caption: "A high path pays much and its mirror image pays little, so their average is rarely extreme. For the strike 80 the pairs need only 12% of the work." },
    {
      from: 0,
      to: 1,
      params: { kind: "straddle" },
      predict: {
        question: "A straddle pays the distance to 100, upwards or downwards. Here too each draw is paired with its mirror image. What happens to the spread of the average?",
        options: ["It gets smaller, as for the call", "Nothing changes", "It gets larger"],
        answer: 2,
        reveal: "If the share runs far up on one path, it runs far down on the mirror image. The straddle pays much on both. The two errors add up in the place of cancelling.",
      },
      caption: "Follow the two dots on the left: they are high together and low together. The pairs now need 1.64 times the work of independent draws.",
    },
    { from: 0, to: 1, params: { kind: "call100" }, caption: "A call again, with the strike 100. In most pairs one half pays nothing, so there is less luck to cancel. The pairs need half of the work. **The mirror helps if one half pays much when the other pays little.**" },
  ],
  time: { name: "Pairs", text: (t) => `${int(pairsAt(t))} pair${pairsAt(t) > 1 ? "s" : ""}` },
  world: ({ kind, seed }) => {
    const rng = createRng(seed);
    const z = Float64Array.from({ length: PAIRS }, () => rng.normal());
    return {
      z,
      pair: z.map((v) => (pays(kind, v) + pays(kind, -v)) / 2),
      two: Float64Array.from({ length: PAIRS }, () => (pays(kind, rng.normal()) + pays(kind, rng.normal())) / 2),
    };
  },
  panels: ({ z, pair, two }, { kind }) => {
    const xs = range(-3, 3, 240);
    const curve = Float64Array.from(xs, (v) => pays(kind, v));
    const wide = { call80: 60, call100: 45, straddle: 50 }[kind];
    const heaps = [two, pair].map((v) => histogram(v, 0, wide, 45).density);
    const top = 1.08 * Math.max(...heaps.map((v) => Math.max(...v)));
    const m = moments(kind).mean;
    return [
      chart({
        id: "payoff",
        label: `Payoff of the ${NAMES[kind]} against the random number, with one pair of draws`,
        height: 330,
        span: 6,
        x: { min: -3, max: 3, ticks: [-3, -2, -1, 0, 1, 2, 3], label: "Random number z, and its mirror image −z" },
        y: { min: 0, max: 80, label: "Payoff in today's money" },
        draw: (p, t, ink) => {
          p.line(xs, curve, { color: ink.theory, width: 2.5 });
          p.rule("x", 0, { color: ink.ink3 });
          const v = z[Math.floor(t * 40)];
          const [a, b] = [pays(kind, v), pays(kind, -v)];
          p.line([v, -v], [a, b], { color: ink.random, width: 1.25, dash: [4, 4] });
          p.line([-0.5, 0.5], [(a + b) / 2, (a + b) / 2], { color: ink.drift, width: 4 });
          p.dot(v, a, ink.random, 6);
          p.dot(-v, b, ink.random, 6);
        },
      }),
      chart({
        id: "averages",
        label: "Averages of two payoffs: mirrored pairs and independent draws",
        height: 330,
        span: 6,
        x: { min: 0, max: wide, label: "Average of two payoffs" },
        y: { min: 0, max: top, label: "Share of pairs per unit" },
        draw: (p, t, ink) => {
          const n = pairsAt(t);
          const [a, b] = [histogram(two.subarray(0, n), 0, wide, 45), histogram(pair.subarray(0, n), 0, wide, 45)];
          p.bars(a.left, a.width, a.density, ink.random, { alpha: 0.45 });
          p.bars(b.left, b.width, b.density, ink.drift, { alpha: 0.5 });
          p.rule("x", m, { color: ink.theory, width: 2 });
        },
      }),
    ];
  },
  readouts: ({ pair, two }, { kind }, t) => {
    const n = pairsAt(t);
    const { sd, rho } = moments(kind);
    if (n < 30) return [{ label: "Spread of a mirrored pair", value: "not yet" }, { label: "Spread of two independent draws", value: "not yet" }];
    const [a, b] = [std(pair.subarray(0, n)), std(two.subarray(0, n))];
    return [
      { label: "Spread of a mirrored pair", value: num(a, 2), theory: num(sd * Math.sqrt((1 + rho) / 2), 2), ink: "drift" },
      { label: "Spread of two independent draws", value: num(b, 2), theory: num(sd / Math.SQRT2, 2), ink: "random" },
      { label: "Work for the same range", value: `${num((a * a) / (b * b), 2)} times`, theory: num(1 + rho, 2) },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Mirrored pairs" },
    { mark: "bar", ink: "random", label: "Two independent draws" },
    { mark: "line", ink: "theory", label: "Payoff, and the price" },
  ],
});

const [SENT, START, FAR] = [4000, 20, 160];
const sentAt = (t: number) => Math.round(START * (SENT / START) ** t);

/** Draws from a moved bell, each with the weight that puts the average right again. */
const send = scene<{ shift: number; view: string; seed: number }, { z: Float64Array; runs: { mean: Float64Array; half: Float64Array }[] }>({
  title: "Send the paths where the money is",
  description:
    "On the left stands the bell of the random numbers. Only its outermost tail, beyond 2.2, leads to a payoff. The draws come from a second bell that is moved to the right, and many of them land in the tail. On the right, two running prices are drawn with their ranges. The plain one jumps whenever a rare path pays. The weighted one settles at once. A second view shows the number of paths needed against the shift. It falls to a lowest point and rises again.",
  initial: { shift: 2.2, view: "price", seed: 6 },
  seconds: 8,
  controls: [
    { slider: "shift", label: "The bell is moved by", min: 0, max: 5, step: 0.1, text: (v) => num(v, 1) },
    {
      choice: "view",
      label: "On the right",
      options: [
        { value: "price", label: "the price, path by path" },
        { value: "shifts", label: "the paths needed for each shift" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A call with strike 160 pays on 1.4% of the paths. We move the bell so that half of them pay, 36 times as many, and weight the payoffs to keep the average right. How many times fewer paths does the same range need?",
        min: 1,
        max: 200,
        step: 1,
        start: 36,
        truth: 101,
        format: (v) => num(v, 0),
        why: "There are more paying paths, and each has a small weight. The largest payoffs get the smallest weights. **So the paying paths are also more alike.** Both effects help.",
      },
      caption: "The orange price jumps up whenever one of the rare paths pays, and then sinks. The blue one knows the price after a few hundred paths.",
    },
    { from: 0, to: 1, caption: "A draw at 2.2 is 11 times as likely under the moved bell. So its payoff counts for one eleventh, 0.089. The weights take back what the moving has changed." },
    {
      from: 0,
      to: 1,
      params: { shift: 5, view: "shifts" },
      predict: {
        question: "Now the bell is moved by 5. Nearly every path pays. What happens to the number of paths that are needed?",
        options: ["It falls further, because no path is wasted", "It stays about the same", "It rises to about 20 times that for a shift of 2.2"],
        answer: 2,
        reveal: "The draws now land where a payoff is large and very unlikely. The important region just above 2.2 is visited rarely, and each visit there carries a large weight.",
      },
      caption: "Follow the curve on the right. It is lowest near 2.75. **The bell belongs where payoff times probability is largest**, not where the payoff is.",
    },
  ],
  time: { name: "Paths", text: (t) => `${int(sentAt(t))} paths` },
  world: ({ shift, seed }) => {
    const rng = createRng(seed);
    const z = Float64Array.from({ length: SENT }, () => rng.normal());
    const run = (f: (z: number) => number) => {
      const [m, h] = [new Float64Array(SENT + 1), new Float64Array(SENT + 1)];
      let [sum, square] = [0, 0];
      for (let i = 1; i <= SENT; i++) {
        const x = f(z[i - 1]);
        sum += x;
        square += x * x;
        m[i] = sum / i;
        h[i] = i > 1 ? 1.96 * Math.sqrt(Math.max(square - i * m[i] ** 2, 0) / (i - 1) / i) : 0;
      }
      return { mean: m, half: h };
    };
    return { z, runs: [run((v) => call(FAR, v)), run((v) => weight(v + shift, shift) * call(FAR, v + shift))] };
  },
  panels: ({ z, runs }, { shift, view }) => {
    const xs = range(-4, 8, 240);
    const old = Float64Array.from(xs, normPdf);
    const moved = Float64Array.from(xs, (v) => normPdf(v - shift));
    const k = reach(FAR);
    const tail = range(k, 8, 120);
    const price = farPrice(FAR);
    const bell = chart({
      id: "bell",
      label: "The bell of the model, the moved bell, and the draws from it",
      height: 330,
      span: 6,
      x: { min: -4, max: 8, ticks: [-4, -2, 0, 2, 4, 6, 8], label: "Random number z" },
      y: { min: -0.07, max: 0.45, ticks: [0, 0.1, 0.2, 0.3, 0.4], label: "Density, and the draws below it" },
      still: (p, ink) => {
        p.area(tail, tail.map(normPdf), ink.theory, 0.5);
        p.line(xs, old, { color: ink.random, width: 2.25 });
        p.line(xs, moved, { color: ink.drift, width: 2.5 });
        p.rule("x", k, { color: ink.theory, width: 2 });
      },
      draw: (p, t, ink) => {
        const n = Math.min(sentAt(t), 600);
        for (let i = 0; i < n; i++) p.dot(z[i] + shift, -0.015 - 0.045 * ((i * 0.618) % 1), z[i] + shift > k ? ink.drift : ink.ink3, 1.8);
      },
      over: (p, _, ink) => p.note("pays from here", k, 0.43, { dx: 5, color: ink.theory }),
    });
    const running = chart({
      id: "running",
      label: "Price so far with its 95% range: plain and with the moved bell",
      height: 330,
      span: 6,
      x: { min: START, max: SENT, log: true, ticks: [20, 100, 500, 2500], label: "Paths (log scale)" },
      y: { min: 0, max: 0.5, label: "Average payoff so far" },
      draw: (p, t, ink) => {
        const n = sentAt(t);
        const at: number[] = [];
        for (let x = START; x < n; x = Math.ceil(x * 1.01)) at.push(x);
        at.push(n);
        runs.forEach(({ mean, half }, i) => {
          const color = i ? ink.drift : ink.random;
          p.band(at, at.map((x) => mean[x] - half[x]), at.map((x) => mean[x] + half[x]), color, 0.18);
          p.line(at, at.map((x) => mean[x]), { color, width: 2.5 });
        });
        p.rule("y", price, { color: ink.theory, width: 2 });
      },
    });
    const all = range(0, 5, 200);
    const needed = Float64Array.from(all, (s) => 1 / saving(FAR, s));
    const shifts = chart({
      id: "shifts",
      label: "Paths needed for the same range, against the shift of the bell",
      height: 330,
      span: 6,
      x: { min: 0, max: 5, ticks: [0, 1, 2, 3, 4, 5], label: "Shift of the bell" },
      y: { min: 0.004, max: 2, log: true, label: "Paths needed, plain = 1 (log scale)" },
      draw: (p, t, ink) => {
        const upto = 5 * phase(t, 0, 0.8);
        p.line(all, needed, { color: ink.drift, width: 2.75, count: all.filter((s) => s <= upto).length });
        const at = Math.min(upto, shift);
        p.dot(at, 1 / saving(FAR, at), ink.drift, 6);
      },
      over: (p, t, ink) => t > 0.5 && p.note("2.75", 2.75, 1 / saving(FAR, 2.75), { dy: -14, align: "center", color: ink.drift }),
    });
    return [bell, view === "price" ? running : shifts];
  },
  readouts: ({ z, runs }, { shift }, t) => {
    const n = sentAt(t);
    const k = reach(FAR);
    const hits = z.subarray(0, n).filter((v) => v + shift > k).length;
    return [
      { label: "Plain price", value: `${num(runs[0].mean[n], 3)} ± ${num(runs[0].half[n], 3)}`, theory: num(farPrice(FAR), 3), ink: "random" },
      { label: "Price with the moved bell", value: `${num(runs[1].mean[n], 3)} ± ${num(runs[1].half[n], 3)}`, theory: num(farPrice(FAR), 3), ink: "drift" },
      { label: "Moved paths that pay", value: `${num((100 * hits) / n, 0)}%` },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "The model" },
    { mark: "line", ink: "drift", label: "The moved bell" },
    { mark: "dash", ink: "theory", label: "The true price, and where the option starts to pay" },
  ],
});

export const scenes = { "wool-from-sheep": wool, "path-and-mirror": mirror, "send-the-paths": send };
