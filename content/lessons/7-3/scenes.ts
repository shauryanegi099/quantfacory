import { chart, histogram, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { mean } from "@/lib/quant/stats";
import { chasers, CLOCK, exactAll, exactDiagonal, gains, PIECES, products, reached, RULES, STEPS, TARGET, TICKS, type Position } from "./maths";

const COUNT = 500;
const size = (x: ArrayLike<number>) => Math.sqrt(mean(Array.from(x, (v) => v * v)));

/** Many paths, one rule: the average stays at 0 and the fan has the width of the averaged squared position. */
const rules = scene<{ rule: string; seed: number }, ReturnType<typeof gains> & { times: Float64Array; averages: Float64Array }>({
  title: "Any rule, average zero",
  description:
    "On the left, one price wanders without direction, and shading shows how many units a rule holds at each moment. In the middle, the gains of the same rule on many such prices spread out like a fan. Their average runs along zero, and two dashed lines show the typical size that the theory gives. On the right, a histogram collects the gains at the present time. When the rule is changed, the fan changes its width and its shape. The average does not move.",
  initial: { rule: "above", seed: 21 },
  seconds: 10,
  controls: [{ choice: "rule", label: "Units held", options: Object.entries(RULES).map(([value, { label }]) => ({ value, label })) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A price has no direction. A rule holds 2 units while the price is above its start and nothing while it is below. On average it holds 1 unit. Somebody who always holds 1 unit typically ends 1.00 away from zero. How far from zero does the rule typically end?",
        min: 0.5,
        max: 3,
        step: 0.05,
        start: 1,
        truth: Math.SQRT2,
        format: (v) => num(v, 2),
        why: "The *squared* position counts: $\\frac12 \\times 2^2 + \\frac12 \\times 0 = 2$, and $\\sqrt2 = 1.41$. Holding 2 half of the time is riskier than holding 1 all the time.",
      },
      caption: "The fan spreads. Its average runs along zero.",
    },
    { from: 0, to: 1, params: { rule: "always" }, caption: "Always 1 unit, for comparison. The same average position and a narrower fan. The average gain is 0 here as well." },
    {
      from: 0,
      to: 1,
      params: { rule: "follow" },
      predict: {
        question: "The next rule follows the price: 2 units for every 1 that the price stands above its start, and short below it. What can such a rule change?",
        options: ["The average gain", "The shape of the fan, not the average", "Nothing at all"],
        answer: 1,
        reveal: "The average stays 0 for every rule that uses only the past and does not bet without limit.",
      },
      caption: "Many small losses, a few large gains, and an average of 0. The typical size is 1.41 again, because the average squared position over the year is again 2. **It fixes the size and not the shape.**",
    },
  ],
  time: { name: "Part of the year", text: (t) => num(t, 2) },
  world: ({ rule, seed }) => {
    const w = gains(rule, COUNT, seed);
    return { ...w, times: range(0, 1, STEPS), averages: Float64Array.from({ length: STEPS + 1 }, (_, i) => mean(w.total.map((g) => g[i]))) };
  },
  panels: ({ total, price, held, times, averages }, { rule }) => {
    const { squared } = RULES[rule];
    const at = (t: number) => Math.round(t * STEPS);
    return [
      chart({
        id: "one",
        label: "One price without direction, and the units the rule holds",
        height: 330,
        span: 4,
        margin: { left: 30 },
        scrub: true,
        x: { min: 0, max: 1, ticks: [0, 0.5, 1], label: "Part of the year" },
        y: { min: -3.2, max: 3.2, ticks: [-3, -2, -1, 0, 1, 2, 3], label: "One price, and units held" },
        reveal: true,
        still: (p, ink) => {
          p.bars(times.slice(0, STEPS), 1 / STEPS, held, ink.drift, { alpha: 0.4, gap: 0 });
          p.rule("y", 0, { color: ink.ink3, dash: [] });
          p.line(times, price, { color: ink.random, width: 2 });
        },
        over: (p, t, ink) => p.dot(at(t) / STEPS, price[at(t)], ink.random),
      }),
      chart({
        id: "fan",
        label: "Gains of the rule on many prices",
        height: 330,
        span: 4,
        margin: { left: 30 },
        scrub: true,
        x: { min: 0, max: 1, ticks: [0, 0.5, 1], label: "Part of the year" },
        y: { min: -4, max: 6, ticks: [-4, -2, 0, 2, 4, 6], label: "Gain so far, many prices" },
        reveal: true,
        still: (p, ink) => {
          for (const g of total.slice(0, 90)) p.line(times, g, { color: ink.random, width: 1, alpha: 0.32 });
          for (const sign of [-1, 1]) p.line(times, times.map((t) => sign * Math.sqrt(squared(t))), { color: ink.theory, width: 2.25, dash: [6, 4] });
          p.line(times, averages, { color: ink.drift, width: 3 });
        },
        over: (p, t, ink) => p.dot(at(t) / STEPS, averages[at(t)], ink.drift, 5),
      }),
      chart({
        id: "pile",
        label: "Histogram of the gains at this time",
        height: 330,
        span: 4,
        margin: { left: 12 },
        x: { min: -4, max: 6, ticks: [-4, -2, 0, 2, 4, 6], label: "Gain so far" },
        y: { min: 0, max: 1.05, ticks: [], label: `${COUNT} prices` },
        draw: (p, t, ink) => {
          const i = Math.max(at(t), 1);
          const { left, width, density } = histogram(total.map((g) => g[i]), -4, 6, 50);
          const top = Math.max(...density);
          p.bars(left, width, density.map((d) => d / top), ink.random, { alpha: 0.7 });
          for (const sign of [-1, 1]) p.rule("x", sign * Math.sqrt(squared(i / STEPS)), { color: ink.theory, width: 2 });
          p.rule("x", averages[i], { color: ink.drift, width: 3, dash: [] });
        },
      }),
    ];
  },
  readouts: ({ total, averages }, { rule }, t) => {
    const i = Math.round(t * STEPS);
    return [
      { label: "Average gain", value: num(averages[i], 2), theory: "0", ink: "drift" },
      { label: "Typical size of the gain", value: num(size(total.map((g) => g[i])), 2), theory: num(Math.sqrt(RULES[rule].squared(t)), 2), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Price, and gains" },
    { mark: "bar", ink: "drift", label: "Units held" },
    { mark: "line", ink: "drift", label: "Average gain" },
    { mark: "dash", ink: "theory", label: "Typical size, by the theory" },
  ],
});

const LEVELS = 13;
const NAMES: Record<Position, string> = { flat: "always 1", follow: "the price before the move", peek: "the price after the move" };

/** The square of a sum of eight terms as an 8 × 8 table. Averaging wipes out everything off the diagonal. */
const table = scene<{ position: string; seed: number }, ReturnType<typeof products>>({
  title: "What survives the average",
  description:
    "The gain over eight moves is a sum of eight terms, position times move. Its square is a table of eight by eight products. On the left the table is drawn: the size of each square shows the average of one product over many paths, filled if it is positive and hollow if it is negative. With one path the cells are filled at random. With thousands of paths the cells away from the diagonal shrink to nothing, and only the diagonal stays. On the right, the average of the squared gain closes in on the sum along the diagonal. If the position is read after each move, the cells away from the diagonal do not disappear.",
  initial: { position: "follow", seed: 4 },
  seconds: 12,
  controls: [{ choice: "position", label: "Position", options: (Object.keys(NAMES) as Position[]).map((value) => ({ value, label: NAMES[value] })) }, { seed: true }],
  steps: [
    { from: 0, to: 0.3, caption: "Eight moves give eight terms: position times move. The square of their sum is a table of 64 products. Filled means positive, hollow means negative. With a few paths it is all noise. The first row and column stay empty, because this rule starts with a position of 0." },
    {
      from: 0.3,
      to: 1,
      predict: {
        question: "Now each product is averaged over more and more paths, up to 8,192. What happens away from the diagonal?",
        options: ["Every square shrinks to nothing", "Filled and hollow squares stay and cancel each other", "Each square settles at a size of its own"],
        answer: 0,
        reveal: "In each product off the diagonal, the later move is independent of all the rest, and its average is 0.",
      },
      caption: "Only the diagonal is left: each term times itself. On the right, the average squared gain closes in on the sum along the diagonal.",
    },
    { from: 0.3, to: 1, params: { position: "flat" }, caption: "With a fixed position of 1, all squares on the diagonal have the same size. They grew along the diagonal before, because a rule that follows the price holds more and more on average." },
    { from: 0.3, to: 1, params: { position: "peek" }, caption: "Now the position is read **after** the move. The squares off the diagonal stay, all of them positive. The rule needs a position that does not know its own move. Without that, neither theorem of this lesson holds in general." },
  ],
  time: { name: "Paths", text: (t) => (t * LEVELS < 1 ? "1 path" : `${int(2 ** Math.floor(t * LEVELS + 1e-9))} paths`) },
  world: ({ position, seed }) => products(position as Position, LEVELS, seed),
  panels: ({ grids, diagonal, all }, { position }) => {
    const where = position as Position;
    const biggest = Math.max(...grids[LEVELS]);
    const sizes = range(0, LEVELS, LEVELS).map((k) => 2 ** k);
    const top = Math.max(2.4 * exactAll[where], 1.05 * Math.max(...all.slice(3)));
    return [
      {
        id: "table",
        label: "Table of products, term times term, averaged over the paths",
        height: 340,
        span: 6,
        draw: (p, t) => {
          const { ctx, ink } = p;
          const [k, f] = [Math.min(Math.floor(t * LEVELS), LEVELS - 1), Math.min(t * LEVELS, LEVELS)];
          const side = Math.min(p.w - 40, p.h - 44);
          const cell = side / PIECES;
          const [left, up] = [(p.w - side) / 2 + 8, 24];
          ctx.save();
          ctx.font = `500 12px ${ink.font}`;
          ctx.fillStyle = ink.ink2;
          ctx.textAlign = "left";
          ctx.fillText("Term i × term j, averaged", 2, 13);
          for (let i = 0; i < PIECES; i++)
            for (let j = 0; j < PIECES; j++) {
              const v = grids[k][i * PIECES + j] * (1 - (f - k)) + grids[k + 1][i * PIECES + j] * (f - k);
              const s = Math.min(Math.sqrt(Math.abs(v) / biggest) * 0.86, 0.96) * cell;
              const [x, y] = [left + (j + 0.5) * cell, up + (i + 0.5) * cell];
              ctx.strokeStyle = ink.line;
              ctx.lineWidth = 1;
              ctx.strokeRect(left + j * cell, up + i * cell, cell, cell);
              ctx.fillStyle = i === j ? ink.drift : ink.random;
              ctx.strokeStyle = ctx.fillStyle;
              ctx.lineWidth = 1.75;
              if (v >= 0) ctx.fillRect(x - s / 2, y - s / 2, s, s);
              else if (s > 2) ctx.strokeRect(x - s / 2 + 1, y - s / 2 + 1, s - 2, s - 2);
            }
          ctx.fillStyle = ink.ink3;
          ctx.textAlign = "center";
          for (const i of [0, PIECES - 1]) {
            ctx.fillText(String(i + 1), left + (i + 0.5) * cell, up + side + 15);
            ctx.fillText(String(i + 1), left - 12, up + (i + 0.5) * cell + 4);
          }
          ctx.restore();
        },
      },
      chart({
        id: "sum",
        label: "Average squared gain, and the sum along the diagonal, against the number of paths",
        height: 340,
        span: 6,
        x: { min: 1, max: 2 ** LEVELS, log: true, ticks: [1, 10, 100, 1000], format: int, label: "Number of paths (log scale)" },
        y: { min: 0, max: top, label: "Average squared gain, and the diagonal", format: (v) => num(v, 1) },
        draw: (p, t, ink) => {
          const count = Math.min(Math.floor(t * LEVELS + 1e-9), LEVELS) + 1;
          p.rule("y", exactDiagonal[where], { color: ink.theory, width: 2 });
          if (where === "peek") p.rule("y", exactAll[where], { color: ink.theory, width: 2 });
          p.line(sizes, diagonal, { color: ink.drift, width: 2.5, count });
          p.line(sizes, all, { color: ink.random, width: 2.5, count });
        },
        over: (p, t, ink) => {
          const k = Math.min(Math.floor(t * LEVELS + 1e-9), LEVELS);
          if (diagonal[k] < top) p.dot(2 ** k, diagonal[k], ink.drift);
          if (all[k] < top) p.dot(2 ** k, all[k], ink.random);
        },
      }),
    ];
  },
  readouts: ({ diagonal, all }, { position }, t) => {
    const k = Math.min(Math.floor(t * LEVELS + 1e-9), LEVELS);
    return [
      { label: "Average squared gain", value: num(all[k], 3), theory: num(exactAll[position as Position], 3), ink: "random" },
      { label: "Diagonal alone", value: num(diagonal[k], 3), theory: num(exactDiagonal[position as Position], 3), ink: "drift" },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "A term times itself" },
    { mark: "bar", ink: "random", label: "Two different terms" },
    { mark: "line", ink: "random", label: "Average squared gain" },
    { mark: "dash", ink: "theory", label: "Exact averages" },
  ],
});

const TRADERS = 1500;
const left = (u: number) => Math.exp(-u);
const digits = (v: number) => (v >= 0.0995 ? num(v, 1) : v.toFixed(Math.min(6, Math.ceil(-Math.log10(v) - 1e-6))));

/** The doubling trap in continuous time: a sure win, an average of 0 before the end, and no finite squared position. */
const chase = scene<{ seed: number }, { paths: Float64Array[]; winners: Float64Array; averages: Float64Array }>({
  title: "The rule that always wins in the end",
  description:
    "Traders hold more and more as the end comes closer and stop as soon as they are up by one. On the left their gains are drawn against the time that is left, on a scale where each tick leaves a tenth of the time before. More and more paths reach the line at plus one and stay there. The others fall deeper and deeper. On the right, the part that the winners bring to the average grows upwards, and the part of the others grows downwards by the same amount. The average of all traders stays at zero as long as any time is left.",
  initial: { seed: 2 },
  seconds: 13,
  controls: [{ seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A trader bets on a price without direction. The less time is left, the more they hold, and they stop as soon as they are up by 1. With a millionth of the time left, 79 of 100 such traders have won their 1. What is the average gain of all 100 at that moment?",
        min: -1,
        max: 1,
        step: 0.05,
        start: 0.8,
        truth: 0,
        format: (v) => num(v, 2),
        why: "The 21 who are still chasing are down by 3.7 each on average. That eats up the 79 wins exactly.",
      },
      caption: "Most paths stop at 1. A few fall far.",
    },
    { from: 0, to: 0.5, caption: "Watch the paths that do not reach 1. With a tenth of the time left they hold 3.2 units, with a thousandth 32 units. The bets grow for everybody who has not won yet, and so do the losses." },
    {
      from: 0.5,
      to: 1,
      caption: "On the right, wins and losses grow in step, and the average stays at 0. Only when *no* time is left has everybody won. Then the average jumps to 1. **The theorem does not cover that moment, because the average squared position, added up over time, is infinite.**",
    },
  ],
  time: { name: "Time left", text: (t) => `${digits(left(t * CLOCK))} of the time left` },
  world: ({ seed }) => {
    const { paths } = chasers(TRADERS, seed);
    const each = (f: (i: number) => number) => Float64Array.from({ length: TICKS + 1 }, (_, i) => f(i));
    return {
      paths,
      winners: each((i) => paths.reduce((n, g) => n + (g[i] === TARGET ? 1 : 0), 0) / TRADERS),
      averages: each((i) => paths.reduce((n, g) => n + g[i], 0) / TRADERS),
    };
  },
  panels: ({ paths, winners, averages }) => {
    const clock = range(0, CLOCK, TICKS);
    const x = { min: 0, max: CLOCK, ticks: [0, 1, 2, 3, 4, 5].map((k) => k * Math.log(10)), format: (u: number) => digits(left(u)), label: "Time left (log scale)" };
    return [
      chart({
        id: "gains",
        label: "Gains of the traders against the time that is left",
        height: 340,
        span: 6,
        scrub: true,
        x,
        y: { min: -11, max: 2, ticks: [-10, -8, -6, -4, -2, 0, 1], label: "Gain so far" },
        reveal: true,
        still: (p, ink) => {
          for (const g of paths.slice(0, 70)) p.line(clock, g, { color: ink.random, width: 1.25, alpha: 0.5 });
          p.rule("y", TARGET, { color: ink.theory, width: 2.5 });
        },
      }),
      chart({
        id: "parts",
        label: "What winners and losers bring to the average gain",
        height: 340,
        span: 6,
        scrub: true,
        x,
        y: { min: -1, max: 1, ticks: [-1, -0.5, 0, 0.5, 1], label: "Part of the average gain", format: (v) => num(v, 1) },
        reveal: true,
        still: (p, ink) => {
          const lost = averages.map((v, i) => v - winners[i] * TARGET);
          p.area(clock, winners, ink.theory, 0.3);
          p.area(clock, lost, ink.random, 0.35);
          p.curve(reached, { color: ink.theory, width: 2 });
          p.curve((u) => -reached(u), { color: ink.theory, width: 2 });
          p.line(clock, averages, { color: ink.drift, width: 3 });
        },
        over: (p, t, ink) => {
          const i = Math.round(t * TICKS);
          p.dot(clock[i], averages[i], ink.drift, 5);
          if (t > 0.45) {
            p.note("winners", 0.22 * CLOCK, 0.27, { color: ink.theory });
            p.note("still chasing", 0.22 * CLOCK, -0.33, { color: ink.random });
          }
        },
      }),
    ];
  },
  readouts: ({ winners, averages }, _, t) => {
    const i = Math.round(t * TICKS);
    const others = winners[i] < 1 ? (averages[i] - winners[i]) / (1 - winners[i]) : 0;
    const share = reached(t * CLOCK);
    return [
      { label: "Have won their 1", value: pct(winners[i], 0), theory: pct(share, 0), ink: "theory" },
      { label: "Average gain of the others", value: num(others, 2), theory: num(-share / (1 - share), 2), ink: "random" },
      { label: "Average gain of all", value: num(averages[i], 2), theory: "0", ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Gains, and the part of the losers" },
    { mark: "line", ink: "theory", label: "The target, and exact parts" },
    { mark: "line", ink: "drift", label: "Average of all" },
  ],
});

export const scenes = { "any-rule-zero": rules, "what-survives": table, "always-wins-late": chase };
