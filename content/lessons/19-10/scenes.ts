import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { aimShare, billOfOneGap, FAST, K, longRun, part, SLOW, yearly } from "./maths";

const DAYS = 120;
const PARTS = range(0.02, 1, 98);

/** A target that wanders, and a holding that closes a part of the gap each day. */
const closeThePart = scene<{ a: number; k: string; seed: number }, { need: Float64Array; held: Float64Array; own: Float64Array; bills: Float64Array[] }>({
  title: "Close a part of the gap",
  description:
    "Left: the number of guards needed wanders from day to day, and the roster follows it by closing a chosen part of the gap each morning. Right: the average daily bill for every possible part, computed from the days so far. The bill adds the squared distance and the squared change times a cost number. The curve is high at both ends and lowest near one third when the cost number is 6. Closing the whole gap each day costs about three times as much.",
  initial: { a: 0.33, k: "6", seed: 7 },
  seconds: 11,
  controls: [
    { slider: "a", label: "Part of the gap closed each day", min: 0.05, max: 1, step: 0.01, text: (v) => pct(v, 0) },
    { choice: "k", label: "Cost number of a change", options: ["2", "6", "20"].map((value) => ({ value, label: value })) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Each day two bills arrive: the distance from the target, squared, and 6 times the change of the roster, squared. The target moves by surprise every day. Which part of the gap is best to close each morning?",
        min: 0,
        max: 100,
        start: 100,
        truth: 33,
        format: (v) => `${int(v)}%`,
        why: "One third. The whole gap is six times as dear to close as to bear for a day. But a gap that stays open costs again tomorrow, so waiting is not free either.",
      },
      caption: "On the right, every part is tried on the same days. The bill is high at both ends. **The lowest point settles near one third.**",
    },
    { from: 0, to: 1, params: { a: 1 }, caption: "Close the whole gap each morning. The roster is always right, and the bill is three times the lowest one. Every small surprise is paid for in full, also those that the next day takes back." },
    { from: 0, to: 1, params: { a: 0.14 }, caption: "One seventh is the best part if you look at *one day only*. The roster limps behind. What this forgets: a step made today does not have to be made tomorrow." },
    {
      from: 0,
      to: 1,
      params: { k: "20", a: 0.2 },
      predict: { question: "Changes become more than three times as dear: the cost number rises from 6 to 20. What is the best part now?", options: ["About one tenth, three times less", "One fifth", "Still one third"], answer: 1, reveal: "The part solves $k\\,a^2 + a = 1$. With $k = 20$ that is $20/25 + 1/5 = 1$. The part falls much more slowly than the cost rises." },
      caption: "The lowest point has moved from one third to one fifth. The curve is flat around it: a part of 15% or 27% costs only a few percent more.",
    },
  ],
  time: { name: "Days", text: (t) => `day ${int(Math.max(1, t * DAYS))}` },
  world: ({ a, k, seed }) => {
    const rng = createRng(seed);
    const cost = Number(k);
    const need = new Float64Array(DAYS + 1).fill(22);
    for (let d = 1; d <= DAYS; d++) need[d] = need[d - 1] + rng.normal();
    const run = (x: number) => {
      const held = new Float64Array(DAYS + 1).fill(22);
      const bill = new Float64Array(DAYS + 1);
      for (let d = 1; d <= DAYS; d++) {
        held[d] = held[d - 1] + x * (need[d] - held[d - 1]);
        bill[d] = bill[d - 1] + (held[d] - need[d]) ** 2 + cost * (held[d] - held[d - 1]) ** 2;
      }
      return { held, bill };
    };
    const mine = run(a);
    return { need, held: mine.held, own: mine.bill, bills: Array.from(PARTS, (x) => run(x).bill) };
  },
  panels: ({ need, held, own, bills }, { a, k }) => {
    const days = range(0, DAYS, DAYS);
    const cost = Number(k);
    const low = Math.floor(Math.min(...need) - 1);
    const high = Math.ceil(Math.max(...need) + 1);
    const top = cost * 1.25;
    const at = (t: number) => Math.max(1, Math.round(t * DAYS));
    return [
      chart({
        id: "roster",
        label: "Guards needed and guards on the roster, by day",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: DAYS, label: "Days", ticks: [0, 30, 60, 90, 120] },
        y: { min: low, max: high, label: "Guards" },
        draw: (p, t, ink) => {
          const n = at(t) + 1;
          p.band(days.slice(0, n), held.slice(0, n), need.slice(0, n), ink.random, 0.18);
          p.line(days, need, { color: ink.random, width: 1.75, count: n });
          p.line(days, held, { color: ink.drift, width: 2.75, count: n });
        },
        over: (p, t, ink) => p.dot(at(t), held[at(t)], ink.drift, 5),
      }),
      chart({
        id: "bills",
        label: "Average daily bill for every part, over the days so far",
        height: 330,
        span: 5,
        x: { min: 0, max: 1, label: "Part of the gap closed each day", format: (v) => pct(v, 0), ticks: [0, 0.25, 0.5, 0.75, 1] },
        y: { min: 0, max: top, label: "Average bill per day" },
        draw: (p, t, ink) => {
          const d = at(t);
          if (t < 0.02) return;
          p.line(PARTS, bills.map((b) => b[d] / d), { color: ink.random, width: 2.5 });
          const f = phase(t, 0.8, 1);
          if (f > 0) p.curve((x) => billOfOneGap(x, cost), { color: ink.theory, width: 2, dash: [6, 4], alpha: ease(f), from: 0.03 });
        },
        over: (p, t, ink) => {
          const d = at(t);
          if (t < 0.02) return;
          p.dot(a, Math.min(own[d] / d, top), ink.drift, 5.5);
        },
      }),
    ];
  },
  readouts: ({ own, bills }, { a, k }, t) => {
    const d = Math.max(1, Math.round(t * DAYS));
    let best = 0;
    bills.forEach((b, i) => {
      if (b[d] < bills[best][d]) best = i;
    });
    return [
      { label: "Your bill per day so far", value: num(own[d] / d, 2), theory: num(billOfOneGap(a, Number(k)), 2), ink: "drift" },
      { label: "Best part on these days", value: pct(PARTS[best], 0), theory: pct(part(Number(k)), 0), ink: "random" },
      { label: "Its bill per day", value: num(bills[best][d] / d, 2), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Guards needed (left), bill so far (right)" },
    { mark: "line", ink: "drift", label: "Roster, and your part" },
    { mark: "dash", ink: "theory", label: "Exact average bill" },
  ],
});

const AHEAD = 40;

/** Two signals with the same target today. The aim is an average of the targets still to come. */
const aimAhead = scene<{ view: string; k: string }, { a: number; aims: Float64Array[]; held: Float64Array[] }>({
  title: "Aim at where the target will be",
  description:
    "Two signals ask for a holding of 100 today. On average the slow one keeps 98% of its strength each day, the fast one 70%. Left: both expected targets over the next forty days, over grey strips that show how much each day counts for the aim. Right, first view: the aim adds up day by day, to 88 for the slow signal and 32 for the fast one. Second view: the holdings of the following weeks. They rise slowly, meet the falling targets and then stay above them.",
  initial: { view: "aim", k: "56" },
  seconds: 9,
  controls: [
    {
      choice: "view",
      label: "Right picture",
      options: [
        { value: "aim", label: "how the aim adds up" },
        { value: "trade", label: "the holdings of the next weeks" },
      ],
    },
    {
      choice: "k",
      label: "Cost number",
      options: [
        { value: "2", label: "2, half of the gap each day" },
        { value: "56", label: "56, one eighth each day" },
        { value: "380", label: "380, one twentieth each day" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Two signals both ask for a holding of 100 today. After a day, 98% of the slow one is left on average, but only 70% of the fast one. You trade one eighth of the gap each day. What should you aim at for the fast signal?",
        min: 0,
        max: 100,
        start: 100,
        truth: 32,
        format: (v) => int(v),
        why: "By the time you have bought, most of the fast signal is gone. The aim is an average over the targets of today and all later days, and today counts for only one eighth of it.",
      },
      caption: "The darker a strip, the more its day counts. Averaged with these weights, the slow targets give an **aim of 88**, the fast ones only **32**, though both ask for 100 today.",
    },
    { from: 0, to: 1, params: { view: "trade" }, caption: "Now the trades. The holdings climb slowly and meet their falling targets. **After that they lie above them**, the fast one clearly and the slow one by 2%, because getting out costs money too." },
    {
      from: 0,
      to: 1,
      params: { k: "2" },
      predict: { question: "Trading becomes cheap, and you close half of the gap each day. Which aim changes more?", options: ["The aim for the slow signal", "The aim for the fast signal", "Both by the same amount"], answer: 1, reveal: "The fast aim rises from 32 to 77, the slow one from 88 to 98. Speed matters most when trading is dear." },
      caption: "Now today counts for half of the average, and tomorrow for a quarter. Who can move quickly may believe a fast signal.",
    },
  ],
  time: { name: "Days ahead", text: (t) => `${int(t * AHEAD)} days` },
  world: ({ k }) => {
    const a = part(Number(k));
    const aims: Float64Array[] = [];
    const held: Float64Array[] = [];
    for (const { keep } of [SLOW, FAST]) {
      const sum = new Float64Array(AHEAD + 1);
      const h = new Float64Array(AHEAD + 1);
      for (let j = 0; j <= AHEAD; j++) {
        sum[j] = (j ? sum[j - 1] : 0) + 100 * a * (1 - a) ** j * keep ** j;
        h[j] = (1 - a) * (j ? h[j - 1] : 0) + a * 100 * aimShare(a, keep) * keep ** j;
      }
      aims.push(sum);
      held.push(h);
    }
    return { a, aims, held };
  },
  panels: ({ a, aims, held }, { view }) => {
    const days = range(0, AHEAD, AHEAD);
    const y = { min: 0, max: 105 };
    const x = { min: 0, max: AHEAD, label: "Days ahead", ticks: [0, 10, 20, 30, 40] };
    const target = (keep: number) => (d: number) => 100 * keep ** d;
    const n = (t: number) => Math.round(t * AHEAD);
    return [
      chart({
        id: "targets",
        label: "Expected target of each signal, and how much each day counts",
        height: 330,
        span: 6,
        scrub: true,
        x: { ...x, min: -0.5 },
        y: { ...y, label: "Expected target" },
        draw: (p, t, ink) => {
          for (let j = 0; j <= n(t); j++) if (t > 0) p.bars([j - 0.5], 1, [105], ink.ink3, { alpha: 0.62 * (1 - a) ** j, gap: 0.6 });
          p.curve(target(SLOW.keep), { color: ink.drift, width: 2.75, from: 0 });
          p.curve(target(FAST.keep), { color: ink.random, width: 2.75, from: 0 });
        },
        over: (p, t, ink) => {
          p.dot(n(t), target(SLOW.keep)(n(t)), ink.drift);
          p.dot(n(t), target(FAST.keep)(n(t)), ink.random);
        },
      }),
      chart({
        id: "result",
        label: view === "aim" ? "The aim, added up over the days ahead" : "Holdings and expected targets of the next forty days",
        height: 330,
        span: 6,
        scrub: true,
        x,
        y: { ...y, label: view === "aim" ? "Aim, added up so far" : "Holding" },
        draw: (p, t, ink) => {
          const count = n(t) + 1;
          const lines = view === "aim" ? aims : held;
          [SLOW, FAST].forEach(({ keep }, i) => {
            const color = i ? ink.random : ink.drift;
            if (view === "aim") {
              if (t > 0.55) p.rule("y", 100 * aimShare(a, keep), { color: ink.theory, width: 1.5, alpha: phase(t, 0.55, 0.8) });
            } else p.curve(target(keep), { color, width: 1.5, dash: [5, 4], alpha: 0.75 });
            p.line(days, lines[i], { color, width: 3, count });
          });
        },
        over: (p, t, ink) => {
          const lines = view === "aim" ? aims : held;
          if (t === 0) return;
          p.dot(n(t), lines[0][n(t)], ink.drift, 5);
          p.dot(n(t), lines[1][n(t)], ink.random, 5);
        },
      }),
    ];
  },
  readouts: ({ a, aims, held }, { view }, t) => {
    const j = Math.round(t * AHEAD);
    const lines = view === "aim" ? aims : held;
    return [
      { label: view === "aim" ? "Aim, slow signal, so far" : "Holding, slow signal", value: num(lines[0][j], 0), theory: view === "aim" ? num(100 * aimShare(a, SLOW.keep), 0) : undefined, ink: "drift" },
      { label: view === "aim" ? "Aim, fast signal, so far" : "Holding, fast signal", value: num(lines[1][j], 0), theory: view === "aim" ? num(100 * aimShare(a, FAST.keep), 0) : undefined, ink: "random" },
      { label: "Weight of the days so far", value: pct(1 - (1 - a) ** (j + 1), 0) },
    ];
  },
  legend: ({ view }) => [
    { mark: "line", ink: "drift", label: "Slow signal" },
    { mark: "line", ink: "random", label: "Fast signal" },
    { mark: "band", ink: "ink3", label: "How much a day counts" },
    ...(view === "aim" ? [{ mark: "dash" as const, ink: "theory" as const, label: "Exact aim" }] : []),
  ],
});

const YEARS = 8;
const LAST = 252 * YEARS;
const SHARES = 40;
const EVERY = 8;
const POINTS = LAST / EVERY;

type Lines = { gross: Float64Array; net: Float64Array; slopeGross: number; slopeNet: number };

/** Three rules with the same forecasts, before and after costs. */
const costsLeave = scene<{ costs: boolean; skill: boolean; seed: number }, Lines[]>({
  title: "What the costs leave",
  description:
    "Three trading rules use the same two made-up forecasts on forty unlinked shares for eight years. Left: their summed gains, each measured in its own usual moves of a year. After costs, the rule that goes all the way to the target each day falls out of the picture at once. The rule that closes one eighth of the gap to today's target keeps about a third of what it earned. The rule that aims ahead keeps more than four fifths. Right: the same sums as bars, before and after costs. With worthless forecasts, all rules lose their costs.",
  initial: { costs: true, skill: true, seed: 3 },
  seconds: 11,
  controls: [{ toggle: "costs", label: "Charge the costs" }, { toggle: "skill", label: "The forecasts are worth something" }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A fund adds two weak forecasts into one target for each of 40 shares. Each day it closes only one eighth of the gap to today's target. Of each 100 that it earns before costs, how many are left after costs?",
        min: 0,
        max: 100,
        start: 88,
        truth: 30,
        format: (v) => int(v),
        why: "Most of the trading chases the fast forecast, which changes its mind every few days. Small trades, made every day in all shares, eat more than two thirds of the gain.",
      },
      caption: "The orange rule follows today's target, the blue one aims ahead. They trade the *same* part of the gap and use the *same* forecasts. **Of each 100 earned, blue keeps 83 and orange 30.** The grey rule goes all the way every day and is gone within weeks.",
    },
    { from: 0, to: 1, params: { costs: false }, caption: "Without costs the order is reversed. Going all the way is best, and aiming ahead only gives gains away. **Which portfolio is best depends on what trading costs.**" },
    {
      from: 0,
      to: 1,
      params: { skill: false },
      predict: { question: "Now both forecasts are worthless, and nobody knows it. What does the careful blue rule earn?", options: ["About nothing", "A little less than nothing", "Still a small gain, because it trades with care"], answer: 1, reveal: "Before costs the average is zero. After costs it is minus the costs." },
      caption: "Careful trading makes the loss smaller. It does not turn a worthless forecast into a gain.",
    },
  ],
  time: { name: "Years", text: (t) => `year ${num(Math.max(0.1, t * YEARS), 1)}` },
  world: ({ costs, skill, seed }) => {
    const rng = createRng(seed);
    const a = part(K);
    const signals = [FAST, SLOW];
    const plans = [
      { a: 1, share: [1, 1] },
      { a, share: [1, 1] },
      { a, share: signals.map((s) => aimShare(a, s.keep)) },
    ];
    const sums = plans.map(() => ({ gross: new Float64Array(POINTS + 1), net: new Float64Array(POINTS + 1) }));
    const total = plans.map(() => [0, 0]);
    const f = signals.map(() => new Float64Array(SHARES));
    const held = plans.map(() => new Float64Array(SHARES));
    const shock = signals.map((s) => Math.sqrt(1 - s.keep ** 2));
    for (let s = 0; s < 2; s++) for (let i = 0; i < SHARES; i++) f[s][i] = rng.normal();
    for (let d = 1; d <= LAST; d++) {
      for (let i = 0; i < SHARES; i++) {
        const m = [signals[0].edge * f[0][i], signals[1].edge * f[1][i]];
        const r = (skill ? m[0] + m[1] : 0) + rng.normal();
        for (let q = 0; q < 3; q++) {
          const { a: x, share } = plans[q];
          const move = x * (share[0] * m[0] + share[1] * m[1] - held[q][i]);
          held[q][i] += move;
          total[q][0] += held[q][i] * r;
          total[q][1] += held[q][i] * r - (costs ? (K * move * move) / 2 : 0);
        }
        for (let s = 0; s < 2; s++) f[s][i] = signals[s].keep * f[s][i] + shock[s] * rng.normal();
      }
      if (d % EVERY === 0)
        for (let q = 0; q < 3; q++) {
          sums[q].gross[d / EVERY] = total[q][0];
          sums[q].net[d / EVERY] = total[q][1];
        }
    }
    return plans.map(({ a: x, share }, q) => {
      const exact = longRun(signals, share, x, K);
      const unit = Math.sqrt(252 * SHARES * exact.size);
      const gain = skill ? exact.gross : 0;
      return {
        gross: sums[q].gross.map((v) => v / unit),
        net: sums[q].net.map((v) => v / unit),
        slopeGross: yearly(gain, exact.size, SHARES),
        slopeNet: yearly(gain - (costs ? exact.cost : 0), exact.size, SHARES),
      };
    });
  },
  panels: (rules, { costs, skill }) => {
    const years = range(0, YEARS, POINTS);
    const top = skill ? (costs ? 21 : 32) : 8;
    const low = skill ? -6 : -20;
    return [
      chart({
        id: "gains",
        label: "Summed gains of the three rules",
        height: 340,
        span: 8,
        scrub: true,
        x: { min: 0, max: YEARS, label: "Years" },
        y: { min: low, max: top, label: costs ? "Gain after costs, usual yearly moves" : "Gain, usual yearly moves" },
        draw: (p, t, ink) => {
          const count = Math.round(t * POINTS) + 1;
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          [ink.ink3, ink.random, ink.drift].forEach((color, q) => {
            if (q) p.line([0, YEARS * t], [0, rules[q].slopeNet * YEARS * t], { color: ink.theory, width: 1.75, dash: [6, 4] });
            p.line(years, rules[q].net, { color, width: 2.5, count });
          });
        },
      }),
      chart({
        id: "bars",
        label: "Sums so far, before and after costs",
        height: 340,
        span: 4,
        x: { min: 0, max: 2, ticks: [0.5, 1.5], format: (v) => (v < 1 ? "today's target" : "aim ahead") },
        y: { min: low, max: top, label: "Before and after costs" },
        draw: (p, t, ink) => {
          const i = Math.round(t * POINTS);
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          [1, 2].forEach((q) => {
            const color = q === 1 ? ink.random : ink.drift;
            p.bars([q - 0.88], 0.36, [rules[q].gross[i]], color, { alpha: 0.35 });
            p.bars([q - 0.48], 0.36, [rules[q].net[i]], color);
          });
        },
      }),
    ];
  },
  readouts: (rules, { costs }, t) => {
    const i = Math.max(1, Math.round(t * POINTS));
    const year = (i / POINTS) * YEARS;
    return [
      { label: "Ratio so far, all the way", value: num(rules[0].net[i] / year, 1), theory: num(rules[0].slopeNet, 1) },
      { label: "Ratio so far, to today's target", value: num(rules[1].net[i] / year, 2), theory: num(rules[1].slopeNet, 2), ink: "random" },
      { label: costs ? "Ratio so far, aiming ahead" : "Ratio, aiming ahead", value: num(rules[2].net[i] / year, 2), theory: num(rules[2].slopeNet, 2), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "ink3", label: "All the way, every day" },
    { mark: "line", ink: "random", label: "One eighth of the gap to today's target" },
    { mark: "line", ink: "drift", label: "One eighth of the gap to the aim" },
    { mark: "dash", ink: "theory", label: "Exact average" },
  ],
});

export const scenes = { "close-part-of-the-gap": closeThePart, "aim-ahead": aimAhead, "what-costs-leave": costsLeave };
