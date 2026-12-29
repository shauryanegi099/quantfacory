import { chart, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { bestBand, cycleDays, gapWithBreak, look, looseGap, pulledWidth, yearlyGain, type Book } from "./maths";

const YEAR = 250;
const SD = 1.5;
const OTHERS = 60;

/** Two pairs with the same correlation of the daily moves. Only one of them has a rope. */
const sameMoves = scene<{ rope: string; rho: number; seed: number }, { a: Float64Array; b: Float64Array; gaps: Float64Array[]; found: number }>({
  title: "Same moves, other gap",
  description:
    "Left: two share prices whose daily moves have a correlation of 0.9. Right: the gap between them in orange, with the gaps of sixty other pairs made in the same way in grey. Without a pull, the gaps spread out like the root of time and are typically 11% wide after a year. With a pull they stay within about two percent, although the correlation of the daily moves is the same.",
  initial: { rope: "none", rho: 0.9, seed: 6 },
  seconds: 10,
  controls: [
    {
      choice: "rope",
      label: "The gap between the two",
      options: [
        { value: "none", label: "has no pull" },
        { value: "pull", label: "is pulled back, half-life 10 days" },
      ],
    },
    { slider: "rho", label: "Correlation of the daily moves", min: 0.5, max: 0.99, step: 0.01, text: (v) => num(v, 2) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Two shares move by about 1.5% a day, and their daily moves have a correlation of 0.9. Today both cost the same. How far apart are they typically after 250 days (one standard deviation)?",
        min: 0,
        max: 25,
        step: 0.5,
        start: 1.5,
        truth: 10.6,
        format: (v) => `${num(v, 1)}%`,
        why: "Each day leaves a small difference of 0.67%. Nothing takes it back, so the differences add up like a random walk: $0.67\\% \\times \\sqrt{250}$.",
      },
      caption: "On the left the two look like twins. **The gap on the right has no reason to close.** The correlation of 0.9 is about single days, not about the distance.",
    },
    {
      from: 0,
      to: 1,
      params: { rope: "pull" },
      predict: { question: "Another pair has the same 1.5% and the same correlation of 0.9. But its gap is pulled back, with a half-life of 10 days. How far apart are they typically after a year?", options: ["About 11%, since the correlation is the same", "About 2%", "Exactly 0%"], answer: 1, reveal: "The daily difference is 0.67% as before. But each of them fades, and only the last few weeks count." },
      caption: "The same correlation, the same daily moves, and a gap that stays. **What matters for a trade is the pull,** and the correlation does not measure it.",
    },
    { from: 0, to: 1, params: { rho: 0.99 }, caption: "A correlation of 0.99 and no pull. The gap grows more slowly, and it still grows. After a year it is typically 3.4%." },
  ],
  time: { name: "Days", text: (t) => `day ${int(t * YEAR)}` },
  world: ({ rope, rho, seed }) => {
    const rng = createRng(seed);
    const step = SD * Math.sqrt(2 * (1 - rho));
    const keep = rope === "pull" ? 0.5 ** (1 / 10) : 1;
    const shock = rope === "pull" ? pulledWidth(step, 10) * Math.sqrt(1 - keep * keep) : step;
    const both = SD * Math.sqrt((1 + rho) / 2);
    const gaps: Float64Array[] = [];
    const a = new Float64Array(YEAR + 1);
    const b = new Float64Array(YEAR + 1);
    for (let k = 0; k <= OTHERS; k++) {
      const gap = new Float64Array(YEAR + 1);
      for (let d = 1; d <= YEAR; d++) gap[d] = keep * gap[d - 1] + shock * rng.normal();
      gaps.push(gap);
    }
    let m = 0;
    let xy = 0;
    let xx = 0;
    let yy = 0;
    for (let d = 1; d <= YEAR; d++) {
      m += both * rng.normal();
      a[d] = m + gaps[0][d] / 2;
      b[d] = m - gaps[0][d] / 2;
      const x = a[d] - a[d - 1];
      const y = b[d] - b[d - 1];
      xy += x * y;
      xx += x * x;
      yy += y * y;
    }
    return { a, b, gaps, found: xy / Math.sqrt(xx * yy) };
  },
  panels: ({ a, b, gaps }, { rope, rho }) => {
    const day = range(0, YEAR, YEAR);
    const step = SD * Math.sqrt(2 * (1 - rho));
    const width = Float64Array.from(day, (d) => {
      if (rope === "none") return looseGap(SD, rho, d);
      return pulledWidth(step, 10) * Math.sqrt(1 - 0.5 ** ((2 * d) / 10));
    });
    const size = 5 * Math.ceil(Math.max(20, ...a.map(Math.abs), ...b.map(Math.abs)) / 5) + 2;
    return [
      chart({
        id: "prices",
        label: "Two made-up share prices",
        height: 320,
        span: 6,
        scrub: true,
        reveal: true,
        x: { min: 0, max: YEAR, label: "Days" },
        y: { min: -size, max: size, label: "Move since the start, %" },
        still: (p, ink) => {
          p.line(day, a, { color: ink.drift, width: 2 });
          p.line(day, b, { color: ink.ink, width: 2 });
        },
        draw: () => {},
      }),
      chart({
        id: "gaps",
        label: "The gap, and the gaps of sixty other pairs",
        height: 320,
        span: 6,
        scrub: true,
        reveal: true,
        x: { min: 0, max: YEAR, label: "Days" },
        y: { min: -32, max: 32, label: "Gap between the two, %" },
        still: (p, ink) => {
          for (let k = 1; k <= OTHERS; k++) p.line(day, gaps[k], { color: ink.ink3, width: 1, alpha: 0.3 });
          p.line(day, width, { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(day, width.map((v) => -v), { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(day, gaps[0], { color: ink.random, width: 2.75 });
        },
        draw: () => {},
      }),
    ];
  },
  readouts: ({ gaps, found }, { rope, rho }, t) => {
    const d = Math.round(t * YEAR);
    let sum = 0;
    for (let k = 1; k <= OTHERS; k++) sum += gaps[k][d] ** 2 / OTHERS;
    const step = SD * Math.sqrt(2 * (1 - rho));
    const exact = rope === "none" ? looseGap(SD, rho, d) : pulledWidth(step, 10) * Math.sqrt(1 - 0.5 ** ((2 * d) / 10));
    return [
      { label: "Correlation of the daily moves, whole year", value: num(found, 2), theory: num(rho, 2) },
      { label: "Gap of this pair", value: `${num(gaps[0][d], 1)}%`, ink: "random" },
      { label: "Typical gap of the other pairs", value: `${num(Math.sqrt(sum), 1)}%`, theory: `${num(exact, 1)}%` },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "First share" },
    { mark: "line", ink: "ink", label: "Second share" },
    { mark: "line", ink: "random", label: "Their gap" },
    { mark: "line", ink: "ink3", label: "Gaps of other pairs" },
    { mark: "dash", ink: "theory", label: "Typical gap, exact" },
  ],
});

const DAYS = 756;
const LOOKS = 10;
const WARM = 150;
const MANY = 30;
const COST = 0.3;

/** One gap with a pull, traded with one entry band. */
const wait = scene<{ enter: number; halfLife: string; seed: number }, { z: Float32Array; side: Int8Array; first: Float64Array; mean: Float64Array; trades: number }>({
  title: "Wait for the band",
  description:
    "Left: a gap with a pull over three years, in spreads. The line is coloured while the gap is held: orange when it is sold above its level, blue when it is bought below. Two dashed lines mark the entry band. Right: the gains of this gap, and the average of thirty gaps, after costs. Trades are made at the band and at the level themselves. A band of one spread trades about once a month. A band of two waits for months and earns less in the same time, although every single trade earns more.",
  initial: { enter: 1, halfLife: "10", seed: 11 },
  seconds: 12,
  controls: [
    { slider: "enter", label: "Entry band, spreads", min: 0.4, max: 3, step: 0.1, text: (v) => num(v, 1) },
    {
      choice: "halfLife",
      label: "Half-life of the gap",
      options: [
        { value: "10", label: "10 days" },
        { value: "20", label: "20 days" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A gap comes back to its level with a half-life of 10 days. You bet on its return when it is far enough away and leave at the level. A round trip costs 0.3 spreads. At which distance should you enter to earn most per year?",
        min: 0.4,
        max: 3,
        step: 0.1,
        start: 2,
        truth: 1,
        format: (v) => `${num(v, 1)} spreads`,
        why: "At 2 spreads a trade earns 1.7, but one round of waiting and holding takes 86 days. At 1 spread it earns only 0.7, every 22 days. That is 8.2 spreads a year against 5.0.",
      },
      caption: "In at the dashed line, out at the level. Many small trades, and the average climbs along the exact line.",
    },
    { from: 0, to: 1, params: { enter: 2 }, caption: "Now you wait for 2 spreads. Look at the long grey stretches: **most of the time nothing is held.** Each trade is better, and the year is worse." },
    { from: 0, to: 1, params: { enter: 0.4 }, caption: "A band of 0.4 trades all the time. Each trade earns 0.4 and pays 0.3. The costs take three quarters." },
    {
      from: 0,
      to: 1,
      params: { halfLife: "20" },
      predict: { question: "Another gap needs twice as long to come back, 20 days for one half. The cost of 0.3 spreads is the same. Where is its best entry band?", options: ["Nearer to the level", "At the same place", "Further away"], answer: 1, reveal: "Waiting and holding both take twice as long, at every band. All bands lose half of their gain, so the best one stays the best." },
      caption: "The same picture in slow motion. **The best band depends on the cost, not on the speed.** The speed decides how much you earn: half as much.",
    },
  ],
  time: { name: "Days", text: (t) => `day ${int(t * DAYS)}` },
  world: ({ enter, halfLife, seed }) => {
    const rng = createRng(seed);
    const keep = 0.5 ** (1 / (Number(halfLife) * LOOKS));
    const s = Math.sqrt(1 - keep * keep);
    const n = DAYS * LOOKS;
    const z = new Float32Array(n + 1);
    const side = new Int8Array(n + 1);
    const first = new Float64Array(DAYS + 1);
    const mean = new Float64Array(DAYS + 1);
    let trades = 0;
    for (let k = 0; k < MANY; k++) {
      let x = rng.normal();
      let sum = 0;
      let held = 0;
      for (let i = -WARM * LOOKS; i <= n; i++) {
        const old = x;
        x = keep * x + s * rng.normal();
        const before = held;
        let gain = 0;
        // Between two looks the path may touch a line and turn back: the chance of a Brownian bridge
        const touches = (here: number, there: number) => here * there <= 0 || (here * there < 4 * s * s && rng.uniform() < Math.exp((-2 * here * there) / (s * s)));
        if (held) {
          if (touches(old, x)) {
            gain += held * (0 - old);
            held = 0;
          } else gain += held * (x - old);
        }
        const up = old + x > 0 ? 1 : -1;
        if (!held && (before ? up * x >= enter : touches(enter - up * old, enter - up * x))) {
          held = -up;
          gain += held * (x - up * enter);
        }
        const now = held;
        if (i > 0) {
          sum += gain - (COST / 2) * Math.abs(now - before);
          if (!k && now && now !== before) trades++;
          if (i % LOOKS === 0) {
            mean[i / LOOKS] += sum / MANY;
            if (!k) first[i / LOOKS] = sum;
          }
        }
        if (!k && i >= 0) {
          z[i] = x;
          side[i] = now;
        }
      }
    }
    return { z, side, first, mean, trades };
  },
  panels: ({ z, side, first, mean }, { enter, halfLife }) => {
    const n = DAYS * LOOKS;
    const day = range(0, DAYS, DAYS);
    const slope = yearlyGain(enter, COST, Number(halfLife)) / 252;
    return [
      chart({
        id: "gap",
        label: "One gap, coloured while it is held",
        height: 320,
        span: 7,
        scrub: true,
        reveal: true,
        x: { min: 0, max: DAYS, label: "Years", ticks: [0, 252, 504, 756], format: (v) => num(v / 252, 0) },
        y: { min: -4, max: 4, label: "Gap, spreads from its level" },
        still: (p, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          let from = 0;
          for (let i = 1; i <= n; i++) {
            if (i < n && side[i] === side[from]) continue;
            const xs = Array.from({ length: i - from + 1 }, (_, j) => (from + j) / LOOKS);
            p.line(xs, z.subarray(from, i + 1), { color: side[from] > 0 ? ink.drift : side[from] < 0 ? ink.random : ink.ink3, width: side[from] ? 1.6 : 1, alpha: side[from] ? 1 : 0.65 });
            from = i;
          }
        },
        draw: (p, t, ink) => {
          if (t < 0.005) return;
          p.rule("y", enter, { color: ink.theory, width: 1.75 });
          p.rule("y", -enter, { color: ink.theory, width: 1.75 });
        },
      }),
      chart({
        id: "gain",
        label: "Gains after costs, added up",
        height: 320,
        span: 5,
        scrub: true,
        reveal: true,
        x: { min: 0, max: DAYS, label: "Years", ticks: [0, 252, 504, 756], format: (v) => num(v / 252, 0) },
        y: { min: -6, max: 36, label: "Gain so far, spreads" },
        still: (p, ink) => {
          p.line(day, first, { color: ink.random, width: 1.75 });
          p.line([0, DAYS], [0, slope * DAYS], { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(day, mean, { color: ink.drift, width: 2.75 });
        },
        draw: () => {},
      }),
    ];
  },
  readouts: ({ mean, trades }, { enter, halfLife }, t) => {
    const d = Math.round(t * DAYS);
    const hl = Number(halfLife);
    return [
      { label: "Gain a year, average of 30 gaps", value: d > 60 ? num((252 * mean[d]) / d, 1) : "too early", theory: num(yearlyGain(enter, COST, hl), 1), ink: "drift" },
      { label: "Trades of this gap in three years", value: t > 0.99 ? int(trades) : "not yet known", theory: num(DAYS / cycleDays(enter, hl), 0) },
      { label: "Best band at this cost, exact", value: t > 0.99 ? `${num(bestBand(COST), 2)} spreads` : "at the end" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Sold; the gain of this gap" },
    { mark: "line", ink: "drift", label: "Bought; the average gain" },
    { mark: "line", ink: "ink3", label: "Nothing held" },
    { mark: "dash", ink: "theory", label: "Entry band; exact gain" },
  ],
});

const CUT = 100;
const END = 350;
const CROWD = 400;
const STOP = 3;

/** The link breaks on one day. What does the rule earn from then on? */
const rope = scene<{ breaks: string; stop: string; seed: number }, { gaps: Float64Array[]; side: Int8Array; sums: Float64Array[]; mean: number; low: number }>({
  title: "When the rope breaks",
  description:
    "Left: made-up gaps in spreads. For 100 days each is pulled back to its level. Then the link breaks, and the gaps wander off. One gap is drawn in colour while it is held. Right: the gains since day 100 of 400 such gaps, as a histogram that spreads out day by day. Without a stop its average stays near zero while a long tail of large losses grows. With a stop at three spreads the tail is much shorter and the average is the same.",
  initial: { breaks: "yes", stop: "no", seed: 2 },
  seconds: 11,
  controls: [
    {
      choice: "breaks",
      label: "On day 100 the link",
      options: [
        { value: "yes", label: "breaks" },
        { value: "no", label: "holds" },
      ],
    },
    {
      choice: "stop",
      label: "Stop",
      options: [
        { value: "no", label: "none" },
        { value: "yes", label: "leave at 3 spreads" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A gap is traded with a band of 1 spread and without a stop. On day 100 the link breaks, and the gap becomes a random walk with the same daily shocks. Nobody notices. What does the rule earn in the next 250 days on average, before costs?",
        min: -10,
        max: 10,
        step: 0.5,
        start: -5,
        truth: 0,
        format: (v) => `${num(v, 1)} spreads`,
        why: "A random walk has no memory, so no rule on it has an average gain or loss. What breaks is the spread of the results: one gap in twenty loses more than 9 spreads.",
      },
      caption: "Watch the histogram after day 100. **The average stays near zero, and the left tail grows.** A gap that never comes back is held to the end.",
    },
    { from: 0, to: 1, params: { stop: "yes" }, caption: "The same gaps with a stop at 3 spreads. The average is about the same. **The stop does not earn anything. It cuts the tail** and sets the money free." },
    {
      from: 0,
      to: 1,
      params: { breaks: "no", stop: "yes" },
      predict: { question: "Now the link holds for the whole time. Does the stop at 3 spreads help or hurt?", options: ["It helps, because it avoids large losses", "It hurts a little", "It changes nothing"], answer: 1, reveal: "In a gap that comes back, 3 spreads is the best moment to hold. The stop sells there. It happens rarely, so the damage is small." },
      caption: "Nearly every gap earns now. The stop costs a little on average, like the premium of an insurance.",
    },
  ],
  time: { name: "Days", text: (t) => (t * END <= CUT ? `day ${int(t * END)}, the link holds` : `day ${int(t * END)}`) },
  world: ({ breaks, stop, seed }) => {
    const rng = createRng(seed);
    const gaps: Float64Array[] = [];
    const sums: Float64Array[] = [];
    const side = new Int8Array(END + 1);
    for (let k = 0; k < CROWD; k++) {
      const z = gapWithBreak(END, breaks === "yes" ? CUT : END, 10, rng);
      const sum = new Float64Array(END + 1);
      const book: Book = { held: 0, barred: 0 };
      look(book, z[0], 1, stop === "yes" ? STOP : Infinity);
      if (!k) side[0] = book.held;
      for (let d = 1; d <= END; d++) {
        sum[d] = d > CUT ? sum[d - 1] + book.held * (z[d] - z[d - 1]) : 0;
        look(book, z[d], 1, stop === "yes" ? STOP : Infinity);
        if (!k) side[d] = book.held;
      }
      if (k < 40) gaps.push(z);
      sums.push(sum);
    }
    const end = sums.map((s) => s[END]).sort((x, y) => x - y);
    return { gaps, side, sums, mean: end.reduce((x, v) => x + v / CROWD, 0), low: end[Math.floor(CROWD / 20)] };
  },
  panels: ({ gaps, side, sums }, { stop }) => {
    const day = range(0, END, END);
    const left = Array.from(range(-25, 24, 49));
    return [
      chart({
        id: "gaps",
        label: "Forty of the gaps, one of them coloured while it is held",
        height: 330,
        span: 7,
        scrub: true,
        reveal: true,
        x: { min: 0, max: END, label: "Days" },
        y: { min: -14, max: 14, label: "Gap, spreads from its old level" },
        still: (p, ink) => {
          for (let k = 1; k < 40; k++) p.line(day, gaps[k], { color: ink.ink3, width: 1, alpha: 0.3 });
          if (stop === "yes") for (const v of [STOP, -STOP]) p.rule("y", v, { color: ink.theory, width: 1.75 });
          let from = 0;
          for (let i = 1; i <= END; i++) {
            if (i < END && side[i] === side[from]) continue;
            p.line(day.subarray(from, i + 1), gaps[0].subarray(from, i + 1), { color: side[from] > 0 ? ink.drift : side[from] < 0 ? ink.random : ink.ink, width: side[from] ? 2.75 : 1.75 });
            from = i;
          }
        },
        draw: (p, _, ink) => p.rule("x", CUT, { color: ink.ink3, width: 1.25 }),
      }),
      chart({
        id: "results",
        label: "Gains since day 100 in 400 gaps",
        height: 330,
        span: 5,
        x: { min: -26, max: 26, label: "Gain since day 100, spreads" },
        y: { min: 0, max: 0.36, label: "Share of the gaps", format: (v) => `${int(100 * v)}%` },
        draw: (p, t, ink) => {
          const d = Math.round(t * END);
          if (d <= CUT) return;
          const count = left.map(() => 0);
          let mean = 0;
          for (const s of sums) {
            const k = Math.min(left.length - 1, Math.max(0, Math.floor(s[d]) + 25));
            count[k] += 1 / CROWD;
            mean += s[d] / CROWD;
          }
          p.bars(left, 1, count.map((v) => Math.min(v, 0.36)), ink.random, { gap: 1 });
          p.rule("x", mean, { color: ink.drift, width: 2.5, dash: [] });
        },
      }),
    ];
  },
  readouts: ({ sums, mean, low }, { breaks }, t) => {
    const d = Math.round(t * END);
    const known = d > CUT;
    let now = 0;
    for (const s of sums) now += s[d] / CROWD;
    return [
      { label: "Average gain since day 100", value: known ? num(t > 0.999 ? mean : now, 1) : "not yet", ...(breaks === "yes" ? { theory: "0.0" } : {}), ink: "drift" },
      { label: "One gap in twenty does worse than", value: t > 0.99 ? num(low, 1) : "at the end", ink: "random" },
      { label: "The link", value: breaks === "no" ? "holds" : known ? "is broken" : "holds" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Sold; results of 400 gaps" },
    { mark: "line", ink: "drift", label: "Bought; the average result" },
    { mark: "line", ink: "ink3", label: "Other gaps" },
    { mark: "dash", ink: "theory", label: "Stop" },
  ],
});

export const scenes = { "same-moves-other-gap": sameMoves, "wait-for-the-band": wait, "when-the-rope-breaks": rope };
