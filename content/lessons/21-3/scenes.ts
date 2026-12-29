import type { Painter } from "@/lib/engine/draw";
import { chart, phase, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { best, FEES, FILLS, FIRMS, type How, join, type Joined, type Market, market, type Month, MONTHS, PICKED, quoteFor, reports, type Rule, SECONDS } from "./maths";

/** The title of a panel that has no axes, in the same place as the title of a chart. */
function heading({ ctx, ink }: Painter, text: string, x = 2, y = 13, color = ink.ink2, align: CanvasTextAlign = "left", weight = 500) {
  ctx.globalAlpha = 1;
  ctx.font = `${weight} 12px ${ink.font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, x, y);
}

/** Two small tables, and the table that a join makes of them. */
const rowsThatMultiply = scene<{ how: string }, Joined[]>({
  title: "Rows that multiply",
  description:
    "On the left stand four orders with their fees, in the middle six fills with the number of the order they belong to. Lines connect the rows that match. On the right, the joined table grows row by row, and the fees are added up. An order with three fills appears three times, and its fee is counted three times. The four fees add up to 100, but the joined table says 170. If rows without a match are kept, it says 195. If the fills are grouped first, each order appears once and the sum is right.",
  initial: { how: "inner" },
  seconds: 8,
  controls: [
    {
      choice: "how",
      label: "The query",
      options: [
        { value: "inner", label: "JOIN" },
        { value: "left", label: "LEFT JOIN" },
        { value: "grouped", label: "group first, then LEFT JOIN" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Four orders cost fees of 20, 15, 40 and 25, together 100. They were filled in one, two, three and zero parts. A query joins the orders with their fills and adds up the column of fees. What does it report?",
        min: 0,
        max: 250,
        start: 100,
        truth: 170,
        format: int,
        why: "Order 2 appears twice and order 3 three times, each time with its full fee. Order 4 has no fill and is gone. That is $20 + 2 \\times 15 + 3 \\times 40 = 170$.",
      },
      caption: "Nothing here is an error for the database. It returned **every pair of rows that match**, as it was asked to.",
    },
    {
      from: 0.6,
      to: 1,
      params: { how: "left" },
      predict: {
        question: "A LEFT JOIN keeps every order, also the one without a fill. What is the sum of the fees now?",
        options: ["100, because no order is lost", "170 as before", "195"],
        answer: 2,
        reveal: "Order 4 comes back with its 25. The other two still appear too often.",
      },
      caption: "LEFT JOIN repairs the **missing** row. It does nothing about the ones that came twice.",
    },
    { from: 0, to: 1, params: { how: "grouped" }, caption: "First one row for each order in the table of fills, then the join. Now each fee appears once, and the sum is **100**." },
  ],
  time: { name: "Joined", text: (t, rows) => `${Math.round(t * rows.length)} of ${rows.length} rows` },
  world: ({ how }) => join(how as How),
  panels: (rows, { how }) => [
    {
      id: "tables",
      label: "Orders, fills and the joined table",
      height: 320,
      span: 8,
      draw: (p: Painter, t: number) => {
        const { ctx, w, ink } = p;
        const k = Math.round(t * rows.length);
        const now = k ? rows[k - 1] : null;
        const [xo, xf, xj] = [2, w * 0.3, w * 0.62];
        const [wo, wf, wj] = [w * 0.2, w * 0.2, w - 2 - w * 0.62];
        const small = w < 480;
        const [top, row] = [44, 36];
        heading(p, "Orders", xo, 13, ink.ink, "left", 600);
        heading(p, how === "grouped" ? "Fills, grouped" : "Fills", xf, 13, ink.ink, "left", 600);
        heading(p, "After the join", xj, 13, ink.ink, "left", 600);
        const cells = (x: number, y: number, wide: number, a: string, b: string, hot: string | null, faded = false) => {
          ctx.globalAlpha = faded ? 0.35 : 1;
          ctx.fillStyle = ink.wash;
          ctx.fillRect(x, y, wide, row - 8);
          if (hot) {
            ctx.globalAlpha = 0.28;
            ctx.fillStyle = hot;
            ctx.fillRect(x, y, wide, row - 8);
          }
          heading(p, a, x + 7, y + 18, ink.ink);
          if (b) heading(p, b, x + wide - 7, y + 18, ink.ink, "right");
          ctx.globalAlpha = 1;
        };
        heading(p, small ? "no." : "number", xo + 7, 34, ink.ink3);
        heading(p, "fee", xo + wo - 7, 34, ink.ink3, "right");
        heading(p, how === "grouped" ? (small ? "no." : "order") : small ? "no." : "of order", xf + 7, 34, ink.ink3);
        if (how === "grouped" && !small) heading(p, "parts", xf + wf - 7, 34, ink.ink3, "right");
        heading(p, "order", xj + 7, 34, ink.ink3);
        heading(p, "fee", xj + wj - 7, 34, ink.ink3, "right");
        const groups = [...new Set(FILLS)];
        const fillRow = (f: number) => (how === "grouped" ? groups.indexOf(FILLS[f]) : f);
        rows.slice(0, k).forEach((r) => {
          if (r.fill < 0) return;
          ctx.globalAlpha = r === now ? 1 : 0.35;
          ctx.strokeStyle = r === now ? ink.random : ink.ink3;
          ctx.lineWidth = r === now ? 2.5 : 1.5;
          ctx.beginPath();
          ctx.moveTo(xo + wo, top + r.order * row + (row - 8) / 2);
          ctx.lineTo(xf, top + fillRow(r.fill) * row + (row - 8) / 2);
          ctx.stroke();
        });
        ctx.globalAlpha = 1;
        FEES.forEach((fee, i) => cells(xo, top + i * row, wo, `${i + 1}`, `${fee}`, now?.order === i ? ink.random : null));
        if (how === "grouped") groups.forEach((o, i) => cells(xf, top + i * row, wf, `${o}`, small ? "" : `${FILLS.filter((x) => x === o).length}`, now && now.fill >= 0 && fillRow(now.fill) === i ? ink.random : null));
        else FILLS.forEach((o, i) => cells(xf, top + i * row, wf, `${o}`, "", now?.fill === i ? ink.random : null));
        const seen = new Set<number>();
        rows.slice(0, k).forEach((r, i) => {
          const again = seen.has(r.order);
          seen.add(r.order);
          cells(xj, top + i * row, wj, `${r.order + 1}${r.fill < 0 ? (small ? "" : "  no fill") : ""}`, `${r.fee}`, again ? ink.random : ink.drift);
        });
      },
    },
    chart({
      id: "sum",
      label: "Sum of the fees so far",
      height: 320,
      span: 4,
      x: { min: 0, max: 7.5, ticks: [0, 2, 4, 6], label: "Joined rows" },
      y: { min: 0, max: 210, ticks: [0, 50, 100, 150, 200], label: "Sum of the fees" },
      draw: (p, t, ink) => {
        const k = Math.round(t * rows.length);
        const seen = new Set<number>();
        let base = 0;
        rows.slice(0, k).forEach((r, i) => {
          const again = seen.has(r.order);
          seen.add(r.order);
          p.bars([i + 0.5], 1, [base], ink.ink3, { alpha: 0.25 });
          p.bars([i + 0.5], 1, [base + r.fee], again ? ink.random : ink.drift, { base });
          base += r.fee;
        });
        p.rule("y", 100, { color: ink.theory, dash: [6, 4] });
      },
    }),
  ],
  readouts: (rows, _, t) => {
    const some = rows.slice(0, Math.round(t * rows.length));
    return [
      { label: "Rows so far", value: int(some.length) },
      { label: "Sum of the fees", value: int(some.reduce((a, r) => a + r.fee, 0)), theory: "100", ink: "random" },
      { label: "Orders seen", value: `${new Set(some.map((r) => r.order)).size} of 4`, ink: "drift" },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "First time that the order appears" },
    { mark: "bar", ink: "random", label: "The same order again" },
    { mark: "dash", ink: "theory", label: "True sum" },
  ],
});

/** Trades and quotes on one line of time, and three ways to bring them together. */
const lastKnownQuote = scene<{ rule: string; seed: number }, { m: Market; used: number[]; cost: number[] }>({
  title: "The last quote that was known",
  description:
    "Quotes come in at irregular times, and their middle is drawn as a staircase. Twelve purchases are dots, five cents above the middle that stood before each of them. After a purchase the next quote is three cents higher. A query joins each trade with one quote, drawn as a line between them. With the last quote before the trade, the measured cost is five cents. With the first quote after it, the cost seems to be two cents. With the quote that is nearest in time, the result lies in between.",
  initial: { rule: "before", seed: 1 },
  seconds: 10,
  controls: [
    {
      choice: "rule",
      label: "Each trade is joined with",
      options: [
        { value: "before", label: "the last quote before it" },
        { value: "after", label: "the first quote after it" },
        { value: "nearest", label: "the nearest quote" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      params: { rule: "after" },
      guess: {
        question: "Each purchase costs 5 cents more than the middle that stood just before it. The next quote after a purchase is 3 cents higher. A query compares every trade with the first quote after it. What cost does it report, in cents?",
        min: 0,
        max: 8,
        start: 5,
        truth: 2,
        format: (v) => num(v, 1),
        why: "The quote after the trade has already moved towards the buyer. So $5 - 3 = 2$ cents are left. The trades look cheap because they moved the price.",
      },
      caption: "Every orange line leads into the **future** of its trade. The report is wrong by more than half, and 2 cents look quite possible.",
    },
    { from: 0, to: 1, caption: "Now each trade is joined with the last quote that was known. All twelve lines lead to the left, and the cost is **5 cents**." },
    {
      from: 0,
      to: 1,
      params: { rule: "nearest" },
      predict: {
        question: "The nearest quote in time, before or after: it sounds fair. What cost does it report?",
        options: ["5 cents", "Between 2 and 5 cents", "2 cents"],
        answer: 1,
        reveal: "Some of the nearest quotes lie in the future, and those report 2 cents. The others report 5.",
      },
      caption: "A mixture of right and wrong. The share of the wrong ones depends on how fast quotes come in, so the error **changes from day to day**.",
    },
  ],
  time: { name: "Clock", text: (t) => `${num(t * SECONDS, 1)} s` },
  world: ({ rule, seed }) => {
    const m = market(seed);
    const used = m.trades.map((x) => quoteFor(m, x.at, rule as Rule));
    return { m, used, cost: m.trades.map((x, i) => x.price - m.mid[used[i]]) };
  },
  panels: ({ m, used, cost }) => {
    const low = Math.floor(Math.min(...m.mid) - 1);
    const high = Math.ceil(Math.max(...m.trades.map((x) => x.price)) + 1);
    const known = (i: number, now: number) => Math.max(m.trades[i].at, m.at[used[i]]) <= now;
    return [
      chart({
        id: "clock",
        label: "Quotes and trades on one line of time",
        height: 320,
        span: 7,
        scrub: true,
        x: { min: 0, max: SECONDS, ticks: [0, 15, 30, 45, 60], label: "Seconds" },
        y: { min: low, max: high, label: "Cents above the start" },
        draw: (p, t, ink) => {
          const now = t * SECONDS;
          const xs: number[] = [];
          const ys: number[] = [];
          m.at.forEach((a, i) => {
            if (a > now) return;
            if (i) {
              xs.push(a);
              ys.push(m.mid[i - 1]);
            }
            xs.push(a);
            ys.push(m.mid[i]);
          });
          xs.push(now);
          ys.push(ys[ys.length - 1]);
          p.line(xs, ys, { color: ink.drift, width: 2.25 });
          m.trades.forEach((x, i) => {
            if (!known(i, now)) return;
            const q = used[i];
            p.line([x.at, m.at[q]], [x.price, m.mid[q]], { color: m.at[q] > x.at ? ink.random : ink.theory, width: 2 });
          });
        },
        over: (p, t, ink) => {
          const now = t * SECONDS;
          m.trades.forEach((x, i) => {
            if (x.at > now) return;
            p.dot(x.at, x.price, ink.ink, 4.5);
            if (known(i, now)) p.dot(m.at[used[i]], m.mid[used[i]], m.at[used[i]] > x.at ? ink.random : ink.theory, 3);
          });
        },
      }),
      chart({
        id: "cost",
        label: "Average cost that the query reports",
        height: 320,
        span: 5,
        x: { min: 0, max: 12.5, ticks: [0, 3, 6, 9, 12], label: "Trades so far" },
        y: { min: 0, max: 8, ticks: [0, 2, 4, 6, 8], label: "Average cost, cents" },
        draw: (p, t, ink) => {
          const now = t * SECONDS;
          const xs: number[] = [];
          const ys: number[] = [];
          let sum = 0;
          cost.forEach((c, i) => {
            if (!known(i, now)) return;
            sum += c;
            xs.push(xs.length + 1);
            ys.push(sum / xs.length);
          });
          if (t > 0.02) p.rule("y", 5, { color: ink.theory, dash: [6, 4] });
          p.line(xs, ys, { color: ink.random, width: 2.75 });
          if (xs.length) p.dot(xs[xs.length - 1], ys[ys.length - 1], ink.random);
        },
      }),
    ];
  },
  readouts: ({ m, used, cost }, _, t) => {
    const now = t * SECONDS;
    const done = m.trades.map((_, i) => i).filter((i) => Math.max(m.trades[i].at, m.at[used[i]]) <= now);
    return [
      { label: "Trades joined", value: int(done.length) },
      { label: "Joined with the future", value: int(done.filter((i) => m.at[used[i]] > m.trades[i].at).length), ink: "random" },
      { label: "Reported cost", value: done.length ? `${num(done.reduce((a, i) => a + cost[i], 0) / done.length, 1)} cents` : "not yet", theory: done.length ? "5.0" : undefined, ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Middle of the quotes" },
    { mark: "dot", ink: "ink", label: "Purchase" },
    { mark: "line", ink: "theory", label: "Joined with the past" },
    { mark: "line", ink: "random", label: "Joined with the future" },
  ],
});

const PAUSE = 0.999;

/** Reports that are corrected later, and a strategy that is tested on the corrected ones. */
const whatWasKnown = scene<{ table: string; seed: number }, { months: Month[]; picks: number[][]; gains: Float64Array }>({
  title: "What the table knew that day",
  description:
    "Each month, sixty firms report their growth, and later the reports are corrected. On the left, each firm of the month is a dot, with the first report to the right and the corrected number upwards. A strategy buys the fifteen highest. If it reads the first reports, it earns nothing on average, because the price already contains them. If the backtest reads the corrected numbers, it buys what will be corrected upwards, and seems to earn 1.9 percent a month. On the right, the gains of sixty months are added up.",
  initial: { table: "final", seed: 1 },
  seconds: 11,
  controls: [
    {
      choice: "table",
      label: "The backtest reads",
      options: [
        { value: "final", label: "the corrected numbers" },
        { value: "first", label: "what was known that day" },
        { value: "late", label: "the corrections, once they are out" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Every month a strategy buys the 15 firms with the highest reported growth. Everybody knows the reports, so there is nothing to earn. But the database has replaced each report by its later correction. What average gain per month does the backtest show, in percent?",
        min: -1,
        max: 4,
        start: 0,
        truth: 1.9,
        format: (v) => `${num(v, 1)}%`,
        why: "The highest corrected numbers belong to firms whose reports will be corrected **upwards**. The price rises when that happens. The backtest buys them before anybody could know.",
      },
      caption: "The line climbs evenly for five years. No real strategy does that, and no line of the query is a syntax error.",
    },
    { from: 0, to: 1, params: { table: "first" }, caption: "The same firms, the same prices, the same query. Only the table is the one of **that day**. The gain is gone." },
    {
      from: 0,
      to: 1,
      params: { table: "late" },
      predict: {
        question: "Now the strategy is patient. It waits until the corrections are published, and only then buys the 15 firms with the highest corrected numbers. What does it earn?",
        options: ["1.9% a month again", "Nothing on average", "It loses 1.9% a month"],
        answer: 1,
        reveal: "The price moved when the correction came out. Whoever reads it afterwards comes too late.",
      },
      caption: "The same 15 firms as in the first run, bought a month later. **The date on which a number became known** decides whether anybody could earn with it.",
    },
  ],
  time: { name: "Month", text: (t) => `${Math.min(Math.floor(t * MONTHS * PAUSE) + 1, MONTHS)} of ${MONTHS}` },
  world: ({ table, seed }) => {
    const months = reports(seed);
    const picks = months.map((m) => best(table === "first" ? m.first : m.final));
    return { months, picks, gains: Float64Array.from(months, (m, i) => picks[i].reduce((a, f) => a + (table === "late" ? m.after : m.gain)[f], 0) / PICKED) };
  },
  panels: ({ months, picks, gains }, { table }) => {
    const xs = Float64Array.from({ length: MONTHS + 1 }, (_, i) => i);
    const total = new Float64Array(MONTHS + 1);
    gains.forEach((g, i) => (total[i + 1] = total[i] + g));
    return [
      chart({
        id: "firms",
        label: "The firms of one month: first report and corrected number",
        height: 330,
        span: 6,
        x: { min: -14, max: 14, ticks: [-10, 0, 10], label: "First report, %" },
        y: { min: -10, max: 10, ticks: [-10, -5, 0, 5, 10], label: "Corrected number, %" },
        draw: (p, t, ink) => {
          const month = Math.min(Math.floor(t * MONTHS * PAUSE), MONTHS - 1);
          const { first, final } = months[month];
          const chosen = new Set(picks[month]);
          p.line([-10, 10], [-10, 10], { color: ink.ink3, width: 1.25, dash: [3, 4] });
          const edge = picks[month][PICKED - 1];
          if (table !== "first") p.rule("y", final[edge] - 0.05, { color: table === "final" ? ink.random : ink.drift, dash: [6, 4] });
          else p.rule("x", first[edge] - 0.05, { color: ink.drift, dash: [6, 4] });
          for (let i = 0; i < FIRMS; i++) p.dot(first[i], final[i], chosen.has(i) ? (table === "final" ? ink.random : ink.drift) : ink.ink3, chosen.has(i) ? 4.5 : 3);
        },
      }),
      chart({
        id: "gains",
        label: "Gains of the strategy, added up",
        height: 330,
        span: 6,
        scrub: true,
        x: { min: 0, max: MONTHS, ticks: [0, 12, 24, 36, 48, 60], label: "Months" },
        y: { min: -40, max: 140, ticks: [-40, 0, 40, 80, 120], label: "Sum of the gains, %" },
        draw: (p, t, ink) => {
          if (t > 0) p.rule("y", 0, { color: ink.theory, dash: [6, 4] });
          p.line(xs, total, { color: table === "final" ? ink.random : ink.drift, width: 2.75, count: Math.round(t * MONTHS) + 1 });
        },
        over: (p, t, ink) => {
          const n = Math.round(t * MONTHS);
          p.dot(n, total[n], table === "final" ? ink.random : ink.drift);
          if (phase(t, 0.1, 0.2) > 0) p.note("what can be earned", 59, -11, { align: "right", color: ink.theory });
        },
      }),
    ];
  },
  readouts: ({ gains }, _, t) => {
    const n = Math.round(t * MONTHS);
    const sum = gains.slice(0, n).reduce((a, b) => a + b, 0);
    const mean = n ? sum / n : 0;
    return [
      { label: "Months", value: int(n) },
      { label: "Average gain", value: n ? `${num(mean, 2)}%` : "not yet", theory: n ? "0" : undefined, ink: "random" },
      { label: "Months with a gain", value: n ? `${int((100 * gains.slice(0, n).filter((g) => g > 0).length) / n)}%` : "not yet" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Bought, with corrected numbers" },
    { mark: "dot", ink: "drift", label: "Bought, with numbers of the day" },
    { mark: "dash", ink: "theory", label: "True gain" },
  ],
});

export const scenes = { "rows-that-multiply": rowsThatMultiply, "last-known-quote": lastKnownQuote, "what-was-known": whatWasKnown };
