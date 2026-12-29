import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { mean, quantile, std } from "@/lib/quant/stats";
import { cabins, DAYS, FAST, gaps, halfLife, HOURS, left, LEVEL, records, SLOW, spread, TICKS, touched, WIDTH, type Gap, type Record } from "./maths";

const [COLD, HOT] = [6, 28];

/** The signature scene: a ball between two springs, pulled away and let go. */
const spring = scene<{ start: number; pull: number; luck: number; seed: number }, { all: Float64Array[]; means: Float64Array; spreads: Float64Array }>({
  title: "Mean reversion",
  description:
    "The temperature of a cabin is drawn as a ball between two springs, one hanging from the top and one standing on the bottom. The ball starts far below its usual level of 20 degrees and is let go. It is pulled back quickly at first and then more slowly, and it draws its path on the paper behind it. Around 20 degrees it never comes to rest. On the right, six hundred cabins with the same start are shown as a cloud: a narrow heap that moves towards 20, grows wider, and then stops changing.",
  initial: { start: 12, pull: 0.5, luck: 1, seed: 8 },
  seconds: 11,
  controls: [
    { slider: "start", label: "Pull the ball to", min: 10, max: 26, step: 1, text: (v) => `${int(v)}°` },
    { slider: "pull", label: "Speed of return, per hour", min: 0, max: 2, step: 0.1, text: (v) => num(v, 1) },
    { slider: "luck", label: "Luck, degrees per root of an hour", min: 0.2, max: 2, step: 0.1, text: (v) => num(v, 1) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "A window was open all night, and the cabin is at 12° in place of 20°. The heating starts and closes the gap at a speed of half of it per hour, so 4 degrees an hour at first. At that speed the cabin would be at 20° after two hours. How warm is it after two hours, on average?",
        min: 12,
        max: 22,
        step: 0.1,
        start: 20,
        truth: 17.1,
        format: (v) => `${num(v, 1)}°`,
        why: "The pull belongs to the gap, and the gap gets smaller. After two hours $e^{-1} = 37\\%$ of the 8 degrees are left, almost 3 degrees.",
      },
      caption: "The ball is pulled up fast, then slowly. Around 20° the springs hold it, but the luck never lets it rest.",
    },
    {
      from: 0.45,
      to: 1,
      caption: "Look at the cloud on the right. From about hour 8 on, **hardly anything changes any more**, although every single ball keeps moving. The cloud has forgotten where it started.",
    },
    {
      from: 0,
      to: 1,
      params: { pull: 1 },
      predict: {
        question: "Springs twice as strong, the luck as before. How wide is the cloud in the long run?",
        options: ["Half as wide", "About 0.7 times as wide", "Equally wide, it only gets there sooner"],
        answer: 1,
        reveal: "The long-run variance is $\\sigma^2/(2\\kappa)$. It is halved, and so the width shrinks by $\\sqrt{1/2} = 0.71$.",
      },
      caption: "Back sooner, and held more tightly: the standard deviation is 0.71 degrees and not 1.",
    },
    { from: 0, to: 1, params: { pull: 0 }, caption: "No springs at all. The cloud stays where it was let go and grows wider all the time. **Without a pull there is no usual level.** This is a Brownian motion." },
  ],
  time: { name: "Hours", text: (t) => `hour ${num(t * HOURS, 1)}` },
  world: ({ start, pull, luck, seed }) => {
    const all = cabins(pull, luck, start, seed);
    const at = (i: number) => all.map((x) => x[i]);
    return { all, means: Float64Array.from({ length: TICKS + 1 }, (_, i) => mean(at(i))), spreads: Float64Array.from({ length: TICKS + 1 }, (_, i) => std(at(i))) };
  },
  panels: ({ all }, { start, pull, luck }) => {
    const times = range(0, HOURS, TICKS);
    const tick = (t: number) => Math.round(t * TICKS);
    const average = (h: number) => LEVEL + (start - LEVEL) * left(pull, h);
    const tallest = 0.9 / Math.max(luck, 0.3);
    /** a zigzag from a to b at the time `now` */
    const coil = (now: number, a: number, b: number) => {
      const turns = 18;
      return { xs: range(0, 1, turns).map((_, i) => now + (i === 0 || i === turns ? 0 : i % 2 ? 0.22 : -0.22)), ys: range(a, b, turns) };
    };
    return [
      chart({
        id: "ball",
        label: "Temperature of one cabin over twelve hours, as a ball between two springs",
        height: 340,
        span: 7,
        scrub: true,
        x: { min: 0, max: HOURS + 0.5, ticks: [0, 2, 4, 6, 8, 10, 12], label: "Hours" },
        y: { min: COLD, max: HOT, ticks: [8, 12, 16, 20, 24, 28], label: "Temperature, degrees" },
        draw: (p, t, ink) => {
          const now = times[tick(t)];
          const x = all[0][tick(t)];
          p.rule("y", LEVEL, { color: ink.theory, width: 1.5 });
          if (t > 0) p.curve(average, { from: 0, to: Math.max(now, 0.01), color: ink.drift, width: 3 });
          p.line(times, all[0], { color: ink.random, width: 2, count: tick(t) + 1 });
          if (pull > 0) {
            const [down, up] = [coil(now, HOT, x), coil(now, COLD, x)];
            p.line(down.xs, down.ys, { color: ink.ink2, width: 1.5 });
            p.line(up.xs, up.ys, { color: ink.ink2, width: 1.5 });
          }
        },
        over: (p, t, ink) => p.dot(times[tick(t)], all[0][tick(t)], ink.random, 8),
      }),
      chart({
        id: "cloud",
        label: "Where 600 cabins with the same start are now",
        height: 340,
        span: 5,
        x: { min: COLD, max: HOT, ticks: [8, 12, 16, 20, 24, 28], label: "Temperature, degrees" },
        y: { min: 0, max: tallest, ticks: [], label: "600 cabins now" },
        draw: (p, t, ink) => {
          const i = Math.max(tick(t), 1);
          const bars = histogram(all.map((x) => x[i]), COLD, HOT, 66);
          p.bars(bars.left, bars.width, bars.density, ink.random, { alpha: 0.7, gap: 0.5 });
          const [m, s] = [average(times[i]), spread(pull, luck, times[i])];
          p.curve((v) => normPdf((v - m) / s) / s, { points: 300, color: ink.theory, width: 2.5 });
          p.rule("x", m, { color: ink.drift, width: 2, dash: [] });
        },
      }),
    ];
  },
  readouts: ({ all, means, spreads }, { start, pull, luck }, t) => {
    const i = Math.round(t * TICKS);
    const now = (i * HOURS) / TICKS;
    return [
      { label: "This cabin", value: `${num(all[0][i], 1)}°`, ink: "random" },
      { label: "Average of 600", value: `${num(means[i], 1)}°`, theory: `${num(LEVEL + (start - LEVEL) * left(pull, now), 1)}°`, ink: "drift" },
      { label: "Their standard deviation", value: `${num(spreads[i], 2)}°`, theory: `${num(spread(pull, luck, now), 2)}°`, ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "One cabin, and 600 of them" },
    { mark: "line", ink: "drift", label: "Average" },
    { mark: "line", ink: "theory", label: "Exact distribution, and the usual level" },
  ],
});

const COUNT = 400;
const days = range(0, DAYS, DAYS);

/** Two gaps, equally far from their level, with very different clocks. */
const twoGaps = scene<{ far: number; seed: number }, { fast: Gap[]; slow: Gap[] }>({
  title: "Equally wide, not equally fast",
  description:
    "Two charts stand side by side. In each, many price gaps start at the same height, two long-run standard deviations above zero, and run for half a year. On the left the speed of return is high: the average curve falls quickly, and one path after another touches zero, where a dot marks it. On the right the speed is low: the average curve hardly falls, and few paths touch zero. In both charts the gaps have the same long-run width.",
  initial: { far: 2, seed: 3 },
  seconds: 10,
  controls: [{ slider: "far", label: "Gap at the start, in standard deviations", min: 0.5, max: 3, step: 0.5, text: (v) => num(v, 1) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 22 / DAYS,
      guess: {
        question:
          "A price gap has a half-life of 22 trading days and stands two standard deviations above zero. A trader bets that it closes. Out of 100 such trades, in how many has the gap touched zero at least once after 22 days?",
        min: 0,
        max: 100,
        start: 50,
        truth: 25,
        format: int,
        why: "After one half-life the *average* gap is halved, and half a gap is not a closed one. Only the lucky quarter has touched zero.",
      },
      caption: "Dots mark gaps that have closed. After one half-life, on the left, about three of four trades are still open.",
    },
    {
      from: 0,
      to: 1,
      predict: {
        question: "The gap on the right is equally wide, with a half-life of 175 days. How many of 100 have touched zero after half a year, 126 days?",
        options: ["About 13", "About 36", "About 72"],
        answer: 0,
        reveal: "After 126 of its 175 days, the average gap has shrunk by 39%. Few paths have made the whole way by then: 13%.",
      },
      caption: "Left, 97 of 100 have closed at some time. Right, the money is still tied up. **The width says how much there is to win. The speed says when.**",
    },
    { from: 0, to: 1, params: { far: 1 }, caption: "Start at one standard deviation. More trades close, sooner, and each one earns half as much." },
  ],
  time: { name: "Days", text: (t) => `day ${int(t * DAYS)}` },
  world: ({ far, seed }) => ({ fast: gaps(FAST, far, seed, COUNT), slow: gaps(SLOW, far, seed, COUNT) }),
  panels: ({ fast, slow }, { far }) =>
    ([
      ["fast", fast, FAST],
      ["slow", slow, SLOW],
    ] as const).map(([id, all, pull]) =>
      chart({
        id,
        label: `Gaps with a half-life of ${int(252 * halfLife(pull))} days`,
        height: 330,
        span: 6,
        scrub: true,
        x: { min: 0, max: DAYS, ticks: [0, 22, 44, 66, 88, 110], label: "Trading days" },
        y: { min: -1.2, max: 2.6, ticks: [-1, 0, 1, 2], label: `Gap, half-life ${int(252 * halfLife(pull))} days`, format: (v) => num(v, 0) },
        reveal: true,
        still: (p, ink) => {
          for (const g of all.slice(0, 40)) p.line(days, g.x, { color: ink.random, width: 1, alpha: 0.3, count: Math.min(g.closed, DAYS) + 1 });
        },
        draw: (p, _, ink) => {
          p.band([0, DAYS], [-WIDTH, -WIDTH], [WIDTH, WIDTH], ink.theory, 0.13);
          p.rule("y", 0, { color: ink.ink3, width: 1.5, dash: [] });
          p.curve((d) => far * WIDTH * left(pull, d / 252), { color: ink.drift, width: 3 });
        },
        over: (p, t, ink) => {
          for (const g of all.slice(0, 40)) if (g.closed <= t * DAYS) p.dot(g.closed, 0, ink.random, 3.5);
        },
      }),
    ),
  readouts: ({ fast, slow }, { far }, t) =>
    ([
      ["Fast: closed at some time", fast, FAST],
      ["Slow: closed at some time", slow, SLOW],
    ] as const).map(([label, all, pull]) => {
      const day = Math.round(t * DAYS);
      return { label, value: pct(all.filter((g) => g.closed <= day).length / COUNT, 0), theory: pct(touched(far, pull, day / 252), 0), ink: "random" as const };
    }),
  legend: [
    { mark: "line", ink: "random", label: "40 of 400 gaps, until they close (dot)" },
    { mark: "line", ink: "drift", label: "Average gap, exact" },
    { mark: "band", ink: "theory", label: "One long-run standard deviation" },
  ],
});

const PEOPLE = 400;
const BINS = 40;
const FASTEST = 32;

/** Fits of the speed of return, one record after another. */
const measured = scene<{ pull: string; years: string; seed: number }, { all: Record[]; found: Float64Array }>({
  title: "A half-life from one year of data",
  description:
    "Four hundred people each get a record of daily gaps and measure how fast the gap returns to its level. On the left the newest record is drawn with the level that the fit gives it. On the right the measured speeds pile up, with the matching half-lives written below the axis. When there is no pull at all and the record is one year long, most people still find a half-life, typically about forty days. With a true half-life of 22 days, one year of data gives anything from 7 to 35 days in nine cases out of ten. Longer records narrow the pile.",
  initial: { pull: "0", years: "1", seed: 6 },
  seconds: 11,
  controls: [
    {
      choice: "pull",
      label: "The truth",
      options: [
        { value: "0", label: "no pull, never comes back" },
        { value: "8", label: "half-life 22 days" },
      ],
    },
    {
      choice: "years",
      label: "Length of the record",
      options: [
        { value: "1", label: "1 year" },
        { value: "2", label: "2 years" },
        { value: "5", label: "5 years" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "This gap is a pure random walk. Nothing pulls it back, so it has no half-life. Hundreds of people do not know that. Each one takes one year of daily data and measures the speed of return. Which half-life does the person in the middle report, in trading days?",
        min: 5,
        max: 400,
        step: 1,
        start: 250,
        truth: 40,
        format: int,
        why: "In any single year, a random walk looks as if it wandered around some level. The fit finds that level afterwards and calls every way back a pull.",
      },
      caption: "The truth is the line on the left, at \"never\". Nearly nobody finds it.",
    },
    {
      from: 0,
      to: 1,
      params: { pull: "8" },
      caption: "Now there is a real pull, with a half-life of 22 days. The pile is wide, and it lies too far to the right: **the measured gap closes faster than the real one.**",
    },
    {
      from: 0,
      to: 1,
      params: { pull: "8", years: "5" },
      predict: {
        question: "We could take five years of data, or one year with prices every hour in place of every day. Which helps?",
        options: ["Both, more data is more data", "Five years", "Hourly prices, they are the most data"],
        answer: 1,
        reveal: "The fit learns from completed returns to the level. Only a longer time contains more of them.",
      },
      caption: "Five years contain about 58 half-lives in place of 12. The pile is much narrower, and most of the shift is gone.",
    },
  ],
  time: { name: "People", text: (t) => `${int(Math.max(1, t * PEOPLE))} ${Math.round(t * PEOPLE) > 1 ? "people" : "person"}` },
  world: ({ pull, years, seed }) => {
    const all = records(Number(pull), Number(years), seed, PEOPLE);
    return { all, found: Float64Array.from(all, (r) => r.pull) };
  },
  panels: ({ all, found }, { pull, years }) => {
    const n = all[0].x.length - 1;
    const time = range(0, Number(years), n);
    const width = FASTEST / BINS;
    const counts = (upTo: number) => {
      const bars = new Float64Array(BINS);
      for (let i = 0; i < upTo; i++) bars[Math.min(BINS - 1, Math.floor(found[i] / width))]++;
      return bars;
    };
    const top = 1.15 * Math.max(...counts(PEOPLE));
    const shown = (t: number) => Math.min(PEOPLE - 1, Math.floor(t * PEOPLE));
    return [
      chart({
        id: "record",
        label: "The newest record, and the level that its fit finds",
        height: 330,
        span: 5,
        x: { min: 0, max: Number(years), ticks: Array.from({ length: Number(years) + 1 }, (_, i) => i), label: "Years", format: (v) => num(v, 0) },
        y: { min: -4, max: 4, ticks: [-4, -2, 0, 2, 4], label: "The gap in the newest record" },
        draw: (p, t, ink) => {
          const r = all[shown(t)];
          p.line(time, r.x, { color: ink.random, width: 1.5 });
          if (Math.abs(r.level) < 4) p.rule("y", r.level, { color: ink.drift, width: 2.5, dash: [] });
        },
      }),
      chart({
        id: "pile",
        label: "Measured speeds of return, with their half-lives",
        height: 330,
        span: 7,
        x: { min: 0, max: FASTEST, ticks: [0, 3.49, 5.82, 8.73, 17.47], format: (v) => (v ? int((252 * Math.LN2) / v) : "never"), label: "Measured half-life, days" },
        y: { min: 0, max: top, ticks: [], label: "People who found it" },
        margin: { left: 24 },
        draw: (p, t, ink) => {
          p.bars(range(0, FASTEST - width, BINS - 1), width, counts(shown(t) + 1), ink.random, { alpha: 0.75, gap: 1 });
          p.rule("x", Number(pull), { color: ink.theory, width: 3, dash: [] });
        },
        over: (p, t, ink) => p.dot(Math.min(found[shown(t)], FASTEST), 0, ink.drift, 5),
      }),
    ];
  },
  readouts: ({ found }, { pull }, t) => {
    const seen = Array.from(found.slice(0, Math.max(1, Math.floor(t * PEOPLE))));
    const middle = quantile(seen, 0.5);
    return [
      { label: "Half-life, person in the middle", value: middle > 0 ? `${int(252 * halfLife(middle))} days` : "never", theory: Number(pull) ? "22 days" : "never", ink: "random" },
      { label: "Find 22 days or less", value: pct(seen.filter((v) => v >= FAST).length / seen.length, 0), ink: "drift" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "One person each" },
    { mark: "line", ink: "theory", label: "The truth" },
    { mark: "line", ink: "drift", label: "Level found by the newest person" },
  ],
});

export const scenes = { "mean-reversion": spring, "same-width-other-speed": twoGaps, "speed-from-one-year": measured };
