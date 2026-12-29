import type { Painter } from "@/lib/engine/draw";
import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { areaTo, BIKES, bikeYears, ENDS, fairFee, FIVE, hazardFromQuotes, legsBy, parSpread, PRICE, QUOTES, theftArea, thefts, type Legs, type Theft } from "./maths";


function drawBike(p: Painter, x: number, y: number, s: number, gone: boolean) {
  const { ctx, ink } = p;
  ctx.save();
  ctx.globalAlpha = gone ? 0.25 : 1;
  ctx.strokeStyle = gone ? ink.ink3 : ink.drift;
  ctx.lineWidth = 1.75;
  ctx.lineJoin = "round";
  const r = s * 0.19;
  const wheel = y + s * 0.62;
  for (const cx of [x + s * 0.24, x + s * 0.76]) {
    ctx.beginPath();
    ctx.arc(cx, wheel, r, 0, 7);
    ctx.stroke();
  }
  // the box in front, the frame, the saddle
  ctx.beginPath();
  ctx.moveTo(x + s * 0.24, wheel);
  ctx.lineTo(x + s * 0.4, y + s * 0.3);
  ctx.lineTo(x + s * 0.5, wheel);
  ctx.lineTo(x + s * 0.24, wheel);
  ctx.moveTo(x + s * 0.5, wheel);
  ctx.lineTo(x + s * 0.68, y + s * 0.36);
  ctx.lineTo(x + s * 0.4, y + s * 0.36);
  ctx.moveTo(x + s * 0.76, wheel);
  ctx.lineTo(x + s * 0.66, y + s * 0.22);
  ctx.moveTo(x + s * 0.33, y + s * 0.27);
  ctx.lineTo(x + s * 0.47, y + s * 0.27);
  ctx.stroke();
  if (!gone) {
    ctx.fillStyle = ink.drift;
    ctx.fillRect(x + s * 0.72, y + s * 0.28, s * 0.24, s * 0.16);
  }
  ctx.restore();
}

/** A fee that is paid only while the bike is still there. */
const bikes = scene<{ fee: number; kind: string; seed: number }, { sorted: Float64Array; first: Float64Array; paid: Float64Array; at: Float64Array }>({
  title: "A fee until the bike is gone",
  description:
    "One thousand insured cargo bikes over five years. The first panel shows twenty of them, which fade when they are stolen. The second shows how many of the thousand are left, with the shaded area counting the bike-years for which fees are paid. The third compares the fees received so far with the claims paid so far. With a fee of 10 percent of the price a year the two lines stay together.",
  initial: { fee: 0.1, kind: "steady", seed: 13 },
  seconds: 9,
  controls: [
    { slider: "fee", label: "Fee per year, share of the price", min: 0.05, max: 0.15, step: 0.001, text: (v) => pct(v, 1) },
    {
      choice: "kind",
      label: "Thieves",
      options: [
        { value: "steady", label: "take 10% of the rest a year" },
        { value: "rising", label: "are rare at first, then come more often" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Thieves take cargo bikes at a hazard rate of 10% a year. So 39.3% of them are stolen within five years. The owner pays a yearly fee, and stops when the bike is gone. Which fee, in % of the price, covers the losses?",
        min: 0,
        max: 20,
        step: 0.1,
        start: 7.9,
        truth: 10,
        format: (v) => `${num(v, 1)}%`,
        why: "$39.3\\%/5 = 7.9\\%$ would be right if everybody paid for five years. But stolen bikes pay no more. The fee has to be the hazard rate, 10%.",
      },
      caption: "In any short time, a tenth of the remaining bikes per year is stolen, and the same remaining bikes pay the fee. **Both sides shrink together, so the fair fee is the hazard rate times the loss.**",
    },
    { from: 0, to: 1, params: { fee: 0.079 }, caption: "With 7.9% the insurer loses from the first month on. The fee was calculated as if all 1,000 bikes paid for all five years. The shaded area shows how many bike-years are really paid for: 3.9 for each bike and not 5." },
    {
      from: 0,
      to: 1,
      params: { kind: "rising", fee: 0.092 },
      predict: {
        question: "Now thieves are rare at first and come more and more often. Again 39.3% of the bikes are gone after five years. What happens to the fair fee?",
        options: ["It stays at 10%", "It goes up", "It goes down"],
        answer: 2,
        reveal: "Bikes are stolen later, so more of them pay for longer. The fair fee is 9.2%.",
      },
      caption: "The fee of 9.2% is an **average of the hazard rate**, and it weights each moment by the number of bikes left. In the early years the insurer earns more than it pays. That money is needed later.",
    },
  ],
  time: { name: "Year", text: (t) => `year ${num(t * FIVE, 1)}` },
  world: ({ kind, seed }) => {
    const all = thefts(kind as Theft, seed);
    const sorted = Float64Array.from(all).sort();
    // bike-years up to each point of a fine grid
    const at = range(0, FIVE, 200);
    const paid = new Float64Array(at.length);
    let k = 0;
    for (let i = 1; i < at.length; i++) {
      let sum = 0;
      while (k < BIKES && sorted[k] <= at[i]) sum += sorted[k++] - at[i - 1];
      paid[i] = paid[i - 1] + sum + (BIKES - k) * (at[i] - at[i - 1]);
    }
    return { sorted, first: all.slice(0, 20), paid, at };
  },
  panels: ({ sorted, first, paid, at }, { fee, kind }) => {
    const x = { min: 0, max: FIVE, label: "Year" };
    const million = (BIKES * PRICE) / 1e6;
    return [
      {
        id: "bikes",
        label: "Twenty of the thousand bikes. The stolen ones fade",
        height: 310,
        span: 3,
        draw(p, t) {
          const { ctx, ink } = p;
          ctx.save();
          ctx.font = `500 12px ${ink.font}`;
          ctx.fillStyle = ink.ink2;
          ctx.fillText("Twenty of the 1,000 bikes", 2, 13);
          ctx.restore();
          const s = Math.min(p.w / 4, (p.h - 26) / 5);
          const x0 = (p.w - 4 * s) / 2;
          first.forEach((g, i) => drawBike(p, x0 + (i % 4) * s, 22 + Math.floor(i / 4) * s, s, g <= t * FIVE));
        },
      },
      chart({
        id: "left",
        label: "Bikes left, and the bike-years paid for",
        height: 310,
        span: 4,
        scrub: true,
        x,
        y: { min: 0, max: 1050, label: "Bikes left" },
        draw: (p, t, ink) => {
          const now = t * FIVE;
          const xs = [0];
          const ys = [BIKES];
          for (let i = 0; i < BIKES && sorted[i] <= now; i++) {
            xs.push(sorted[i]);
            ys.push(BIKES - i - 1);
          }
          xs.push(now);
          ys.push(ys[ys.length - 1]);
          p.area(xs, ys, ink.drift, 0.2);
          p.line(xs, ys, { color: ink.random, width: 2.25 });
          p.curve((y) => BIKES * Math.exp(-theftArea(kind as Theft, y)), { color: ink.theory, dash: [6, 4], to: now });
        },
        over: (p, t, ink) => {
          if (t > 0.45) p.note("bike-years paid for", 0.25, 90, { color: ink.drift });
        },
      }),
      chart({
        id: "money",
        label: "Fees received and claims paid so far",
        height: 310,
        span: 5,
        scrub: true,
        x,
        y: { min: 0, max: Math.max(1.35, fee * paid[200] * PRICE * 1.08e-6), label: "Money so far, millions" },
        draw: (p, t, ink) => {
          const now = t * FIVE;
          const xs = [0];
          const ys = [0];
          for (let i = 0; i < BIKES && sorted[i] <= now; i++) {
            xs.push(sorted[i]);
            ys.push(((i + 1) / BIKES) * million);
          }
          xs.push(now);
          ys.push(ys[ys.length - 1]);
          p.line(xs, ys, { color: ink.random, width: 2.25 });
          p.line(at, paid.map((v) => (v * fee * PRICE) / 1e6), { color: ink.drift, width: 2.25, count: Math.floor(t * 200) + 1 });
        },
      }),
    ];
  },
  readouts: ({ sorted, paid }, { fee, kind }, t) => {
    const now = t * FIVE;
    const stolen = sorted.filter((s) => s <= now).length;
    const fees = paid[Math.floor(t * 200)] * fee * PRICE;
    return [
      { label: "Fees received", value: `${num(fees / 1e6, 2)} m`, theory: num((BIKES * bikeYears(kind as Theft, now) * fee * PRICE) / 1e6, 2), ink: "drift" },
      { label: "Claims paid", value: `${num((stolen * PRICE) / 1e6, 2)} m`, theory: num((BIKES * PRICE * (1 - Math.exp(-theftArea(kind as Theft, now)))) / 1e6, 2), ink: "random" },
      { label: "Fair fee over five years", value: pct(fairFee(kind as Theft), 1), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Bikes left, claims paid" },
    { mark: "line", ink: "drift", label: "Fees received" },
    { mark: "dash", ink: "theory", label: "1,000 times the survival curve" },
    { mark: "band", ink: "drift", label: "Bike-years" },
  ],
});

const NOTE = 10_000;
const FLAT = { hz: [0.02], ends: [99] };
const RISING = { hz: [0.01, 0.015, 0.02, 0.025, 0.03], ends: [1, 2, 3, 4, 5] };
const shapeOf = (name: string) => (name === "flat" ? FLAT : RISING);

/** One contract, and the average over all futures. */
const twoLegs = scene<{ shape: string; when: number; spread: number }, { sums: Legs[]; fair: number }>({
  title: "Two legs of a default swap",
  description:
    "On the left, one credit default swap on 10,000 over five years. The buyer's balance falls slowly as premiums are paid and jumps up when the borrower defaults. On the right, the value today of both legs, averaged over all futures and added up over time. With a constant hazard rate the two lines rise together. With a rising hazard rate the premiums lead at first and the protection catches up only at the end.",
  initial: { shape: "flat", when: 3.1, spread: 120 },
  seconds: 9,
  controls: [
    {
      choice: "shape",
      label: "Hazard rate",
      options: [
        { value: "flat", label: "2% in every year" },
        { value: "rising", label: "from 1% rising to 3%" },
      ],
    },
    { slider: "spread", label: "Premium a year, on 10,000", min: 40, max: 250, step: 1, text: (v) => num(v, 0) },
    { slider: "when", label: "The borrower defaults", min: 0.2, max: 5.2, step: 0.1, text: (v) => (v > FIVE ? "never" : `year ${num(v, 1)}`) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      predict: {
        question: "You buy protection on 10,000 and pay 120 a year. The borrower defaults after 3.1 years, and lenders get back 40%. How much are you up in the end?",
        options: ["9,628", "5,628", "3,628"],
        answer: 1,
        reveal: "You receive the loss, 60% of 10,000. You have paid $120 \\times 3.1 = 372$, the last piece of it at the default. So $6{,}000 - 372 = 5{,}628$.",
      },
      caption: "One contract looks like this on the left: many small payments, and then one large one. Most contracts never see the jump.",
    },
    { from: 0, to: 1, caption: "On the right, the average over **all** futures, in money of today. With a hazard rate of 2% the lines rise together, for the same reason as with the bikes. The fair premium is $0.6 \\times 2\\% = 1.2\\%$, but for a small error." },
    { from: 0, to: 1, params: { shape: "rising", spread: 117 }, caption: "Now default becomes more likely over the years. With 117 a year the legs still meet at the end. On the way **the buyer has paid in advance**. If nothing has happened after two years, the protection that is left is worth more than the premiums that are left, by about 90 on 10,000." },
  ],
  time: { name: "Year", text: (t) => `year ${num(t * FIVE, 1)}` },
  world: ({ shape }) => {
    const { hz, ends } = shapeOf(shape);
    return { sums: legsBy(hz, ends, FIVE, 0.4), fair: parSpread(hz, ends, FIVE, 0.4) };
  },
  panels: ({ sums }, { spread, when }) => {
    const x = { min: 0, max: FIVE, label: "Year" };
    const quarters = range(0, FIVE, 20);
    const dead = when <= FIVE;
    const premiumLeg = sums.map((l) => l.annuity * spread);
    const protectionLeg = sums.map((l) => l.protection * NOTE);
    return [
      chart({
        id: "one",
        label: "One contract: the money of the buyer so far",
        height: 330,
        span: 6,
        scrub: true,
        x,
        y: { min: -1300, max: 6500, label: "One contract: the buyer's money so far", ticks: [0, 2000, 4000, 6000], format: int },
        draw: (p, t, ink) => {
          const now = t * FIVE;
          const xs = [0];
          const ys = [0];
          for (let q = 1; q <= 20 && q / 4 <= now + 1e-9 && (!dead || q / 4 < when); q++) {
            xs.push(q / 4, q / 4);
            ys.push(ys[ys.length - 1], (-q / 4) * spread);
          }
          const last = dead ? Math.min(now, when) : now;
          xs.push(last);
          ys.push(ys[ys.length - 1]);
          p.line(xs, ys, { color: ink.drift, width: 2.5 });
          if (dead && now >= when) {
            const end = 0.6 * NOTE - spread * when;
            p.line([when, when, now], [-spread * when, end, end], { color: ink.random, width: 2.5 });
          }
        },
        over: (p, t, ink) => {
          if (dead && t * FIVE >= when) p.note("default", when, 0.6 * NOTE - spread * when, { dx: when > 4 ? -6 : 6, dy: -8, align: when > 4 ? "right" : "left", color: ink.random });
          if (t > 0.3) p.note("premiums paid", 0.15, -spread * 1.5, { dy: 22, color: ink.drift });
        },
      }),
      chart({
        id: "all",
        label: "All futures on average: both legs so far, valued today",
        height: 330,
        span: 6,
        scrub: true,
        x,
        y: { min: 0, max: Math.max(600, premiumLeg[20] * 1.06), label: "Average over all futures, value today" },
        draw: (p, t, ink) => {
          const cut = (ys: number[]) => {
            const f = t * 20;
            const k = Math.floor(f + 1e-9);
            const xs = Array.from(quarters.slice(0, k + 1));
            const out = ys.slice(0, k + 1);
            if (k < 20) {
              xs.push(f / 4);
              out.push(ys[k] + (f - k) * (ys[k + 1] - ys[k]));
            }
            return [xs, out] as const;
          };
          p.line(...cut(protectionLeg), { color: ink.random, width: 3 });
          p.line(...cut(premiumLeg), { color: ink.drift, width: 2, dash: [8, 5] });
        },
      }),
    ];
  },
  readouts: ({ sums, fair }, { spread }) => [
    { label: "Premiums, all five years", value: num(sums[20].annuity * spread, 0), ink: "drift" },
    { label: "Protection, all five years", value: num(sums[20].protection * NOTE, 0), ink: "random" },
    { label: "Fair premium a year", value: num(NOTE * fair, 1), ink: "theory" },
  ],
  legend: [
    { mark: "line", ink: "random", label: "Protection" },
    { mark: "dash", ink: "drift", label: "Premiums" },
  ],
});

/** Four quotes, and the hazard rates that fit them, one after the other. */
const quotesToHazard = scene<{ five: number; recovery: number }, { hz: number[]; quotes: number[]; curve: number[] }>({
  title: "From four quotes to a hazard curve",
  description:
    "On the left, four quoted premiums for 1, 3, 5 and 7 years as dots, and the curve of fair premiums that the model gives. On the right, the hazard rate as steps. Each quote fixes one more step. The steps rise much faster than the quotes. If the five-year quote is set too low, the third step falls below zero, which no default time can have.",
  initial: { five: 140, recovery: 0.4 },
  seconds: 8,
  controls: [
    { slider: "five", label: "Quote for 5 years", min: 50, max: 210, step: 1, text: (v) => `${num(v, 0)} bp` },
    { slider: "recovery", label: "Recovery rate assumed", min: 0, max: 0.7, step: 0.05, text: (v) => pct(v, 0) },
  ],
  steps: [
    { from: 0, to: 0.5, caption: "The first quote fixes the hazard rate of year 1. The second one covers three years, and the first of them is already known. So it fixes the hazard rate of years 2 and 3." },
    {
      from: 0.5,
      to: 1,
      predict: {
        question: "Protection costs 100 bp a year for three years and 140 bp for five. With 40% recovered, the average hazard rate over five years is about 140/0.6, or 2.3%. What is it in years 4 and 5?",
        options: ["About 2.3%", "About 2.8%", "About 3.5%"],
        answer: 2,
        reveal: "The first three years are cheap. The last two must pull the average up, and only two years are there to do it.",
      },
      caption: "The hazard rate in years 4 and 5 is **3.47%**. The dashed steps show what you get by dividing each quote by $1 - R$. That is an average since today and not the rate of those years.",
    },
    { from: 0.5, to: 1, params: { five: 60 }, caption: "Suppose somebody quotes 60 bp for five years. Now the hazard rate in years 4 and 5 is **below zero**: more firms would be alive after five years than after three. No such curve exists. Either a quote is wrong, or the contracts are not on the same terms." },
    { from: 0.5, to: 1, params: { five: 150 }, caption: "Move the five-year quote by only 10 bp, from 140 to 150. The third step goes up and the fourth goes down. **An error in one quote is passed on with the opposite sign.**" },
  ],
  time: { name: "Quotes used", text: (t) => `${int(Math.floor(t * 4 + 1e-9))} of 4 quotes` },
  world: ({ five, recovery }) => {
    const quotes = [QUOTES[0], QUOTES[1], five / 1e4, QUOTES[3]];
    const hz = hazardFromQuotes(quotes, recovery);
    const curve = legsBy(hz, ENDS, 7, recovery)
      .slice(1)
      .map((l) => l.protection / l.annuity);
    return { hz, quotes, curve };
  },
  panels: ({ hz, quotes, curve }, { recovery }) => {
    const x = { min: 0, max: 7.2, ticks: [0, 1, 2, 3, 4, 5, 6, 7], label: "Year" };
    /** the year reached at t. Each quarter of the time uses one quote */
    const reach = (t: number) => {
      const k = Math.min(Math.floor(t * 4 + 1e-9), 3);
      const from = k ? ENDS[k - 1] : 0;
      return from + (t * 4 - k) * (ENDS[k] - from);
    };
    const high = Math.max(0.05, ...hz) * 1.12;
    const low = Math.min(0, ...hz) * 1.3;
    return [
      chart({
        id: "quotes",
        label: "Quoted premiums, and those of the model",
        height: 330,
        span: 6,
        x,
        y: { min: 0, max: 0.022, label: "Premium a year, bp", format: (v) => num(1e4 * v, 0) },
        draw: (p, t, ink) => p.line(range(0.25, 7, 27), curve, { color: ink.theory, count: Math.floor(reach(t) * 4 + 1e-9), width: 2.25 }),
        over: (p, t, ink) =>
          quotes.forEach((q, k) => {
            p.dot(ENDS[k], q, t * 4 >= k + 1 - 1e-9 ? ink.drift : ink.ink3);
            p.note(num(1e4 * q, 0), ENDS[k], q, { dy: -11, align: "center", color: ink.ink2 });
          }),
      }),
      chart({
        id: "steps",
        label: "The hazard rate, one step per quote",
        height: 330,
        span: 6,
        x,
        y: { min: low, max: high, ticks: [0, 0.02, 0.04, 0.06, 0.08, 0.1, 0.12].filter((v) => v <= high), label: "Hazard rate a year", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const now = reach(t);
          hz.forEach((h, k) => {
            const from = k ? ENDS[k - 1] : 0;
            const to = Math.min(ENDS[k], now);
            if (to <= from) return;
            const color = h < 0 ? ink.random : ink.drift;
            p.area([from, to], [h, h], color, 0.28);
            p.line([from, to], [h, h], { color, width: 3 });
            p.line([from, to], [quotes[k] / (1 - recovery), quotes[k] / (1 - recovery)], { color: ink.ink3, dash: [5, 4], width: 1.75 });
          });
          if (low < 0) p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
        },
        over: (p, t, ink) =>
          hz.forEach((h, k) => {
            if (t * 4 >= k + 1 - 1e-9) p.note(pct(h, 2), ((k ? ENDS[k - 1] : 0) + ENDS[k]) / 2, Math.max(h, 0), { dy: -8, align: "center", color: h < 0 ? ink.random : ink.drift });
          }),
      }),
    ];
  },
  readouts: ({ hz, quotes }, { recovery }, t) => {
    const found = t >= 0.75 - 1e-9;
    return [
      { label: "Hazard rate, years 4 and 5", value: found ? pct(hz[2], 2) : "not yet", ink: hz[2] < 0 ? "random" : "drift" },
      { label: "Quote / (1 − R)", value: pct(quotes[2] / (1 - recovery), 2) },
      { label: "Fails within 5 years, in prices", value: found ? pct(1 - Math.exp(-areaTo(hz, ENDS, 5)), 1) : "not yet", ink: "random" },
    ];
  },
  legend: [
    { mark: "dot", ink: "drift", label: "Quote" },
    { mark: "line", ink: "theory", label: "Fair premium of the model" },
    { mark: "bar", ink: "drift", label: "Hazard rate" },
    { mark: "dash", ink: "ink3", label: "Quote divided by 1 − R" },
  ],
});

export const scenes = { "fee-until-theft": bikes, "two-legs": twoLegs, "quotes-to-hazard": quotesToHazard };
