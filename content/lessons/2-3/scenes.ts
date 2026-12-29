import { chart, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { dice, payout, rain, waits, type Law } from "./maths";

const JOURNEYS = 120_000;
const WIDTHS = [2, 1, 0.5, 0.25, 0.1];
/** when the bars get narrower */
const CUTS = [0.46, 0.6, 0.74, 0.88];
/** journeys counted so far, slowly at first */
const filled = (t: number) => Math.round(20 + (JOURNEYS - 20) * phase(t, 0, 0.35) ** 4);
const widthAt = (t: number) => CUTS.filter((c) => t >= c).length;

/** Shares of the first n values in bars of width w, with one bar centred on 10. */
function shares(x: Float64Array, n: number, w: number) {
  const half = Math.round(10 / w);
  const out = new Float64Array(2 * half + 1);
  for (let i = 0; i < n; i++) out[Math.round((x[i] - 10) / w) + half]++;
  return { left: out.map((_, k) => 10 + w * (k - half - 0.5)), share: out.map((c) => c / Math.max(n, 1)), half };
}

/** Total waiting times in bars that get narrower and narrower. */
const thinnerBars = scene<{ unit: string; seed: number }, { x: Float64Array; full: ReturnType<typeof shares>[] }>({
  title: "Nothing at a point, something in every stretch",
  description: "Two charts of the same 120,000 journeys, sorted by total waiting time. On the left the height of a bar is the share of journeys in it. On the right that share is divided by the width of the bar. As the bars get narrower, those on the left sink towards zero, while those on the right settle on a tent-shaped curve, the density. In hours instead of minutes the curve is 60 times higher and its peak is 6.",
  initial: { unit: "minutes", seed: 4 },
  seconds: 11,
  controls: [
    {
      choice: "unit",
      label: "Measure time in",
      options: [
        { value: "minutes", label: "Minutes" },
        { value: "hours", label: "Hours" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.44,
      guess: {
        question: "You wait for a bus and then for a tram. Each wait is anywhere from 0 to 10 minutes. In how many journeys out of 100 is the total between 9 and 11 minutes?",
        min: 0,
        max: 100,
        start: 10,
        truth: 19,
        format: int,
        why: "There are many ways to make about 10 minutes and few ways to make 0 or 20. The middle bar holds 19%, not 2 minutes in 20.",
      },
      caption: "Journeys fall into bars that are 2 minutes wide. The middle bar holds the journeys between 9 and 11 minutes.",
    },
    {
      from: 0.44,
      to: 1,
      predict: { question: "Now the bars get narrower, down to a twentieth of the width. What happens to the tallest bar on the left?", options: ["It keeps its height", "It sinks to about a twentieth", "It grows"], answer: 1, reveal: "A narrower bar catches fewer journeys, in proportion to its width." },
      caption: "On the left every bar sinks towards zero: **no exact moment has any probability**. On the right the share is divided by the width, and that settles on a curve. This curve is the density.",
    },
    {
      from: 0.44,
      to: 1,
      params: { unit: "hours" },
      predict: { question: "Measure the same waits in hours. How high is the top of the density now?", options: ["Still 0.1", "It cannot pass 1", "6"], answer: 2, reveal: "0.1 per minute is 6 per hour. It is a rate, so it may be larger than 1." },
      caption: "The journeys did not change and neither did the bars on the left. A density has a **unit**, one over the unit of the axis. Only areas are probabilities.",
    },
  ],
  time: { name: "Width of a bar", text: (t) => (t < 0.35 ? `${int(filled(t))} journeys` : `bars of ${num(WIDTHS[widthAt(t)], WIDTHS[widthAt(t)] % 1 ? 2 : 0)} min`) },
  world: ({ seed }) => {
    const rng = createRng(seed);
    const x = Float64Array.from({ length: JOURNEYS }, () => 10 * rng.uniform() + 10 * rng.uniform());
    return { x, full: WIDTHS.map((w) => shares(x, JOURNEYS, w)) };
  },
  panels: ({ x, full }, { unit }) => {
    const hours = unit === "hours";
    const axis = hours ? { min: 0, max: 20, ticks: [0, 6, 12, 18], format: (v: number) => num(v / 60, 1), label: "Total wait, hours" } : { min: 0, max: 20, ticks: [0, 5, 10, 15, 20], label: "Total wait, minutes" };
    const scale = hours ? 60 : 1;
    const now = (t: number) => (t < 0.35 ? shares(x, filled(t), 2) : full[widthAt(t)]);
    const bars = (t: number, factor: number) => {
      const { left, share, half } = now(t);
      const w = WIDTHS[widthAt(t)];
      return { left, heights: share.map((s) => s * factor), w, half, gap: w >= 0.5 ? 1.5 : 0 };
    };
    return [
      chart({
        id: "share",
        label: "Share of journeys in each bar",
        height: 320,
        span: 6,
        x: axis,
        y: { min: 0, max: 0.22, label: "Share of journeys in the bar", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const { left, heights, w, half, gap } = bars(t, 1);
          p.bars(left, w, heights, ink.random, { alpha: 0.5, gap });
          p.bars([left[half]], w, [heights[half]], ink.random, { gap });
        },
        over: (p, t, ink) => {
          const { heights, half } = bars(t, 1);
          if (t > 0.3) p.note(pct(heights[half], 1), 10, heights[half], { dy: -8, align: "center", color: ink.random });
        },
      }),
      chart({
        id: "density",
        label: "Share divided by the width of the bar, with the exact density",
        height: 320,
        span: 6,
        x: axis,
        y: { min: 0, max: 0.13 * scale, label: hours ? "Share per hour" : "Share per minute", format: (v) => num(v, hours ? 0 : 2) },
        draw: (p, t, ink) => {
          const { left, heights, w, half, gap } = bars(t, scale / WIDTHS[widthAt(t)]);
          p.bars(left, w, heights, ink.random, { alpha: 0.5, gap });
          p.bars([left[half]], w, [heights[half]], ink.random, { gap });
          if (t > 0.35) p.curve((v) => scale * waits.pdf(v), { color: ink.theory, width: 2.5, alpha: phase(t, 0.35, 0.44) });
        },
      }),
    ];
  },
  readouts: ({ x, full }, { unit }, t) => {
    const w = WIDTHS[widthAt(t)];
    const { share, half } = t < 0.35 ? shares(x, filled(t), 2) : full[widthAt(t)];
    const scale = unit === "hours" ? 60 : 1;
    return [
      { label: "Share in the middle bar", value: pct(share[half], 2), theory: pct(waits.cdf(10 + w / 2) - waits.cdf(10 - w / 2), 2), ink: "random" },
      { label: "The same, divided by its width", value: num((share[half] / w) * scale, unit === "hours" ? 2 : 3), theory: `${num(waits.pdf(10) * scale, unit === "hours" ? 2 : 3)} at the top`, ink: "random" },
      { label: "Between 9 and 11 minutes", value: pct(waits.cdf(11) - waits.cdf(9), 0), ink: "theory" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Simulated journeys" },
    { mark: "line", ink: "theory", label: "Density" },
  ],
});

interface View {
  law: Law;
  lo: number;
  hi: number;
  axis: string;
  top: number;
  value: (x: number) => string;
}
const VIEWS: Record<string, View> = {
  waits: { law: waits, lo: -1, hi: 21, axis: "Total wait, minutes", top: 0.12, value: (x) => `${num(x, 1)} min` },
  dice: { law: dice, lo: 1, hi: 13, axis: "Total of two dice", top: 0.19, value: (x) => num(x, 1) },
  rain: { law: rain, lo: -2, hi: 34, axis: "Rain in a day, mm", top: 0.074, value: (x) => `${num(x, 1)} mm` },
};

/** Move a line across a distribution. The probability on its left is the height of the distribution function. */
const areaBecomesHeight = scene<{ law: string }, View>({
  title: "Area on the left, height on the right",
  description: "A vertical line moves across a distribution from left to right. In the left chart, the probability it has passed is filled in. In the right chart, a curve is drawn at the height of that probability: the distribution function. For waiting times it rises smoothly. For two dice it jumps at each total. For rain it jumps to 60% at zero, the dry days, and then rises smoothly.",
  initial: { law: "waits" },
  seconds: 9,
  controls: [
    {
      choice: "law",
      label: "What is random",
      options: [
        { value: "waits", label: "Two waits added" },
        { value: "dice", label: "Total of two dice" },
        { value: "rain", label: "Rain in a day" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 6 / 22,
      guess: {
        question: "The same two waits, each from 0 to 10 minutes. What percentage of journeys has a total wait under 5 minutes?",
        min: 0,
        max: 50,
        step: 0.5,
        start: 25,
        truth: 12.5,
        format: (v) => `${num(v, 1)}%`,
        why: "The area under the density up to 5 is a small triangle: 5 wide, 0.05 high, so 0.125.",
      },
      caption: "The line sweeps over the density. The area it has passed is a probability, and the curve on the right is drawn at that height.",
    },
    { from: 6 / 22, to: 1, caption: "The curve on the right never falls, and it ends at 1. It is **steepest where the density is highest**. Its slope is the density." },
    {
      from: 0,
      to: 1,
      params: { law: "dice" },
      predict: { question: "Now the total of two dice. What does the curve on the right do at 7?", options: ["It rises smoothly", "It jumps up by 1/6", "It stays flat"], answer: 1, reveal: "All the probability of a 7 sits on one point, so the line passes it all at once." },
      caption: "Here probability sits on eleven points. Between them nothing is collected, so the curve is flat. **The size of each jump is the probability of that value.**",
    },
    { from: 0, to: 1, params: { law: "rain" }, caption: "Rain needs both. Exactly 0 mm has a probability of 60%, so the curve jumps there. After that it rises smoothly. Neither a list nor a density can describe this alone. The curve on the right can." },
  ],
  time: { name: "Position of the line", text: (t, { lo, hi, value }) => value(lo + t * (hi - lo)) },
  world: ({ law }) => VIEWS[law],
  panels: ({ law, lo, hi, axis, top }, { law: name }) => {
    const at = (t: number) => lo + t * (hi - lo);
    const x = { min: lo, max: hi, label: axis, ticks: name === "waits" ? [0, 5, 10, 15, 20] : name === "dice" ? [2, 4, 7, 10, 12] : [0, 10, 20, 30] };
    const smooth = name !== "dice";
    const xs = range(Math.max(lo, 0), hi, 300);
    return [
      chart({
        id: "mass",
        label: "The distribution, with the part to the left of the line filled in",
        height: 320,
        span: 6,
        scrub: true,
        x,
        y: { min: 0, max: top, label: smooth ? `Density, per ${name === "rain" ? "mm" : "minute"}` : "Probability", format: (v) => num(v, 2) },
        draw: (p, t, ink) => {
          const now = at(t);
          if (smooth) {
            if (now > 0) {
              const part = range(0, now, 200);
              p.area(part, part.map(law.pdf), ink.theory, 0.4);
            }
            p.line(xs, xs.map(law.pdf), { color: ink.drift, width: 2.5 });
          }
          for (const [k, q] of law.points) {
            const passed = k <= now;
            const height = Math.min(q, top * 0.86);
            p.line([k, k], [0, height], { color: passed ? ink.theory : ink.drift, width: 7, alpha: passed ? 1 : 0.45 });
          }
          p.rule("x", now, { color: ink.random, width: 2, dash: [] });
        },
        over: (p, t, ink) => {
          if (name === "rain") p.note("60% on exactly 0", 0, top * 0.86, { dx: 9, dy: 4, color: at(t) >= 0 ? ink.theory : ink.drift });
        },
      }),
      chart({
        id: "cdf",
        label: "The distribution function, drawn up to the line",
        height: 320,
        span: 6,
        scrub: true,
        x,
        y: { min: 0, max: 1.04, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Probability to the left of the line", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const now = at(t);
          const height = law.cdf(now);
          // Straight pieces between jumps: each point of mass adds a vertical step.
          const px: number[] = [lo];
          const py: number[] = [0];
          const steps = 400;
          for (let i = 1; i <= steps; i++) {
            const v = lo + ((now - lo) * i) / steps;
            const jump = law.points.find(([k]) => k > px[px.length - 1] && k <= v);
            if (jump) {
              px.push(jump[0], jump[0]);
              py.push(law.cdf(jump[0] - 1e-6), law.cdf(jump[0]));
            }
            px.push(v);
            py.push(law.cdf(v));
          }
          p.line([lo, now], [height, height], { color: ink.random, width: 1.5, dash: [4, 4] });
          p.line([now, now], [0, height], { color: ink.random, width: 2 });
          p.line(px, py, { color: ink.theory, width: 2.75 });
        },
        over: (p, t, ink) => p.dot(at(t), law.cdf(at(t)), ink.theory),
      }),
    ];
  },
  readouts: ({ law, lo, hi, value }, _, t) => {
    const x = lo + t * (hi - lo);
    return [
      { label: "The line stands at", value: value(x), ink: "random" },
      { label: "Probability up to there", value: pct(law.cdf(x)), ink: "theory" },
      { label: "Probability beyond", value: pct(1 - law.cdf(x)) },
    ];
  },
  legend: ({ law }) => [
    { mark: "line", ink: "drift", label: law === "dice" ? "Probability of each total" : "Density" },
    { mark: "bar", ink: "theory", label: "Probability passed so far" },
    { mark: "line", ink: "random", label: "The line" },
  ],
});

const MONTHS = 3000;
const drawn = (t: number) => Math.round(1 + (MONTHS - 1) * t ** 4);
const TARGETS: Record<string, { law: Law; axis: string; bins: number; unit: string }> = {
  payout: { law: payout(105), axis: "Payout of the option", bins: 15, unit: "" },
  waits: { law: waits, axis: "Total wait, minutes", bins: 20, unit: " min" },
  rain: { law: rain, axis: "Rain in a day, mm", bins: 20, unit: " mm" },
};

/** Evenly spread random numbers go in on the vertical axis, and draws from any distribution come out below. */
const uniformToLoss = scene<{ target: string; seed: number }, { law: Law; u: Float64Array; x: Float64Array; axis: string; bins: number; unit: string }>({
  title: "A machine for making random months",
  description: "On the left a distribution function. Random numbers between 0 and 1 enter on the vertical axis. Each runs to the right until it meets the curve and then drops to the horizontal axis, where it becomes one simulated result. On the right the results pile up in bars and approach the exact probabilities. A marked line enters at 99% and comes out at the amount that covers 99 months out of 100.",
  initial: { target: "payout", seed: 9 },
  seconds: 11,
  controls: [
    {
      choice: "target",
      label: "What to simulate",
      options: [
        { value: "payout", label: "Payout of an option" },
        { value: "waits", label: "Two waits added" },
        { value: "rain", label: "Rain in a day" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "In a month a share will cost between 80 and 120, most likely about 100. You sold an option that pays the amount above 105. How much cash covers the payout in 99 months out of 100?",
        min: 0,
        max: 15,
        step: 0.1,
        start: 5,
        truth: 12.2,
        format: (v) => num(v, 1),
        why: "In 72 months out of 100 you pay nothing. The hundredth month is far out: only there does the price pass 117.2.",
      },
      caption: "Each random number enters on the left, runs to the curve and drops down. That is one month. The dashed line enters at 99% and shows the cash you need.",
    },
    {
      from: 0,
      to: 1,
      predict: { question: "Where does the machine send every random number below 0.719?", options: ["To the most likely price", "To zero", "It spreads them out"], answer: 1, reveal: "The curve jumps from 0 to 0.719 at a payout of 0, and they all run into the jump." },
      caption: "A jump in the curve collects many random numbers and puts them on **one value**. Where the curve is flat, almost none come down.",
    },
    { from: 0, to: 1, params: { target: "waits" }, caption: "Another curve, the same machine. Evenly spread random numbers go in, and the tent comes out. This is how a computer can draw from a distribution when it can only make numbers between 0 and 1." },
  ],
  time: { name: "Random numbers used", text: (t) => int(drawn(t)) },
  world: ({ target, seed }) => {
    const { law, ...rest } = TARGETS[target];
    const rng = createRng(seed);
    const u = Float64Array.from({ length: MONTHS }, () => rng.uniform());
    return { law, u, x: u.map(law.quantile), ...rest };
  },
  panels: ({ law, u, x, axis, bins }) => {
    const lo = -0.03 * law.max;
    const width = law.max / bins;
    const exact = Array.from({ length: bins }, (_, k) => law.cdf((k + 1) * width) - (k ? law.cdf(k * width) : 0));
    const mark = law.quantile(0.99);
    return [
      chart({
        id: "machine",
        label: "Random numbers run from the vertical axis to the curve and drop to the horizontal axis",
        height: 330,
        span: 7,
        x: { min: lo, max: law.max, label: axis },
        y: { min: 0, max: 1.02, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Random number between 0 and 1", format: (v) => num(v, 2) },
        draw: (p, t, ink) => {
          const n = drawn(t);
          const last = Math.min(n, 12);
          for (let j = last - 1; j >= 0; j--) {
            const i = n - 1 - j;
            p.line([lo, x[i], x[i]], [u[i], u[i], 0], { color: ink.random, width: j ? 1.3 : 2.5, alpha: j ? 0.65 * (1 - j / 12) : 1 });
          }
          const xs = range(0, law.max, 300);
          p.line([lo, 0, 0], [0, 0, law.cdf(0)], { color: ink.theory, width: 2.75 });
          p.line(xs, xs.map(law.cdf), { color: ink.theory, width: 2.75 });
          p.line([lo, mark, mark], [0.99, 0.99, 0], { color: ink.drift, width: 1.75, dash: [6, 4] });
        },
        over: (p, t, ink) => {
          p.note(num(mark, 1), mark, 0, { dx: -5, dy: -7, align: "right", color: ink.drift });
          p.dot(x[drawn(t) - 1], 0, ink.random);
        },
      }),
      chart({
        id: "pile",
        label: "Share of the results in each bar, with the exact probabilities",
        height: 330,
        span: 5,
        x: { min: 0, max: law.max, label: axis },
        y: { min: 0, max: 1.15 * Math.max(...exact), label: "Share of results", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const n = drawn(t);
          const count = new Float64Array(bins);
          for (let i = 0; i < n; i++) count[Math.min(Math.floor(x[i] / width), bins - 1)] += 1 / n;
          p.bars(count.map((_, k) => k * width), width, count, ink.random, { alpha: 0.6 });
          for (let k = 0; k < bins; k++) p.line([k * width + width * 0.08, (k + 1) * width - width * 0.08], [exact[k], exact[k]], { color: ink.theory, width: 2.5 });
        },
      }),
    ];
  },
  readouts: ({ law, x, unit }, { target }, t) => {
    const n = drawn(t);
    const mark = law.quantile(0.99);
    let zero = 0;
    let covered = 0;
    for (let i = 0; i < n; i++) {
      if (x[i] <= 0) zero++;
      if (x[i] <= mark) covered++;
    }
    return [
      { label: "99% of results are at most", value: `${num(mark, 1)}${unit}`, ink: "drift" },
      { label: "Results up to that line", value: pct(covered / n), theory: "99.0%", ink: "random" },
      target === "waits" ? { label: "Results so far", value: int(n) } : { label: "Results that are exactly 0", value: pct(zero / n), theory: pct(law.cdf(0)), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Random numbers and results" },
    { mark: "line", ink: "theory", label: "Distribution function, exact shares" },
    { mark: "dash", ink: "drift", label: "In at 99%, out at the quantile" },
  ],
});

export const scenes = { "thinner-bars": thinnerBars, "area-becomes-height": areaBecomesHeight, "uniform-to-loss": uniformToLoss };
