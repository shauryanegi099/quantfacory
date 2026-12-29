import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { bondPrice, bondYield, dateAfter, days30, discount, forward, lengths, LIFE, MONTHS, parRate, payments, zero } from "./maths";

const LOAN = 100_000_000;
const thousands = (v: number) => num(v / 1000, 0);

interface Count {
  total: number;
  day: Float64Array;
  a360: Float64Array;
  a365: Float64Array;
  t360: Float64Array;
}

/** Interest on one loan, day by day, under three day counts. */
const calendars = scene<{ year: string; rate: number; near: boolean }, Count>({
  title: "Three ways to count a year",
  description:
    "On the left, a calendar with one row for each month fills up day by day. The 31st of a month is marked, because one of the rules leaves it out, and two empty places at the end of February are marked, because the same rule counts them. On the right, the interest on a loan of 100 million is compared with a steady 5 million a year. With actual days over 360 the extra interest climbs all year. With actual days over 365 it stays at zero in a year of 365 days. With months of 30 days it jumps up and down and ends at zero.",
  initial: { year: "365", rate: 0.05, near: false },
  seconds: 11,
  controls: [
    { choice: "year", label: "Year", options: [{ value: "365", label: "with 365 days" }, { value: "366", label: "with 366 days" }] },
    { slider: "rate", label: "Rate in the contract", min: 0.01, max: 0.1, step: 0.005, text: (v) => pct(v, 1) },
    { toggle: "near", label: "Look closer at 30/360" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Two contracts lend 100 million for a year of 365 days, both at 5%. One divides the days by 365. The other one divides the same days by 360. By how much do the two interest bills differ?",
        min: 0,
        max: 200_000,
        step: 1000,
        start: 5_000,
        truth: 69_000,
        format: int,
        why: "365 days over 360 is 1.0139 years. So the second contract charges for 1.39% more time than there was, and 1.39% of 5 million is about 69,000.",
      },
      caption: "The orange line climbs every day. Nothing is hidden: the rule stands in the contract. But the two contracts show **the same 5%**.",
    },
    {
      from: 0,
      to: 0.25,
      params: { near: true },
      caption: "Now the rule 30/360, close up. It leaves out the 31st, so its interest stands still on that day and falls behind. Then it counts **three days in one night**, from 28 February to 1 March.",
    },
    {
      from: 0,
      to: 1,
      params: { year: "366" },
      predict: { question: "A leap year, with 366 days. Which contract still charges exactly 5 million?", options: ["Actual days over 365", "Actual days over 360", "Months of 30 days over 360"], answer: 2, reveal: "Twelve months of 30 days are 360, in every year. The other two count the extra day." },
      caption: "Only 30/360 gives exactly the rate in the contract for every calendar year, long or short. In the same way, a half-year from one 15th to another always counts 180 days.",
    },
  ],
  time: { name: "Date", text: (t, { total }, { year }) => { const { month, day } = dateAfter(Math.round(t * total), year === "366"); return month > 11 ? "1 Jan, next year" : `${day} ${MONTHS[month]}`; } },
  world: ({ year, rate }) => {
    const leap = year === "366";
    const total = Number(year);
    const day = range(0, total, total);
    const full = LOAN * rate;
    // Every line is measured from an even 1/365 (or 1/366) of the yearly interest for each day.
    const even = (k: number) => (full * k) / total;
    return {
      total,
      day,
      a360: day.map((k) => (full * k) / 360 - even(k)),
      a365: day.map((k) => (full * k) / 365 - even(k)),
      t360: day.map((k) => (full * days30(k, leap)) / 360 - even(k)),
    };
  },
  panels: ({ total, day, a360, a365, t360 }, { year, near, rate }) => {
    const leap = year === "366";
    const starts = lengths(leap).reduce<number[]>((s, n) => [...s, s[s.length - 1] + n], [0]);
    return [
      {
        id: "calendar",
        label: "A calendar of the year, filled in up to today",
        height: 320,
        span: 5,
        draw(p, t) {
          const { ctx, w, h, ink } = p;
          const k = Math.round(t * total);
          const left = 32;
          const top = 20;
          const cw = (w - left - 4) / 31;
          const ch = (h - top - 24) / 12;
          ctx.save();
          ctx.font = `500 12px ${ink.font}`;
          ctx.textBaseline = "middle";
          ctx.fillStyle = ink.ink2;
          ctx.textAlign = "left";
          ctx.fillText("Days that have passed", 2, 8);
          const days = lengths(leap);
          for (let m = 0; m < 12; m++) {
            ctx.fillStyle = ink.ink3;
            ctx.fillText(MONTHS[m], 2, top + (m + 0.5) * ch);
            for (let d = 0; d < 31; d++) {
              const x = left + d * cw;
              const y = top + m * ch;
              const box: [number, number, number, number] = [x + 0.75, y + 1.5, Math.max(cw - 1.5, 1), Math.max(ch - 3, 1)];
              const real = d < days[m];
              if (real) {
                const passed = starts[m] + d < k;
                ctx.fillStyle = passed ? (d === 30 ? ink.random : ink.drift) : ink.line;
                ctx.globalAlpha = passed ? 1 : 0.5;
                ctx.fillRect(...box);
                ctx.globalAlpha = 1;
              } else if (m === 1 && d < 30) {
                const passed = k >= starts[2];
                ctx.strokeStyle = ink.theory;
                ctx.lineWidth = 1.5;
                ctx.globalAlpha = passed ? 1 : 0.45;
                ctx.strokeRect(...box);
                if (passed) {
                  ctx.fillStyle = ink.theory;
                  ctx.globalAlpha = 0.4;
                  ctx.fillRect(...box);
                }
                ctx.globalAlpha = 1;
              }
            }
          }
          ctx.textAlign = "left";
          ctx.fillStyle = ink.ink2;
          ctx.fillText(`actual ${k}, by 30/360 ${days30(k, leap)}`, left, h - 9);
          ctx.restore();
        },
      },
      chart({
        id: "extra",
        label: "Interest above or below an even spread over the year, for three day counts",
        height: 320,
        span: 7,
        scrub: true,
        x: { min: 0, max: total, ticks: [0, starts[3], starts[6], starts[9]], format: (v) => MONTHS[starts.indexOf(v)] ?? "", label: "" },
        y: near ? { min: -12_000 * (rate / 0.05), max: 35_000 * (rate / 0.05), label: "Interest against an even spread, thousands", format: thousands } : { min: -20_000 * (rate / 0.05), max: 90_000 * (rate / 0.05), label: "Interest against an even spread, thousands", format: thousands },
        reveal: true,
        still: (p, ink) => {
          p.line(day, a365, { color: ink.drift, width: 2.5 });
          p.line(day, a360, { color: ink.random, width: 2.5 });
          p.line(day, t360, { color: ink.theory, width: 2 });
        },
        over: (p, t, ink) => {
          const k = Math.round(t * total);
          if (a360[k] < p.ys.max) p.dot(k, a360[k], ink.random);
          p.dot(k, a365[k], ink.drift);
          p.dot(k, t360[k], ink.theory);
        },
      }),
    ];
  },
  readouts: ({ total, a360, a365, t360 }, { rate }, t) => {
    const k = Math.round(t * total);
    const even = (LOAN * rate * k) / total;
    return [
      { label: "Interest, actual/360", value: int(even + a360[k]), ink: "random" },
      { label: "Interest, actual/365", value: int(even + a365[k]), ink: "drift" },
      { label: "Interest, 30/360", value: int(even + t360[k]), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Actual/360, and each 31st" },
    { mark: "line", ink: "drift", label: "Actual/365, and days passed" },
    { mark: "line", ink: "theory", label: "30/360, and days that do not exist" },
  ],
});

const LAST = 10;

/** One curve of discount factors, and the three kinds of rate that are read from it. */
const curves = scene<{ shape: string }, { T: Float64Array; D: Float64Array; z: Float64Array; f: Float64Array; par: number[] }>({
  title: "Three curves from one",
  description:
    "On the left, a curve of discount factors falls from 1 as the date moves out to ten years. On the right, three kinds of rate are drawn from it at the same time. The zero rate is the average of all forward rates up to that date, shown as a shaded area and a level. When the zero rate rises, the forward rate lies above it, and the par rate a little below. When the curve is flat, the three agree, apart from the way they are quoted.",
  initial: { shape: "rising" },
  seconds: 8,
  controls: [
    {
      choice: "shape",
      label: "Zero rates",
      options: [
        { value: "rising", label: "rising, from 2% to 4%" },
        { value: "falling", label: "falling, from 5% to 3%" },
        { value: "humped", label: "up and down again" },
        { value: "flat", label: "flat at 3.5%" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Money lent for one year earns 2.2% a year. For two years it is 2.4%, for five years 3%, and for ten years 4%: always 0.2 points more for each extra year. Seen from today, what does a very short loan earn that begins in ten years?",
        min: 0,
        max: 10,
        step: 0.1,
        start: 4.2,
        truth: 6,
        format: (v) => `${num(v, 1)}%`,
        why: "The ten-year rate is an average over ten years. To lift an average by 0.2 points a year when it already covers ten years, the newest part must lie 10 × 0.2 = 2 points above it.",
      },
      caption: "Orange is the forward rate. The shaded area under it has the same size as the block up to the teal line, the zero rate. **The zero rate is an average, and the forward rate is what enters the average next.**",
    },
    {
      from: 0,
      to: 1,
      params: { shape: "humped" },
      predict: { question: "Now the zero rate rises, reaches its highest point after four years, and falls. Where is the forward rate at that moment?", options: ["Also at its highest point", "Exactly at the zero rate", "At zero"], answer: 1, reveal: "An average stands still when the newest part equals the average. The forward rate had its own highest point earlier, after about 2.3 years." },
      caption: "The orange line crosses the teal one exactly at the top of the hill. After that it lies below, and pulls the average down.",
    },
    { from: 0, to: 1, params: { shape: "falling" }, caption: "On a falling curve the order is reversed: the forward rate is the lowest. In ten years it is 1%, although the ten-year zero rate itself is 3%." },
  ],
  time: { name: "Date", text: (t) => `${num(t * LAST, 1)} years` },
  world: ({ shape }) => {
    const T = range(0, LAST, 200);
    return { T, D: T.map((u) => discount(shape, u)), z: T.map((u) => zero(shape, u)), f: T.map((u) => forward(shape, u)), par: Array.from({ length: LAST }, (_, i) => Math.log(1 + parRate(shape, i + 1))) };
  },
  panels: ({ T, D, z, f, par }) => {
    const x = { min: 0, max: LAST, ticks: [0, 2, 4, 6, 8, 10], label: "Date, years from today" };
    const top = Math.max(0.045, ...f) * 1.12;
    const at = (t: number) => Math.round(t * 200);
    return [
      chart({
        id: "discount",
        label: "Discount factor for every date",
        height: 330,
        span: 5,
        scrub: true,
        x,
        y: { min: 0.5, max: 1.02, label: "Worth today of 1 paid then", format: (v) => num(v, 1) },
        draw: (p, t, ink) => p.line(T, D, { color: ink.ink, width: 2.5, count: at(t) + 1 }),
        over: (p, t, ink) => p.dot(T[at(t)], D[at(t)], ink.ink),
      }),
      chart({
        id: "rates",
        label: "Zero rate, forward rate and par rate for every date",
        height: 330,
        span: 7,
        scrub: true,
        x,
        y: { min: 0, max: top, label: "Rate, continuous interest", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const k = at(t);
          if (k > 1) {
            p.area(T.subarray(0, k + 1), f.subarray(0, k + 1), ink.random, 0.16);
            p.line([0, T[k]], [z[k], z[k]], { color: ink.theory, width: 1.25, dash: [4, 4] });
          }
          p.line(T, f, { color: ink.random, width: 2.5, count: k + 1 });
          p.line(T, z, { color: ink.theory, width: 2.75, count: k + 1 });
        },
        over: (p, t, ink) => {
          const k = at(t);
          for (let n = 1; n <= Math.floor(t * LAST + 1e-9); n++) p.dot(n, par[n - 1], ink.drift, 3.5);
          p.dot(T[k], f[k], ink.random);
          p.dot(T[k], z[k], ink.theory);
        },
      }),
    ];
  },
  readouts: ({ D, z, f, par }, _, t) => {
    const k = Math.round(t * 200);
    const n = Math.floor(t * LAST + 1e-9);
    return [
      { label: "Discount factor", value: num(D[k], 4) },
      { label: "Zero rate", value: pct(z[k], 2), ink: "theory" },
      { label: "Forward rate", value: pct(f[k], 2), ink: "random" },
      { label: "Par rate, last full year", value: n ? pct(par[n - 1], 2) : "not yet", ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Zero rate" },
    { mark: "line", ink: "random", label: "Forward rate" },
    { mark: "dot", ink: "drift", label: "Par rate, also as a continuous rate" },
  ],
});

const TOP = 0.12;

/** The yield of a fairly priced bond as its coupon grows. */
const mixture = scene<{ shape: string }, { coupons: Float64Array; yields: Float64Array; parts: number[][] }>({
  title: "One yield, ten rates",
  description:
    "A ten-year bond is priced payment by payment from one curve of zero rates. As its coupon grows from zero to 12 percent, bars on the left show how the value moves from the last payment to the earlier ones. On the right, the yield of the bond moves away from the ten-year zero rate, towards the rates of the earlier years, although no rate has changed. On a flat curve the yield does not move.",
  initial: { shape: "rising" },
  seconds: 7,
  controls: [
    {
      choice: "shape",
      label: "Zero rates",
      options: [
        { value: "rising", label: "rising, from 2.2% to 4%" },
        { value: "falling", label: "falling, from 4.8% to 3%" },
        { value: "flat", label: "flat at 3.5%" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 10 / 12,
      predict: { question: "Two ten-year bonds are priced exactly right, from the same curve. One pays no coupon, the other one 10% a year. Which one has the higher yield?", options: ["The one with the 10% coupon", "The one without a coupon", "Both have the same yield"], answer: 1, reveal: "Its only payment comes after ten years and earns the ten-year rate. The other bond pays a lot earlier, and on this curve early money earns less." },
      caption: "Follow the heavy line on the right. It starts at the ten-year zero rate and sinks as the coupons grow. **The bond did not get worse.** Its money is only lent for a shorter time on average.",
    },
    { from: 0, to: 10 / 12, params: { shape: "flat" }, caption: "On a flat curve all payments earn the same rate, and so the coupon does not matter. Only here is one yield the whole story." },
    { from: 0, to: 10 / 12, params: { shape: "falling" }, caption: "On a falling curve the bond with the large coupon has the *higher* yield, and again both are fairly priced. A yield tells you about the coupon as well as about the price." },
  ],
  time: { name: "Coupon", text: (t) => pct(t * TOP, 1) },
  world: ({ shape }) => {
    const coupons = range(0, TOP, 60);
    return { coupons, yields: coupons.map((c) => bondYield(bondPrice(shape, c), c)), parts: Array.from(coupons, (c) => payments(shape, c)) };
  },
  panels: ({ yields, parts }, { shape }) => {
    const at = (t: number) => Math.round(t * 60);
    const lefts = Array.from({ length: LIFE }, (_, i) => i + 0.62);
    const years = range(1, LIFE, 90);
    const ticks = [2, 4, 6, 8, 10];
    return [
      chart({
        id: "parts",
        label: "Share of the bond's value that comes from the payment of each year",
        height: 330,
        span: 6,
        x: { min: 0.4, max: LIFE + 0.6, ticks, label: "Payment after so many years" },
        y: { min: 0, max: 1, label: "Share of the price", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const now = parts[at(t)];
          const price = now.reduce((a, b) => a + b, 0);
          p.bars(lefts, 0.76, now.map((v) => v / price), ink.drift);
        },
      }),
      chart({
        id: "yield",
        label: "Zero rates by year, and the one yield of the bond",
        height: 330,
        span: 6,
        x: { min: 0.4, max: LIFE + 0.6, ticks, label: "Years" },
        y: { min: 0.018, max: 0.05, label: "Rate, continuous interest", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          p.line(years, years.map((u) => zero(shape, u)), { color: ink.theory, width: 2, alpha: 0.7 });
          p.rule("y", yields[0], { color: ink.ink3, width: 1.25 });
          p.rule("y", yields[at(t)], { color: ink.ink, width: 2.75, dash: [] });
        },
        over: (p, t, ink) => {
          const now = parts[at(t)];
          const price = now.reduce((a, b) => a + b, 0);
          now.forEach((v, i) => p.dot(i + 1, zero(shape, i + 1), ink.drift, 2 + 9 * Math.sqrt(v / price)));
        },
      }),
    ];
  },
  readouts: ({ coupons, yields, parts }, { shape }, t) => {
    const k = Math.round(t * 60);
    return [
      { label: "Fair price", value: num(parts[k].reduce((a, b) => a + b, 0), 2), ink: "drift" },
      { label: `Yield with a coupon of ${pct(coupons[k], 1)}`, value: pct(yields[k], 2) },
      { label: "Ten-year zero rate", value: pct(zero(shape, LIFE), 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Payments, by their share of the price" },
    { mark: "line", ink: "theory", label: "Zero rates" },
    { mark: "line", ink: "ink", label: "Yield of the bond" },
  ],
});

export const scenes = { "three-calendars": calendars, "three-curves-from-one": curves, "yield-is-a-mixture": mixture };
