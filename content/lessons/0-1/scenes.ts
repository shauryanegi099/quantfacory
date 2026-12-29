import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";

/** Up x, down x, again and again. */
const thereAndBack = scene<{ swing: number; days: number }, { price: Float64Array; simple: Float64Array; log: Float64Array; day: Float64Array }>({
  title: "Up 10%, down 10%",
  description: "Two charts of a price that rises by some percentage one day and falls by the same percentage the next. On the left the price sinks. On the right, the daily percentages added together return to zero every second day, while the added log returns sink with the price.",
  initial: { swing: 0.1, days: 100 },
  seconds: 9,
  controls: [
    { slider: "swing", label: "Size of each move", min: 0, max: 0.5, step: 0.01, text: (v) => pct(v, 0) },
    { slider: "days", label: "Days", min: 10, max: 200, step: 10 },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You invest 100. It rises 10% one day and falls 10% the next, for 100 days. What is left?",
        min: 0,
        max: 120,
        start: 100,
        truth: 60.5,
        format: (v) => num(v, v % 1 ? 1 : 0),
        why: "Each pair of days multiplies your money by 1.1 × 0.9 = 0.99. Fifty of those leave 60.5% of it.",
      },
      caption: "The rise is 10% of a smaller number than the fall. So every pair of days costs you 1%, and the losses compound.",
    },
    { from: 0, to: 1, caption: "Look on the right. Add up the daily percentages and you get **zero** after every pair, as if nothing happened. Add up the log returns and you get $-0.50$, and $e^{-0.50} = 0.605$. That is the truth." },
    {
      from: 0,
      to: 1,
      params: { swing: 0.5, days: 20 },
      predict: { question: "Now the moves are 50% up and 50% down. How much is left after 10 pairs, 20 days?", options: ["About 75", "About 30", "About 6"], answer: 2, reveal: "Each pair leaves 1.5 × 0.5 = 0.75 of the money, and 0.75 multiplied by itself ten times is 0.056." },
      caption: "Five times larger moves cost far more than five times as much. The cost of a pair is $x^2$, so it grows with the **square** of the move.",
    },
  ],
  time: { name: "Day", text: (t, _, { days }) => `day ${int(t * days)}` },
  world: ({ swing, days }) => {
    const day = range(0, days, days);
    const price = day.map((d) => 100 * (1 + swing) ** Math.ceil(d / 2) * (1 - swing) ** Math.floor(d / 2));
    return { day, price, simple: day.map((d) => (d % 2 ? swing : 0)), log: price.map((p) => Math.log(p / 100)) };
  },
  panels: ({ day, price, simple, log }, { swing, days }) => {
    const x = { min: 0, max: days, label: "Day" };
    const low = Math.min(-0.1, log[days] * 1.15);
    return [
      chart({
        id: "price",
        label: "Value of the investment, by day",
        height: 300,
        span: 6,
        scrub: true,
        x,
        y: { min: 0, max: Math.max(120, 105 * (1 + swing)), label: "Value of 100 invested" },
        reveal: true,
        still: (p, ink) => p.line(day, price, { color: ink.random, width: 2.25 }),
        draw: (p, t, ink) => p.rule("y", 100, { color: ink.ink3 }),
        over: (p, t, ink) => p.dot(day[Math.round(t * days)], price[Math.round(t * days)], ink.random),
      }),
      chart({
        id: "sums",
        label: "Running total of simple returns and of log returns, by day",
        height: 300,
        span: 6,
        scrub: true,
        x,
        y: { min: low, max: Math.max(0.2, swing * 1.2), label: "Returns added up so far" },
        reveal: true,
        still: (p, ink) => {
          p.line(day, simple, { color: ink.drift, width: 2 });
          p.line(day, log, { color: ink.theory, width: 2.25 });
        },
        over: (p, t, ink) => {
          const i = Math.round(t * days);
          p.dot(day[i], simple[i], ink.drift);
          p.dot(day[i], log[i], ink.theory);
        },
      }),
    ];
  },
  readouts: ({ price, simple, log }, { days }, t) => {
    const i = Math.round(t * days);
    return [
      { label: "Value now", value: num(price[i], 1), theory: num(100 * Math.exp(log[i]), 1), ink: "random" },
      { label: "Percentages added up", value: pct(simple[i], 0), ink: "drift" },
      { label: "Log returns added up", value: num(log[i], 3), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Value of the investment" },
    { mark: "line", ink: "drift", label: "Daily percentages, added" },
    { mark: "line", ink: "theory", label: "Log returns, added" },
  ],
});

const TIMES = ["1", "2", "4", "12", "52", "365", "8760"];
const NAMES: Record<string, string> = { "1": "Once a year", "2": "Twice a year", "4": "Every quarter", "12": "Every month", "52": "Every week", "365": "Every day", "8760": "Every hour" };

/** Interest paid more and more often. */
const compounding = scene<{ rate: number; times: string }, { n: number; end: number; limit: number }>({
  title: "Interest on interest",
  description: "A staircase shows money growing for a year with interest paid a number of times. A smooth curve shows interest paid at every instant. With more payments, the staircase climbs towards the curve and never passes it. Bars compare the value at the end of the year for each payment schedule.",
  initial: { rate: 1, times: "1" },
  seconds: 5,
  controls: [
    { choice: "times", label: "Interest is paid", options: TIMES.map((value) => ({ value, label: NAMES[value] })) },
    { slider: "rate", label: "Interest rate per year", min: 0.02, max: 1, step: 0.01, text: (v) => pct(v, 0) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      params: { times: "4" },
      guess: {
        question: "A strange bank pays 100% a year. Paid once, 1 becomes 2. If it pays at every instant instead, what does 1 become after a year?",
        min: 2,
        max: 20,
        step: 0.1,
        start: 8,
        truth: 2.7,
        format: (v) => num(v, 1),
        why: "Each payment earns interest too, but more payments also mean smaller ones. The two effects settle at e = 2.718.",
      },
      caption: "With four payments, each one is 25% of what you hold at that moment. The later payments are larger, because the earlier ones earn interest too.",
    },
    { from: 0, to: 1, params: { times: "12" }, caption: "Twelve payments. The steps are smaller and closer together, and the end value rises from 2.44 to 2.61." },
    { from: 0, to: 1, params: { times: "365" }, caption: "Daily payments already reach 2.715. The staircase cannot be told apart from the curve $e^{t}$, and paying more often adds almost nothing." },
    { from: 0, to: 1, params: { times: "12", rate: 0.18 }, caption: "A normal rate. At 18% a year paid monthly, 1 becomes 1.1956. The advert says 18%, and you pay **19.6%**." },
  ],
  time: { name: "Part of the year", text: (t) => `${int(t * 365)} days` },
  world: ({ rate, times }) => ({ n: Number(times), end: (1 + rate / Number(times)) ** Number(times), limit: Math.exp(rate) }),
  panels: ({ n, limit }, { rate, times }) => {
    const top = 1 + (limit - 1) * 1.12;
    const value = (x: number) => (1 + rate / n) ** Math.floor(x * n + 1e-9);
    const ends = TIMES.map((k) => (1 + rate / Number(k)) ** Number(k));
    return [
      chart({
        id: "growth",
        label: "Value of 1 during the year",
        height: 320,
        span: 7,
        scrub: true,
        x: { min: 0, max: 1, label: "Years", format: (v) => num(v, v % 1 ? 2 : 0) },
        y: { min: 1, max: top, label: "Value of 1", format: (v) => num(v, 2) },
        draw: (p, t, ink) => {
          p.curve((x) => Math.exp(rate * x), { color: ink.theory, width: 2, dash: [6, 4] });
          const steps = Math.min(n, 400);
          const xs: number[] = [];
          const ys: number[] = [];
          for (let k = 0; k <= steps; k++) {
            const x = k / steps;
            if (x > t) break;
            if (k) {
              xs.push(x);
              ys.push(ys[ys.length - 1]);
            }
            xs.push(x);
            ys.push(value(x));
          }
          xs.push(t);
          ys.push(value(t));
          p.line(xs, ys, { color: ink.drift, width: 2.5 });
        },
        over: (p, t, ink) => p.dot(t, value(t), ink.drift),
      }),
      chart({
        id: "ends",
        label: "Value at the end of the year for each number of payments",
        height: 320,
        span: 5,
        x: { min: 0, max: TIMES.length, ticks: TIMES.map((_, i) => i + 0.5), format: (v) => ["1", "2", "4", "12", "52", "365", "8,760"][Math.floor(v)], label: "Payments a year" },
        y: { min: 1, max: top, label: "After one year", format: (v) => num(v, 2) },
        draw: (p, _, ink) => {
          const at = TIMES.indexOf(times);
          p.bars(TIMES.map((_, i) => i + 0.15), 0.7, ends, ink.drift, { alpha: 0.35, base: 1 });
          p.bars([at + 0.15], 0.7, [ends[at]], ink.drift, { base: 1 });
          p.rule("y", limit, { color: ink.theory });
        },
        over: (p, _, ink) => p.note(`e${rate === 1 ? "" : `^${num(rate, 2)}`} = ${num(limit, 3)}`, 0, limit, { dx: 4, dy: -7, color: ink.theory }),
      }),
    ];
  },
  readouts: ({ n, end, limit }, { rate }, t) => [
    { label: "Value now", value: num((1 + rate / n) ** Math.floor(t * n + 1e-9), 4), theory: num(Math.exp(rate * t), 4), ink: "drift" },
    { label: "Value after one year", value: num(end, 4), theory: num(limit, 4), ink: "drift" },
    { label: "Rate you really pay", value: pct(end - 1, 2), theory: `${pct(limit - 1, 2)} at most`, ink: "theory" },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "Interest paid in steps" },
    { mark: "dash", ink: "theory", label: "Interest paid at every instant" },
  ],
});

const VIEWS = { far: { lo: -0.9, hi: 1.5 }, near: { lo: -0.05, hi: 0.05 } };

/** The two ways to count one move. */
const twoReturns = scene<{ view: string }, { lo: number; hi: number }>({
  title: "Two ways to count one move",
  description: "One curve shows the log return for every simple return, and a dashed straight line shows where the two would be equal. They touch at zero. For large moves the log return is always the smaller number. The second chart shows the gap between them beside half the squared return.",
  initial: { view: "far" },
  seconds: 7,
  controls: [
    {
      choice: "view",
      label: "Size of the moves",
      options: [
        { value: "far", label: "A year or a crash: −90% to +150%" },
        { value: "near", label: "A day: −5% to +5%" },
      ],
    },
  ],
  steps: [
    {
      from: 0.375,
      to: 1.9 / 2.4,
      guess: {
        question: "A share price doubles, so its simple return is +100%. What is its log return, in percent?",
        min: 0,
        max: 200,
        start: 100,
        truth: 69.3,
        format: (v) => `${num(v, v % 1 ? 1 : 0)}%`,
        why: "The log return is log(2) = 0.693. Doubling and halving are then the same distance, 0.693 up and 0.693 down.",
      },
      caption: "The simple return grows in a straight line. The log return bends away from it, and stands at 0.693 when the price has doubled.",
    },
    { from: 0.375, to: 0.02, caption: "Now the price falls. At −50% the log return is $-0.693$, exactly the opposite of doubling. Near −100% it runs off to minus infinity: no later gain can bring back a price of zero." },
    { from: 0, to: 1, params: { view: "near" }, caption: "One ordinary day. The two lines lie on top of each other. Even at 5% the gap is about 0.0012, and half the squared move, $R^2/2$, predicts it almost exactly." },
  ],
  time: { name: "Simple return", text: (t, { lo, hi }) => pct(lo + t * (hi - lo), 1) },
  world: ({ view }) => VIEWS[view as keyof typeof VIEWS],
  panels: ({ lo, hi }) => {
    const near = hi < 0.1;
    const digits = near ? 0 : 0;
    const x = { min: lo, max: hi, format: (v: number) => pct(v, digits) };
    return [
      chart({
        id: "curve",
        label: "Log return against simple return",
        height: 330,
        span: 7,
        scrub: true,
        x: { ...x, label: "Simple return" },
        y: near ? { min: -0.055, max: 0.055, label: "Log return", format: (v) => num(v, 2) } : { min: -2.4, max: 1.6, label: "Log return", format: (v) => num(v, 1) },
        draw: (p, t, ink) => {
          const r = lo + t * (hi - lo);
          p.rule("y", 0, { color: ink.line, dash: [] });
          p.curve((v) => v, { color: ink.drift, dash: [6, 4] });
          p.curve((v) => Math.log(1 + v), { color: ink.theory, width: 2.5 });
          p.line([r, r], [r, Math.log(1 + r)], { color: ink.random, width: 3 });
        },
        over: (p, t, ink) => {
          const r = lo + t * (hi - lo);
          p.dot(r, Math.log(1 + r), ink.theory);
          p.dot(r, r, ink.drift);
        },
      }),
      chart({
        id: "gap",
        label: "Gap between the simple and the log return",
        height: 330,
        span: 5,
        scrub: true,
        x: { ...x, label: "Simple return" },
        y: near ? { min: 0, max: 0.0014, label: "Gap", format: (v) => num(v, 4) } : { min: 0, max: 1.5, label: "Gap", format: (v) => num(v, 1) },
        margin: { left: near ? 56 : 46 },
        draw: (p, t, ink) => {
          const r = lo + t * (hi - lo);
          p.curve((v) => (v * v) / 2, { color: ink.theory, dash: [6, 4], width: 1.75 });
          p.curve((v) => v - Math.log(1 + v), { color: ink.random, width: 1.5, alpha: 0.4 });
          if (r > 0) p.curve((v) => v - Math.log(1 + v), { color: ink.random, width: 2.5, from: 0, to: r });
          else p.curve((v) => v - Math.log(1 + v), { color: ink.random, width: 2.5, from: r, to: 0 });
        },
        over: (p, t, ink) => {
          const r = lo + t * (hi - lo);
          const gap = r - Math.log(1 + r);
          if (gap <= p.ys.max) p.dot(r, gap, ink.random);
        },
      }),
    ];
  },
  readouts: ({ lo, hi }, { view }, t) => {
    const r = lo + t * (hi - lo);
    return [
      { label: "Simple return", value: pct(r, 1), ink: "drift" },
      { label: "Log return", value: num(Math.log(1 + r), 4), ink: "theory" },
      { label: "Gap", value: num(r - Math.log(1 + r), view === "near" ? 5 : 3), theory: `about ${num((r * r) / 2, view === "near" ? 5 : 3)}`, ink: "random" },
    ];
  },
  legend: [
    { mark: "dash", ink: "drift", label: "Simple return" },
    { mark: "line", ink: "theory", label: "Log return" },
    { mark: "line", ink: "random", label: "The gap between them" },
    { mark: "dash", ink: "theory", label: "Half the squared return" },
  ],
});

export const scenes = { "there-and-back": thereAndBack, compounding, "two-returns": twoReturns };
