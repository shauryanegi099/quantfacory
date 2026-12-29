import { chart, range, scene } from "@/lib/engine/scene";
import type { Painter } from "@/lib/engine/draw";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { KIOSK, typicalMiss, wildShare, yearRatio, type Column } from "./maths";

const DAYS = 60;
const NAMES: Record<Column, string> = { measured: "the day's temperature", forecast: "the evening forecast", yesterday: "today's temperature", none: "nothing" };
/** The order of events around the evening order. The distances are a sketch, not a scale. */
const CLOCK = [
  { id: "yesterday", at: 0.12, name: "today's temperature", short: "today" },
  { id: "forecast", at: 0.32, name: "forecast for tomorrow", short: "forecast" },
  { id: "measured", at: 0.66, name: "tomorrow's temperature", short: "tomorrow" },
  { id: "sales", at: 0.88, name: "tomorrow's sales", short: "sales" },
];
const SIX = 0.44;

function clock(p: Painter, column: string) {
  const { ctx, w, h, ink } = p;
  const left = 8;
  const right = w - 8;
  const x = (f: number) => left + f * (right - left);
  const y = h * 0.5;
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = ink.theory;
  ctx.fillRect(left, y - 16, x(SIX) - left, 32);
  ctx.fillStyle = ink.random;
  ctx.fillRect(x(SIX), y - 16, right - x(SIX), 32);
  ctx.globalAlpha = 1;
  ctx.fillStyle = ink.ink3;
  ctx.fillRect(left, y - 0.75, right - left, 1.5);
  ctx.fillStyle = ink.ink;
  ctx.fillRect(x(SIX) - 1.25, y - 24, 2.5, 46);
  ctx.textAlign = "center";
  ctx.font = `600 12.5px ${ink.font}`;
  ctx.fillText("18:00, the order goes out", x(SIX), y - 32);
  ctx.font = `500 12px ${ink.font}`;
  ctx.fillStyle = ink.ink2;
  if (w > 480) {
    ctx.textAlign = "left";
    ctx.fillText("known", left, y - 24);
    ctx.textAlign = "right";
    ctx.fillText("not known yet", right, y - 24);
    ctx.textAlign = "center";
  }
  for (const c of CLOCK) {
    const mine = c.id === column;
    ctx.beginPath();
    ctx.arc(x(c.at), y, mine ? 8 : 5, 0, 7);
    ctx.fillStyle = mine ? (c.at < SIX ? ink.theory : ink.random) : ink.ink3;
    ctx.fill();
    ctx.font = `${mine ? 600 : 500} 12px ${ink.font}`;
    if (!mine) ctx.fillStyle = ink.ink2;
    ctx.fillText(w > 480 ? c.name : c.short, x(c.at), y + 34);
  }
  ctx.restore();
}

/** Orders placed the evening before, from different columns of the file. */
const knownAtSix = scene<{ column: string; seed: number }, { sold: Float64Array; order: Float64Array; miss: Float64Array }>({
  title: "What the kiosk knows at six",
  description:
    "A time line shows the order of events. The order for tomorrow goes out at six in the evening. The forecast and today's temperature lie before that moment, tomorrow's temperature and tomorrow's sales after it. Below, sixty days pass: a line shows the order and dots show the sales. A second chart follows how far the orders typically miss. With the day's own temperature they miss by about 25 portions, with the forecast by about 44, with the temperature of the day before by about 50, and with the same order every day by about 65.",
  initial: { column: "forecast", seed: 6 },
  seconds: 10,
  controls: [
    {
      choice: "column",
      label: "The order is made from",
      options: [
        { value: "measured", label: "the day's own temperature" },
        { value: "forecast", label: "the forecast of the evening before" },
        { value: "yesterday", label: "the temperature of the day before" },
        { value: "none", label: "nothing: 300 portions every day" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "In the file, orders made from the day's own temperature miss the sales by 25 portions. The same order every day misses by 65. At six there is only a forecast, typically off by 3 degrees, while temperatures swing by 5. By how much do orders made from it miss?",
        min: 25,
        max: 65,
        start: 28,
        truth: 44,
        format: (v) => `${int(v)} portions`,
        why: "An error of 3 degrees is worth $12 \\times 3 = 36$ portions. Together with the 25 portions of other luck that makes $\\sqrt{36^2 + 25^2} = 44$. About half of the improvement in the file was never on offer.",
      },
      caption: "The blue line is the order, the dots are the sales. The forecast is known in time, so this result can be earned.",
    },
    { from: 0, to: 1, params: { column: "measured" }, caption: "A better fit, and a useless one. On the time line the column that it needs lies **to the right of the order**. The file does not mark this. All its columns stand in the same row." },
    {
      from: 0,
      to: 1,
      params: { column: "yesterday" },
      predict: { question: "What if there is no forecast, and the owner looks at today's thermometer to order for tomorrow?", options: ["Worthless, that is the wrong day", "Worse than the forecast, better than nothing", "As good as the forecast"], answer: 1, reveal: "Warm days follow warm days, so an old temperature still says something about the next one." },
      caption: "Orders from today's temperature miss by about 50. It is a weaker column than the day's own, but it is there at six. **A weak number in time beats a strong number that is late.**",
    },
  ],
  time: { name: "Days", text: (t) => `day ${int(Math.max(1, t * DAYS))}` },
  world: ({ column, seed }) => {
    const rng = createRng(seed);
    const { usual, perDegree, luck, heat, forecastError, keep } = KIOSK;
    const early = Math.sqrt(heat ** 2 * (1 - keep ** 2) - forecastError ** 2);
    let before = heat * rng.normal();
    const sold = new Float64Array(DAYS + 1);
    const order = new Float64Array(DAYS + 1);
    const miss = new Float64Array(DAYS + 1);
    let squares = 0;
    for (let d = 1; d <= DAYS; d++) {
      const forecast = keep * before + early * rng.normal();
      const heatNow = forecast + forecastError * rng.normal();
      sold[d] = usual + perDegree * heatNow + luck * rng.normal();
      order[d] = usual + perDegree * { measured: heatNow, forecast, yesterday: keep * before, none: 0 }[column as Column];
      squares += (sold[d] - order[d]) ** 2;
      miss[d] = Math.sqrt(squares / d);
      before = heatNow;
    }
    return { sold, order, miss };
  },
  panels: ({ sold, order, miss }, { column }) => {
    const day = range(0, DAYS, DAYS);
    const now = (t: number) => Math.max(1, Math.round(t * DAYS));
    return [
      { id: "clock", label: "Time line: what is known when the order goes out", height: 118, draw: (p) => clock(p, column) },
      chart({
        id: "orders",
        label: "Order and sales, day by day",
        height: 260,
        span: 7,
        scrub: true,
        x: { min: 0, max: DAYS, label: "Days" },
        y: { min: 100, max: 500, label: "Portions" },
        draw: (p, t, ink) => {
          const n = now(t);
          for (let d = 1; d <= n; d++) p.line([d, d], [order[d], sold[d]], { color: ink.random, width: 1.5, alpha: 0.55 });
          p.line(day.subarray(1), order.subarray(1), { color: ink.drift, width: 2.25, count: n });
          const { ctx } = p.p;
          ctx.fillStyle = ink.random;
          for (let d = 1; d <= n; d++) {
            ctx.beginPath();
            ctx.arc(p.x(d), p.y(sold[d]), 3, 0, 7);
            ctx.fill();
          }
        },
      }),
      chart({
        id: "miss",
        label: "Typical miss of the orders so far",
        height: 260,
        span: 5,
        scrub: true,
        x: { min: 0, max: DAYS, label: "Days" },
        y: { min: 0, max: 90, label: "Typical miss so far, portions" },
        draw: (p, t, ink) => {
          p.rule("y", typicalMiss(column as Column), { color: ink.theory, width: 2 });
          p.line(day.subarray(1), miss.subarray(1), { color: ink.random, width: 2.5, count: now(t) });
        },
        over: (p, t, ink) => p.dot(now(t), Math.min(miss[now(t)], 90), ink.random),
      }),
    ];
  },
  readouts: ({ sold, order, miss }, { column }, t) => {
    const n = Math.max(1, Math.round(t * DAYS));
    return [
      { label: "Order and sales today", value: `${int(order[n])} and ${int(sold[n])}` },
      { label: "Typical miss so far", value: num(miss[n], 0), theory: num(typicalMiss(column as Column), 0), ink: "random" },
      { label: "Made from", value: NAMES[column as Column], ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Order" },
    { mark: "dot", ink: "random", label: "Sales, and the miss" },
    { mark: "dash", ink: "theory", label: "Typical miss, exact" },
  ],
});

const BETS = 1000;
const SPELL = 20;
const POWER: Record<string, number> = { raw: 2, score: 1, sized: 0 };
const VERSION: Record<string, string> = { raw: "raw", score: "standardised", sized: "standardised and sized" };

/** One rule in three versions, and which days carry its risk. */
const sameBet = scene<{ rule: string; seed: number }, { wild: Uint8Array; gain: Float64Array; calmSum: Float64Array; allSum: Float64Array }>({
  title: "The same bet every day",
  description:
    "A thousand days, of which one hundred lie in five wild spells, shaded in the chart. Bars show the daily gain of one rule. In its raw version the bars are tiny on calm days and huge in the wild spells. A second chart adds up the squared gains: it is a staircase that climbs only in the wild spells. With a standardised signal the stairs become flatter, and when the position is also sized by the usual move, the sum climbs as an even slope.",
  initial: { rule: "raw", seed: 27 },
  seconds: 10,
  controls: [
    {
      choice: "rule",
      label: "The position is",
      options: [
        { value: "raw", label: "minus yesterday's move, in %" },
        { value: "score", label: "minus yesterday's move, in usual moves" },
        { value: "sized", label: "the same, divided by the usual move of today" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A rule holds minus yesterday's move, in percent. Nine days in ten are calm and move by 0.8%. One in ten is wild and moves by 3%, and wild days come in spells. What share of the rule's squared gains comes from the wild days?",
        min: 0,
        max: 100,
        start: 10,
        truth: 96,
        format: (v) => `${int(v)}%`,
        why: "On a wild day the position is 3.75 times larger *and* the return is 3.75 times larger. The gain is 14 times larger, and its square 198 times.",
      },
      caption: "Nearly nothing happens on calm days. The result of a thousand days is the result of **five short spells**, and so is every test you make with it.",
    },
    {
      from: 0,
      to: 1,
      params: { rule: "score" },
      predict: { question: "Now yesterday's move is counted in usual moves of its time, so a wild day no longer gives a larger position. What share of the swings do the wild days still carry?", options: ["About 10%", "About 60%", "Over 90%"], answer: 1, reveal: "The position no longer grows, but the return it is multiplied with still does." },
      caption: "The staircase is flatter. The signal now asks **how unusual** a move is, and that question means the same in both kinds of market.",
    },
    { from: 0, to: 1, params: { rule: "sized" }, caption: "Divide the position by the usual move as well. Now a bet risks the same amount on every day, wild days carry their 10%, and all thousand days count as evidence." },
  ],
  time: { name: "Days", text: (t) => `day ${int(Math.max(1, t * BETS))}` },
  world: ({ rule, seed }) => {
    const rng = createRng(seed);
    const wild = new Uint8Array(BETS + 1);
    for (let k = 0; k < 5; k++) {
      const start = k * 200 + 20 + Math.floor(rng.uniform() * 150);
      wild.fill(1, start, start + SPELL);
    }
    const gain = new Float64Array(BETS + 1);
    const calmSum = new Float64Array(BETS + 1);
    const allSum = new Float64Array(BETS + 1);
    let all = 0;
    let calm = 0;
    for (let d = 1; d <= BETS; d++) {
      const move = wild[d] ? 3 : 0.8;
      gain[d] = -rng.normal() * rng.normal() * move ** POWER[rule];
      all += gain[d] ** 2;
      if (!wild[d]) calm += gain[d] ** 2;
      allSum[d] = all;
      calmSum[d] = calm;
    }
    return { wild, gain, calmSum, allSum };
  },
  panels: ({ wild, gain, calmSum, allSum }, { rule }) => {
    const day = range(0, BETS, BETS);
    const top = { raw: 28, score: 10, sized: 5 }[rule] ?? 28;
    const total = allSum[BETS];
    const spells: number[] = [];
    for (let d = 1; d <= BETS; d++) if (wild[d] && !wild[d - 1]) spells.push(d);
    return [
      chart({
        id: "gains",
        label: "Gain of every day, with the wild spells shaded",
        height: 320,
        span: 6,
        scrub: true,
        reveal: true,
        x: { min: 0, max: BETS, label: "Days" },
        y: { min: -top, max: top, label: rule === "sized" ? "Gain of the day, in usual moves" : "Gain of the day, %", format: (v) => num(v, 0) },
        still: (p, ink) => {
          for (const s of spells) p.band([s, s + SPELL], [-top, -top], [top, top], ink.ink3, 0.22);
          p.bars(day, 1, gain, ink.random, { gap: 0 });
        },
        draw: (p, _, ink) => p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 }),
      }),
      chart({
        id: "share",
        label: "Squared gains added up: calm days, and wild days on top",
        height: 320,
        span: 6,
        scrub: true,
        reveal: true,
        x: { min: 0, max: BETS, label: "Days" },
        y: { min: 0, max: 1.04, label: "Squared gains so far, share of the total", format: (v) => pct(v, 0) },
        still: (p, ink) => {
          const calm = calmSum.map((v) => v / total);
          const all = allSum.map((v) => v / total);
          p.band(day, new Float64Array(BETS + 1), calm, ink.drift, 0.4);
          p.band(day, calm, all, ink.random, 0.4);
          p.line(day, calm, { color: ink.drift, width: 2 });
          p.line(day, all, { color: ink.random, width: 2.5 });
        },
        over: (p, t, ink) => {
          if (t > 0.97) p.note("wild days", BETS, (calmSum[BETS] + total) / 2 / total, { dx: -8, dy: 4, align: "right", color: ink.random });
        },
      }),
    ];
  },
  readouts: ({ calmSum, allSum }, { rule }, t) => {
    const n = Math.max(1, Math.round(t * BETS));
    return [
      { label: "Position", value: VERSION[rule] },
      { label: "Share from wild days so far", value: pct(1 - calmSum[n] / allSum[n], 0), theory: `${pct(wildShare(POWER[rule]), 0)} in the end`, ink: "random" },
      { label: "Share of wild days", value: "10%" },
    ];
  },
  legend: [
    { mark: "band", ink: "ink", label: "Wild spells" },
    { mark: "band", ink: "random", label: "Swings on wild days" },
    { mark: "band", ink: "drift", label: "Swings on calm days" },
  ],
});

const TEN = 2520;

/** A correlation that no eye can see, and what it adds up to. */
const cloud = scene<{ rho: number; shares: string; seed: number }, { z: Float32Array; next: Float32Array; sum: Float64Array }>({
  title: "A cloud with money in it",
  description:
    "On the left, one dot appears for each of 2,520 days: the signal of the evening against the return of the next day. The dots form a round cloud without any visible direction. On the right, the gains of holding the signal are added up over the same ten years. With a correlation of 0.03 the sum drifts upwards inside a wide band. With 25 unlinked shares it climbs almost in a straight line, although each single cloud looks as empty as before.",
  initial: { rho: 0.03, shares: "1", seed: 12 },
  seconds: 10,
  controls: [
    { slider: "rho", label: "Correlation with the next return", min: 0, max: 0.1, step: 0.01, text: (v) => num(v, 2) },
    {
      choice: "shares",
      label: "The rule is used on",
      options: [
        { value: "1", label: "one share" },
        { value: "25", label: "25 unlinked shares" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.12,
      guess: {
        question: "A standardised signal has a correlation of 0.03 with the return of the next day. It explains less than a thousandth of the variance. You hold the signal every day. What is the yearly Sharpe ratio?",
        min: 0,
        max: 2,
        step: 0.01,
        start: 0.03,
        truth: 0.48,
        format: (v) => num(v, 2),
        why: "One day has a ratio of about 0.03. A year has 252 days. The average grows with their number and the luck only with its root, so the ratio of a year is $0.03 \\times \\sqrt{252}$.",
      },
      caption: "Look for the direction in the cloud. There is one, and nobody can see it: the blue line rises by 0.03 for each unit of the signal.",
    },
    { from: 0.12, to: 1, caption: "Ten years. The gains drift along the exact line, and luck still moves them by 50% to either side. **The average gain is only 1.5 standard errors from zero.** One share cannot prove this signal." },
    {
      from: 0,
      to: 1,
      params: { rho: 0 },
      predict: { question: "Now the signal is worthless. How often does it end ten years above what the useful signal earns on average?", options: ["About 1 time in 1,000", "About 1 time in 15", "About 1 time in 3"], answer: 1, reveal: "The useful one earns 76% on average, and luck has a standard deviation of 50%. That is 1.5 standard deviations." },
      caption: "The same days, without the link. The cloud on the left looks just like the one before. **You cannot judge a signal by looking at the dots.**",
    },
    { from: 0, to: 1, params: { shares: "25" }, caption: "The first signal again, now on 25 shares that have nothing to do with each other. The gain is the average over them. The luck is five times smaller, and the ratio five times larger: 2.4. **More independent bets, not a better cloud.**" },
  ],
  time: { name: "Days", text: (t) => `day ${int(Math.max(2, t * TEN))}` },
  world: ({ rho, shares, seed }) => {
    const rng = createRng(seed);
    const count = Number(shares);
    const z = new Float32Array(TEN + 1);
    const next = new Float32Array(TEN + 1);
    const sum = new Float64Array(TEN + 1);
    const rest = Math.sqrt(1 - rho * rho);
    for (let d = 1; d <= TEN; d++) {
      let g = 0;
      for (let k = 0; k < count; k++) {
        const s = rng.normal();
        const r = rho * s + rest * rng.normal();
        if (!k) {
          z[d] = s;
          next[d] = r;
        }
        g += (s * r) / count;
      }
      sum[d] = sum[d - 1] + g;
    }
    return { z, next, sum };
  },
  panels: ({ z, next, sum }, { rho, shares }) => {
    const day = range(0, TEN, TEN);
    const few = range(0, TEN, 60);
    const spread = Math.sqrt((1 + rho * rho) / Number(shares));
    const now = (t: number) => Math.max(2, Math.round(t * TEN));
    return [
      chart({
        id: "cloud",
        label: "Signal of the evening against the return of the next day, one share",
        height: 330,
        span: 5,
        x: { min: -3.6, max: 3.6, label: "Signal, in usual moves" },
        y: { min: -3.6, max: 3.6, label: "Return of the next day, %" },
        draw: (p, t, ink) => {
          const { ctx } = p.p;
          ctx.save();
          ctx.fillStyle = ink.random;
          ctx.globalAlpha = 0.5;
          const n = now(t);
          for (let d = 1; d <= n; d++) ctx.fillRect(p.x(z[d]) - 1.1, p.y(next[d]) - 1.1, 2.2, 2.2);
          ctx.restore();
          p.curve((v) => rho * v, { color: ink.drift, width: 2.5 });
        },
      }),
      chart({
        id: "sum",
        label: "Gains of holding the signal, added up",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: TEN, ticks: [0, 504, 1008, 1512, 2016, 2520], format: (v) => num(v / 252, 0), label: "Years" },
        y: { min: -120, max: 260, label: "Summed gains for one unit, %" },
        draw: (p, t, ink) => {
          p.band(few, few.map((d) => rho * d - 1.96 * spread * Math.sqrt(d)), few.map((d) => rho * d + 1.96 * spread * Math.sqrt(d)), ink.theory, 0.13);
          p.line([0, TEN], [0, rho * TEN], { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(day, sum, { color: ink.random, width: 2.25, count: now(t) + 1 });
        },
        over: (p, t, ink) => p.dot(now(t), sum[now(t)], ink.random),
      }),
    ];
  },
  readouts: ({ sum }, { rho, shares }, t) => {
    const n = Math.max(2, Math.round(t * TEN));
    return [
      { label: "Summed gains", value: `${num(sum[n], 0)}%`, theory: `${num(rho * n, 0)}%`, ink: "random" },
      { label: "Sharpe ratio of a year, exact", value: num(yearRatio(rho, Number(shares)), 2), ink: "theory" },
      { label: "Average, in standard errors", value: num((rho * Math.sqrt(n * Number(shares))) / Math.sqrt(1 + rho * rho), 1), ink: "theory" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "One day, and the summed gains" },
    { mark: "line", ink: "drift", label: "The link in the cloud" },
    { mark: "dash", ink: "theory", label: "Average gain, exact" },
    { mark: "band", ink: "theory", label: "95 of 100 records" },
  ],
});

export const scenes = { "known-at-six": knownAtSix, "same-bet-every-day": sameBet, "a-cloud-with-money": cloud };
