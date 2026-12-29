import type { Painter } from "@/lib/engine/draw";
import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { bayes, daysToBelieve, evidence, evidenceIfLuck, evidenceIfReal, fromLogOdds, logOdds } from "./maths";

function write({ ctx, ink }: Painter, text: string, x: number, y: number, { color = ink.ink2, weight = 500, align = "left" as CanvasTextAlign } = {}) {
  ctx.font = `${weight} 12.5px ${ink.font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, x, y);
  ctx.textAlign = "left";
}

const MORNINGS = 200;
interface Mornings {
  rain: Uint8Array;
  late: Uint8Array;
  order: Int32Array;
  counts: { rain: number; both: number; dryLate: number };
}

/** 200 mornings, sorted by rain, then cut down to the ones that fit what you know. */
const rainAndLateBuses = scene<{ given: string; rain: number; lateRain: number; lateDry: number }, Mornings>({
  title: "Look only at the late mornings",
  description: "200 dots, one for each morning. Blue dots are rainy mornings, grey dots are dry ones, and an orange ring marks a late bus. The dots first sort into rainy and dry. Then every morning that does not fit what you know fades away, and the rest move together. Among the 38 late mornings, 24 are rainy, which is 63%, although it rains on only 30% of all mornings.",
  initial: { given: "late", rain: 0.3, lateRain: 0.4, lateDry: 0.1 },
  seconds: 10,
  controls: [
    {
      choice: "given",
      label: "What you know",
      options: [
        { value: "late", label: "The bus is late" },
        { value: "rain", label: "It is raining" },
      ],
    },
    { slider: "rain", label: "Mornings with rain", min: 0.05, max: 0.8, step: 0.05, text: (v) => pct(v, 0) },
    { slider: "lateRain", label: "Late when it rains", min: 0.05, max: 0.95, step: 0.05, text: (v) => pct(v, 0) },
    { slider: "lateDry", label: "Late when it is dry", min: 0.05, max: 0.95, step: 0.05, text: (v) => pct(v, 0) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "It rains on 30% of mornings. Your bus is late on 40% of rainy mornings and on 10% of dry ones. Today it is late. How likely is it, in percent, that it is raining?",
        min: 0,
        max: 100,
        start: 40,
        truth: 63,
        format: (v) => `${num(v, 0)}%`,
        why: "Of 200 mornings, 24 are rainy and late, and 14 are dry and late. So it rains on 24 of the 38 late ones.",
      },
      caption: "First the mornings sort themselves by weather. Then you learn that the bus is late, and every other morning **stops counting**. What is left is your new world.",
    },
    {
      from: 0.36,
      to: 1,
      params: { given: "rain" },
      predict: { question: "Now turn it round. You wake up and it rains. How likely is a late bus?", options: ["63%, as before", "40%", "30%"], answer: 1, reveal: "Of the 60 rainy mornings, 24 have a late bus." },
      caption: "The same 24 mornings are on top of both fractions. But they are compared with a different group: 38 late mornings before, 60 rainy ones now.",
    },
    { from: 0, to: 1, params: { lateRain: 0.2, lateDry: 0.2 }, caption: "Now the bus is late on 20% of mornings, whatever the weather. Among the late mornings, rain keeps its share of 30%. The late bus tells you **nothing** about the rain. That is independence." },
  ],
  time: { name: "Stage", text: (t) => (t < 0.12 ? "all mornings" : t < 0.36 ? "sorting by rain" : t < 0.5 ? "marking the late ones" : t < 0.62 ? "keeping what fits" : "the new world") },
  world: ({ rain, lateRain, lateDry }) => {
    const wet = Math.round(MORNINGS * rain);
    const both = Math.round(wet * lateRain);
    const dryLate = Math.round((MORNINGS - wet) * lateDry);
    const order = Int32Array.from({ length: MORNINGS }, (_, i) => i);
    const rng = createRng(4);
    for (let i = MORNINGS - 1; i > 0; i--) {
      const j = Math.floor(rng.uniform() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return {
      rain: Uint8Array.from(order, (_, i) => (i < wet ? 1 : 0)),
      late: Uint8Array.from(order, (_, i) => (i < both || (i >= wet && i < wet + dryLate) ? 1 : 0)),
      order,
      counts: { rain: wet, both, dryLate },
    };
  },
  panels: ({ rain, late, order, counts }, { given }) => [
    {
      id: "mornings",
      label: "200 mornings as dots, blue for rain, with an orange ring when the bus is late",
      height: 330,
      span: 12,
      draw(p, t) {
        const { ctx, ink } = p;
        const top = 46;
        const wet = counts.rain;
        const across = (r: number) => Math.ceil(wet / r) + 1 + Math.ceil((MORNINGS - wet) / r);
        const size = (r: number) => Math.min(p.w / (across(r) + 0.5), (p.h - top - 6) / r);
        // the number of rows that gives the largest dots
        let rows = 5;
        for (let r = 6; r <= 18; r++) if (size(r) > size(rows)) rows = r;
        const wetColumns = Math.ceil(wet / rows);
        const columns = across(rows);
        const s = size(rows);
        const left = (p.w - s * columns) / 2;
        const spot = (column: number, row: number) => [left + (column + 0.5) * s, top + (row + 0.5) * s];

        const sort = ease(phase(t, 0.12, 0.34));
        const ring = phase(t, 0.36, 0.48);
        const fade = phase(t, 0.5, 0.6);
        const gather = ease(phase(t, 0.62, 0.88));
        const keep = (i: number) => (given === "late" ? late[i] : rain[i]) === 1;
        const kept = given === "late" ? counts.both + counts.dryLate : wet;
        const keptColumns = Math.ceil(kept / rows);
        const shift = (columns - keptColumns) / 2;

        let next = 0;
        for (let i = 0; i < MORNINGS; i++) {
          const a = spot(Math.floor(order[i] / rows) * ((columns - 1) / Math.ceil(MORNINGS / rows - 1)), order[i] % rows);
          const b = i < wet ? spot(Math.floor(i / rows), i % rows) : spot(wetColumns + 1 + Math.floor((i - wet) / rows), (i - wet) % rows);
          let x = a[0] + sort * (b[0] - a[0]);
          let y = a[1] + sort * (b[1] - a[1]);
          const stays = keep(i);
          if (stays) {
            const c = spot(shift + Math.floor(next / rows), next % rows);
            next++;
            x += gather * (c[0] - x);
            y += gather * (c[1] - y);
          }
          ctx.globalAlpha = stays ? 1 : 1 - 0.93 * fade;
          ctx.fillStyle = rain[i] ? ink.drift : ink.ink3;
          ctx.beginPath();
          ctx.arc(x, y, s * 0.27, 0, 7);
          ctx.fill();
          if (late[i] && ring > 0) {
            ctx.globalAlpha *= ring;
            ctx.strokeStyle = ink.random;
            ctx.lineWidth = Math.max(2, s * 0.1);
            ctx.beginPath();
            ctx.arc(x, y, s * 0.41, 0, 7);
            ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
        write(p, t < 0.5 ? "200 mornings" : given === "late" ? "Only the mornings with a late bus" : "Only the mornings with rain", 2, 13);
        if (gather > 0.5) {
          const text = given === "late" ? `${kept} late: ${counts.both} with rain, ${counts.dryLate} without` : `${kept} with rain: ${counts.both} late, ${kept - counts.both} on time`;
          write(p, text, p.w / 2, 36, { color: ink.ink, weight: 600, align: "center" });
        } else if (sort > 0.9) {
          ctx.globalAlpha = 1 - 0.9 * fade;
          write(p, `${wet} with rain`, spot(0, 0)[0] - s * 0.3, 36, { color: ink.drift, weight: 600 });
          write(p, `${MORNINGS - wet} dry`, spot(wetColumns + 1, 0)[0] - s * 0.3, 36, { weight: 600 });
          ctx.globalAlpha = 1;
        }
      },
    },
  ],
  readouts: ({ counts }, { given, rain, lateRain, lateDry }, t) => {
    const known = t >= 0.6;
    const lates = counts.both + counts.dryLate;
    return given === "late"
      ? [
          { label: known ? "Rain, among the late mornings" : "Rain, among all mornings", value: pct(known ? counts.both / Math.max(lates, 1) : counts.rain / MORNINGS), theory: known ? pct(bayes(rain, lateRain, lateDry)) : pct(rain), ink: "drift" },
          { label: "Mornings that still count", value: int(known ? lates : MORNINGS) },
        ]
      : [
          { label: known ? "Late, among the rainy mornings" : "Late, among all mornings", value: pct(known ? counts.both / counts.rain : lates / MORNINGS), theory: pct(known ? lateRain : rain * lateRain + (1 - rain) * lateDry), ink: "random" },
          { label: "Mornings that still count", value: int(known ? counts.rain : MORNINGS) },
        ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Rain" },
    { mark: "bar", ink: "ink", label: "Dry" },
    { mark: "line", ink: "random", label: "Orange ring: the bus is late" },
  ],
});

const STORIES: Record<string, { yes: string; no: string; all: string; seen: string; only: string }> = {
  clinic: { yes: "ill", no: "healthy", all: "Everybody who takes the test", seen: "Who tests positive?", only: "Only the positive tests" },
  signal: { yes: "real", no: "luck", all: "Every trading idea that is tried", seen: "Which ones pass?", only: "Only the ideas that passed" },
};

/** The square of all cases, cut by what is true and by what the test says. */
const bayesAreas = scene<{ story: string; prior: number; hit: number; alarm: number }, { after: number; positive: number }>({
  title: "Bayes as areas",
  description: "A square stands for all cases. A blue strip on the left is the share for which the claim is true, and the rest is orange. In each strip the part that gets a positive test is filled in. Then everything without a positive test disappears, and what remains is stretched to fill the square again. The blue share of the new square is the probability that the claim is true, given a positive test. For a disease that 1% of people have, it is 15%.",
  initial: { story: "clinic", prior: 0.01, hit: 0.9, alarm: 0.05 },
  seconds: 10,
  controls: [
    {
      choice: "story",
      label: "What is tested",
      options: [
        { value: "clinic", label: "People, for a disease" },
        { value: "signal", label: "Trading ideas, for an edge" },
      ],
    },
    { slider: "prior", label: "True before the test", min: 0.005, max: 0.6, step: 0.005, text: (v) => pct(v, 1) },
    { slider: "hit", label: "Positive when true", min: 0.05, max: 1, step: 0.01, text: (v) => pct(v, 0) },
    { slider: "alarm", label: "Positive when false", min: 0.005, max: 0.5, step: 0.005, text: (v) => pct(v, 1) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "1% of people have a disease. A test finds 90% of them, and gives a false alarm for 5% of healthy people. Your test is positive. How likely are you, in percent, to be ill?",
        min: 0,
        max: 100,
        start: 90,
        truth: 15,
        format: (v) => `${num(v, 0)}%`,
        why: "The healthy group is 99 times larger. 5% of a huge group is more than 90% of a tiny one.",
      },
      caption: "The blue strip is almost full and still small. The orange strip is almost empty and still larger. Throw away everything that did not test positive, and stretch the rest: blue is only 15% of it.",
    },
    {
      from: 0,
      to: 1,
      params: { story: "signal", prior: 0.02, hit: 0.8, alarm: 0.05 },
      predict: { question: "A desk tries 400 trading ideas, and 8 have a real edge. One idea passes a backtest that lets luck through only 5% of the time. How likely is it real?", options: ["95%", "80%", "About 25%"], answer: 2, reveal: "About 6 real ideas pass, and about 20 lucky ones." },
      caption: "The same picture with other names. \"Only 5% of lucky ideas pass\" does not mean \"only 5% of those that pass are lucky\".",
    },
    { from: 0, to: 1, params: { story: "signal", prior: 0.246, hit: 0.8, alarm: 0.05 }, caption: "Test the survivors once more, on **new** data. What came out of the first test, 25%, is where the second one starts. After a second pass it is 84%." },
  ],
  time: { name: "Stage", text: (t) => (t < 0.2 ? "before the test" : t < 0.48 ? "testing" : t < 0.62 ? "keeping the positive ones" : "stretching to full size") },
  world: ({ prior, hit, alarm }) => ({ after: bayes(prior, hit, alarm), positive: prior * hit + (1 - prior) * alarm }),
  panels: ({ after }, { story, prior, hit, alarm }) => {
    const names = STORIES[story];
    const stretched = (t: number) => ease(phase(t, 0.66, 0.94));
    return [
      {
        id: "square",
        label: "All cases as a rectangle, cut into true and false, positive and negative",
        height: 330,
        span: 7,
        draw(p, t) {
          const { ctx, ink } = p;
          const [left, top] = [2, 46];
          const [w, h] = [p.w - 4, p.h - top - 8];
          const rise = ease(phase(t, 0.2, 0.46));
          const gone = phase(t, 0.5, 0.62);
          const grow = stretched(t);
          const box = (x0: number, x1: number, height: number, color: string, alpha: number, gap = 1.5) => {
            ctx.globalAlpha = alpha;
            ctx.fillStyle = color;
            const x = left + x0 * w + (x0 > 0 ? gap / 2 : 0);
            ctx.fillRect(x, top + h * (1 - height), Math.max((x1 - x0) * w - gap / 2, 1), h * height);
          };
          ctx.globalAlpha = 0.6;
          ctx.strokeStyle = ink.ink3;
          ctx.lineWidth = 1;
          ctx.strokeRect(left + 0.5, top + 0.5, w - 1, h - 1);
          box(0, prior, 1, ink.drift, 0.3 * (1 - gone));
          box(prior, 1, 1, ink.random, 0.16 * (1 - gone));
          const edge = prior + grow * (after - prior);
          box(0, edge, rise * (hit + grow * (1 - hit)), ink.drift, 1);
          box(edge, 1, rise * (alarm + grow * (1 - alarm)), ink.random, 0.92);
          ctx.globalAlpha = 1;
          write(p, t < 0.2 ? names.all : t < 0.5 ? names.seen : names.only, 2, 13);
          const now = grow > 0.5 ? after : prior;
          write(p, `${names.yes} ${pct(now, now < 0.1 ? 1 : 0)}`, left, 37, { color: ink.drift, weight: 600 });
          write(p, `${names.no} ${pct(1 - now, 1 - now > 0.9 ? 1 : 0)}`, left + w, 37, { color: ink.random, weight: 600, align: "right" });
        },
      },
      chart({
        id: "update",
        label: "Belief after a positive test against belief before it",
        height: 330,
        span: 5,
        x: { min: 0, max: 0.6, ticks: [0, 0.2, 0.4, 0.6], label: "Before the test", format: (v) => pct(v, 0) },
        y: { min: 0, max: 1, label: "After a positive test", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          p.curve((x) => x, { color: ink.ink3, width: 1.5, dash: [3, 4] });
          p.curve((x) => bayes(x, hit, alarm), { color: ink.theory, width: 2.5, points: 400 });
          p.line([prior, prior], [prior, prior + stretched(t) * (after - prior)], { color: ink.drift, width: 2.5 });
        },
        over: (p, t, ink) => {
          p.dot(prior, prior + stretched(t) * (after - prior), ink.drift);
          p.note("no news", 0.6, 0.6, { dx: -4, dy: 22, align: "right", color: ink.ink3 });
        },
      }),
    ];
  },
  readouts: ({ after, positive }, { prior }, t) => [
    { label: "Belief that it is true", value: pct(t < 0.66 ? prior : after), theory: t < 0.66 ? undefined : "by Bayes' rule", ink: "drift" },
    { label: "All positive results", value: pct(positive), ink: "theory" },
    { label: "The odds were multiplied by", value: t < 0.66 ? "no result yet" : num(after / (1 - after) / (prior / (1 - prior)), 1) },
  ],
  legend: [
    { mark: "bar", ink: "drift", label: "The claim is true" },
    { mark: "bar", ink: "random", label: "The claim is false" },
    { mark: "line", ink: "theory", label: "Bayes' rule" },
  ],
});

const DAYS = 1500;
const STEP = 5;
const EACH = 150;
const DRAWN = 10;

/** Real and lucky strategies, and what a careful observer believes about each. */
const beliefEachDay = scene<{ win: number; prior: number; seed: number }, { day: Float64Array; real: Float64Array[]; luck: Float64Array[]; average: Float64Array; sure: Float64Array }>({
  title: "How long until you believe it?",
  description: "Twenty strategies are watched for 1,500 trading days. Ten have a real edge and win on 55% of days, drawn in blue. Ten are luck and win on half of them, drawn in orange. On the left, the belief that a strategy is real, updated every day with Bayes' rule. The blue lines wander up and the orange ones down, slowly and with many mistakes. On the right, the same beliefs as the logarithm of the odds, where every day adds a small step.",
  initial: { win: 0.55, prior: 0.1, seed: 12 },
  seconds: 11,
  controls: [
    { slider: "win", label: "Days won by a real strategy", min: 0.52, max: 0.65, step: 0.01, text: (v) => pct(v, 0) },
    { slider: "prior", label: "Belief at the start", min: 0.01, max: 0.5, step: 0.01, text: (v) => pct(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A strategy wins on 55% of days, and luck would win on 50%. You start with a belief of 10% that it is real. How many years of daily results until you are typically 95% sure?",
        min: 0,
        max: 10,
        step: 0.1,
        start: 0.5,
        truth: 4.1,
        format: (v) => `${num(v, 1)} years`,
        why: "One winning day multiplies the odds by only 1.1, and a losing day by 0.9. It takes about 1,030 days for the wins to add up.",
      },
      caption: "Blue strategies are real, orange ones are luck. The blue beliefs climb slowly and with long setbacks. After two years, near day 500, few of them have reached the dotted line at 95%.",
    },
    { from: 0, to: 1, params: { prior: 0.5 }, caption: "Start from a belief of 50% instead. On the right every line moves **up by the same amount**, and the slopes stay. A better start saves about 1.7 years here. It does not make the evidence stronger." },
    {
      from: 0,
      to: 1,
      params: { win: 0.6 },
      predict: { question: "Now a real strategy wins on 60% of days, twice the edge. How long does it take?", options: ["Half as long", "A quarter as long", "Just as long"], answer: 1, reveal: "About 1.0 years instead of 4.1. Evidence per day grows with the square of the edge." },
      caption: "Twice the edge, a quarter of the time. Small edges are hard to trust because they are hard to **see**.",
    },
  ],
  time: { name: "Trading day", text: (t) => `day ${int(t * DAYS)}` },
  world: ({ win, prior, seed }) => {
    const rng = createRng(seed);
    const [up, down] = [evidence(win, true), evidence(win, false)];
    const points = DAYS / STEP;
    const run = (chance: number) => {
      const x = new Float64Array(points + 1);
      x[0] = logOdds(prior);
      for (let i = 1; i <= points; i++) {
        let s = x[i - 1];
        for (let k = 0; k < STEP; k++) s += rng.uniform() < chance ? up : down;
        x[i] = s;
      }
      return x;
    };
    const real = Array.from({ length: EACH }, () => run(win));
    const luck = Array.from({ length: EACH }, () => run(0.5));
    const average = new Float64Array(points + 1);
    const sure = new Float64Array(points + 1);
    const goal = logOdds(0.95);
    for (let i = 0; i <= points; i++)
      for (const x of real) {
        average[i] += x[i] / EACH;
        sure[i] += (x[i] > goal ? 1 : 0) / EACH;
      }
    return { day: range(0, DAYS, points), real: real.slice(0, DRAWN), luck: luck.slice(0, DRAWN), average, sure };
  },
  panels: ({ day, real, luck }, { win, prior }) => {
    const start = logOdds(prior);
    const x = { min: 0, max: DAYS, ticks: [0, 500, 1000, 1500], label: "Trading days" };
    const span = 4 + 1500 * Math.min(evidenceIfReal(win), 0.012);
    return [
      chart({
        id: "belief",
        label: "Belief that each strategy is real, by day",
        height: 320,
        span: 6,
        scrub: true,
        x,
        y: { min: 0, max: 1, label: "Belief that it is real", format: (v) => pct(v, 0) },
        reveal: true,
        still: (p, ink) => {
          for (const s of luck) p.line(day, s.map(fromLogOdds), { color: ink.random, width: 1.3, alpha: 0.6 });
          for (const s of real) p.line(day, s.map(fromLogOdds), { color: ink.drift, width: 1.3, alpha: 0.75 });
          p.curve((d) => fromLogOdds(start + evidenceIfReal(win) * d), { color: ink.theory, width: 2.5, dash: [7, 4] });
        },
        draw: (p, _, ink) => p.rule("y", 0.95, { color: ink.ink3, dash: [3, 4] }),
      }),
      chart({
        id: "odds",
        label: "Logarithm of the odds for each strategy, by day",
        height: 320,
        span: 6,
        scrub: true,
        x,
        y: { min: start - span, max: start + span, label: "Log of the odds" },
        reveal: true,
        still: (p, ink) => {
          for (const s of luck) p.line(day, s, { color: ink.random, width: 1.3, alpha: 0.6 });
          for (const s of real) p.line(day, s, { color: ink.drift, width: 1.3, alpha: 0.75 });
          p.curve((d) => start + evidenceIfReal(win) * d, { color: ink.theory, width: 2.5, dash: [7, 4] });
          p.curve((d) => start + evidenceIfLuck(win) * d, { color: ink.theory, width: 2.5, dash: [7, 4] });
        },
        draw: (p, _, ink) => p.rule("y", logOdds(0.95), { color: ink.ink3, dash: [3, 4] }),
      }),
    ];
  },
  readouts: ({ average, sure }, { win, prior }, t) => {
    const i = Math.round((t * DAYS) / STEP);
    return [
      { label: "Average log of the odds, real ones", value: num(average[i], 2), theory: num(logOdds(prior) + evidenceIfReal(win) * i * STEP, 2), ink: "drift" },
      { label: "Real ones believed above 95%", value: pct(sure[i], 0), ink: "drift" },
      { label: "Typical wait until 95%", value: `${num(daysToBelieve(prior, 0.95, win) / 252, 1)} years`, ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Strategies with a real edge" },
    { mark: "line", ink: "random", label: "Strategies that are luck" },
    { mark: "dash", ink: "theory", label: "Average path of the log odds" },
  ],
});

export const scenes = { "rain-and-late-buses": rainAndLateBuses, "bayes-areas": bayesAreas, "belief-each-day": beliefEachDay };
