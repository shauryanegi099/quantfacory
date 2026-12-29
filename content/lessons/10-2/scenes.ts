import { chart, ease, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { average, call, copyOf, discount, grows, MARKET, put, riskNeutral, weights, type Claim, type Market } from "./maths";

const D = discount();
const Q = riskNeutral();
const PRICE = copyOf(call).price;
const signed = (v: number, digits = 2) => (Number(v.toFixed(digits)) > 0 ? `+${num(v, digits)}` : num(v, digits));

const share: Claim = (S) => S;
const bank: Claim = () => 1;
const INVESTMENTS: [string, Claim][] = [
  ["bank", bank],
  ["share", share],
  ["call", call],
  ["put", put],
];

const market = (rate: number): Market => ({ ...MARKET, r: rate / 100 });

/** Move the weight on a rise from the real chance p to q, and watch every average return meet the bank. */
const shiftTheWeights = scene<{ real: number; rate: number }, { q: number }>({
  title: "Shift the weights until nothing is better than the bank",
  description:
    "On the left, two bars show the weights of the two outcomes, 90 and 120. They start at the real chances, 35 and 65 per cent. Below them a marker shows the average share price. During the animation the weight moves from the upper to the lower outcome, and the marker slides to the left. On the right, four bars show what 100 become on average in the bank, in the share, in the call and in the put. At the real chances they differ widely: about 105, 110, 136 and 74. As the weights move they come closer, and at a weight of 50.4 per cent on the rise all four stand at 105.13.",
  initial: { real: 65, rate: 5 },
  seconds: 7,
  controls: [
    { slider: "real", label: "Real chance of a rise, P", min: 10, max: 90, step: 5, text: (v) => `${v}%` },
    { slider: "rate", label: "Interest rate", min: 0, max: 15, step: 1, text: (v) => `${v}%` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A share at 100 ends at 120 or at 90. A rise has a real chance of 65%, so on average the share beats the bank, which pays 5%. Which weight on the rise would make the share **exactly as good as the bank** on average?",
        min: 0,
        max: 100,
        step: 0.1,
        start: 65,
        truth: 50.4,
        format: (v) => `${num(v, 1)}%`,
        why: "The bank turns 100 into 105.13. The average of 120 and 90 is 105.13 when 120 has a weight of 50.4%. This number is called q. It comes from prices, not from counting rises.",
      },
      caption: "The outcomes stay where they are. Only the weights move. At 50.4%, share, call, put and bank **all** grow to 105.13 on average.",
    },
    {
      from: 0,
      to: 1,
      params: { real: 35 },
      predict: { question: "Another world: the share costs the same, but a rise has a real chance of only 35%. Where will the weights meet the bank now?", options: ["At a lower weight on the rise", "At the same 50.4%", "Nowhere"], answer: 1, reveal: "The price of the share, the outcomes and the rate are the same. Nothing else goes into q." },
      caption: "Now the weight moves the other way and stops at the same place. P is about the world. **Q is about prices.** They need not agree, and Q can lie on either side.",
    },
    { from: 0, to: 1, params: { real: 65, rate: 10 }, caption: "With interest at 10% the bank is harder to match, so the weight on the rise must be larger: 68.4%. Nobody has become more optimistic. Only the target has moved." },
  ],
  time: { name: "From P to Q", text: (t, { q }, { real }) => `weight on the rise ${pct(real / 100 + ease(t) * (q - real / 100), 1)}` },
  world: ({ rate }) => ({ q: riskNeutral(market(rate)) }),
  panels: ({ q }, { real, rate }) => {
    const m = market(rate);
    const at = (t: number) => real / 100 + ease(t) * (q - real / 100);
    const top = Math.max(160, ...INVESTMENTS.map(([, c]) => grows(c, real / 100, m))) * 1.08;
    return [
      chart({
        id: "weights",
        label: "Weights of the two outcomes",
        height: 350,
        span: 6,
        x: { min: 80, max: 130, ticks: [90, 100, 110, 120], label: "Share price in a year" },
        y: { min: 0, max: 1, format: (v) => pct(v, 0), label: "Weight" },
        draw: (p, t, ink) => {
          const w = at(t);
          p.bars([87.5], 5, [1 - w], ink.drift, { gap: 0, alpha: 0.8 });
          p.bars([117.5], 5, [w], ink.drift, { gap: 0, alpha: 0.8 });
          p.rule("x", m.S0 / discount(m), { color: ink.theory, width: 1.75 });
        },
        over: (p, t, ink) => {
          const w = at(t);
          p.note(pct(1 - w, 1), 90, 1 - w, { align: "center", dy: -10 });
          p.note(pct(w, 1), 120, w, { align: "center", dy: -10 });
          const mean = average(share, w, m);
          p.dot(mean, 0.03, ink.random, 7);
          p.note(`average ${num(mean, 1)}`, mean, 0.03, { align: "center", dy: -16, color: ink.random });
        },
      }),
      chart({
        id: "growth",
        label: "What 100 become on average",
        height: 350,
        span: 6,
        x: { min: 0, max: INVESTMENTS.length, ticks: [] },
        y: { min: 0, max: top, label: "What 100 become on average" },
        margin: { bottom: 30 },
        draw: (p, t, ink) => {
          INVESTMENTS.forEach(([, claim], i) => p.bars([i + 0.15], 0.7, [grows(claim, at(t), m)], i ? ink.drift : ink.theory, { gap: 0, alpha: 0.85 }));
          p.rule("y", 100 / discount(m), { color: ink.theory, width: 1.75 });
        },
        over: (p, t, ink) => {
          INVESTMENTS.forEach(([name, claim], i) => {
            const v = grows(claim, at(t), m);
            p.text(name, p.x(i + 0.5), p.box.bottom + 20, { align: "center", color: ink.ink2, weight: 500 });
            p.note(num(v, 1), i + 0.5, v, { align: "center", dy: -10 });
          });
        },
      }),
    ];
  },
  readouts: ({ q }, { real, rate }, t) => {
    const w = real / 100 + ease(t) * (q - real / 100);
    return [
      { label: "Weight on the rise", value: pct(w, 1), theory: pct(q, 1), ink: "drift" },
      { label: "Average share price", value: num(average(share, w, market(rate)), 2), theory: num(100 / discount(market(rate)), 2), ink: "random" },
      { label: "Best minus worst average", value: num(Math.max(...INVESTMENTS.map(([, c]) => grows(c, w, market(rate)))) - Math.min(...INVESTMENTS.map(([, c]) => grows(c, w, market(rate)))), 1) },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Weights, and average growth" },
    { mark: "dot", ink: "random", label: "Average share price" },
    { mark: "dash", ink: "theory", label: "The bank" },
  ],
});

const YEARS = 200;

const twoJobs = scene<{ real: number; seed: number }, { count: Float64Array; loss: number }>({
  title: "Two jobs, two numbers",
  description:
    "The left chart is about forecasting. Year after year the share rises or falls, and a line shows the part of years with a rise so far. It settles at the real chance P. A dashed line marks q, which it misses. The right chart is about pricing. Each year one dealer quotes the call at its average payoff under P and another at its average under Q. Clients who can build the copy trade with whoever is wrong. The losses of the dealer who uses P add up along a straight line. The dealer who uses Q stays at zero.",
  initial: { real: 65, seed: 6 },
  seconds: 10,
  controls: [{ slider: "real", label: "Real chance of a rise, P", min: 5, max: 95, step: 5, text: (v) => `${v}%` }, { seed: true }],
  steps: [
    { from: 0, to: 1, caption: "To **forecast**, use P: the rises settle near 65%, and 50.4% is far off. To **price**, use Q: whoever quotes 12.37 buys from every client who can build the call for 9.59." },
    {
      from: 0,
      to: 1,
      params: { real: 35 },
      predict: { question: "Now a rise has a real chance of only 35%. The dealer who uses P quotes 6.66 for the call. What happens to them?", options: ["They gain, because the call rarely pays", "They still lose the same way", "Nobody trades with them"], answer: 1, reveal: "Clients buy at 6.66, sell the copy for 9.59, and keep the difference. How often the call pays does not matter to them." },
      caption: "Again the forecast is right and the price is wrong. The clients do not need to know the real chance. They only need to notice that the quote is **not the cost of the copy**.",
    },
    { from: 0, to: 1, params: { real: 50, seed: 2 }, caption: "Here P happens to lie next to Q, and the dealer who mixes them up hardly notices. That is luck. Nothing in the market makes the two agree." },
  ],
  time: { name: "Years", text: (t) => `year ${Math.max(1, Math.round(t * YEARS))}` },
  world: ({ real, seed }) => {
    const rng = createRng(seed);
    const count = new Float64Array(YEARS + 1);
    for (let i = 1; i <= YEARS; i++) count[i] = count[i - 1] + (rng.uniform() < real / 100 ? 1 : 0);
    return { count, loss: -Math.abs(D * average(call, real / 100) - PRICE) };
  },
  panels: ({ count, loss }, { real }) => {
    const years = Float64Array.from({ length: YEARS }, (_, i) => i + 1);
    const part = years.map((n) => count[n] / n);
    const seen = (t: number) => Math.max(1, Math.round(t * YEARS));
    return [
      chart({
        id: "forecast",
        label: "Part of the years with a rise",
        height: 340,
        span: 6,
        x: { min: 0, max: YEARS, label: "Year" },
        y: { min: 0, max: 1, format: (v) => pct(v, 0), label: "Part of the years with a rise" },
        draw: (p, t, ink) => {
          p.rule("y", real / 100, { color: ink.drift, width: 1.75 });
          p.rule("y", Q, { color: ink.theory, width: 1.75 });
          p.line(years, part, { color: ink.random, width: 2.5, count: seen(t) });
        },
        over: (p, t, ink) => p.dot(seen(t), part[seen(t) - 1], ink.random, 5),
      }),
      chart({
        id: "pricing",
        label: "What each dealer has lost to clients who can build the copy",
        height: 340,
        span: 6,
        x: { min: 0, max: YEARS, label: "Year" },
        y: { min: -1000, max: 100, label: "Result of quoting, added up" },
        draw: (p, t, ink) => {
          const n = seen(t);
          p.line([0, n], [0, n * loss], { color: ink.drift, width: 2.5 });
          p.line([0, n], [0, 0], { color: ink.theory, width: 2.5 });
        },
        over: (p, t, ink) => {
          const n = seen(t);
          p.dot(n, n * loss, ink.drift, 5);
          p.dot(n, 0, ink.theory, 5);
        },
      }),
    ];
  },
  readouts: ({ count, loss }, { real }, t) => {
    const n = Math.max(1, Math.round(t * YEARS));
    return [
      { label: "Rises so far", value: pct(count[n] / n, 1), ink: "random" },
      { label: "Quote under P", value: num(D * average(call, real / 100), 2), ink: "drift" },
      { label: "Quote under Q", value: num(PRICE, 2), ink: "theory" },
      { label: "Dealer with P", value: signed(n * loss, 0), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "What happens" },
    { mark: "line", ink: "drift", label: "P: the real chance" },
    { mark: "line", ink: "theory", label: "Q: from prices" },
  ],
});

const DRAWS = 400;

const reweigh = scene<{ real: number; seed: number }, { rises: boolean[]; plain: Float64Array; weighted: Float64Array }>({
  title: "Real years, corrected weights",
  description:
    "Years are drawn from the real world, where a rise has a chance of 65 per cent. On the left each year is a dot at 90 or at 120, and its size is its weight. Years with a rise count 0.78 and years with a fall count 1.42. On the right, two running averages of the discounted payoff of the call. The plain one settles at 12.37. The weighted one settles at 9.59, the price.",
  initial: { real: 65, seed: 4 },
  seconds: 9,
  controls: [{ slider: "real", label: "Real chance of a rise, P", min: 20, max: 80, step: 5, text: (v) => `${v}%` }, { seed: true }],
  steps: [
    { from: 0, to: 0.5, caption: "Every dot is a real year. Good years come too often for pricing, so each of them counts **a little less than one**. Bad years come too rarely, so each counts more." },
    { from: 0.5, to: 1, caption: "The plain average heads for 12.37, the average payoff under P. The weighted one heads for **9.59, the price**. Same years, same payoffs, other weights." },
    {
      from: 0,
      to: 1,
      params: { real: 35 },
      predict: { question: "Now the years come from a world with a real chance of only 35%. Where will the weighted average go?", options: ["Below 9.59, because rises are rare", "Above 9.59", "To 9.59 again"], answer: 2, reveal: "The weights are q divided by p. They change with p and undo it." },
      caption: "The plain average has moved to 6.66. The weights have turned round: a rise now counts 1.44, and a fall 0.76. The price does not depend on which world the years came from.",
    },
  ],
  time: { name: "Years drawn", text: (t) => String(Math.max(1, Math.round(t * DRAWS))) },
  world: ({ real, seed }) => {
    const rng = createRng(seed);
    const w = weights(real / 100, Q);
    const rises = Array.from({ length: DRAWS }, () => rng.uniform() < real / 100);
    const plain = new Float64Array(DRAWS);
    const weighted = new Float64Array(DRAWS);
    let a = 0;
    let b = 0;
    rises.forEach((rise, i) => {
      a += rise ? 20 : 0;
      b += rise ? 20 * w.rise : 0;
      plain[i] = (D * a) / (i + 1);
      weighted[i] = (D * b) / (i + 1);
    });
    return { rises, plain, weighted };
  },
  panels: ({ rises, plain, weighted }, { real }) => {
    const w = weights(real / 100, Q);
    const x = Float64Array.from({ length: DRAWS }, (_, i) => i + 1);
    const seen = (t: number) => Math.max(1, Math.round(t * DRAWS));
    const jitter = createRng(1);
    const place = Array.from({ length: DRAWS }, () => [jitter.uniform(), jitter.uniform()]);
    return [
      chart({
        id: "dots",
        label: "Years drawn, each as large as its weight",
        height: 340,
        span: 5,
        x: { min: 80, max: 130, ticks: [90, 120], label: "Share price in a year" },
        y: { min: 0, max: 1, ticks: [], label: "One dot, one year" },
        over: (p, t, ink) => {
          const n = seen(t);
          for (let i = 0; i < n; i++) {
            const size = 3.6 * Math.sqrt(rises[i] ? w.rise : w.fall);
            p.dot((rises[i] ? 120 : 90) + (place[i][0] - 0.5) * 14, 0.05 + 0.8 * place[i][1], rises[i] ? ink.drift : ink.random, size);
          }
          p.note(`counts ${num(w.fall, 2)}`, 90, 0.95, { align: "center", color: ink.random });
          p.note(`counts ${num(w.rise, 2)}`, 120, 0.95, { align: "center", color: ink.drift });
        },
      }),
      chart({
        id: "averages",
        label: "Discounted average payoff of the call",
        height: 340,
        span: 7,
        x: { min: 0, max: DRAWS, label: "Years drawn" },
        y: { min: 0, max: 20, label: "Discounted average of the call" },
        draw: (p, t, ink) => {
          p.rule("y", PRICE, { color: ink.theory, width: 1.75 });
          p.rule("y", D * average(call, real / 100), { color: ink.ink3, width: 1.5 });
          p.line(x, plain, { color: ink.random, width: 2, alpha: 0.8, count: seen(t) });
          p.line(x, weighted, { color: ink.drift, width: 2.75, count: seen(t) });
        },
        over: (p, t, ink) => {
          const n = seen(t);
          p.dot(n, plain[n - 1], ink.random, 4.5);
          p.dot(n, weighted[n - 1], ink.drift, 5);
        },
      }),
    ];
  },
  readouts: ({ plain, weighted }, { real }, t) => {
    const n = Math.max(1, Math.round(t * DRAWS));
    return [
      { label: "Plain average", value: num(plain[n - 1], 2), theory: num(D * average(call, real / 100), 2), ink: "random" },
      { label: "Weighted average", value: num(weighted[n - 1], 2), theory: num(PRICE, 2), ink: "drift" },
    ];
  },
  legend: [
    { mark: "dot", ink: "drift", label: "A rise; the weighted average" },
    { mark: "dot", ink: "random", label: "A fall; the plain average" },
    { mark: "dash", ink: "theory", label: "The price" },
  ],
});

export const scenes = { "shift-the-weights": shiftTheWeights, "two-jobs": twoJobs, "reweigh-real-years": reweigh };
