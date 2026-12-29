import { chart, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { afternoon, again, averageTraded, BOOK, byGreeks, greek, MOVES, POINTS, SHARES, STEPS, sum, type Line } from "./maths";

const signed = (v: number, digits = 0) => (Math.abs(v) < 0.5 / 10 ** digits ? "0" : `${v > 0 ? "+" : ""}${num(v, digits)}`);

/* ------------------------------------------------------------------ a zero made of large numbers */
const PRICES = range(84, 114, 120);
const zero = scene<{ what: string; end: number }, { today: Float64Array; later: Float64Array }>({
  title: "A zero made of large numbers",
  description:
    "On the left, the gamma of a book in four bars, one for each strike: minus 18 at 88, plus 177 at 100, minus 115 at 102 and minus 43 at 105. They add up to zero. On the right, the total gamma of the book for each share price, with a dot at the present one. If the share falls from 100 to 90, the bar at 88 grows to more than minus 200, the bar at 100 shrinks, and the total is minus 250. If one week passes and the share stays, the bar at 102 disappears because these calls expire, and the total is plus 148.",
  initial: { what: "share", end: 90 },
  seconds: 7,
  controls: [
    {
      choice: "what",
      label: "What happens",
      options: [
        { value: "share", label: "the share moves" },
        { value: "days", label: "seven days pass" },
      ],
    },
    { slider: "end", label: "The share goes from 100 to", min: 85, max: 112, step: 1, text: (v) => `${v}` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A book of four option positions has a gamma of 0 with the share at 100. Overnight the share falls to 90. What is the gamma of the same book now? (A gamma of −100 means: the delta changes by 100 shares for each point, in the wrong direction.)",
        min: -500,
        max: 500,
        step: 10,
        start: 0,
        truth: -250,
        format: (v) => int(v),
        why: "The options at 100 that brought the gamma are now far away. The sold puts at 88, which hardly counted, are near.",
      },
      caption: "Each bar belongs to one strike. The sum was zero **at 100**. On the way down the bars at 100 and 88 change places, and nobody has traded.",
    },
    {
      from: 0,
      to: 1,
      params: { what: "days", end: 100 },
      predict: {
        question: "Now the share stays at 100 and seven days pass. The sold calls with strike 102 expire. What does the report say?",
        options: ["Still 0, nothing has moved", "About −150", "About +150"],
        answer: 2,
        reveal: "The sold calls took away 115 of gamma. When they are gone, the bought calls stand there without a partner.",
      },
      caption: "The bar at 102 is gone, and the one at 100 has grown because its own time is shorter. **A zero has a date on it.**",
    },
    { from: 0, to: 1, params: { what: "share", end: 110 }, caption: "Upwards nearly nothing happens. The same report hides a cliff on one side and a meadow on the other. The curve on the right shows both; the number shows neither." },
  ],
  time: { name: "Share and days", text: (t, _, { what, end }) => (what === "share" ? `share ${num(100 + t * (end - 100), 1)}` : `day ${num(7 * t, 1)}`) },
  world: () => ({ today: PRICES.map((S) => sum(BOOK, "gamma", S)), later: PRICES.map((S) => sum(BOOK, "gamma", S, 7)) }),
  panels: ({ today, later }, { what, end }) => {
    const at = (t: number) => (what === "share" ? { S: 100 + t * (end - 100), gone: 0 } : { S: 100, gone: 7 * t });
    return [
      chart({
        id: "strikes",
        label: "Gamma of each strike",
        height: 330,
        span: 5,
        x: { min: 84, max: 109, ticks: BOOK.map((l) => l.K), label: "Strike" },
        y: { min: -420, max: 420, ticks: [-400, -200, 0, 200, 400], label: "Gamma, shares per point" },
        margin: { left: 42 },
        draw: (p, t, ink) => {
          const { S, gone } = at(t);
          p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
          BOOK.forEach((line) => {
            const g = greek(line, "gamma", S, gone);
            p.bars([line.K - 0.9], 1.8, [g], g < 0 ? ink.random : ink.drift, { alpha: 0.85 });
          });
        },
      }),
      chart({
        id: "total",
        label: "Gamma of the book, for each share price",
        height: 330,
        span: 7,
        x: { min: 84, max: 114, ticks: [85, 90, 95, 100, 105, 110], label: "Share price" },
        y: { min: -420, max: 420, ticks: [-400, -200, 0, 200, 400], label: "Gamma of the whole book" },
        margin: { left: 42 },
        draw: (p, t, ink) => {
          const { S, gone } = at(t);
          p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
          if (what === "days") {
            p.line(PRICES, today, { color: ink.ink3, width: 1.5 });
            if (t >= 1) p.line(PRICES, later, { color: ink.theory, width: 3 });
            else p.line(PRICES, PRICES.map((x) => sum(BOOK, "gamma", x, gone)), { color: ink.theory, width: 3 });
          } else {
            const [a, b] = [Math.min(S, 100), Math.max(S, 100)];
            const on = Array.from(PRICES.keys()).filter((i) => PRICES[i] >= a - 1e-9 && PRICES[i] <= b + 1e-9);
            if (t >= 1) p.line(PRICES, today, { color: ink.theory, width: 1.5, alpha: 0.45 });
            p.line(on.map((i) => PRICES[i]), on.map((i) => today[i]), { color: ink.theory, width: 3 });
          }
          p.dot(S, sum(BOOK, "gamma", S, gone), ink.theory);
        },
      }),
    ];
  },
  readouts: (_, { what, end }, t) => {
    const [S, gone] = what === "share" ? [100 + t * (end - 100), 0] : [100, 7 * t];
    return [
      { label: "Gamma of the book", value: signed(sum(BOOK, "gamma", S, gone)), ink: "theory" },
      { label: "Sizes added", value: int(BOOK.reduce((s, l) => s + Math.abs(greek(l, "gamma", S, gone)), 0)) },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Bought" },
    { mark: "bar", ink: "random", label: "Sold" },
    { mark: "line", ink: "theory", label: "The whole book" },
  ],
});

/* ------------------------------------------------------------------ a map of bad days */
const NO_PUTS: Line[] = BOOK.filter((l) => l.K !== 88);
const bookOf = (puts: string) => (puts === "sold" ? { lines: BOOK, shares: SHARES } : { lines: NO_PUTS, shares: -Math.round(sum(NO_PUTS, "delta")) });
interface Table {
  true: number[][];
  report: number[][];
}
const order = POINTS.flatMap((p, j) => MOVES.map((m, i) => ({ i, j, far: Math.abs(m) / 5 + Math.abs(p) / 5 }))).sort((a, b) => a.far - b.far);
const map = scene<{ puts: string }, Table>({
  title: "A map of bad days",
  description:
    "Two tables with the same grid. From left to right stands the move of the share, from minus 15 to plus 15. Upwards stands the move of the volatility, from minus 5 to plus 10 points. Each field holds the result of the book in thousands. The left table is computed from the Greeks and contains only small numbers, at most two thousand. In the right table each field was priced again. In its upper left corner stands a loss of 10.3 thousand. Without the 4,000 sold puts, which had brought 78 in money, the largest loss is 2.4 thousand.",
  initial: { puts: "sold" },
  seconds: 7,
  controls: [
    {
      choice: "puts",
      label: "The 4,000 puts with strike 88",
      options: [
        { value: "sold", label: "sold, as in the book" },
        { value: "back", label: "bought back for 78" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The Greeks of the book are close to zero, and the sold puts at 88 had brought only 78 in money. The share falls by 15, and the volatility rises by 10 points. From its Greeks the report expects a gain of about 1,000. What is the true result?",
        min: -20_000,
        max: 20_000,
        step: 100,
        start: 1000,
        truth: -10_300,
        format: (v) => int(v),
        why: "At a share price of 85 the 4,000 puts are in the money. They count for nothing in every slope at 100, and for nearly everything 15 points lower.",
      },
      caption: "Results in thousands. Both tables fill from the middle outwards. In the middle they agree. The further out, the less they have in common, and in the upper left corner **not even the sign is right**.",
    },
    {
      from: 0,
      to: 1,
      params: { puts: "back" },
      predict: {
        question: "We buy the 4,000 puts back. That costs 78. What is the largest loss in the whole table now?",
        options: ["About 10,000, the danger is elsewhere", "About 5,000", "About 2,400"],
        answer: 2,
        reveal: "One line of the book held most of the danger. No Greek of the report had pointed at it.",
      },
      caption: "The left side has turned from a hole into a gain. The worst field is now the upper right, with 2.4 thousand. **78 in money changed the worst case by nearly 8,000.**",
    },
    { from: 0, to: 1, params: { puts: "sold" }, caption: "The first book once more. A limit on delta, gamma and vega lets it pass. A limit of 5,000 on the worst field does not." },
  ],
  time: { name: "Fields computed", text: (t) => `${Math.round(t * order.length)} of ${order.length}` },
  world: ({ puts }) => {
    const { lines, shares } = bookOf(puts);
    return {
      true: POINTS.map((p) => MOVES.map((m) => again(lines, shares, m, p) / 1000)),
      report: POINTS.map((p) => MOVES.map((m) => byGreeks(lines, shares, m, p) / 1000)),
    };
  },
  panels: (table) =>
    (["report", "true"] as const).map((which) =>
      chart({
        id: which,
        label: which === "report" ? "From the Greeks, in thousands" : "Priced again, in thousands",
        height: 300,
        span: 6,
        x: { min: -17.5, max: 17.5, ticks: MOVES, label: "Move of the share", format: (v) => signed(v) },
        y: { min: -7.5, max: 12.5, ticks: POINTS, label: which === "report" ? "From the Greeks" : "Priced again", format: (v) => `vol ${signed(v)}` },
        margin: { left: 50 },
        draw: (p, t, ink) => {
          order.slice(0, Math.round(t * order.length)).forEach(({ i, j }) => {
            const v = table[which][j][i];
            const [m, w] = [MOVES[i], POINTS[j]];
            p.band([m - 2.35, m + 2.35], [w - 2.3, w - 2.3], [w + 2.3, w + 2.3], v < 0 ? ink.random : ink.drift, Math.min(0.12 + Math.abs(v) / 9, 0.85));
            p.note(Math.abs(v) < 0.05 ? "0" : num(v, 1), m, w, { align: "center", dy: 4, color: ink.ink });
          });
        },
      }),
    ),
  readouts: (table, _, t) => {
    const seen = order.slice(0, Math.round(t * order.length));
    const low = (x: number[][]) => (seen.length ? Math.min(...seen.map(({ i, j }) => x[j][i])) : 0);
    return [
      { label: "Worst field, from the Greeks", value: int(1000 * low(table.report)) },
      { label: "Worst field, priced again", value: int(1000 * low(table.true)), ink: "random" },
    ];
  },
  legend: [
    { mark: "band", ink: "drift", label: "Gain" },
    { mark: "band", ink: "random", label: "Loss" },
  ],
});

/* ------------------------------------------------------------------ the last day */
const HOURS = range(0, 6.5, STEPS);
const last = scene<{ start: number; ending: string; seed: number }, ReturnType<typeof afternoon> & { average: number }>({
  title: "A hedge that is never finished",
  description:
    "The last trading day of 1,000 sold calls with strike 100. On the left, the share price in steps of five minutes, with a line at the strike. On the right, the number of shares that the hedge needs. While the price wanders around 100, the number jumps between nearly 0 and nearly 1,000, and more and more quickly towards the end. If the share starts at 103, the number is 1,000 nearly all day. If the price ends one cent from the strike, the hedge still swings by hundreds of shares in the last minutes.",
  initial: { start: 100, ending: "free", seed: 5 },
  seconds: 9,
  controls: [
    { slider: "start", label: "Share price in the morning", min: 97, max: 103, step: 0.5, text: (v) => num(v, 1) },
    {
      choice: "ending",
      label: "The day ends",
      options: [
        { value: "free", label: "anywhere" },
        { value: "strike", label: "at 100.01" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You are short 1,000 calls with strike 100 that expire tonight. The share stands at 100 in the morning, so you hold about 500 shares. In the evening you will need 1,000 or none. You correct the hedge every five minutes. How many shares do you trade on such a day, buying and selling added, on average?",
        min: 0,
        max: 10_000,
        step: 100,
        start: 500,
        truth: 2800,
        format: (v) => int(v),
        why: "You do not walk straight to 1,000 or to 0. You buy when the price crosses the strike upwards and sell when it falls back, again and again.",
      },
      caption: "Right: the shares you should hold. Near the strike it swings, and the later it is, the more it swings. Each swing costs the spread.",
    },
    {
      from: 0,
      to: 1,
      params: { start: 103 },
      predict: {
        question: "The same day, but the share starts at 103. How many shares do you trade on average?",
        options: ["About as many", "Fewer than 200", "More, because the call is worth more"],
        answer: 1,
        reveal: "Three points away the question is decided. There is a gamma of nearly zero, and nothing to correct.",
      },
      caption: "The hedge stays at 1,000. **The trouble depends on the distance to the strike**, not on the size of the position alone.",
    },
    { from: 0, to: 1, params: { start: 100, ending: "strike" }, caption: "A day that ends at 100.01. In the last minutes you hold hundreds of shares, and you do not know whether you will need them. This is pin risk: **the last hedge is a coin toss.**" },
  ],
  time: { name: "Time", text: (t) => `${num(6.5 * t, 1)} h of trading` },
  world: ({ start, ending, seed }) => ({ ...afternoon(start, 100 * seed, ending === "strike" ? 100.01 : undefined), average: averageTraded(start, 400) }),
  panels: ({ price, held }) => {
    const at = (t: number) => Math.min(Math.round(t * STEPS), STEPS);
    const [low, high] = [Math.min(...price), Math.max(...price)];
    const x = { min: 0, max: 6.5, ticks: [0, 2, 4, 6], label: "Hours of trading" };
    return [
      chart({
        id: "price",
        label: "Share price on the last day",
        height: 320,
        span: 6,
        scrub: true,
        x,
        y: { min: Math.min(low - 0.3, 98.5), max: Math.max(high + 0.3, 101.5), label: "Share price" },
        margin: { left: 40 },
        draw: (p, t, ink) => {
          p.rule("y", 100, { color: ink.ink3, width: 1.25, dash: [4, 4] });
          p.line(HOURS, price, { color: ink.random, width: 2.25, count: at(t) + 1 });
        },
        over: (p, t, ink) => p.dot(HOURS[at(t)], price[at(t)], ink.random),
      }),
      chart({
        id: "held",
        label: "Shares that the hedge needs",
        height: 320,
        span: 6,
        scrub: true,
        x,
        y: { min: 0, max: 1000, ticks: [0, 250, 500, 750, 1000], label: "Shares", format: (v) => num(v, 0) },
        margin: { left: 44 },
        draw: (p, t, ink) => p.line(HOURS, held, { color: ink.drift, width: 2.25, count: at(t) + 1 }),
        over: (p, t, ink) => p.dot(HOURS[at(t)], held[at(t)], ink.drift),
      }),
    ];
  },
  readouts: ({ held, traded, average }, _, t) => {
    const i = Math.min(Math.round(t * STEPS), STEPS);
    return [
      { label: "Shares needed", value: int(held[i]), ink: "drift" },
      { label: "Traded so far", value: int(traded[i]) },
      { label: "Average of 400 days", value: int(average) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Share price" },
    { mark: "line", ink: "drift", label: "Shares in the hedge" },
    { mark: "dash", ink: "ink3", label: "Strike" },
  ],
});

export const scenes = { "zero-made-of-large-numbers": zero, "map-of-bad-days": map, "hedge-that-is-never-finished": last };
