import { chart, histogram, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { binomialPmf } from "@/lib/quant/binomial";
import { normCdf, normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { above, meanOf, PIECES, sdOf, sums, thirdOf, worstError } from "./maths";

const FALL = 0.13;

/** Galton's board: every ball adds up its own left and right turns. */
const galtonBoard = scene<{ rows: number; right: number; balls: number; seed: number }, { turns: Uint8Array; slot: Uint8Array; landed: Float64Array }>({
  title: "A thousand balls through the pegs",
  description: "Balls fall one after another through a triangle of pegs. At every peg a ball goes left or right by chance. At the bottom they collect in slots. At first the slots fill unevenly. After a thousand balls the heap has the shape of a bell, high in the middle and thin at both sides, and it follows the normal curve drawn over it.",
  initial: { rows: 12, right: 0.5, balls: 1000, seed: 5 },
  seconds: 12,
  controls: [
    { slider: "rows", label: "Rows of pegs", min: 3, max: 16, step: 1 },
    { slider: "right", label: "Chance of going right", min: 0.1, max: 0.9, step: 0.05, text: (v) => pct(v, 0) },
    { slider: "balls", label: "Balls", min: 100, max: 2000, step: 100, text: (v) => int(v) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A ball falls through 12 rows of pegs and goes left or right at each one, with equal chances. It can end in 13 slots. Of 1,000 balls, how many land in the middle slot?",
        min: 0,
        max: 500,
        start: 77,
        truth: 226,
        format: (v) => int(v),
        why: "There is only one path to an outer slot, but 924 of the 4,096 paths lead to the middle one. That is 22.6%.",
      },
      caption: "Follow one ball. It has no plan. Its slot is the number of times it happened to go right. The bell comes from counting: many paths lead to the middle, and very few to the edges.",
    },
    { from: 0, to: 0.3, caption: "The first 40 balls or so have landed. The heap is ragged and tells you little. Nothing about a single ball has changed when the bell appears later. There are only more of them." },
    { from: 0, to: 1, params: { rows: 16 }, caption: "Sixteen rows. The standard deviation is $\\sqrt{16}/2 = 2$ slots. With four rows it would be 1. **Four times the rows, twice the spread.** Left and right turns cancel most of each other." },
    {
      from: 0,
      to: 1,
      params: { right: 0.75 },
      predict: { question: "Tilt the board, so that each peg sends the ball to the right three times out of four. What will the heap look like?", options: ["All against the right wall", "A bell further to the right", "Flat"], answer: 1, reveal: "The middle moves to slot 9 of 12, and the shape is still close to a bell." },
      caption: "One turn is lopsided now, and the heap leans a little. The normal curve still fits it well. With more rows the lean would disappear.",
    },
  ],
  time: { name: "Balls dropped", text: (t, { slot }) => `${int(slot.length * Math.min(1, t / (1 - FALL)) ** 2)} balls` },
  world: ({ rows, right, balls, seed }) => {
    const rng = createRng(seed);
    const turns = Uint8Array.from({ length: balls * rows }, () => (rng.uniform() < right ? 1 : 0));
    const slot = new Uint8Array(balls);
    const landed = new Float64Array((balls + 1) * (rows + 1));
    for (let b = 0; b < balls; b++) {
      for (let r = 0; r < rows; r++) slot[b] += turns[b * rows + r];
      for (let k = 0; k <= rows; k++) landed[(b + 1) * (rows + 1) + k] = landed[b * (rows + 1) + k] + (k === slot[b] ? 1 : 0);
    }
    return { turns, slot, landed };
  },
  panels: ({ turns, landed }, { rows, right, balls }) => {
    const mean = rows * right;
    const sd = Math.sqrt(rows * right * (1 - right));
    const exact = binomialPmf(rows, right);
    const peak = Math.max(...exact) * 1.18;
    // ball b starts when the share (b/balls) has been dropped: a few at first, then more and more
    const start = (b: number) => Math.sqrt(b / balls) * (1 - FALL);
    const down = (t: number) => Math.min(balls, Math.floor(balls * (Math.max(t - FALL, 0) / (1 - FALL)) ** 2 + (t >= 1 ? 1 : 0)));
    return [
      {
        id: "board",
        label: "Balls falling through the pegs into slots",
        height: 390,
        span: 7,
        draw(p, t) {
          const { ctx, w, h, ink } = p;
          const step = Math.min((w - 16) / (rows + 1), 46);
          const cx = w / 2;
          const top = 26;
          const pegs = h * 0.5;
          const floor = h - 22;
          const drop = (pegs - top) / rows;
          const tall = floor - pegs - 12;
          const x = (k: number, r: number) => cx + (2 * k - r) * (step / 2);
          ctx.save();
          ctx.fillStyle = ink.ink3;
          for (let r = 0; r < rows; r++)
            for (let k = 0; k <= r; k++) {
              ctx.beginPath();
              ctx.arc(x(k, r), top + r * drop + 5, 1.8, 0, 7);
              ctx.fill();
            }
          const done = down(t);
          const scale = tall / (balls * peak);
          ctx.strokeStyle = ink.line;
          ctx.beginPath();
          for (let k = 0; k <= rows + 1; k++) {
            ctx.moveTo(x(k, rows) - step / 2, pegs + 10);
            ctx.lineTo(x(k, rows) - step / 2, floor);
          }
          ctx.stroke();
          ctx.fillStyle = ink.random;
          for (let k = 0; k <= rows; k++) {
            const high = landed[done * (rows + 1) + k] * scale;
            ctx.fillRect(x(k, rows) - step / 2 + 1, floor - high, step - 2, high);
          }
          ctx.strokeStyle = ink.ink3;
          ctx.beginPath();
          ctx.moveTo(x(0, rows) - step / 2, floor + 0.5);
          ctx.lineTo(x(rows, rows) + step / 2, floor + 0.5);
          ctx.stroke();
          ctx.strokeStyle = ink.theory;
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i <= 160; i++) {
            const k = -0.5 + ((rows + 1) * i) / 160;
            ctx.lineTo(x(k, rows), floor - (normPdf((k - mean) / sd) / sd) * done * scale);
          }
          if (done) ctx.stroke();
          ctx.fillStyle = ink.random;
          for (let b = done; b < balls && start(b) <= t; b++) {
            const at = ((t - start(b)) / FALL) * (rows + 1);
            const r = Math.min(Math.floor(at), rows);
            const f = at - r;
            let k = 0;
            for (let i = 0; i < r; i++) k += turns[b * rows + i];
            const here = x(k, r);
            const next = r < rows ? x(k + turns[b * rows + r], r + 1) : here;
            const y = r < rows ? top + (r + f * f) * drop - 9 * f * (1 - f) : pegs + f * 24;
            ctx.beginPath();
            ctx.arc(here + (next - here) * f, y, 3.2, 0, 7);
            ctx.fill();
          }
          ctx.fillStyle = ink.ink3;
          ctx.font = `500 12px ${ink.font}`;
          ctx.textAlign = "center";
          for (let k = 0; k <= rows; k += rows > 8 && step < 24 ? 2 : 1) ctx.fillText(String(k), x(k, rows), floor + 16);
          ctx.restore();
        },
      },
      chart({
        id: "share",
        label: "Share of the balls in each slot, beside the exact chances and the normal curve",
        height: 390,
        span: 5,
        x: { min: -0.5, max: rows + 0.5, label: "Slot: number of turns to the right", ticks: Array.from({ length: Math.floor(rows / 3) + 1 }, (_, i) => 3 * i) },
        y: { min: 0, max: peak, label: "Share of the balls", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const done = down(t);
          const counts = Array.from({ length: rows + 1 }, (_, k) => (done ? landed[done * (rows + 1) + k] / done : 0));
          p.bars(counts.map((_, k) => k - 0.45), 0.9, counts, ink.random, { alpha: 0.6 });
          p.curve((k) => normPdf((k - mean) / sd) / sd, { color: ink.theory, width: 2.25 });
        },
        over: (p, _, ink) => exact.forEach((v, k) => p.dot(k, v, ink.drift, 3.5)),
      }),
    ];
  },
  readouts: ({ landed }, { rows, right, balls }, t) => {
    const done = Math.min(balls, Math.floor(balls * (Math.max(t - FALL, 0) / (1 - FALL)) ** 2 + (t >= 1 ? 1 : 0)));
    const row = landed.subarray(done * (rows + 1), (done + 1) * (rows + 1));
    const middle = Math.round(rows * right);
    let m = 0;
    let v = 0;
    row.forEach((c, k) => (m += (k * c) / Math.max(done, 1)));
    row.forEach((c, k) => (v += ((k - m) ** 2 * c) / Math.max(done, 1)));
    return [
      { label: "Balls landed", value: int(done) },
      { label: `Share in slot ${middle}`, value: pct(row[middle] / Math.max(done, 1), 1), theory: pct(binomialPmf(rows, right)[middle], 1), ink: "random" },
      { label: "Spread, in slots", value: num(Math.sqrt(v), 2), theory: num(Math.sqrt(rows * right * (1 - right)), 2), ink: "random" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Balls" },
    { mark: "line", ink: "theory", label: "Normal curve" },
    { mark: "bar", ink: "drift", label: "Exact chance of each slot" },
  ],
});

const LIMIT = 18.5; // the ferry is built for 1,850 kg per vehicle, in units of 100 kg

interface Stage {
  n: number;
  left: Float64Array;
  width: number;
  density: Float64Array;
  worst: number;
  over: number;
  line: number;
}

/** Which stage to show at time t: the number of pieces grows by a constant factor. */
const stageAt = (stages: Stage[], t: number) => {
  const goal = Math.round(stages[stages.length - 1].n ** t);
  const next = stages.findIndex((s) => s.n > goal);
  return next < 0 ? stages.length - 1 : Math.max(0, next - 1);
};

/** The exact distribution of a sum, standardised, as more and more pieces are added. */
const sumFindsItsShape = scene<{ piece: string }, { stages: Stage[] }>({
  title: "A sum finds its shape",
  description: "The exact distribution of a sum, drawn as bars and rescaled so that its mean is 0 and its standard deviation 1. With one piece it is a few separate spikes. As pieces are added the spikes multiply, run together, and settle on the normal curve. Beside it, the largest error of the normal curve falls as the number of pieces grows, and halves each time that number becomes four times larger.",
  initial: { piece: "ferry" },
  seconds: 10,
  controls: [{ choice: "piece", label: "Add up", options: Object.entries(PIECES).map(([value, p]) => ({ value, label: p.name })) }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A ferry takes 100 vehicles. Six in ten weigh 1,200 kg, three in ten 2,000 and one in ten 3,500. The ferry is built for 185,000 kg. In 1,000 full sailings, how often is it overloaded?",
        min: 0,
        max: 200,
        step: 0.5,
        start: 100,
        truth: 7.5,
        format: (v) => num(v, 1),
        why: "The average load is 167,000 kg, and heavy and light vehicles cancel so well that the spread is only 7,072 kg. The limit is 2.5 spreads away.",
      },
      caption: "One vehicle has three possible weights. Two have six possible totals, and with every further vehicle the spikes multiply and close up. The dark part is overloaded: more than 1,850 kg for each vehicle.",
    },
    { from: 0.35, to: 1, params: { piece: "coin" }, caption: "Coins are symmetric, so they get there quickly. With 20 flips the bars already follow the curve. On the right, the largest error falls in a straight line on these scales: four times the flips, half the error." },
    {
      from: 0,
      to: 0.62,
      params: { piece: "claims" },
      predict: { question: "One policy in 20 has a claim. You insure 40 policies. Is the number of claims close to normal?", options: ["Yes, 40 is more than 30", "No, it is still lopsided"], answer: 1, reveal: "You expect only 2 claims, and there cannot be fewer than 0." },
      caption: "No claims, one, two, three: a few thick bars with a long tail to the right. The rule \"30 is enough\" fails here. What counts is how many of the **rare** events you expect to see.",
    },
    { from: 0.62, to: 1, params: { piece: "claims" }, caption: "At 400 policies you expect 20 claims and the middle fits. Now read the first number below. Beyond 3 spreads the true chance is still well above that of the normal curve. **The middle converges first, the tail last.**" },
  ],
  time: { name: "Pieces added", text: (t, { stages }) => `n = ${stages[stageAt(stages, t)].n}` },
  world: ({ piece }) => {
    const p = PIECES[piece];
    const mean = meanOf(p);
    const sd = sdOf(p);
    const ns = [...new Set(Array.from({ length: 80 }, (_, i) => Math.round(p.most ** (i / 79))))];
    const stages = sums(p, ns).map((pmf, i): Stage => {
      const n = ns[i];
      const spread = sd * Math.sqrt(n);
      const group = Math.max(1, Math.ceil(0.24 * spread));
      const bars = Math.ceil(pmf.length / group);
      const density = new Float64Array(bars);
      for (let k = 0; k < pmf.length; k++) density[Math.floor(k / group)] += pmf[k];
      const width = group / spread;
      const line = piece === "ferry" ? (n * (LIMIT - mean)) / spread : 3;
      return {
        n,
        left: Float64Array.from({ length: bars }, (_, b) => (b * group - 0.5 - n * mean) / spread),
        width,
        density: density.map((v) => v / width),
        worst: worstError(pmf, n * mean, spread),
        over: above(pmf, n * mean + line * spread),
        line,
      };
    });
    return { stages };
  },
  panels: ({ stages }, { piece }) => {
    const p0 = PIECES[piece];
    const third = thirdOf(p0);
    const at = (t: number) => stages[stageAt(stages, t)];
    return [
      chart({
        id: "shape",
        label: "Exact distribution of the standardised sum, and the normal curve",
        height: 330,
        span: 7,
        x: { min: -4, max: 4, label: "Standard deviations from the mean" },
        y: { min: 0, max: 0.9, label: "Density of the sum" },
        draw: (p, t, ink) => {
          const s = at(t);
          p.bars(s.left, s.width, s.density, ink.random, { alpha: 0.45, gap: 0.8 });
          const heavy = Array.from(s.left).findIndex((x) => x + s.width / 2 > s.line);
          if (heavy >= 0) p.bars(s.left.subarray(heavy), s.width, s.density.subarray(heavy), ink.random, { gap: 0.8 });
          p.curve(normPdf, { color: ink.theory, width: 2.5 });
          if (s.line < 4) p.rule("x", s.line, { color: ink.ink2, width: 1.25 });
        },
        over: (p, t, ink) => {
          const s = at(t);
          p.note(`n = ${s.n}`, -4, 0.9, { dx: 6, dy: 14 });
          p.note(piece === "ferry" ? "limit" : "3 spreads", s.line, 0.9, s.line > 2.4 ? { dx: -6, dy: 14, align: "right", color: ink.ink2 } : { dx: 6, dy: 14, color: ink.ink2 });
        },
      }),
      chart({
        id: "error",
        label: "Largest error of the normal curve, against the number of pieces",
        height: 330,
        span: 5,
        x: { min: 1, max: p0.most, log: true, label: "Pieces added", ticks: p0.most > 100 ? [1, 4, 16, 64, 256] : [1, 4, 16, 64], format: (v) => num(v, 0) },
        y: { min: 0.003, max: 2, log: true, label: "Largest error of the normal curve", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const m = stageAt(stages, t) + 1;
          p.curve((n) => (0.5 * third) / Math.sqrt(n), { color: ink.theory, dash: [6, 4], width: 2 });
          p.line(stages.map((s) => s.n), stages.map((s) => s.worst), { color: ink.random, width: 2.5, count: m });
        },
        over: (p, t, ink) => p.dot(at(t).n, at(t).worst, ink.random),
      }),
    ];
  },
  readouts: ({ stages }, { piece }, t) => {
    const s = stages[stageAt(stages, t)];
    const ferry = piece === "ferry";
    return [
      { label: ferry ? "Overloaded, in 1,000 sailings" : "Beyond 3 spreads, in 1,000", value: num(1000 * s.over, 1), theory: `${num(1000 * normCdf(-s.line), 1)} if normal`, ink: "random" },
      { label: "Largest error of the normal curve", value: pct(s.worst, 1), theory: `${pct(Math.min(1, (0.5 * thirdOf(PIECES[piece])) / Math.sqrt(s.n)), 1)} at most`, ink: "random" },
      { label: ferry ? "Average load" : "Expected count", value: ferry ? `${int(167 * s.n * 10)} kg` : num(s.n * meanOf(PIECES[piece]), 1), ink: "drift" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Exact distribution of the sum" },
    { mark: "line", ink: "theory", label: "Normal curve" },
    { mark: "dash", ink: "theory", label: "Error it cannot pass" },
  ],
});

const DAYS = 250;
const PER_DAY = ["1", "100", "2500", "10000"];

/** A year of a desk with a small edge. */
const manySmallBets = scene<{ trades: string; wins: number; herd: boolean; seed: number }, { day: Float64Array; path: Float64Array; losing: Float64Array; mean: number; sd: number; pLoss: number; step: number; edge: number }>({
  title: "Losing half the trades, winning the year",
  description: "On the left, the results of 250 trading days appear one after another as bars, up for a profit and down for a loss. On the right, the daily results collect in a histogram around the normal curve. With 2,500 independent trades a day only a few days lose money. When the trades move together in blocks, about a third of the days do.",
  initial: { trades: "2500", wins: 0.52, herd: false, seed: 11 },
  seconds: 9,
  controls: [
    { choice: "trades", label: "Trades a day", options: PER_DAY.map((value) => ({ value, label: Number(value).toLocaleString("en-US") })) },
    { slider: "wins", label: "Trades that win", min: 0.5, max: 0.55, step: 0.005, text: (v) => pct(v, 1) },
    { toggle: "herd", label: "Trades come in blocks of 50 that win or lose together" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A market maker wins 1 on 52% of its trades and loses 1 on the other 48%. It makes 2,500 independent trades a day. On how many of 250 trading days does it lose money?",
        min: 0,
        max: 125,
        start: 100,
        truth: 5,
        format: (v) => int(v),
        why: "The average day brings 100. The spread of a day is only 50, because wins and losses cancel. A losing day is two spreads below the average.",
      },
      caption: "Each bar is one day. Inside every one of them, about 1,200 trades lost money. You cannot see that from here, because the other 1,300 won.",
    },
    { from: 0, to: 1, params: { trades: "1" }, caption: "The same edge with one trade a day. Now 48% of the days lose, and after a year you could not tell this trader from a coin. The edge has not changed. The number of times it is used has." },
    {
      from: 0,
      to: 1,
      params: { herd: true },
      predict: { question: "Still 2,500 trades a day, but they come in blocks of 50 that win or lose together. How many losing days now?", options: ["Still about 5", "About 25", "More than 80"], answer: 2, reveal: "There are only 50 separate bets in a day. The spread is √50 ≈ 7 times larger." },
      caption: "The average day still brings 100, but its spread is 353 and not 50. Customers who all sell at once are one bet, whatever the trade count says.",
    },
  ],
  time: { name: "Trading day", text: (t) => `day ${int(t * DAYS)}` },
  world: ({ trades, wins, herd, seed }) => {
    const all = Number(trades);
    const block = herd && all >= 50 ? 50 : 1;
    const n = all / block;
    const pmf = binomialPmf(n, wins);
    const cdf = pmf.slice();
    for (let k = 1; k <= n; k++) cdf[k] += cdf[k - 1];
    const rng = createRng(seed);
    const day = Float64Array.from({ length: DAYS }, () => {
      const u = rng.uniform();
      let lo = 0;
      let hi = n;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (cdf[mid] >= u) hi = mid;
        else lo = mid + 1;
      }
      return block * (2 * lo - n);
    });
    const path = new Float64Array(DAYS + 1);
    const losing = new Float64Array(DAYS + 1);
    day.forEach((v, i) => {
      path[i + 1] = path[i] + v;
      losing[i + 1] = losing[i] + (v < 0 ? 1 : 0);
    });
    let pLoss = 0;
    for (let k = 0; 2 * k < n; k++) pLoss += pmf[k];
    return { day, path, losing, mean: all * (2 * wins - 1), sd: block * 2 * Math.sqrt(n * wins * (1 - wins)), pLoss, step: 2 * block, edge: n % 2 ? 0 : block };
  },
  panels: ({ day, mean, sd, step, edge }) => {
    const span = Math.max(Math.abs(mean) + 3.6 * sd, 1.3);
    const width = Math.max(step, Math.ceil((2 * span) / 34 / step) * step);
    const first = -Math.ceil(span / width) * width - edge; // no result falls on an edge, and 0 counts as no loss
    const bins = Math.ceil((span - first) / width);
    return [
      chart({
        id: "days",
        label: "Profit or loss of each day",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: DAYS, label: "Trading day" },
        y: { min: -span, max: span, label: "Result of each day" },
        margin: { left: 54 },
        draw: (p, t, ink) => {
          const n = Math.round(t * DAYS);
          for (const [sign, color] of [[1, ink.drift], [-1, ink.random]] as const) {
            const at = [...day.keys()].filter((i) => i < n && Math.sign(day[i]) === sign);
            p.bars(at, 1, at.map((i) => day[i]), color, { gap: 0.2 });
          }
          p.rule("y", 0, { color: ink.ink3, dash: [] });
          p.rule("y", mean, { color: ink.theory });
        },
      }),
      chart({
        id: "spread",
        label: "All daily results so far, and the normal curve",
        height: 330,
        span: 5,
        x: { min: -span, max: span, label: "Result of a day" },
        y: { min: 0, max: step > sd ? 0.6 : 0.56, label: "Share of the days, per spread" },
        draw: (p, t, ink) => {
          const n = Math.round(t * DAYS);
          const h = histogram(day.subarray(0, n), first, first + bins * width, bins);
          const tall = h.density.map((v) => v * sd);
          for (const [side, color] of [[0, ink.drift], [1, ink.random]] as const) {
            const keep = [...tall.keys()].filter((i) => (h.left[i] + width / 2 < 0 ? 1 : 0) === side && tall[i] > 0);
            p.bars(keep.map((i) => h.left[i]), width, keep.map((i) => tall[i]), color, { alpha: 0.65 });
          }
          p.curve((v) => normPdf((v - mean) / sd), { color: ink.theory, width: 2.25 });
          p.rule("x", 0, { color: ink.ink3, width: 1 });
        },
      }),
    ];
  },
  readouts: ({ losing, path, mean, sd, pLoss }, _, t) => {
    const n = Math.round(t * DAYS);
    return [
      { label: "Losing days so far", value: int(losing[n]), theory: num(pLoss * n, 1), ink: "random" },
      { label: "Average day, and its spread", value: `${num(mean, mean < 1 && mean > 0 ? 2 : 0)} ± ${num(sd, sd < 5 ? 2 : 0)}`, ink: "drift" },
      { label: "Total for the year", value: int(path[n]), theory: int(mean * n), ink: "random" },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Winning days" },
    { mark: "bar", ink: "random", label: "Losing days" },
    { mark: "line", ink: "theory", label: "Average day, and the normal curve" },
  ],
});

export const scenes = { "galton-board": galtonBoard, "sum-finds-its-shape": sumFindsItsShape, "many-small-bets": manySmallBets };
