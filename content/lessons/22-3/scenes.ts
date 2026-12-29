import { chart, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { normPdf } from "@/lib/quant/normal";
import { createRng, mixSeed } from "@/lib/quant/rng";
import { amounts, density, forward, SPOT, strikeAt, T, three, volAt, type Three } from "./maths";

const LOW = 0.95;
const HIGH = 1.35;
const views = scene<{ strike: number }, { rates: Float64Array }>({
  title: "One contract, two views",
  description:
    "The contract gives the right to get 100 euros for 112 dollars. The euro price at the end moves from 0.95 to 1.35 dollars. On the left the value in dollars is zero up to 1.12 and then rises along a straight line: a call on the euro. On the right the same value is counted in euros and drawn against the price of a dollar. There it falls along a straight line and is zero from 0.893 euros on: a put on the dollar. In euros it can never be worth more than 100.",
  initial: { strike: 1.12 },
  seconds: 8,
  controls: [{ slider: "strike", label: "Dollars to pay for each euro", min: 1.02, max: 1.22, step: 0.02, text: (v) => num(v, 2) }],
  steps: [
    { from: 0, to: 1, caption: "The contract: you may get 100 euros for 112 dollars. On the left an American counts in dollars and sees a call on the euro. On the right a European partner counts in euros and sees the right to get rid of dollars at a fixed price: **a put on the dollar**." },
    {
      from: 0.4,
      to: 1,
      predict: {
        question: "The euro goes to 2, to 10, to 1,000 dollars. How far can the value of the contract rise?",
        options: ["Without a limit, in both currencies", "Without a limit in dollars, but never above 100 in euros", "Never above 112 in either"],
        answer: 1,
        reveal: "The contract delivers 100 euros and costs some dollars. In euros it is worth 100 less the price of these dollars.",
      },
      caption: "Both are right, and both pictures are the same contract. So **every sentence about a currency option must name the unit**: which money is counted, and which one is the good.",
    },
    { from: 0, to: 0.75, params: { strike: 1.04 }, caption: "Another strike: 1.04 dollars for a euro on the left, and $1/1.04 = 0.962$ euros for a dollar on the right. At every moment the two values are the same amount of money. Divide the dollars by the rate, and you have the euros." },
  ],
  time: { name: "Rate at the end", text: (t) => `${num(LOW + (HIGH - LOW) * t, 3)} dollars for a euro` },
  world: () => ({ rates: range(LOW, HIGH, 200) }),
  panels: ({ rates }, { strike }) => {
    const at = (t: number) => LOW + (HIGH - LOW) * t;
    const usd = (s: number) => 100 * Math.max(s - strike, 0);
    const eur = (s: number) => usd(s) / s;
    return [
      chart({
        id: "dollars",
        label: "Counted in dollars: a call on the euro",
        height: 320,
        span: 6,
        scrub: true,
        x: { min: LOW, max: HIGH, ticks: [1, 1.1, 1.2, 1.3], format: (v) => num(v, 1), label: "Price of one euro, in dollars" },
        y: { min: 0, max: 34, ticks: [0, 10, 20, 30], label: "Value at the end, dollars" },
        still: (p, ink) => {
          p.line(rates, rates.map(usd), { color: ink.drift, width: 3 });
          p.rule("x", strike, { color: ink.theory });
        },
        over: (p, t, ink) => p.dot(at(t), usd(at(t)), ink.drift, 7),
      }),
      chart({
        id: "euros",
        label: "Counted in euros: a put on the dollar",
        height: 320,
        span: 6,
        x: { min: 1 / HIGH, max: 1 / LOW, ticks: [0.8, 0.9, 1], format: (v) => num(v, 1), label: "Price of one dollar, in euros" },
        y: { min: 0, max: 34, ticks: [0, 10, 20, 30], label: "Value at the end, euros" },
        still: (p, ink) => {
          p.line(rates.map((s) => 1 / s), rates.map(eur), { color: ink.random, width: 3 });
          p.rule("x", 1 / strike, { color: ink.theory });
        },
        over: (p, t, ink) => p.dot(1 / at(t), eur(at(t)), ink.random, 7),
      }),
    ];
  },
  readouts: (_, { strike }, t) => {
    const s = LOW + (HIGH - LOW) * t;
    const v = 100 * Math.max(s - strike, 0);
    return [
      { label: "The rate", value: `1 euro = ${num(s, 3)} dollars, 1 dollar = ${num(1 / s, 3)} euros` },
      { label: "Worth in dollars", value: num(v, 2), ink: "drift" },
      { label: "Worth in euros", value: num(v / s, 2), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Value in dollars" },
    { mark: "line", ink: "random", label: "Value in euros" },
    { mark: "dash", ink: "theory", label: "Where it begins to pay" },
  ],
});

const STEPS = 120;
const strikes = scene<{ vol: number; delta: number; seed: number }, { paths: Float64Array[]; times: Float64Array; put: Float64Array; call: Float64Array }>({
  title: "Strikes that move",
  description:
    "Possible paths of the euro price over one year spread out like a fan. Two curves run with the fan: the strikes of the call and the put with a delta of 25 percent. At 8 percent volatility and three months the strike of the call lies 2.8 percent above the forward price. If the volatility doubles, it moves to 5.9 percent. As the expiry goes from zero to a year, the two strikes move apart like the square root of time.",
  initial: { vol: 8, delta: 25, seed: 4 },
  seconds: 8,
  controls: [
    { slider: "vol", label: "Volatility", min: 4, max: 20, step: 1, text: (v) => `${num(v, 0)}%` },
    { slider: "delta", label: "Size of the delta", min: 5, max: 45, step: 5, text: (v) => `${num(v, 0)}%` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.25,
      params: { vol: 16 },
      guess: {
        question: "A bank quotes a three-month call with a delta of 25%. At a volatility of 8% its strike lies 2.8% above the forward price. Overnight the volatility doubles to 16%. How far above the forward does the 25-delta strike lie now?",
        min: 0,
        max: 12,
        step: 0.1,
        start: 2.8,
        truth: 5.9,
        format: (v) => `${num(v, 1)}%`,
        why: "A delta of 25% means about 0.67 typical moves away. If the typical move doubles, so does the distance.",
      },
      caption: "Same name, other contract. **A quote in delta names a place in the fan, and not a price of the euro.** Yesterday's 25-delta call has another delta today.",
    },
    { from: 0.25, to: 1, params: { vol: 8 }, caption: "Back to 8%, and the expiry moves on. The two strikes follow the fan like the square root of time. A list of 25-delta options compares like with like at every expiry." },
    { from: 0, to: 1, params: { delta: 10 }, caption: "With a delta of 10% the strikes lie further out, 1.28 typical moves away. About one path in ten ends beyond each of them. **A delta is roughly a chance**, and that makes it a good name for a strike." },
  ],
  time: { name: "Expiry", text: (t) => `${num(t * 12, 1)} months` },
  world: ({ vol, delta, seed }) => {
    const times = range(0, 1, STEPS);
    const v = vol / 100;
    const paths = Array.from({ length: 80 }, (_, i) => {
      const rng = createRng(mixSeed(seed, i));
      const out = new Float64Array(STEPS + 1);
      let w = 0;
      out[0] = SPOT;
      for (let k = 1; k <= STEPS; k++) {
        w += rng.normal() / Math.sqrt(STEPS);
        out[k] = forward(times[k]) * Math.exp(v * w - (v * v * times[k]) / 2);
      }
      return out;
    });
    return { paths, times, put: times.map((y) => strikeAt(delta / 100, v, y, -1)), call: times.map((y) => strikeAt(delta / 100, v, y, 1)) };
  },
  panels: ({ paths, times, put, call }, { vol }) => {
    const spread = Math.max(0.12, (3 * vol) / 100);
    const [low, high] = [SPOT * Math.exp(-spread * 0.85), SPOT * Math.exp(spread * 0.95)];
    const at = (t: number) => Math.max(2, Math.round(t * STEPS));
    const months = times.map((y) => 12 * y);
    const curve = (y: number) => {
      const s = (vol / 100) * Math.sqrt(y);
      const x = range(low, high, 160);
      return { x, d: x.map((v) => normPdf((Math.log(v / forward(y)) + (s * s) / 2) / s) / (s * v)) };
    };
    const top = Math.max(...curve(0.1).d) * 1.1;
    return [
      chart({
        id: "fan",
        label: "Possible paths of the euro, and the two strikes",
        height: 340,
        span: 8,
        scrub: true,
        reveal: true,
        x: { min: 0, max: 12, ticks: [0, 3, 6, 9, 12], label: "Months to expiry" },
        y: { min: low, max: high, format: (v) => num(v, 2), label: "Dollars for a euro" },
        still: (p, ink) => {
          for (const path of paths) p.line(months, path, { color: ink.random, width: 1, alpha: 0.35 });
          p.line(months, times.map(forward), { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(months, call, { color: ink.drift, width: 3 });
          p.line(months, put, { color: ink.drift, width: 3 });
        },
        over: (p, t, ink) => {
          p.dot(12 * t, call[Math.round(t * STEPS)], ink.drift);
          p.dot(12 * t, put[Math.round(t * STEPS)], ink.drift);
        },
      }),
      chart({
        id: "ends",
        label: "The distribution at this expiry, with the strikes",
        height: 340,
        span: 4,
        x: { min: 0, max: top, ticks: [], label: "How often" },
        y: { min: low, max: high, format: (v) => num(v, 2), label: "Dollars for a euro" },
        draw: (p, t, ink) => {
          const y = times[at(t)];
          const { x, d } = curve(y);
          p.line(d.map((v) => Math.min(v, top)), x, { color: ink.random, width: 2.5 });
          p.rule("y", call[at(t)], { color: ink.drift, width: 2, dash: [] });
          p.rule("y", put[at(t)], { color: ink.drift, width: 2, dash: [] });
        },
      }),
    ];
  },
  readouts: ({ times, put, call }, { vol }, t) => {
    const i = Math.round(t * STEPS);
    const f = forward(times[i]);
    return [
      { label: "Typical move until then", value: pct((vol / 100) * Math.sqrt(times[i]), 1), ink: "random" },
      { label: "Strike of the call", value: `${num(call[i], 4)}, ${pct(call[i] / f - 1, 1)} above the forward`, ink: "drift" },
      { label: "Strike of the put", value: `${num(put[i], 4)}, ${pct(1 - put[i] / f, 1)} below`, ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Possible paths" },
    { mark: "dash", ink: "theory", label: "Forward price" },
    { mark: "line", ink: "drift", label: "Strikes with this delta" },
  ],
});

const POINTS = 160;
const F = forward(T);
const smile = scene<{ atm: number; rr: number; bf: number }, { t: Three; k: Float64Array; vols: Float64Array; law: Float64Array }>({
  title: "Three quotes, a whole smile",
  description:
    "Three dots stand for the quoted volatilities of the 25-delta put, the middle and the 25-delta call. A curve is drawn through them from low to high strikes. With only the middle quote it is flat. The butterfly quote lifts both sides. The risk reversal tilts the curve: at minus 1.2 points puts on the euro are dearer than calls. Below, bars show how many of the three quoted options stand behind the option at the moving strike. A second drawing shows the density of the rate at expiry. With a risk reversal of minus 3 points it goes below zero on the right.",
  initial: { atm: 8, rr: -1.2, bf: 0.25 },
  seconds: 9,
  controls: [
    { slider: "atm", label: "Middle", min: 5, max: 14, step: 0.5, text: (v) => `${num(v, 1)}%` },
    { slider: "rr", label: "Risk reversal", min: -3, max: 3, step: 0.2, text: (v) => `${v < 0 ? "−" : ""}${num(Math.abs(v), 1)} points` },
    { slider: "bf", label: "Butterfly", min: 0, max: 1, step: 0.05, text: (v) => `${num(v, 2)} points` },
  ],
  steps: [
    { from: 0, to: 1, params: { rr: 0, bf: 0.25 }, caption: "The bank quotes the middle, 8%, and a butterfly of 0.25: both sides are a quarter of a point dearer than the middle. The curve through the three dots prices every strike in between, and beyond." },
    {
      from: 0,
      to: 1,
      params: { rr: -1.2 },
      predict: {
        question: "Now the bank adds a risk reversal of −1.2 points for the 25-delta options. Which option has become dearer?",
        options: ["The put on the euro, with the low strike", "The call on the euro, with the high strike", "Both, by 1.2 points"],
        answer: 0,
        reveal: "The risk reversal is the volatility of the call less that of the put. A negative number says that protection against a falling euro costs more.",
      },
      caption: "Watch the bars. Between two dots the option is a mix of its neighbours. **Beyond the first dot they have different signs, and two are larger than 1**: there the method sells one option to pay for others.",
    },
    { from: 0, to: 1, params: { rr: -3, bf: 0.2 }, caption: "A strong tilt with a small bend. The curve still meets all three quotes. But on the right it plunges, and **the distribution falls below zero**. A chance cannot be negative. Three quotes do not protect you from nonsense far out." },
  ],
  time: { name: "Strike", text: (t) => num(F * (0.92 + 0.2 * t), 3) },
  world: ({ atm, rr, bf }) => {
    const t = three({ atm: atm / 100, rr: rr / 100, bf: bf / 100 });
    const k = range(0.92 * F, 1.12 * F, POINTS);
    return { t, k, vols: k.map((v) => 100 * (volAt(v, t) || 0)), law: k.map((v) => density(v, t)) };
  },
  panels: ({ t: q, k, vols, law }, { atm }) => {
    const x = { min: k[0], max: k[POINTS], ticks: [1.05, 1.1, 1.15, 1.2], format: (v: number) => num(v, 2), label: "Strike, dollars for a euro" };
    const at = (t: number) => Math.round(t * POINTS);
    const seen = [...vols].filter((v) => v > 0);
    const peak = Math.max(...law);
    return [
      chart({
        id: "smile",
        label: "Implied volatility for each strike",
        height: 300,
        span: 6,
        scrub: true,
        x,
        y: { min: Math.min(atm - 3, ...seen) - 0.3, max: Math.min(Math.max(atm + 4, ...seen) + 0.3, atm + 10), format: (v) => `${num(v, 0)}%`, label: "Volatility" },
        still: (p, ink) => p.rule("y", atm, { color: ink.theory }),
        draw: (p, t, ink) => p.line(k, vols, { color: ink.drift, width: 3, count: at(t) + 1 }),
        over: (p, t, ink) => {
          q.strikes.forEach((s, i) => p.dot(s, 100 * q.vols[i], ink.random, 6));
          p.dot(k[at(t)], vols[at(t)], ink.drift);
        },
      }),
      chart({
        id: "law",
        label: "The distribution of the rate that these prices contain",
        height: 300,
        span: 6,
        x,
        y: { min: -0.12 * peak, max: 1.1 * peak, ticks: [0], label: "Density at expiry" },
        draw: (p, t, ink) => {
          const n = at(t) + 1;
          p.line([k[0], k[POINTS]], [0, 0], { color: ink.ink3, width: 1.5 });
          p.line(k, law, { color: ink.random, width: 2.5, count: n });
          const below = Array.from(law.subarray(0, n), (v) => Math.min(v, 0));
          if (below.some((v) => v < -0.001 * peak)) p.band(k.subarray(0, n), below, below.map(() => 0), ink.random, 0.6);
        },
        over: (p, t) => {
          if (law.subarray(0, at(t) + 1).some((v) => v < -0.002 * peak)) p.text("below zero", p.box.right, p.box.bottom - 40, { align: "right" });
        },
      }),
      chart({
        id: "amounts",
        label: "How many of the three quoted options stand behind this strike",
        height: 150,
        span: 12,
        x: { min: 0, max: 3, ticks: [0.5, 1.5, 2.5], format: (v) => (v < 1 ? "25-delta put" : v < 2 ? "Middle" : "25-delta call"), label: "" },
        y: { min: -1.6, max: 1.6, ticks: [-1, 0, 1], label: "Number of options" },
        draw: (p, t, ink) => {
          const x3 = amounts(k[at(t)], q);
          p.line([0, 3], [0, 0], { color: ink.ink3, width: 1.5 });
          x3.forEach((v, i) => {
            const h = Math.max(-1.6, Math.min(1.6, v));
            p.band([i + 0.3, i + 0.7], [Math.min(h, 0), Math.min(h, 0)], [Math.max(h, 0), Math.max(h, 0)], v < 0 ? ink.random : ink.drift, 0.75);
          });
        },
      }),
    ];
  },
  readouts: ({ t: q, k, vols }, _, t) => {
    const i = Math.round(t * POINTS);
    const x3 = amounts(k[i], q);
    return [
      { label: "Volatility at this strike", value: vols[i] > 0 ? `${num(vols[i], 2)}%` : "none: the price is below zero", ink: "drift" },
      { label: "Put, middle, call", value: x3.map((v) => `${v < -0.005 ? "−" : ""}${num(Math.abs(v), 2)}`).join("  ") },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "The three quotes" },
    { mark: "line", ink: "drift", label: "Vanna-volga curve" },
    { mark: "dash", ink: "theory", label: "Middle volatility" },
    { mark: "line", ink: "random", label: "Density" },
  ],
});

export const scenes = { "one-contract-two-views": views, "strikes-that-move": strikes, "three-quotes-a-smile": smile };
