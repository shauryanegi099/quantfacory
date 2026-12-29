import { chart, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { bondPrice, parCoupon, payments, START, wander, worst, worth, type Kind, type Payment, type Wander } from "./maths";

/** Payments travel back to today and shrink on the way. */
const backToToday = scene<{ kind: string; years: number; rate: number }, { list: Payment[]; end: number; plain: number; today: number }>({
  title: "Bring the money back to today",
  description: "Payments stand as bars on a time line, each at its date. All of them slide to the left towards today, and the further a bar has to travel, the more it shrinks. Those that arrive are stacked on a tower beside the time line. The tower is the value today. A dashed line shows what the payments would add up to without shrinking.",
  initial: { kind: "one", years: 30, rate: 0.07 },
  seconds: 7,
  controls: [
    {
      choice: "kind",
      label: "What is promised",
      options: [
        { value: "one", label: "1,000, once" },
        { value: "rent", label: "1,000 a month for a year" },
        { value: "bond", label: "5 a year, and 100 at the end" },
      ],
    },
    { slider: "years", label: "Years", min: 1, max: 30, when: (p) => p.kind !== "rent" },
    { slider: "rate", label: "Interest rate per year", min: 0, max: 0.18, step: 0.005, text: (v) => pct(v, 1) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Somebody will certainly pay you 1,000 in 30 years. Savings earn 7% a year. What is the promise worth today?",
        min: 0,
        max: 1000,
        start: 500,
        truth: 122,
        format: int,
        why: "122 put into savings today grows to 1,000 in 30 years, because $122.46 \\times e^{0.07\\times30} = 1{,}000$. So nobody needs to pay more for the promise.",
      },
      caption: "The bar shrinks a little for every year it travels. After 30 years at 7%, less than an eighth is left.",
    },
    { from: 0, to: 1, params: { rate: 0.03 }, caption: "The same promise when savings earn 3%. It is worth 407, more than three times as much. **Nothing about the payment has changed, only the rate.**" },
    {
      from: 0,
      to: 1,
      params: { kind: "rent", rate: 0.18 },
      predict: { question: "A year of rent, 1,000 a month. You owe money on a credit card at 18%. What are the twelve payments worth to you today?", options: ["12,000", "About 11,800", "About 11,100"], answer: 2, reveal: "Money that stays with you for a few months saves you 18% a year on the card." },
      caption: "The first payment is due now and keeps its full value. The last one is eleven months away and shrinks to 848. Together they are worth 11,065.",
    },
    { from: 0, to: 1, params: { kind: "bond", years: 10, rate: 0.04 }, caption: "A bond is a bundle of payments: 5 every year, and 100 with the last one. They add up to 150. At 4%, the tower stops at 107.42. **That is the price of the bond.**" },
  ],
  time: { name: "Way back to today", text: (t, { end }, { kind }) => (kind === "rent" ? `${num(12 * end * t, 1)} months back` : `${num(end * t, 1)} years back`) },
  world: ({ kind, years, rate }) => {
    const list = payments(kind as Kind, years);
    return { list, end: Math.max(list[list.length - 1].time, 1), plain: list.reduce((s, p) => s + p.amount, 0), today: worth(list, rate) };
  },
  panels: ({ list, end, plain }, { rate, kind }) => {
    const tall = Math.max(...list.map((p) => p.amount));
    const months = kind === "rent";
    return [
      chart({
        id: "line",
        label: "Payments on a time line, sliding back to today",
        height: 320,
        span: 8,
        x: { min: -0.05 * end, max: 1.05 * end, ticks: months ? [0, 0.25, 0.5, 0.75, 1] : undefined, format: (v) => (v === 0 ? "today" : months ? int(12 * v) : int(v)), label: months ? "Months from today" : "Years from today" },
        y: { min: 0, max: 1.12 * tall, label: "Size of the payment", format: int },
        draw: (p, t, ink) => {
          const { ctx } = p.p;
          const wide = Math.min(24, (0.55 * (p.x(end) - p.x(0))) / Math.max(list.length, 6));
          const bar = (time: number, amount: number, color: string, alpha: number) => {
            ctx.globalAlpha = alpha;
            ctx.fillStyle = color;
            ctx.fillRect(p.x(time) - wide / 2, p.y(amount), wide, p.y(0) - p.y(amount));
            ctx.globalAlpha = 1;
          };
          const last = list[list.length - 1];
          p.curve((x) => last.amount * Math.exp(-rate * (last.time - x)), { color: ink.theory, dash: [5, 4], width: 1.75, from: 0, to: last.time });
          const back = t * end;
          for (const { time, amount } of list) {
            bar(time, amount, ink.drift, 0.2);
            const at = Math.max(time - back, 0);
            if (at > 0 || t === 0 || time === last.time) bar(at, amount * Math.exp(-rate * (time - at)), ink.drift, 0.95);
          }
        },
        over: (p, t, ink) => {
          const last = list[list.length - 1];
          const at = Math.max(last.time - t * end, 0);
          const now = last.amount * Math.exp(-rate * (last.time - at));
          p.note(num(now, now < 200 ? 1 : 0), at, now, { dx: at < 0.1 * end ? 16 : at > 0.9 * end ? 0 : 0, dy: -8, align: at < 0.1 * end ? "left" : at > 0.9 * end ? "right" : "center", color: ink.drift });
        },
      }),
      chart({
        id: "tower",
        label: "Payments that have arrived, stacked up",
        height: 320,
        span: 4,
        x: { min: 0, max: 1, ticks: [] },
        y: { min: 0, max: 1.12 * plain, label: "Worth today", format: int },
        margin: { left: 52, bottom: 42 },
        draw: (p, t, ink) => {
          const { ctx } = p.p;
          let base = 0;
          list.forEach(({ time, amount }, i) => {
            if (time > t * end + 1e-9) return;
            const v = amount * Math.exp(-rate * time);
            ctx.globalAlpha = i % 2 ? 0.6 : 0.85;
            ctx.fillStyle = ink.theory;
            const top = p.y(base + v);
            ctx.fillRect(p.x(0.25), top, p.x(0.75) - p.x(0.25), Math.max(p.y(base) - top - 1, 0.5));
            base += v;
          });
          ctx.globalAlpha = 1;
          p.rule("y", plain, { color: ink.ink3 });
        },
        over: (p, t, ink) => {
          p.note(`added up as promised: ${int(plain)}`, 1, plain, { align: "right", dy: -7, color: ink.ink2 });
          const done = worth(list.filter((x) => x.time <= t * end + 1e-9), rate);
          const inside = done > 0.2 * plain;
          if (done > 0) p.note(num(done, done < 200 ? 2 : 0), 0.5, done, { align: "center", dy: inside ? 18 : -8, color: inside ? ink.ink : ink.theory });
        },
      }),
    ];
  },
  readouts: ({ list, end, plain, today }, { rate }, t) => {
    const done = worth(list.filter((x) => x.time <= t * end + 1e-9), rate);
    return [
      { label: "Promised in total", value: int(plain), ink: "drift" },
      { label: "Arrived so far, worth today", value: num(done, 2), theory: t > 0 ? num(today, 2) : undefined, ink: "theory" },
      { label: "As part of the promise", value: pct(done / plain, 1) },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Payment, on its way" },
    { mark: "dash", ink: "theory", label: "What the last one is worth at each date" },
    { mark: "bar", ink: "theory", label: "Worth today" },
  ],
});

const LOW = 0.01;
const HIGH = 0.08;
const at = (rate: number) => (rate - LOW) / (HIGH - LOW);
const LIVES = [2, 10, 30];

/** The rate goes up and the price goes down. */
const seesaw = scene<{ years: string }, { coupon: number; years: number }>({
  title: "Rates up, prices down",
  description: "Three falling curves show the price of a 2-year, a 10-year and a 30-year bond for every level of the interest rate. All three cost 100 at 4%. As the rate moves away from 4%, dots run along the curves. The 30-year curve is the steepest and the most bent. A second chart shows by how many percent the value of each single payment of the chosen bond has changed. The bars get longer from year to year.",
  initial: { years: "30" },
  seconds: 9,
  controls: [{ choice: "years", label: "Look at the bond with", options: LIVES.map((v) => ({ value: String(v), label: `${v} years` })) }],
  steps: [
    {
      from: at(0.04),
      to: at(0.06),
      guess: {
        question: "A safe bond pays 4.08 a year for 30 years, and then 100. When savings earn 4%, it costs exactly 100. Now savings earn 6%. What does the bond cost?",
        min: 50,
        max: 100,
        step: 0.1,
        start: 98,
        truth: 71.6,
        format: (v) => num(v, 1),
        why: "A new bond pays 6.18 a year, 2.1 more than yours, for 30 years. Nobody buys yours unless the price makes up for all of them.",
      },
      caption: "The promise is as safe as before, and more than a quarter of the price is gone. The bars on the right show where: the last payment has lost 45% of its value, and the first one 2%.",
    },
    {
      from: at(0.04),
      to: at(0.02),
      predict: { question: "Two points up cost 28. Now the rate falls by two points, from 4% to 2%. What do you gain on the 30-year bond?", options: ["28, the same", "Less than 28", "More than 28"], answer: 2, reveal: "The curve is bent. It gets steeper on the way up." },
      caption: "The price rises to 146, a gain of 46 against a loss of 28. The curve bends away from a straight line, in your favour on both sides. This is called **convexity**.",
    },
    { from: at(0.04), to: at(0.06), params: { years: "2" }, caption: "A 2-year bond after the same move from 4% to 6%: it falls to 96.16. You are stuck with the low coupon for two years only. **The longer you wait for your money, the more the rate matters.**" },
  ],
  time: { name: "Interest rate", text: (t) => pct(LOW + t * (HIGH - LOW), 2) },
  world: ({ years }) => ({ coupon: parCoupon(START), years: Number(years) }),
  panels: ({ coupon, years }) => [
    chart({
      id: "curves",
      label: "Price of three bonds against the interest rate",
      height: 330,
      span: 7,
      scrub: true,
      x: { min: LOW, max: HIGH, ticks: [0.02, 0.04, 0.06, 0.08], format: (v) => pct(v, 0), label: "Interest rate" },
      y: { min: 40, max: 190, ticks: [50, 75, 100, 125, 150, 175], label: "Price of the bond", format: int },
      draw: (p, t, ink) => {
        p.rule("y", 100, { color: ink.ink3, dash: [3, 4] });
        for (const n of LIVES) p.curve((r) => bondPrice(r, coupon, n), { color: n === years ? ink.drift : ink.ink3, width: n === years ? 3 : 1.5, alpha: n === years ? 1 : 0.8 });
        const r = LOW + t * (HIGH - LOW);
        p.line([r, r], [100, bondPrice(r, coupon, years)], { color: ink.random, width: 3 });
      },
      over: (p, t, ink) => {
        const r = LOW + t * (HIGH - LOW);
        for (const n of LIVES) p.dot(r, bondPrice(r, coupon, n), n === years ? ink.random : ink.ink3, n === years ? 6 : 4);
        const names: [number, number][] = [
          [30, 0.0125],
          [10, 0.0125],
          [2, 0.0125],
        ];
        for (const [n, x] of names) p.note(`${n} years`, x, bondPrice(x, coupon, n), { dx: 4, dy: n === 2 ? 24 : -8, color: n === years ? ink.drift : ink.ink2 });
      },
    }),
    chart({
      id: "parts",
      label: "By how much the value of each payment has changed",
      height: 330,
      span: 5,
      x: { min: 0.3, max: years + 0.7, label: "Payment in year", ticks: years === 2 ? [1, 2] : years === 10 ? [2, 4, 6, 8, 10] : [10, 20, 30], format: int },
      y: { min: 1.15 * (Math.exp(-(HIGH - START) * years) - 1), max: 1.1 * (Math.exp((START - LOW) * years) - 1), label: "Change in the value of each payment", format: (v) => pct(v, 0) },
      margin: { left: 50 },
      draw: (p, t, ink) => {
        const r = LOW + t * (HIGH - LOW);
        for (let k = 1; k <= years; k++) p.bars([k - 0.4], 0.8, [Math.exp((START - r) * k) - 1], ink.random, { alpha: 0.85 });
        p.rule("y", 0, { color: ink.drift, dash: [] });
      },
    }),
  ],
  readouts: ({ coupon, years }, _, t) => {
    const r = LOW + t * (HIGH - LOW);
    const now = bondPrice(r, coupon, years);
    return [
      { label: "Interest rate", value: pct(r, 2), ink: "drift" },
      { label: `Price, ${years} years`, value: num(now, 2), ink: "random" },
      { label: "Gain or loss", value: num(now - 100, 2), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Price for every rate" },
    { mark: "bar", ink: "random", label: "What the rate has changed" },
  ],
});

const SHOWN = 60;

/** Rates wander, prices with them, and at the end everybody gets the same. */
const pullToPar = scene<{ years: string; swing: number; seed: number }, { w: Wander; years: number; holder: ReturnType<typeof worst>; top: number }>({
  title: "Certain at the end, uncertain on the way",
  description: "Sixty orange lines show the price of the same bond under sixty different futures of the interest rate. They start together at 100, spread out into a wide band, and come together again at the last payment. Small drops once a year are coupons being paid. One line is drawn thicker: a holder with bad luck. A second chart shows how far the prices are spread at each moment, which rises and then falls back to zero.",
  initial: { years: "10", swing: 0.01, seed: 2 },
  seconds: 10,
  controls: [
    { choice: "years", label: "Life of the bond", options: LIVES.map((v) => ({ value: String(v), label: `${v} years` })) },
    { slider: "swing", label: "Typical change of the rate in a year", min: 0.002, max: 0.015, step: 0.001, text: (v) => `${num(100 * v, 1)} points` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Interest rates wander at random. You buy a safe 10-year bond for 100, and at the end everybody gets the same. After how many years is its price most uncertain?",
        min: 0,
        max: 10,
        step: 0.5,
        start: 10,
        truth: 3.5,
        format: (v) => num(v, 1),
        why: "Two forces work against each other. The rate has more and more time to wander, and fewer and fewer payments are left that it could shrink. The band is widest after about a third of the life.",
      },
      caption: "Every line is one possible future of the interest rate. The band is widest after 3 to 4 years. Then it closes, because less and less time is left in which the rate could matter.",
    },
    { from: 0, to: 0.2, caption: "The thick line is a holder with bad luck who needs the money after two years. The bond sells for **81.44**. The government has paid everything on time, and almost a fifth is gone." },
    { from: 0.2, to: 1, caption: "The same holder, if they can wait. The last payment is 104.08, exactly as promised. A safe bond is only safe for somebody **whose own bills come due when the bond does**." },
    { from: 0, to: 1, params: { years: "2" }, caption: "A 2-year bond with the same wandering rates. The band is hardly visible. That is why money you may need soon belongs in short bonds." },
  ],
  time: { name: "Years since you bought", text: (t, { years }) => `${num(t * years, 1)} years` },
  world: ({ years, swing, seed }) => {
    const n = Number(years);
    const w = wander(n, swing, seed);
    // The 2-year and the 10-year bond share one scale, so that they can be compared.
    const top = (n > 10 ? 160 : 45) * Math.min(swing / 0.01, 1.4);
    return { w, years: n, holder: worst(w, n / 5, SHOWN), top };
  },
  panels: ({ w, years, holder, top }, { swing }) => {
    const seen = (t: number) => {
      let i = 0;
      while (i + 1 < w.time.length && w.time[i + 1] <= t * years + 1e-9) i++;
      return i;
    };
    const most = years > 10 ? Math.max(...w.spread) : 1150 * swing;
    const ticks = years === 2 ? [0, 0.5, 1, 1.5, 2] : undefined;
    return [
      chart({
        id: "prices",
        label: "Price of the bond under sixty futures of the interest rate",
        height: 330,
        span: 7,
        scrub: true,
        x: { min: 0, max: years, label: "Years since you bought", ticks, format: (v) => num(v, v % 1 ? 1 : 0) },
        y: { min: 100 - Math.min(0.75 * top, 95), max: 100 + top, label: "Price", format: int },
        reveal: true,
        still: (p, ink) => {
          for (let k = 0; k < SHOWN; k++) p.line(w.time, w.prices[k], { color: ink.random, width: 1, alpha: 0.32 });
          p.line(w.time, w.prices[holder.path], { color: ink.random, width: 3 });
        },
        draw: (p, _, ink) => p.rule("y", 100, { color: ink.drift, dash: [5, 4] }),
        over: (p, t, ink) => {
          const i = seen(t);
          const price = w.prices[holder.path][i];
          p.dot(w.time[i], price, ink.random, 6);
          p.note(num(price, 2), w.time[i], price, { dx: t > 0.75 ? -10 : 10, dy: t > 0.75 ? 18 : 16, align: t > 0.75 ? "right" : "left", color: ink.random });
        },
      }),
      chart({
        id: "spread",
        label: "How far the prices are spread, at each moment",
        height: 330,
        span: 5,
        scrub: true,
        x: { min: 0, max: years, label: "Years since you bought", ticks, format: (v) => num(v, v % 1 ? 1 : 0) },
        y: { min: 0, max: 1.15 * most, label: "Spread of prices (standard deviation)", format: (v) => num(v, most < 3 ? 1 : 0) },
        margin: { left: 40 },
        reveal: true,
        still: (p, ink) => {
          p.area(w.time, w.spread, ink.random, 0.18);
          p.line(w.time, w.spread, { color: ink.random, width: 2.5 });
        },
        over: (p, t, ink) => p.dot(w.time[seen(t)], w.spread[seen(t)], ink.random),
      }),
    ];
  },
  readouts: ({ w, years, holder }, _, t) => {
    let i = 0;
    while (i + 1 < w.time.length && w.time[i + 1] <= t * years + 1e-9) i++;
    const below = w.prices.filter((p) => p[i] < 100 - 1e-9).length / w.prices.length;
    return [
      { label: "The unlucky holder's price", value: num(w.prices[holder.path][i], 2), theory: `${num(100 + parCoupon(START), 2)} at the end`, ink: "random" },
      { label: "Spread of prices", value: num(w.spread[i], 2), ink: "random" },
      { label: "Futures with a price below 100", value: pct(below, 0), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Price under one future of the rate" },
    { mark: "dash", ink: "drift", label: "Price you paid" },
  ],
});

export const scenes = { "back-to-today": backToToday, "bond-seesaw": seesaw, "pull-to-par": pullToPar };
