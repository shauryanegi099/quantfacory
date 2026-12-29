import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { D, days, desk, EXTRA, NOTIONAL, oneCurve, OVERNIGHT, overnightSwap, parRates, payer, term, YEARS } from "./maths";

const million = (v: number) => num(v / 1e6, 2);

/** Payments of the floating side come back to today, one year after the other. */
const extra = scene<{ extra: number }, { base: number[]; top: number[]; sumBase: number[]; sumTop: number[] }>({
  title: "What the short cut leaves out",
  description:
    "The floating side of a swap over four years on 100 million. On the left, a bar for each year shows the payment. The larger part is what lending overnight would bring, and a thin part on top is the extra of the longer loans. One after the other, the payments are discounted and stacked on the right. The overnight parts climb exactly along a line of dots at 1 minus the discount factor. The extra parts lie on top of it and are missing from the short cut.",
  initial: { extra: EXTRA },
  seconds: 9,
  controls: [{ slider: "extra", label: "Extra of the floating rate over the overnight rate", min: 0, max: 0.03, step: 0.001, text: (v) => `${num(100 * v, 1)} points` }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A swap over four years on 100 million. Its floating rate is 0.30 points higher each year than the overnight rate. Somebody values the floating side with the short cut $1 - D_4$, from the overnight curve. How many millions are missing?",
        min: 0,
        max: 2,
        step: 0.01,
        start: 0.3,
        truth: 1.12,
        format: (v) => `${num(v, 2)} million`,
        why: "The extra is paid every year. Four times 0.30 million, each brought back to today, is $0.30 \\times 3.719 = 1.12$ million.",
      },
      caption: "The blue blocks climb exactly to the teal dots. **The orange blocks do not belong to any loan that you could make overnight.**",
    },
    {
      from: 0,
      to: 1,
      params: { extra: 0 },
      caption: "Without an extra there is no orange, and the short cut is exact. This is the overnight swap of lesson 9.8. One curve is enough here.",
    },
    {
      from: 0,
      to: 1,
      params: { extra: 0.02 },
      predict: {
        question: "Now the floating rate lies 2 points above the overnight rate. The overnight swap has the fair rate 3.45%. What is the fair fixed rate of this swap?",
        options: ["Still 3.45%", "5.45%", "4.45%"],
        answer: 1,
        reveal: "The same extra is paid every year, so the fair fixed rate must be higher by the same 2 points. The short cut still says 3.45%.",
      },
      caption: "The larger the extra, the more is missing. The teal dots have not moved, because the overnight curve has not changed.",
    },
  ],
  time: { name: "Payments brought back to today", text: (t) => `${Math.min(YEARS, Math.floor(t * YEARS + 1e-9))} of ${YEARS}` },
  world: ({ extra: more }) => {
    const base = OVERNIGHT.map((f) => NOTIONAL * f);
    const top = OVERNIGHT.map(() => NOTIONAL * more);
    const running = (x: number[]) => x.map((_, i) => x.slice(0, i + 1).reduce((s, v, j) => s + v * D[j], 0));
    return { base, top, sumBase: running(base), sumTop: running(top) };
  },
  panels: ({ base, top, sumBase, sumTop }) => {
    const x = { min: 0.4, max: YEARS + 0.6, ticks: [1, 2, 3, 4], label: "Year" };
    const highest = Math.max(...base.map((b, i) => b + top[i]));
    const all = sumBase[YEARS - 1] + sumTop[YEARS - 1];
    return [
      chart({
        id: "payments",
        label: "Payments of the floating side by year, split into the overnight part and the extra",
        height: 320,
        span: 5,
        x,
        y: { min: 0, max: highest * 1.2, label: "Payment in that year, millions", format: (v) => num(v / 1e6, 0) },
        draw: (p, t, ink) => {
          for (let i = 0; i < YEARS; i++) {
            const gone = t * YEARS > i + 0.35;
            const alpha = gone ? 0.35 : 1;
            p.bars([i + 0.68], 0.64, [base[i]], ink.drift, { alpha });
            p.bars([i + 0.68], 0.64, [base[i] + top[i]], ink.random, { alpha, base: base[i] });
          }
        },
      }),
      chart({
        id: "stack",
        label: "Value today of all payments so far, and the short cut",
        height: 320,
        span: 7,
        x: { ...x, label: "Payments up to year" },
        y: { min: 0, max: all * 1.15, label: "Value today, millions", format: (v) => num(v / 1e6, 0) },
        draw: (p, t, ink) => {
          for (let i = 0; i < YEARS; i++) {
            const f = ease(phase(t * YEARS - i, 0.1, 0.9));
            if (f <= 0) break;
            const before = i ? sumBase[i - 1] : 0;
            const beforeTop = i ? sumTop[i - 1] : 0;
            const low = before + f * (sumBase[i] - before);
            const high = low + beforeTop + f * (sumTop[i] - beforeTop);
            p.bars([i + 0.68], 0.64, [low], ink.drift);
            p.bars([i + 0.68], 0.64, [high], ink.random, { base: low });
          }
        },
        over: (p, t, ink) => D.forEach((d, i) => p.dot(i + 1, NOTIONAL * (1 - d), ink.theory, 5)),
      }),
    ];
  },
  readouts: ({ sumBase, sumTop }, { extra: more }, t) => {
    const n = Math.min(YEARS, Math.floor(t * YEARS + 1e-9));
    return [
      { label: "Overnight part, millions", value: n ? million(sumBase[n - 1]) : "0.00", theory: n ? million(NOTIONAL * (1 - D[n - 1])) : "0.00", ink: "drift" },
      { label: "Extra part, millions", value: n ? million(sumTop[n - 1]) : "0.00", ink: "random" },
      { label: "Fair fixed rate", value: n === YEARS ? pct(parRates(term(more))[YEARS - 1], 2) : "not yet" },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "What overnight lending brings" },
    { mark: "bar", ink: "random", label: "The extra" },
    { mark: "dot", ink: "theory", label: "Short cut: 1 minus the discount factor" },
  ],
});

const HIGH = 0.08;

/** The fixed rate of the contract slides, and two values are compared. */
const old = scene<{ extra: number }, { fixed: Float64Array; two: Float64Array; one: Float64Array; fair: number; single: number }>({
  title: "New swaps agree, old swaps do not",
  description:
    "A swap over four years is valued in two ways, for every fixed rate between 0 and 8 percent. The first way takes the payments from one curve and discounts with the overnight curve. The second way builds a single curve from the quoted swaps and uses it for both. On the left the two lines can hardly be told apart, and both cross zero at the fair rate. On the right their difference is drawn on its own scale. It is zero at the fair rate only and grows in both directions. A larger extra makes the line steeper.",
  initial: { extra: EXTRA },
  seconds: 8,
  controls: [{ slider: "extra", label: "Extra of the floating rate over the overnight rate", min: 0, max: 0.036, step: 0.001, text: (v) => `${num(100 * v, 1)} points` }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The fair rate is 3.75% today. An old swap has a fixed rate of 1%, and on 100 million it is worth 10.23 million to the payer. Somebody uses a single curve that gives back every quoted swap exactly. By how many **thousand** is this value wrong?",
        min: 0,
        max: 300,
        step: 1,
        start: 0,
        truth: 73,
        format: (v) => `${num(v, 0)} thousand`,
        why: "The single curve discounts with a rate that is 0.3 points too high. The old swap brings 2.75 million a year, and this money is discounted too much: $2.75 \\times (3.719 - 3.693) = 0.073$ million.",
      },
      caption: "On the left you see one line and not two. On the right, the difference: zero for a new swap, and larger the older the fixed rate is.",
    },
    {
      from: 0,
      to: 1,
      params: { extra: 0.02 },
      predict: {
        question: "The extra grows from 0.3 to 2 points. The single curve is built again from the new quotes. Does it still give the right value for a new swap?",
        options: ["No, because the extra is large now", "Yes, and for old swaps too", "Yes, but for old swaps the error has grown"],
        answer: 2,
        reveal: "A new swap is worth zero on every curve that gives back the quotes. For the swap with 1% the error is now 0.76 million.",
      },
      caption: "The line on the right turns around the fair rate and gets steeper. A test with today's quotes sees only the one point where it is zero.",
    },
    {
      from: 0,
      to: 1,
      params: { extra: 0 },
      caption: "Without an extra there is nothing to separate. Both ways agree for every contract, old or new.",
    },
  ],
  time: { name: "Fixed rate in the contract", text: (t) => pct(t * HIGH, 2) },
  world: ({ extra: more }) => {
    const floating = term(more);
    const par = parRates(floating);
    const single = oneCurve(par);
    const own = floating.map((_, i) => (i ? single[i - 1] : 1) / single[i] - 1);
    const fixed = range(0, HIGH, 80);
    return { fixed, fair: par[YEARS - 1], single: single.reduce((a, b) => a + b, 0), two: fixed.map((k) => payer(k, floating, D)), one: fixed.map((k) => payer(k, own, single)) };
  },
  panels: ({ fixed, two, one, fair }) => {
    const x = { min: 0, max: HIGH, ticks: [0, 0.02, 0.04, 0.06, 0.08], label: "Fixed rate in the contract", format: (v: number) => pct(v, 0) };
    const gap = one.map((v, i) => (v - two[i]) / 1000);
    const most = Math.max(150, ...gap.map(Math.abs)) * 1.15;
    return [
      chart({
        id: "values",
        label: "Value of the swap to the payer, by two methods",
        height: 310,
        span: 6,
        scrub: true,
        x,
        y: { min: -25, max: 27, ticks: [-20, -10, 0, 10, 20], label: "Value to the payer, millions", format: (v) => num(v, 0) },
        draw: (p, t, ink) => {
          const count = Math.round(t * 80) + 1;
          p.rule("y", 0, { color: ink.ink3, width: 1.25 });
          p.rule("x", fair, { color: ink.ink3, width: 1.25 });
          p.line(fixed, two.map((v) => v / 1e6), { color: ink.theory, width: 5, alpha: 0.6, count });
          p.line(fixed, one.map((v) => v / 1e6), { color: ink.random, width: 1.75, count });
        },
      }),
      chart({
        id: "difference",
        label: "Single curve minus two curves, in thousands",
        height: 310,
        span: 6,
        scrub: true,
        x,
        y: { min: -most, max: most, label: "Error of the single curve, thousands", format: (v) => num(v, 0) },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1.25 });
          p.rule("x", fair, { color: ink.ink3, width: 1.25 });
          p.line(fixed, gap, { color: ink.random, width: 3, count: Math.round(t * 80) + 1 });
        },
        over: (p, t, ink) => {
          if (t <= 0) return;
          const k = Math.round(t * 80);
          p.dot(fixed[k], gap[k], ink.random);
          if (k > 10) {
            p.dot(fixed[10], gap[10], ink.ink, 4);
            p.note(`at 1%: ${int(gap[10])}`, fixed[10], gap[10], { color: ink.ink, align: "left", dx: 8, dy: 14 });
          }
        },
      }),
    ];
  },
  readouts: ({ two, one }, _, t) => {
    const k = Math.round(t * 80);
    return [
      { label: "Two curves, millions", value: million(two[k]), ink: "theory" },
      { label: "Single curve, millions", value: million(one[k]), ink: "random" },
      { label: "Error, thousands", value: int((one[k] - two[k]) / 1000) },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Two curves" },
    { mark: "line", ink: "random", label: "Single curve from the quoted swaps" },
    { mark: "dash", ink: "ink3", label: "Fair rate today" },
  ],
});

const END = 0.015;

/** A term swap hedged with an overnight swap, through a calm half year and a wild one. */
const walk = scene<{ end: number; third: boolean; seed: number }, { day: Float64Array; swap: Float64Array; hedge: Float64Array; both: Float64Array; extraPart: Float64Array; termRate: Float64Array; overnightRate: Float64Array }>({
  title: "A hedge on the wrong rate",
  description:
    "Made-up rates over 250 days. On the left, the fair rates of an overnight swap and of a swap on a term rate move together, a few hundredths of a point apart. After 125 days the term rate pulls away. On the right, a desk receives the fixed rate in the term swap and pays it in the overnight swap. In the first half its two results cancel almost perfectly. In the second half the sum falls by several million, although the total DV01 was zero all the time. With a third contract on the difference of the two rates, the sum stays near zero.",
  initial: { end: END, third: false, seed: 15 },
  seconds: 12,
  controls: [
    { slider: "end", label: "Extra on the last day", min: 0.001, max: 0.036, step: 0.0005, text: (v) => `${num(100 * v, 2)} points` },
    { toggle: "third", label: "Add a swap of the term rate against the overnight rate" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A desk receives the fixed rate in a swap on a one-year bank rate and pays the fixed rate in an overnight swap. Both run over four years on 100 million, and the total DV01 is zero. Then the extra of the bank rate climbs from 0.08 to 1.50 points. How many millions does the desk lose?",
        min: 0,
        max: 10,
        step: 0.1,
        start: 0,
        truth: 5.3,
        format: (v) => `${num(v, 1)} million`,
        why: "The desk must pay the higher floating rate in one contract, and it does not receive it in the other one: $1.42$ million a year for four years, $1.42 \\times 3.7 = 5.3$.",
      },
      caption: "In the first half year the thick line is flat. In the second half the two swaps no longer belong together.",
    },
    {
      from: 0,
      to: 0.5,
      caption: "The first half alone. Rates move a lot, each swap gains and loses, and the sum stays near zero. A report from these months would call the hedge excellent.",
    },
    {
      from: 0,
      to: 1,
      params: { third: true },
      predict: {
        question: "The desk adds a third swap, in which it receives the bank rate and pays the overnight rate plus a fixed margin. What happens to the sum when the extra climbs?",
        options: ["It stays near zero", "It falls twice as fast", "It rises by several million"],
        answer: 0,
        reveal: "The third contract pays exactly the difference that hurt the desk. The risk had a name of its own all along, and so it needs a hedge of its own.",
      },
      caption: "Two kinds of rates are two risks. **A curve for each of them shows both.**",
    },
  ],
  time: { name: "Day", text: (t) => num(Math.round(t * 250), 0) },
  world: ({ end, third, seed }) => {
    const rng = createRng(seed);
    const { shift, extra: more } = days(() => rng.normal(), end);
    const day = range(0, 250, 250);
    const all = Array.from(day, (_, i) => desk(shift[i], more[i]));
    // The third swap pays the extra above its first-day level.
    const basis = Array.from(day, (_, i) => {
      const { both } = desk(shift[i], more[i]);
      const { both: without } = desk(shift[i], more[0]);
      return -(both - without);
    });
    const added = Float64Array.from(basis, (v) => (third ? v : 0));
    return {
      day,
      swap: Float64Array.from(all, (r) => r.swap / 1e6),
      hedge: Float64Array.from(all, (r) => r.hedge / 1e6),
      extraPart: added.map((v) => v / 1e6),
      both: Float64Array.from(all, (r, i) => (r.both + added[i]) / 1e6),
      overnightRate: shift.map((s) => overnightSwap + s),
      termRate: shift.map((s, i) => overnightSwap + s + more[i]),
    };
  },
  panels: ({ day, swap, hedge, both, extraPart, termRate, overnightRate }, { third }) => {
    const x = { min: 0, max: 250, ticks: [0, 50, 100, 150, 200, 250], label: "Day" };
    const top = Math.max(0.05, ...termRate) + 0.003;
    const low = Math.min(0.03, ...overnightRate) - 0.002;
    const most = Math.max(2, ...[swap, hedge, both, extraPart].flatMap((v) => Array.from(v, Math.abs))) * 1.1;
    return [
      chart({
        id: "rates",
        label: "Fair rate of the overnight swap and of the term swap",
        height: 310,
        span: 5,
        scrub: true,
        reveal: true,
        x,
        y: { min: low, max: top, label: "Fair swap rate, four years", format: (v) => pct(v, 1) },
        still: (p, ink) => {
          p.line(day, termRate, { color: ink.random, width: 2.5 });
          p.line(day, overnightRate, { color: ink.drift, width: 2 });
        },
      }),
      chart({
        id: "result",
        label: "Result of each contract and of the desk, in millions",
        height: 310,
        span: 7,
        scrub: true,
        reveal: true,
        x,
        y: { min: -most, max: most, label: "Result since day 0, millions", format: (v) => num(v, 0) },
        still: (p, ink) => {
          p.line(day, swap, { color: ink.random, width: 1.75 });
          p.line(day, hedge, { color: ink.drift, width: 1.75 });
          if (third) p.line(day, extraPart, { color: ink.theory, width: 1.75 });
          p.line(day, both, { color: ink.ink, width: 3 });
        },
        over: (p, t, ink) => p.dot(day[Math.round(t * 250)], both[Math.round(t * 250)], ink.ink),
      }),
    ];
  },
  readouts: ({ both, termRate, overnightRate }, _, t) => {
    const k = Math.round(t * 250);
    return [
      { label: "Extra of the term rate", value: `${num(100 * (termRate[k] - overnightRate[k]), 2)} points`, ink: "random" },
      { label: "Result of the desk, millions", value: num(both[k], 2) },
    ];
  },
  legend: ({ third }) => [
    { mark: "line", ink: "random", label: "Swap on the term rate" },
    { mark: "line", ink: "drift", label: "Overnight swap" },
    ...(third ? [{ mark: "line", ink: "theory", label: "Term against overnight" } as const] : []),
    { mark: "line", ink: "ink", label: "The desk" },
  ],
});

export const scenes = { "floating-side-and-its-extra": extra, "old-swap-two-curves": old, "extra-walks-away": walk };
