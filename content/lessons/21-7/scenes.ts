import type { Painter } from "@/lib/engine/draw";
import { chart, range, scene, type Control } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { atTheMoney, doubling, evening, fixedGain, follow, knowOdds, play, VISITORS, type Evening, type Played, type Rule } from "./maths";

const signed = (v: number, digits = 0) => (Math.abs(v) * 10 ** digits < 0.5 ? num(0, digits) : `${v > 0 ? "+" : ""}${num(v, digits)}`);
const change = (v: number, digits = 0) => `${signed(100 * v, digits)}%`;

/** A square whose sides change by a and by b. The corner is the product that adding forgets. */
function square({ ctx, w, h, ink }: Painter, a: number, b: number, t: number) {
  const across = Math.max(1, 1 + a);
  const side = Math.min((w - 16) / across, (h - 40) / Math.max(1, 1 + b));
  const left = (w - across * side) / 2;
  [a, b] = [t * a, t * b];
  const foot = h - 10;
  const box = (x0: number, y0: number, x1: number, y1: number, color: string, alpha: number) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(left + Math.min(x0, x1) * side, foot - Math.max(y0, y1) * side, Math.abs(x1 - x0) * side, Math.abs(y1 - y0) * side);
  };
  const [nx, ny] = [Math.min(1, 1 + a), Math.min(1, 1 + b)];
  box(0, 0, nx, ny, ink.theory, 0.22);
  box(1, 0, 1 + a, ny, ink.drift, 0.4);
  box(0, 1, nx, 1 + b, ink.drift, 0.4);
  box(1, 1, 1 + a, 1 + b, ink.random, 0.95);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = ink.ink2;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(left, foot - side, side, side);
  ctx.setLineDash([]);
  ctx.font = `600 12.5px ${ink.font}`;
  ctx.fillStyle = ink.ink;
  ctx.textAlign = "center";
  ctx.fillText(a < 0 && b < 0 ? "what is left" : "the start", left + (nx * side) / 2, foot - (ny * side) / 2 + 4);
  ctx.textAlign = "left";
  ctx.fillText(`Sides ${change(a)} and ${change(b)}`, 2, 13);
}

/** Why percentages may not be added, and how wrong it is to do it. */
const corner = scene<{ a: number; b: number }, null>({
  title: "The corner you forget",
  description:
    "Left: a square of one by one, drawn dashed. One side changes by a first percentage and the other by a second one. Each change adds or removes a blue strip. Where the two strips meet there is a small orange corner, which is the product of the two percentages. Right: the total change against the part of the two changes that has been made. The dashed line adds the percentages. The true curve bends away from it, and the gap is the corner.",
  initial: { a: 0.3, b: 0.4 },
  seconds: 6,
  controls: [
    { slider: "a", label: "First change", min: -0.5, max: 0.5, step: 0.01, text: (v) => change(v) },
    { slider: "b", label: "Second change", min: -0.5, max: 0.5, step: 0.01, text: (v) => change(v) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      params: { a: -0.5, b: -0.4 },
      guess: {
        question: "A coat is 50% off. At the till you get another 40% off. How much have you saved, compared with the first price?",
        min: 40,
        max: 100,
        step: 1,
        start: 90,
        truth: 70,
        format: (v) => `${int(v)}%`,
        why: "The second cut is 40% of the half that is left, which is 20% of the first price. Adding takes the corner away twice: $50 + 40 - 20 = 70$.",
      },
      caption: "Each cut removes a strip. They overlap in the orange corner, and what has been removed once cannot be removed again.",
    },
    { from: 0, to: 1, params: { a: 0.04, b: 0.07 }, caption: "$104 \\times 107$. The strips give $100 + 4 + 7 = 111$, so 11,100. The corner is $4 \\times 7 = 28$. **Together 11,128, and nothing was rounded.** The corner is tiny because both changes are small." },
    {
      from: 0,
      to: 1,
      params: { a: 0.3, b: 0.4 },
      predict: { question: "Up 30%, then up 40%. Adding says 70% and forgets 12 points. If both changes were half as large, how much would adding forget?", options: ["12 points", "6 points", "3 points"], answer: 2, reveal: "Both sides of the corner are halved, so its area is a quarter: 0.15 × 0.20 = 0.03." },
      caption: "Look at the right. At half of the way the gap is a quarter of what it is at the end. **For small changes you may add. For large ones, take the corner along.**",
    },
  ],
  time: { name: "Part of the changes", text: (t) => `${pct(t, 0)} of both changes` },
  world: () => null,
  panels: (_, { a, b }) => {
    const all = (t: number) => (1 + t * a) * (1 + t * b) - 1;
    const low = Math.min(0, a + b, all(1), all(0.5));
    const high = Math.max(0, a + b, all(1), all(0.5));
    const room = Math.max(0.02, (high - low) * 0.12);
    return [
      { id: "square", label: "A square whose sides change", height: 320, span: 6, draw: (p, t) => square(p, a, b, t) },
      chart({
        id: "gap",
        label: "Total change, added and true",
        height: 320,
        span: 6,
        x: { min: 0, max: 1, label: "Part of both changes", format: (v) => pct(v, 0) },
        y: { min: low - room, max: high + room, label: "Total change", format: (v) => change(v, high - low < 0.03 ? 1 : 0) },
        margin: { left: 52 },
        scrub: true,
        draw: (p, t, ink) => {
          const xs = range(0, t, 60);
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          p.band(xs, xs.map((x) => x * (a + b)), xs.map(all), ink.random, 0.3);
          p.line(xs, xs.map((x) => x * (a + b)), { color: ink.drift, width: 2.25, dash: [6, 4] });
          p.line(xs, xs.map(all), { color: ink.theory, width: 2.5 });
        },
        over: (p, t, ink) => {
          p.dot(t, t * (a + b), ink.drift);
          p.dot(t, all(t), ink.theory);
        },
      }),
    ];
  },
  readouts: (_, { a, b }, t) => {
    const [x, y] = [t * a, t * b];
    return [
      { label: "Percentages added", value: change(x + y, 1), ink: "drift" },
      { label: "The corner", value: change(x * y, 2), ink: "random" },
      { label: "True change", value: change((1 + x) * (1 + y) - 1, 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "band", ink: "drift", label: "Strips; percentages added" },
    { mark: "bar", ink: "random", label: "The corner, a × b" },
    { mark: "line", ink: "theory", label: "What is true" },
  ],
});

type Shortcut = { from: number; max: number; x: string; y: string; top: number; low: number; true: (x: number) => number; quick: (x: number) => number; say: (x: number) => string; show: (v: number) => string; errors: [number, number] };
const SHORTCUTS: Record<string, Shortcut> = {
  double: { from: 0.01, max: 0.25, x: "Growth per year", y: "Years until money doubles", top: 72, low: 0, true: doubling, quick: (x) => 0.7 / x, say: (x) => `growth ${pct(x, 1)}`, show: (v) => `${num(v, 2)} years`, errors: [-12, 3] },
  divide: { from: 0, max: 0.3, x: "x", y: "1 / (1 + x)", top: 1.02, low: 0.68, true: (x) => 1 / (1 + x), quick: (x) => 1 - x, say: (x) => `x = ${num(x, 2)}`, show: (v) => num(v, 4), errors: [-12, 3] },
  option: { from: 0.01, max: 1, x: "Volatility times root of the years", y: "Option price, share at 100", top: 42, low: 0, true: (x) => atTheMoney(100, x, 1), quick: (x) => 40 * x, say: (x) => `σ√T = ${num(x, 2)}`, show: (v) => num(v, 2), errors: [-3, 6] },
};

/** Three shortcuts beside the truth, and the error of each. */
const carry = scene<{ rule: string }, null>({
  title: "How far a shortcut carries",
  description:
    "Left: a true curve in teal and a shortcut as a dashed blue line, on top of each other at first. Right: the error of the shortcut in percent of the true value. For the rule of 70 the error starts half a percent above zero, crosses it near 2% growth and falls to minus ten percent at 25%. For division it is minus x squared. For the option price it is a quarter of a percent at first and grows to four and a half percent.",
  initial: { rule: "double" },
  seconds: 8,
  controls: [
    {
      choice: "rule",
      label: "Shortcut",
      options: [
        { value: "double", label: "Doubling: 70 / percent" },
        { value: "divide", label: "Division: 1/(1+x) ≈ 1−x" },
        { value: "option", label: "Option: 0.4 · S · σ√T" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Divide 70 by the percentage, and you have the years until money doubles. At which yearly growth is this rule exactly right?",
        min: 0.5,
        max: 12,
        step: 0.1,
        start: 7,
        truth: 2,
        format: (v) => `${num(v, 1)}%`,
        why: "The exact number to divide is about $69.3 + 0.35\\,p$ at $p$ percent. It is 70 at 2% and 72 at 8%. That is why some people divide 72.",
      },
      caption: "On the left you can hardly see a difference. On the right the error crosses zero near 2% and then falls. At 20% growth the rule says 3.5 years, and it takes 3.8.",
    },
    { from: 0, to: 1, params: { rule: "divide" }, caption: "$1/1.04 \\approx 0.96$. The shortcut is too small, by the share $x^2$ of the true value: 0.16% at $x = 0.04$, but 9% at $x = 0.3$. **Three times the change costs nine times the error.**" },
    {
      from: 0,
      to: 1,
      params: { rule: "option" },
      predict: { question: "An option at the forward price runs for a year at a volatility of 40%. The share is at 100, so the head says 0.4 × 40 = 16. How far is that from the formula?", options: ["Less than 0.2", "About 1", "About 3"], answer: 0, reveal: "The formula gives 15.85. The price is almost a straight line in σ√T, because the first bend of the curve is of third order." },
      caption: "Up to $\\sigma\\sqrt T = 0.5$ the error stays below 1.4%. **This shortcut carries much further than the other two.**",
    },
  ],
  time: { name: "Size of the input", text: (t, _, { rule }) => SHORTCUTS[rule].say(SHORTCUTS[rule].from + t * (SHORTCUTS[rule].max - SHORTCUTS[rule].from)) },
  world: () => null,
  panels: (_, { rule }) => {
    const s = SHORTCUTS[rule];
    const at = (t: number) => s.from + t * (s.max - s.from);
    const error = (x: number) => (x ? 100 * (s.quick(x) / s.true(x) - 1) : 0);
    const axis = { min: rule === "double" ? 0 : s.from === 0.01 ? 0 : s.from, max: s.max, label: s.x, format: (v: number) => (rule === "double" ? pct(v, 0) : num(v, v % 1 ? (rule === "divide" ? 2 : 1) : 0)) };
    return [
      chart({
        id: "curves",
        label: s.y,
        height: 330,
        span: 6,
        scrub: true,
        x: axis,
        y: { min: s.low, max: s.top, label: s.y, format: (v) => num(v, rule === "divide" ? 2 : 0) },
        draw: (p, t, ink) => {
          const xs = range(s.from, at(t), 160);
          p.line(xs, xs.map(s.true), { color: ink.theory, width: 4, alpha: 0.75 });
          p.line(xs, xs.map(s.quick), { color: ink.drift, width: 2, dash: [6, 4] });
        },
        over: (p, t, ink) => p.dot(at(t), s.true(at(t)), ink.theory),
      }),
      chart({
        id: "error",
        label: "Error of the shortcut in percent",
        height: 330,
        span: 6,
        scrub: true,
        x: axis,
        y: { min: s.errors[0], max: s.errors[1], label: "Error of the shortcut", format: (v) => `${num(v, 0)}%` },
        draw: (p, t, ink) => {
          const xs = range(s.from, at(t), 160);
          p.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
          p.area(xs, xs.map(error), ink.random, 0.2);
          p.line(xs, xs.map(error), { color: ink.random, width: 2.5 });
        },
        over: (p, t, ink) => p.dot(at(t), error(at(t)), ink.random),
      }),
    ];
  },
  readouts: (_, { rule }, t) => {
    const s = SHORTCUTS[rule];
    const x = s.from + t * (s.max - s.from);
    return [
      { label: "Shortcut", value: s.show(s.quick(x)), ink: "drift" },
      { label: "True value", value: s.show(s.true(x)), ink: "theory" },
      { label: "Error", value: `${signed(100 * (s.quick(x) / s.true(x) - 1), 2)}%`, ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "True" },
    { mark: "dash", ink: "drift", label: "Shortcut" },
    { mark: "line", ink: "random", label: "Error, share of the true value" },
  ],
});

const EVENINGS = 300;
type Game = { player: string; distance: number; move: number; share: number; served: number; seed: number } & Record<string, number | string>;
type Table = { night: Evening; shown: Played; quotes: { bid: number; ask: number }[]; averages: Float64Array; errors: Float64Array; ten: Played; odds: Played };
const MOVES = Array.from({ length: VISITORS - 1 }, (_, i) => `m${i + 1}`);

/** Quotes by hand: the middle starts at 50 and moves by the sliders. */
const byHand =
  (p: Game): Rule =>
  (s) => {
    if (s.visitor) s.middle = Math.min(100, Math.max(0, s.middle + (p[`m${s.visitor}`] as number)));
    return { bid: Math.max(0, s.middle - p.distance), ask: Math.min(100, s.middle + p.distance) };
  };
const ruleOf = (p: Game): Rule => (p.player === "odds" ? knowOdds : p.player === "you" ? byHand(p) : follow(p.distance, p.move));

/** Money so far if each ticket pays the true number. */
const moneyAfter = ({ quotes, trades }: Played, value: number) => {
  const out = [0];
  trades.forEach((d, i) => out.push(out[i] + (d > 0 ? quotes[i].ask - value : d < 0 ? value - quotes[i].bid : 0)));
  return out;
};

const market = scene<Game, Table>({
  title: "A market in sweets",
  description:
    "Left: twelve visitors come one after the other. For each, a blue bar shows the bid at its lower end and the ask at its upper end. An orange dot at the top means that the visitor bought a ticket, one at the bottom that the visitor sold one, and no dot that nobody traded. A dashed line marks the true number of sweets. Quotes that stay at 40 and 60 are hit again and again on the same side. Quotes that follow the trades climb or fall towards the true number. Right: the average money of an evening, over more and more evenings, with its 95% range. It settles near minus 48 for the quotes that stay, near plus 70 for those that follow, and near plus 77 for the quotes that use Bayes' rule. In the game for you, the true number and the money stay hidden until the twelfth visitor has gone.",
  initial: { player: "rule", distance: 25, move: 10, share: 0.5, served: 1, seed: 3, ...Object.fromEntries(MOVES.map((m) => [m, 0])) } as Game,
  seconds: 11,
  controls: [
    {
      choice: "player",
      label: "Who quotes?",
      options: [
        { value: "rule", label: "A rule: move after each trade" },
        { value: "odds", label: "Somebody who knows the odds" },
        { value: "you", label: "You" },
      ],
    },
    { slider: "distance", label: "Bid and ask, distance from your middle", min: 5, max: 45, step: 1, text: (v: number) => int(v), when: (p: Game) => p.player !== "odds" },
    { slider: "move", label: "Move of the middle after each trade", min: 0, max: 30, step: 1, text: (v: number) => int(v), when: (p: Game) => p.player === "rule" },
    { slider: "served", label: "Visitors so far", min: 0, max: VISITORS, step: 1, text: (v: number) => `${v} of ${VISITORS}`, when: (p: Game) => p.player === "you" },
    ...MOVES.map((m, i) => ({ slider: m, label: `Before visitor ${i + 2}: move your middle by`, min: -40, max: 40, step: 1, text: (v: number) => signed(v), when: (p: Game) => p.player === "you" && p.served === i + 1 })),
    { slider: "share", label: "Share of visitors who know", min: 0, max: 1, step: 0.05, text: (v: number) => pct(v, 0) },
    { seed: true },
  ] as Control<Game>[],
  steps: [
    {
      from: 0,
      to: 1,
      params: { distance: 10, move: 0 },
      guess: {
        question: "A ticket pays the number of sweets in a jar, anything from 0 to 100. Half of your visitors know the number, the others go by a guess of their own. You buy at 40 and sell at 60, to twelve visitors. What do you earn in an evening, on average?",
        min: -150,
        max: 250,
        step: 1,
        start: 100,
        truth: -48,
        format: (v) => signed(v),
        why: "A ticket that somebody buys at 60 is worth 65 on average: 80 if the buyer knows, 50 if not. You lose 5 on each trade, and about ten of the twelve visitors trade.",
      },
      caption: "Left, one evening. Right, the average of 300 evenings. **Two prices with a gap between them are not a profit.** The visitors choose the side.",
    },
    { from: 0, to: 1, caption: "The same visitors, two changes. The quotes stand 25 from the middle, and **after each trade the middle moves by 10 in the direction of the visitor.** The first visitor was a wrong lead. Then the bars climb to the dashed line. The average evening now earns about 70." },
    {
      from: 0,
      to: 1,
      params: { player: "odds" },
      predict: { question: "Now somebody quotes who uses Bayes' rule after each visitor and finds the best two prices for the next one. How much better than the rule of 10 will that be?", options: ["About 7 more in an evening", "Twice as much", "No difference at all"], answer: 0, reveal: "Over 40,000 evenings it is 77 against 70. The simple rule gets nine tenths of it." },
      caption: "Look at visitor 2. After the purchase the ask rises by 10 and the bid by 7. **Somebody who walks on also says something:** after most of them the bar becomes a little shorter.",
    },
    { from: 0, to: 1, params: { player: "you", seed: 11 }, caption: "Your turn. Press **Explore**: move your middle, then slide to the next visitor. After the twelfth the jar is opened. For another jar press Story, then Explore, then the button for new paths." },
  ],
  time: { name: "Visitors", text: (t, _, p) => `visitor ${Math.ceil(t * (p.player === "you" ? p.served : VISITORS))} of ${VISITORS}` },
  world: (p) => {
    const night = evening(createRng(p.seed), p.share);
    const rule = ruleOf(p);
    const you = p.player === "you";
    const shown = play(night, rule, p.share);
    const averages = new Float64Array(EVENINGS);
    const errors = new Float64Array(EVENINGS);
    if (!you) {
      const rng = createRng(1000 + p.seed);
      let [sum, squares] = [0, 0];
      for (let g = 0; g < EVENINGS; g++) {
        const { money } = play(evening(rng, p.share), rule, p.share, p.player === "odds");
        sum += money;
        squares += money * money;
        averages[g] = sum / (g + 1);
        errors[g] = g ? 1.96 * Math.sqrt(Math.max(0, squares / (g + 1) - averages[g] ** 2) / g) : 0;
      }
    }
    return { night, shown, quotes: shown.quotes, averages, errors, ten: play(night, follow(25, 10), p.share, false), odds: play(night, knowOdds, p.share) };
  },
  panels: ({ night, shown, quotes, averages, errors, ten, odds }, p) => {
    const you = p.player === "you";
    const open = !you || p.served === VISITORS;
    const games = Float64Array.from({ length: EVENINGS }, (_, i) => i + 1);
    const exact = p.player === "rule" && p.move === 0 ? VISITORS * fixedGain(p.distance, p.share) : NaN;
    const lines = [moneyAfter(ten, night.value), moneyAfter(odds, night.value), moneyAfter(shown, night.value)];
    const wide = Math.max(100, ...lines.flat().map(Math.abs)) * 1.1;
    const at = Float64Array.from({ length: VISITORS + 1 }, (_, i) => i);
    return [
      chart({
        id: "evening",
        label: "Bid, ask and trades of one evening",
        height: 340,
        span: 7,
        scrub: true,
        x: { min: 0, max: VISITORS, ticks: [1, 3, 5, 7, 9, 11].map((v) => v - 0.5), format: (v) => int(v + 0.5), label: "Visitor" },
        y: { min: 0, max: 100, label: "Bid, ask and trades" },
        draw: (c, t, ink) => {
          const now = t * (you ? p.served : VISITORS);
          if (open) c.rule("y", night.value, { color: ink.theory, width: 2.25 });
          quotes.forEach((q, i) => {
            const current = you && i === p.served && t > 0.999;
            if (i >= now && !current) return;
            c.band([i + 0.18, i + 0.82], [q.bid, q.bid], [q.ask, q.ask], ink.drift, current ? 0.45 : 0.25);
            for (const y of [q.bid, q.ask]) c.line([i + 0.18, i + 0.82], [y, y], { color: ink.drift, width: 2.5 });
          });
        },
        over: (c, t, ink) => {
          const now = t * (you ? p.served : VISITORS);
          shown.trades.forEach((d, i) => {
            if (!d || i + 0.5 > now) return;
            c.dot(i + 0.5, d > 0 ? quotes[i].ask : quotes[i].bid, ink.random, 5.5);
          });
          if (you && p.served < VISITORS && t > 0.999) c.note("next", p.served + 0.5, (quotes[p.served].bid + quotes[p.served].ask) / 2, { align: "center", dy: 4 });
        },
      }),
      you
        ? chart({
            id: "result",
            label: "Money after each visitor",
            height: 340,
            span: 5,
            scrub: true,
            x: { min: 0, max: VISITORS, ticks: [0, 3, 6, 9, 12], label: "Visitors" },
            y: { min: -wide, max: wide, label: "Money, once the jar is open", format: (v) => int(v) },
            draw: (c, t, ink) => {
              c.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
              if (!open) return;
              const count = Math.round(t * VISITORS) + 1;
              c.line(at, lines[0], { color: ink.drift, width: 2, count });
              c.line(at, lines[1], { color: ink.theory, width: 2, count });
              c.line(at, lines[2], { color: ink.random, width: 3, count });
            },
            over: (c, _, ink) => {
              if (!open) c.note("opened after visitor 12", VISITORS / 2, 0, { align: "center", dy: -10, color: ink.ink2 });
            },
          })
        : chart({
            id: "average",
            label: "Average money of an evening, over more and more evenings",
            height: 340,
            span: 5,
            scrub: true,
            x: { min: 1, max: EVENINGS, log: true, ticks: [1, 10, 100, 300], label: "Evenings" },
            y: { min: -200, max: 200, label: "Average money per evening", format: (v) => int(v) },
            draw: (c, t, ink) => {
              const count = Math.max(2, Math.round(EVENINGS ** t));
              const xs = games.slice(0, count);
              c.rule("y", 0, { color: ink.ink3, width: 1.25, dash: [] });
              if (Number.isFinite(exact)) c.rule("y", exact, { color: ink.theory, width: 2 });
              const from = 9;
              if (count > from + 1) c.band(xs.slice(from), averages.slice(from, count).map((v, i) => v - errors[i + from]), averages.slice(from, count).map((v, i) => v + errors[i + from]), ink.random, 0.2);
              c.line(xs, averages.slice(0, count), { color: ink.random, width: 2.5 });
            },
            over: (c, t, ink) => {
              const count = Math.max(2, Math.round(EVENINGS ** t));
              c.dot(count, averages[count - 1], ink.random);
            },
          }),
    ];
  },
  readouts: ({ night, shown, averages, errors, ten, odds }, p, t) => {
    const you = p.player === "you";
    const done = Math.floor(t * (you ? p.served : VISITORS) + 1e-9);
    const held = done ? shown.held[done - 1] : 0;
    const tickets = { label: "Tickets on your shelf", value: signed(held) };
    if (you) {
      const open = p.served === VISITORS && t > 0.999;
      return [
        tickets,
        { label: "Sweets in the jar", value: open ? num(night.value, 0) : "hidden" },
        { label: "Your money", value: open ? signed(shown.money) : "hidden", ink: "random" },
        { label: "Rule of 10, same visitors", value: open ? signed(ten.money) : "hidden", ink: "drift" },
        { label: "Who knows the odds", value: open ? signed(odds.money) : "hidden", ink: "theory" },
      ];
    }
    const count = Math.max(2, Math.round(EVENINGS ** t));
    const fixed = p.player === "rule" && p.move === 0;
    return [
      tickets,
      { label: "This evening, jar open", value: t > 0.999 ? signed(shown.money) : "not yet" },
      { label: `Average of ${count} evenings`, value: count < 10 ? signed(averages[count - 1]) : `${signed(averages[count - 1])} ± ${int(errors[count - 1])}`, ink: "random", ...(fixed && { theory: signed(VISITORS * fixedGain(p.distance, p.share)) }) },
    ];
  },
  legend: ({ player }) =>
    player === "you"
      ? [
          { mark: "band", ink: "drift", label: "Your bid to your ask" },
          { mark: "dot", ink: "random", label: "Trade, and your money" },
          { mark: "line", ink: "drift", label: "Rule of 10" },
          { mark: "line", ink: "theory", label: "Who knows the odds" },
        ]
      : [
          { mark: "band", ink: "drift", label: "From bid to ask" },
          { mark: "dot", ink: "random", label: "A trade" },
          { mark: "line", ink: "random", label: "Average, with 95% range" },
          { mark: "dash", ink: "theory", label: "True number; exact average" },
        ],
});

export const scenes = { "corner-you-forget": corner, "how-far-a-shortcut-carries": carry, "a-market-in-sweets": market };

