import { chart, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { mean, std } from "@/lib/quant/stats";
import { convertible, deltaAt, hazardAt, hedgedYears, SHARE, valueAt, YEARS, type Holder } from "./maths";

const SLICES = 50;
const shares = range(5, 180, 175);
const curve = (v: Float64Array) => shares.map((s) => valueAt(v, s));

const above = scene<{ vol: number; hazard: number }, { slices: Float64Array[]; floor: Float64Array[] }>({
  title: "Bond below, share above",
  description:
    "The value of a five-year convertible bond without interest is drawn against the price of the share. One bond can be exchanged for one share. On the left the curve runs along the value of the bond alone, 75.5. On the right it runs along the share price. In between it lies above both: with the share at 80 the convertible is worth 100.4. As the years pass, the left side rises towards 100 and the right side sinks onto the share, until at the end there is a kink: 100 or the share, whichever is more.",
  initial: { vol: 30, hazard: 3 },
  seconds: 8,
  controls: [
    { slider: "vol", label: "Volatility of the share", min: 10, max: 60, step: 5, text: (v) => `${num(v, 0)}%` },
    { slider: "hazard", label: "Defaults a year", min: 0, max: 12, step: 1, text: (v) => `${num(v, 0)}%` },
  ],
  steps: [
    {
      from: 0,
      to: 0.04,
      guess: {
        question: "A firm's ordinary five-year bond, without interest, is worth 75.5. Its share costs 80. Now the firm sells the same bond with one more right: at any time you may exchange it for one share. What is this bond worth?",
        min: 60,
        max: 130,
        step: 0.1,
        start: 80,
        truth: 100.4,
        format: (v) => num(v, 1),
        why: "It is worth more than the bond and more than the share, because you may choose later. The right to exchange is worth about 25.",
      },
      caption: "On the left it lives like a bond, on the right like a share. **In the middle the right to choose is worth most.**",
    },
    { from: 0.04, to: 1, caption: "The years pass. On the left the bond gets dearer, because its 100 come closer. On the right the curve sinks onto the share. At the end nothing is left to choose: 100, or the share if it is worth more." },
    { from: 0, to: 0.04, params: { vol: 50 }, caption: "With a wilder share the middle rises, and the two ends stay. This is why buyers of convertibles like restless shares, and why **firms with restless shares can borrow without paying interest**." },
  ],
  time: { name: "Time", text: (t) => `${num(t * YEARS, 1)} years` },
  world: ({ vol, hazard }) => {
    const terms = { vol: vol / 100, hazard: hazard / 100 };
    return { slices: convertible(terms, SLICES), floor: convertible({ ...terms, exchange: false }, SLICES) };
  },
  panels: ({ slices, floor }) => {
    const at = (t: number) => Math.round(t * SLICES);
    return [
      chart({
        id: "value",
        label: "Value of the convertible for each price of the share",
        height: 360,
        span: 12,
        x: { min: 0, max: 180, ticks: [0, 40, 80, 120, 160], label: "Price of the share" },
        y: { min: 0, max: 205, ticks: [0, 50, 100, 150, 200], label: "Value" },
        still: (p, ink) => p.line([0, 180], [0, 180], { color: ink.random, width: 2 }),
        draw: (p, t, ink) => {
          const b = valueAt(floor[at(t)], SHARE);
          p.line([0, 180], [b, b], { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(shares, curve(slices[at(t)]), { color: ink.drift, width: 3.5 });
        },
        over: (p, t, ink) => {
          p.dot(SHARE, valueAt(slices[at(t)], SHARE), ink.drift, 6);
          p.note("share at 80", SHARE, valueAt(slices[at(t)], SHARE), { dx: -8, dy: -10, align: "right" });
        },
      }),
    ];
  },
  readouts: ({ slices, floor }, _, t) => {
    const i = Math.round(t * SLICES);
    const v = valueAt(slices[i], SHARE);
    const b = valueAt(floor[i], SHARE);
    return [
      { label: "Convertible, share at 80", value: num(v, 1), ink: "drift" },
      { label: "The bond alone", value: num(b, 1), ink: "theory" },
      { label: "Shares that move like it", value: num(deltaAt(slices[i], SHARE), 2) },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Convertible" },
    { mark: "dash", ink: "theory", label: "The bond alone" },
    { mark: "line", ink: "random", label: "The share" },
  ],
});

const DAYS = 252;
const FAILS = 170;
const PATHS = 24;
const holder = scene<{ story: string; seed: number }, { all: Holder[] }>({
  title: "A hedged holder",
  description:
    "You hold one convertible that was priced with a volatility of 30 percent, and you sell as many shares as move like it, adjusted every day. Twenty-four possible years are drawn. If the share moves with 15 percent, every year ends with a small loss of about 1.4, whether the share rises or falls. If it moves with 45 percent, the years end with a gain of about 2.4. If the firm fails in the eighth month, the results jump apart: by about 20 points down where the share had been low before, and up where it had been high.",
  initial: { story: "calm", seed: 11 },
  seconds: 9,
  controls: [
    { choice: "story", label: "What the share does", options: [{ value: "calm", label: "calm, 15% volatility" }, { value: "wild", label: "wild, 45% volatility" }, { value: "fails", label: "30%, and the firm fails" }] },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      predict: {
        question: "You hold the convertible and sell 0.7 shares against it, adjusted every day. The share turns out calmer than the price assumed: 15% and not 30%. What happens over the year?",
        options: ["You gain in years in which the share falls", "You gain in years in which it rises", "You lose a little, whichever way it goes"],
        answer: 2,
        reveal: "The hedge has taken the direction out. What you own is the bend of the curve, and you paid for more movement than you got.",
      },
      caption: "The paths of the share go everywhere. The results stay together and sink. **A hedged convertible is a bet on movement.**",
    },
    { from: 0, to: 1, params: { story: "wild" }, caption: "The same position with a wild share. The years end with a gain, up or down. This trade is called convertible arbitrage. The word is too friendly: the next step shows why." },
    { from: 0, to: 1, params: { story: "fails" }, caption: "In the eighth month the firm fails. The sold shares fall to zero, and the bond pays 40. Where the share had been low before, the bond loses far more than the shares bring, and that is how firms mostly fail. **The hedge covers small steps, and not the jump to zero.**" },
  ],
  time: { name: "Time", text: (t) => `day ${num(Math.round(t * DAYS), 0)}` },
  world: ({ story, seed }) => {
    const slices = convertible({ vol: 0.3, hazard: 0.03 }, SLICES);
    return { all: hedgedYears(PATHS, slices, story === "calm" ? 0.15 : story === "wild" ? 0.45 : 0.3, seed, DAYS, story === "fails" ? FAILS : undefined) };
  },
  panels: ({ all }) => {
    const days = range(0, DAYS, DAYS);
    const top = Math.max(140, ...all.map((a) => Math.max(...a.share)));
    const worst = Math.min(-4, ...all.map((a) => Math.min(...a.result))) * 1.15;
    const best = Math.max(4, ...all.map((a) => Math.max(...a.result))) * 1.15;
    const at = (t: number) => Math.round(t * DAYS);
    const x = { min: 0, max: DAYS, ticks: [0, 63, 126, 189, 252], label: "Trading days" };
    return [
      chart({
        id: "share",
        label: "The share, in 24 possible years",
        height: 320,
        span: 6,
        scrub: true,
        reveal: true,
        x,
        y: { min: 0, max: top * 1.05, label: "Price of the share" },
        still: (p, ink) => all.forEach((a, i) => p.line(days, a.share, { color: ink.random, width: i ? 1 : 2.5, alpha: i ? 0.4 : 1 })),
        over: (p, t, ink) => p.dot(at(t), all[0].share[at(t)], ink.random),
      }),
      chart({
        id: "result",
        label: "Result of the convertible less the sold shares",
        height: 320,
        span: 6,
        scrub: true,
        reveal: true,
        x,
        y: { min: worst, max: best, label: "Result for a face value of 100" },
        still: (p, ink) => {
          p.rule("y", 0, { color: ink.theory });
          all.forEach((a, i) => p.line(days, a.result, { color: ink.drift, width: i ? 1 : 2.5, alpha: i ? 0.45 : 1 }));
        },
        over: (p, t, ink) => p.dot(at(t), all[0].result[at(t)], ink.drift),
      }),
    ];
  },
  readouts: ({ all }, _, t) => {
    const i = Math.round(t * DAYS);
    const ends = all.map((a) => a.result[i]);
    return [
      { label: "Average result", value: `${mean(ends) < 0 ? "−" : ""}${num(Math.abs(mean(ends)), 1)}`, ink: "drift" },
      { label: "Spread of the results", value: num(std(ends), 1), ink: "drift" },
      { label: "Spread of the share", value: num(std(all.map((a) => a.share[i])), 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "The share" },
    { mark: "line", ink: "drift", label: "Your result" },
    { mark: "dash", ink: "theory", label: "No gain, no loss" },
  ],
});

const from = 140;
const to = 10;
const priceAt = (t: number) => from * (to / from) ** t;
const gives = scene<{ link: number }, { plain: Float64Array; linked: Float64Array }>({
  title: "The floor gives way",
  description:
    "The price of the share falls from 140 to 10. If the default rate stayed at 3 percent, the convertible would come to rest on its bond floor at 75.5. If the default rate rises when the share falls, the convertible falls through this floor at a share price of about 45 and sinks to 52. A second drawing shows how many shares move like the convertible: with the link this number is higher at low prices.",
  initial: { link: 0 },
  seconds: 8,
  controls: [{ slider: "link", label: "Link between share and credit", min: 0, max: 2, step: 0.2, text: (v) => num(v, 1) }],
  steps: [
    { from: 0, to: 1, caption: "The share falls from 140 to 10. If the health of the firm did not care, the convertible would come to rest on the value of the bond alone, 75.5. This is the picture in most brochures." },
    {
      from: 0,
      to: 1,
      params: { link: 1.4 },
      predict: {
        question: "A share that falls from 80 to 20 tells you something about the firm. Let its default rate rise from 3% to 21% a year on the way. Where does the convertible end?",
        options: ["On the floor, at 75.5", "Well below the floor", "At 20, like the share"],
        answer: 1,
        reveal: "The bond alone is now a bond of a sick firm. Its value sinks towards what is paid back at default.",
      },
      caption: "**The floor is made of the same firm as the share.** It holds as long as you do not need it.",
    },
    { from: 0.3, to: 1, params: { link: 0.8 }, caption: "Look at the right side. Without the link the convertible hardly moves with the share when the share is low. With it, it moves clearly. A hedge that ignores the link sells too few shares, just when it matters." },
  ],
  time: { name: "Share", text: (t) => num(priceAt(t), 0) },
  world: ({ link }) => ({ plain: convertible({ vol: 0.3, hazard: 0.03 }, 1, 200)[0], linked: convertible({ vol: 0.3, hazard: 0.03, link }, 1, 200)[0] }),
  panels: ({ plain, linked }) => {
    const x = range(0, 1, 140).map(priceAt);
    const n = (t: number) => Math.round(t * 140) + 1;
    return [
      chart({
        id: "value",
        label: "Value of the convertible",
        height: 330,
        span: 7,
        x: { min: 0, max: 145, ticks: [0, 40, 80, 120], label: "Price of the share" },
        y: { min: 0, max: 160, ticks: [0, 50, 100, 150], label: "Value" },
        still: (p, ink) => p.line([0, 145], [0, 145], { color: ink.random, width: 2 }),
        draw: (p, t, ink) => {
          p.line(x, x.map((s) => valueAt(plain, s)), { color: ink.theory, width: 2, dash: [6, 4], count: n(t) });
          p.line(x, x.map((s) => valueAt(linked, s)), { color: ink.drift, width: 3.5, count: n(t) });
        },
        over: (p, t, ink) => p.dot(priceAt(t), valueAt(linked, priceAt(t)), ink.drift, 6),
      }),
      chart({
        id: "delta",
        label: "How many shares move like it",
        height: 330,
        span: 5,
        x: { min: 0, max: 145, ticks: [0, 40, 80, 120], label: "Price of the share" },
        y: { min: 0, max: 1.4, ticks: [0, 0.5, 1], label: "Shares" },
        draw: (p, t, ink) => {
          p.line(x, x.map((s) => deltaAt(plain, s)), { color: ink.theory, width: 2, dash: [6, 4], count: n(t) });
          p.line(x, x.map((s) => deltaAt(linked, s)), { color: ink.drift, width: 3, count: n(t) });
        },
        over: (p, t, ink) => p.dot(priceAt(t), deltaAt(linked, priceAt(t)), ink.drift),
      }),
    ];
  },
  readouts: ({ plain, linked }, { link }, t) => {
    const s = priceAt(t);
    return [
      { label: "Convertible", value: num(valueAt(linked, s), 1), ink: "drift" },
      { label: "If the default rate stayed at 3%", value: num(valueAt(plain, s), 1), ink: "theory" },
      { label: "Default rate now", value: `${pct(hazardAt(s, { vol: 0.3, hazard: 0.03, link }), 0)} a year` },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Convertible" },
    { mark: "dash", ink: "theory", label: "With a constant default rate" },
    { mark: "line", ink: "random", label: "The share" },
  ],
});

export const scenes = { "bond-below-share-above": above, "a-hedged-holder": holder, "the-floor-gives-way": gives };
