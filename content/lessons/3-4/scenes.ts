import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { createRng } from "@/lib/quant/rng";
import { betaPdf, betaRange, blend, funds, SE, type Fund } from "./maths";

const CAFES = {
  new: { all: 4, good: 4 },
  known: { all: 200, good: 176 },
};
const GRID = range(0, 1, 400);

interface Reviews {
  all: number;
  good: Float64Array;
  a: number;
  b: number;
  guess: Float64Array;
  low: Float64Array;
  high: Float64Array;
  other: Float64Array;
}

/** A belief about a café, updated review by review. */
const reviews = scene<{ cafe: string; worth: number; gloomy: boolean; seed: number }, Reviews>({
  title: "One review at a time",
  description:
    "On the left, a curve shows how believable each share of happy guests is for one café. It starts as the belief about the cafés of the whole town. With every review it moves towards the reviews and becomes narrower. On the right, the share of good reviews and the best guess are followed as reviews come in. After four good reviews the raw share is 100% and the best guess is 80%. After two hundred reviews the two nearly agree, and a second reader who started with a much lower opinion has almost caught up.",
  initial: { cafe: "new", worth: 16, gloomy: false, seed: 3 },
  seconds: 8,
  controls: [
    {
      choice: "cafe",
      label: "Café",
      options: [
        { value: "new", label: "A: 4 reviews, all good" },
        { value: "known", label: "B: 200 reviews, 176 good" },
      ],
    },
    { slider: "worth", label: "The first belief is worth", min: 4, max: 800, step: 4, text: (v) => `${int(v)} reviews` },
    { toggle: "gloomy", label: "Add a reader who starts at 25%" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "In this town 75% of a café's guests are happy on average, and two cafés out of three lie between 65% and 85%. A new café has four reviews, all good. What is your best guess for its share of happy guests?",
        min: 50,
        max: 100,
        start: 95,
        truth: 80,
        format: (v) => `${num(v, 0)}%`,
        why: "Four reviews are little next to what you know about cafés. They move the guess from 75% to 80%, and not to 100%.",
      },
      caption: "The dashed blue curve is the belief before any review. Each good review pushes it to the right. The raw share says 100% from the first review on, and the best guess climbs slowly.",
    },
    {
      from: 0,
      to: 1,
      params: { cafe: "known" },
      caption: "Now 200 reviews. The curve gets narrow, and it ends almost on top of the raw share: 87% against 88%. The first belief is still there. It is **drowned** by the reviews.",
    },
    {
      from: 0,
      to: 1,
      params: { cafe: "known", gloomy: true },
      predict: {
        question: "A second reader expects 25% happy guests, and is just as sure of it as you are of 75%. You both read the same 200 reviews. How far apart are your best guesses at the end?",
        options: ["Still 50 points", "About 20 points", "Less than 5 points"],
        answer: 2,
        reveal: "87.0% against 83.3%. After four reviews you were still far apart. Data that both accept bring different starting points together.",
      },
      caption: "The two teal lines start 50 points apart and end 3.7 points apart. The more reviews, the less it matters where you began.",
    },
    {
      from: 0,
      to: 1,
      params: { cafe: "known", worth: 800 },
      caption: "This reader is far too sure: the first belief counts as much as 800 reviews. After 200 real ones the guess has moved from 75% to 78%, and the raw share lies **outside** the 95% range. A strong belief needs a strong reason.",
    },
  ],
  time: { name: "Reviews read", text: (t, { all }) => `${int(t * all)} of ${all}` },
  world: ({ cafe, worth, gloomy, seed }) => {
    const { all, good } = CAFES[cafe as keyof typeof CAFES];
    const rng = createRng(seed);
    // The reviews in a random order, with exactly this many good ones.
    const order: number[] = Array.from({ length: all }, (_, i) => (i < good ? 1 : 0));
    for (let i = all - 1; i > 0; i--) {
      const j = Math.floor(rng.uniform() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const a = 0.75 * worth;
    const b = 0.25 * worth;
    const count = new Float64Array(all + 1);
    for (let i = 0; i < all; i++) count[i + 1] = count[i] + order[i];
    const every = Math.max(1, Math.round(all / 40));
    const low = new Float64Array(all + 1);
    const high = new Float64Array(all + 1);
    for (let i = 0; i <= all; i++) {
      if (i % every === 0 || i === all) [low[i], high[i]] = betaRange(a + count[i], b + i - count[i]);
      else [low[i], high[i]] = [low[i - 1], high[i - 1]];
    }
    return { all, good: count, a, b, low, high, guess: count.map((g, i) => (a + g) / (worth + i)), other: count.map((g, i) => ((gloomy ? b : a) + g) / (worth + i)) };
  },
  panels: ({ all, good, a, b, guess, low, high, other }, { gloomy }) => {
    const read = range(0, all, all);
    const top = Math.max(betaPdf((a + good[all] - 1) / (a + b + all - 2), a + good[all], b + all - good[all]), 5) * 1.12;
    return [
      chart({
        id: "belief",
        label: "How believable each share of happy guests is",
        height: 330,
        span: 6,
        x: { min: 0.1, max: 1, label: "Share of happy guests", ticks: [0.25, 0.5, 0.75, 1], format: (v) => pct(v, 0) },
        y: { min: 0, max: top, label: "Belief", format: (v) => num(v, 0) },
        draw: (p, t, ink) => {
          const i = Math.round(t * all);
          p.line(GRID, GRID.map((x) => betaPdf(x, a, b)), { color: ink.drift, width: 2, dash: [6, 4] });
          const now = GRID.map((x) => betaPdf(x, a + good[i], b + i - good[i]));
          p.area(GRID, now, ink.theory, 0.22);
          p.line(GRID, now, { color: ink.theory, width: 2.75 });
          if (gloomy) {
            p.line(GRID, GRID.map((x) => betaPdf(x, b, a)), { color: ink.drift, width: 1.5, dash: [2, 4] });
            p.line(GRID, GRID.map((x) => betaPdf(x, b + good[i], a + i - good[i])), { color: ink.theory, width: 2, dash: [2, 4] });
          }
          if (i) p.rule("x", good[i] / i, { color: ink.random, width: 2 });
        },
      }),
      chart({
        id: "count",
        label: "Share of good reviews and best guess, by number of reviews",
        height: 330,
        span: 6,
        scrub: true,
        x: { min: 0, max: all, label: "Reviews read", ticks: all === 4 ? [0, 1, 2, 3, 4] : undefined },
        y: { min: gloomy ? 0.2 : 0.45, max: 1.02, label: "Share of happy guests", format: (v) => pct(v, 0) },
        reveal: true,
        still: (p, ink) => {
          p.band(read, low, high, ink.theory, 0.16);
          p.rule("y", a / (a + b), { color: ink.drift });
          p.line(read.slice(1), good.slice(1).map((g, i) => g / (i + 1)), { color: ink.random, width: 2 });
          p.line(read, guess, { color: ink.theory, width: 2.75 });
          if (gloomy) p.line(read, other, { color: ink.theory, width: 2, dash: [2, 4] });
        },
        over: (p, t, ink) => {
          const i = Math.round(t * all);
          p.dot(i, guess[i], ink.theory);
          if (i) p.dot(i, good[i] / i, ink.random);
          if (gloomy) p.dot(i, other[i], ink.theory, 3.5);
        },
      }),
    ];
  },
  readouts: ({ all, good, guess, low, high, other }, { gloomy }, t) => {
    const i = Math.round(t * all);
    return [
      { label: "Share of good reviews", value: i ? pct(good[i] / i, 0) : "not yet", ink: "random" },
      { label: "Best guess", value: pct(guess[i], 1), ink: "theory" },
      gloomy ? { label: "The other reader", value: pct(other[i], 1), ink: "theory" } : { label: "95% range", value: `${pct(low[i], 0)} to ${pct(high[i], 0)}`, ink: "theory" },
    ];
  },
  legend: ({ gloomy }) => [
    { mark: "dash", ink: "drift", label: "Belief before the reviews" },
    { mark: "line", ink: "random", label: "Share of good reviews" },
    { mark: "line", ink: "theory", label: "Belief now, and its average" },
    ...(gloomy ? ([{ mark: "dash", ink: "theory", label: "The reader who started at 25%" }] as const) : []),
  ],
});

const LONGEST = 50;
const yearsAt = (t: number) => LONGEST ** t;
const timeOf = (years: number) => Math.log(years) / Math.log(LONGEST);
const RISK = 10;
const LOW = -14;
const HIGH = 26;

/** The best guess is the point where two weights balance. */
const balance = scene<{ average: number; m: number; tau: number }, { top: number }>({
  title: "Where the beam balances",
  description:
    "The upper chart holds three bell curves over the same axis: what is typical for managers, what this record says, and the belief that combines them. Below, a beam carries two square blocks. The block at the typical skill always has the same size. The block at the measured average grows with the years of the record. The beam rests on a support that stands exactly at the best guess, and the support moves towards the record as its block grows.",
  initial: { average: 12, m: 0, tau: 2 },
  seconds: 9,
  controls: [
    { slider: "average", label: "Measured average", min: -10, max: 20, step: 1, text: (v) => `${num(v, 0)}% a year` },
    { slider: "m", label: "Typical skill", min: -3, max: 5, step: 0.5, text: (v) => `${num(v, 1)}% a year` },
    { slider: "tau", label: "Managers differ by", min: 1, max: 8, step: 0.5, text: (v) => `${num(v, 1)} points` },
  ],
  steps: [
    {
      from: 0,
      to: timeOf(4),
      guess: {
        question: "A manager beat the market by 12% a year for four years. Such an average has a standard error of 5 points. Over all managers, true skill is normal with an average of 0 and a standard deviation of 2 points. What is your best guess for this manager's true skill, in percent a year?",
        min: -2,
        max: 14,
        step: 0.1,
        start: 12,
        truth: 1.7,
        format: (v) => `${num(v, 1)}%`,
        why: "The record is a weak witness: 5 points of error against 2 points of real differences. It gets a weight of 14%, and 14% of 12 is 1.7.",
      },
      caption: "The blocks show how much each side weighs. After four years the block of the record is small, so the beam balances close to the typical manager.",
    },
    {
      from: timeOf(4),
      to: 1,
      predict: {
        question: "The manager keeps up 12% a year. After how many years in total is the best guess halfway, at 6%?",
        options: ["About 8", "About 25", "About 100"],
        answer: 1,
        reveal: "Both blocks must be equal, so the standard error must fall to 2 points: 10 divided by the square root of 25.",
      },
      caption: "The record's block grows with every year, and the support moves to the right. Watch the teal curve as well: it is always narrower than both others, because it uses both.",
    },
    {
      from: 0,
      to: timeOf(4),
      params: { tau: 6 },
      caption: "The same four years in a world where managers really differ, by 6 points. Now the record gets 59% of the weight and the guess is 7.1%. **How much to believe a record depends on how different people are**, and not only on the record.",
    },
  ],
  time: { name: "Length of the record", text: (t) => `${num(yearsAt(t), 1)} years` },
  world: ({ average, m, tau }) => ({ top: normPdf(0) / blend(average, RISK / Math.sqrt(LONGEST), m, tau).spread }),
  panels: ({ top }, { average, m, tau }) => {
    const x = { min: LOW, max: HIGH, label: "Skill, % a year" };
    return [
      chart({
        id: "bells",
        label: "What is typical, what the record says, and the two combined",
        height: 240,
        x,
        y: { min: 0, max: top * 1.12, label: "Belief", ticks: [], format: () => "" },
        margin: { left: 14 },
        draw: (p, t, ink) => {
          const se = RISK / Math.sqrt(yearsAt(t));
          const { guess, spread } = blend(average, se, m, tau);
          const bell = (at: number, sd: number) => (v: number) => normPdf((v - at) / sd) / sd;
          p.curve(bell(m, tau), { color: ink.drift, width: 2, dash: [6, 4] });
          p.curve(bell(average, se), { color: ink.random, width: 2.25 });
          const xs = range(LOW, HIGH, 400);
          p.area(xs, xs.map(bell(guess, spread)), ink.theory, 0.22);
          p.curve(bell(guess, spread), { color: ink.theory, width: 2.75, points: 400 });
        },
      }),
      {
        id: "beam",
        label: "A beam with two blocks, and the point where it balances",
        height: 150,
        draw(p, t) {
          const { ctx, w, h, ink } = p;
          const at = (v: number) => 14 + ((v - LOW) / (HIGH - LOW)) * (w - 28);
          const se = RISK / Math.sqrt(yearsAt(t));
          const { guess, w: share } = blend(average, se, m, tau);
          const plank = Math.min(h * 0.62, h - 48);
          // The area of a block is its precision, 1 over the variance.
          const biggest = Math.max(1 / tau, Math.sqrt(LONGEST) / RISK);
          const side = (precision: number) => (Math.sqrt(precision) / biggest) * plank * 0.74;
          ctx.fillStyle = ink.ink2;
          ctx.fillRect(at(LOW), plank, at(HIGH) - at(LOW), 4);
          const block = (v: number, precision: number, color: string) => {
            const s = side(precision);
            ctx.fillStyle = color;
            ctx.globalAlpha = 0.85;
            ctx.fillRect(at(v) - s / 2, plank - s, s, s);
            ctx.globalAlpha = 1;
          };
          block(m, 1 / tau ** 2, ink.drift);
          block(average, 1 / se ** 2, ink.random);
          ctx.fillStyle = ink.theory;
          ctx.beginPath();
          ctx.moveTo(at(guess), plank + 4);
          ctx.lineTo(at(guess) - 11, plank + 24);
          ctx.lineTo(at(guess) + 11, plank + 24);
          ctx.fill();
          ctx.font = `600 12.5px ${ink.font}`;
          ctx.textAlign = "center";
          ctx.fillText(`best guess ${num(guess, 1)}`, at(guess), plank + 41);
          ctx.fillStyle = ink.drift;
          ctx.textAlign = "left";
          ctx.fillText(`typical ${pct(1 - share, 0)}`, 14, 14);
          ctx.fillStyle = ink.random;
          ctx.textAlign = "right";
          ctx.fillText(`record ${pct(share, 0)}`, w - 14, 14);
        },
      },
    ];
  },
  readouts: (_, { average, m, tau }, t) => {
    const { guess, spread, w } = blend(average, RISK / Math.sqrt(yearsAt(t)), m, tau);
    return [
      { label: "Weight of the record", value: pct(w, 0), ink: "random" },
      { label: "Best guess", value: `${num(guess, 1)}%`, ink: "theory" },
      { label: "95% credible range", value: `${num(guess - 1.96 * spread, 1)}% to ${num(guess + 1.96 * spread, 1)}%`, ink: "theory" },
    ];
  },
  legend: [
    { mark: "dash", ink: "drift", label: "Typical for all managers" },
    { mark: "line", ink: "random", label: "What the record says" },
    { mark: "line", ink: "theory", label: "Both combined" },
  ],
});

const COUNT = 400;
const PICK = 20;

/** The best 20 of 400 managers, with two kinds of ranges. */
const winners = scene<{ pick: string; ranges: string; seed: number }, { all: Fund[]; chosen: Fund[]; mean: { record: number; skill: number } }>({
  title: "The ranges of the winners",
  description:
    "On the left, 400 managers are drawn as dots, by the average they showed and their true skill. The cloud is much wider than it is high, and the twenty best records are marked. On the right, each of the twenty has a 95% range, and the true skill is uncovered one manager at a time. The confidence ranges, centred on the record, miss the truth for many of the winners. The credible ranges, centred on the best guess, hold it nearly every time. For twenty managers chosen at random, the confidence ranges work as promised.",
  initial: { pick: "best", ranges: "confidence", seed: 24 },
  seconds: 10,
  controls: [
    {
      choice: "pick",
      label: "Look at",
      options: [
        { value: "best", label: "the 20 best records" },
        { value: "random", label: "20 managers at random" },
      ],
    },
    {
      choice: "ranges",
      label: "Ranges",
      options: [
        { value: "confidence", label: "confidence: the record ± 1.96 errors" },
        { value: "credible", label: "credible: the record and what is typical" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "400 managers are measured, and each gets a correct 95% confidence range for the true skill. You look only at the 20 best records. How many percent of such ranges hold the truth, on average?",
        min: 0,
        max: 100,
        start: 95,
        truth: 57,
        format: (v) => `${num(v, 0)}%`,
        why: "95% is a promise about all managers together. The best records are those with the most luck, and their ranges sit too high.",
      },
      caption: "Each blue dot is a true skill. Where the dot is outside the orange range, the range has failed. All failures are on the same side: **the truth is lower**.",
    },
    { from: 0, to: 1, params: { ranges: "credible" }, caption: "The same twenty managers and the same data. These ranges start from the best guess, which pulls each record towards the typical manager. They hold the truth about as often as they promise, although we picked the winners." },
    {
      from: 0,
      to: 1,
      params: { pick: "random" },
      predict: {
        question: "Now twenty managers chosen by lot, with the confidence ranges of the first step. How often do they hold the truth?",
        options: ["About 57% again", "About 95%", "Always"],
        answer: 1,
        reveal: "Nothing was wrong with the ranges. The choice of the winners broke them.",
      },
      caption: "By lot, lucky and unlucky records are chosen equally often, and the ranges keep their promise. A confidence range is a promise about the *procedure*, and picking the best is a different procedure.",
    },
  ],
  time: { name: "Truth uncovered for", text: (t) => `${int(t * PICK)} of ${PICK}` },
  world: ({ pick, seed }) => {
    const all = funds(COUNT, seed);
    const chosen = (pick === "best" ? [...all].sort((a, b) => b.record - a.record) : all).slice(0, PICK);
    const mean = { record: chosen.reduce((s, f) => s + f.record / PICK, 0), skill: chosen.reduce((s, f) => s + f.skill / PICK, 0) };
    return { all, chosen, mean };
  },
  panels: ({ all, chosen }, { ranges }) => {
    const set = new Set(chosen);
    const range95 = (f: Fund) => {
      if (ranges === "confidence") return { at: f.record, half: 1.96 * SE };
      const { guess, spread } = blend(f.record, SE);
      return { at: guess, half: 1.96 * spread };
    };
    return [
      chart({
        id: "cloud",
        label: "Measured average and true skill of 400 managers",
        height: 340,
        span: 5,
        x: { min: -18, max: 20, label: "Measured average, %" },
        y: { min: -18, max: 20, label: "True skill, %" },
        still: (p, ink) => {
          p.line([-18, 20], [-18, 20], { color: ink.random, width: 1.5, dash: [6, 4] });
          p.line([-18, 20], [-18, 20].map((v) => blend(v, SE).guess), { color: ink.theory, width: 2.25 });
          for (const f of all) if (!set.has(f)) p.dot(f.record, f.skill, ink.ink3, 2.5);
          for (const f of chosen) p.dot(f.record, f.skill, ink.drift, 4);
        },
        over: (p, _, ink) => {
          p.note("record = truth", 11, 11, { dx: -8, dy: 0, align: "right", color: ink.random });
          p.note("best guess", -17, blend(-17, SE).guess, { dy: 22, color: ink.theory });
        },
      }),
      chart({
        id: "ranges",
        label: "The twenty chosen managers, each with a 95% range and the true skill",
        height: 340,
        span: 7,
        scrub: true,
        x: { min: 0, max: PICK, label: "Managers", ticks: [] },
        y: { min: -18, max: 34, label: "Skill, % a year" },
        draw: (p, t, ink) => {
          const color = ranges === "confidence" ? ink.random : ink.theory;
          p.rule("y", 0, { color: ink.line, dash: [] });
          chosen.forEach((f, i) => {
            const { at, half } = range95(f);
            const shown = i < Math.round(t * PICK);
            const holds = Math.abs(f.skill - at) <= half;
            p.line([i + 0.5, i + 0.5], [at - half, at + half], { color, width: shown && !holds ? 3.5 : 2.25, alpha: shown && holds ? 0.45 : 1 });
          });
        },
        over: (p, t, ink) => {
          chosen.forEach((f, i) => {
            const { at } = range95(f);
            p.dot(i + 0.5, at, ranges === "confidence" ? ink.random : ink.theory, 3);
            if (i < Math.round(t * PICK)) p.dot(i + 0.5, f.skill, ink.drift, 4.5);
          });
        },
      }),
    ];
  },
  readouts: ({ chosen, mean }, { ranges, pick }, t) => {
    const n = Math.round(t * PICK);
    const holds = chosen.slice(0, n).filter((f) => {
      const { guess, spread } = blend(f.record, SE);
      return ranges === "confidence" ? Math.abs(f.skill - f.record) <= 1.96 * SE : Math.abs(f.skill - guess) <= 1.96 * spread;
    }).length;
    return [
      { label: "Ranges that hold the truth", value: n ? `${holds} of ${n}` : "not yet", theory: pick === "best" && ranges === "confidence" ? "57%" : "95%", ink: ranges === "confidence" ? "random" : "theory" },
      { label: "Average record of the 20", value: `${num(mean.record, 1)}%`, ink: "random" },
      { label: "Their average true skill", value: n === PICK ? `${num(mean.skill, 1)}%` : "not yet", theory: `${num(blend(mean.record, SE).guess, 1)}%`, ink: "drift" },
    ];
  },
  legend: ({ ranges }) => [
    { mark: "dot", ink: "drift", label: "True skill of the chosen 20" },
    ranges === "confidence" ? { mark: "line", ink: "random", label: "Confidence range" } : { mark: "line", ink: "theory", label: "Credible range" },
    { mark: "dash", ink: "random", label: "If records were the truth" },
    { mark: "line", ink: "theory", label: "Best guess for each record" },
  ],
});

export const scenes = { "one-review-at-a-time": reviews, "where-the-beam-balances": balance, "ranges-of-the-winners": winners };
