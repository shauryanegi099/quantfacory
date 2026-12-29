import { chart, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { below, bellAt, FARE, FIXED, floorPoints, floorShifted, HIGH, level, LOAN, LOW, market, percentAt, saved, SEASONS, seasons, SHOWN, strip, TRIPS, type Market } from "./maths";

const trip = Array.from({ length: TRIPS }, (_, i) => i + 1);
const at = (t: number) => Math.round(t * (SEASONS - 1));

/** Decide five times, or once for all five. */
const five = scene<{ rho: number; seed: number }, ReturnType<typeof seasons>>({
  title: "Five coupons or one pass",
  description:
    "On the left, the prices of five train tickets in one season after another. Whatever lies above 40 is saved by a coupon for that trip. On the right, the average saving so far, for five coupons and for one pass that is taken for all five trips or not at all. With independent prices the coupons save about 20 and the pass about 9. If all prices move together, both save the same.",
  initial: { rho: 0, seed: 7 },
  seconds: 9,
  controls: [{ slider: "rho", label: "Correlation of the five prices", min: 0, max: 1, step: 0.1, text: (v) => num(v, 1) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Five trips, and a ticket costs 40 on average, give or take 10. **Five coupons** let you pay 40 on any trip where the ticket is dearer. They save 20 on average. **One pass** gives 40 for all five trips, or for none. You decide when you know the five prices. What does the pass save?",
        min: 0,
        max: 20,
        step: 0.2,
        start: 15,
        truth: 8.9,
        format: (v) => num(v, 1),
        why: "With the pass you must also pay 40 on the cheap trips. Dear and cheap trips cancel before you may choose.",
      },
      caption: "The coupons pick the dear trips one by one. The pass sees only the total. So the pass is worth less in every single season, or the same, and never more.",
    },
    {
      from: 0,
      to: 1,
      params: { rho: 0.6 },
      caption: "Now a dear season tends to be dear on every trip. The coupons save what they saved before, because each looks at one price only. The pass saves much more than it did.",
    },
    {
      from: 0,
      to: 1,
      params: { rho: 1 },
      predict: {
        question: "The five prices are now always equal. Which one saves more?",
        options: ["The five coupons", "The pass", "Both the same"],
        answer: 2,
        reveal: "If all trips are dear together, one decision is as good as five.",
      },
      caption: "Between the two lies nothing but the correlation. Replace trips by years of interest, and you have a cap and a swaption.",
    },
  ],
  time: { name: "Seasons", text: (t) => int(at(t) + 1) },
  world: ({ rho, seed }) => seasons(rho, seed),
  panels: ({ prices, coupons, pass }, { rho }) => [
    chart({
      id: "season",
      label: "Prices of five tickets in one season",
      height: 320,
      span: 6,
      x: { min: 0.4, max: 5.6, label: "Trip", ticks: trip },
      y: { min: 0, max: 80, label: "Price of the ticket" },
      draw: (p, t, ink) => {
        const now = prices[Math.floor(at(t) / SHOWN) * SHOWN];
        trip.forEach((i, k) => {
          const x = [i - 0.32, i + 0.32];
          p.band(x, [0, 0], [Math.min(now[k], FARE), Math.min(now[k], FARE)], ink.ink3, 0.35);
          if (now[k] > FARE) p.band(x, [FARE, FARE], [now[k], now[k]], ink.random, 0.8);
        });
        p.rule("y", FARE, { color: ink.theory, dash: [], width: 1.75 });
      },
    }),
    chart({
      id: "average",
      label: "Average saving so far",
      height: 320,
      span: 6,
      x: { min: 0, max: SEASONS, label: "Seasons" },
      y: { min: 0, max: 30, label: "Average saving" },
      draw: (p, t, ink) => {
        const n = at(t) + 1;
        const x = range(1, SEASONS, SEASONS - 1);
        const s = saved(rho);
        p.rule("y", s.coupons, { color: ink.theory, dash: [6, 4], width: 1.5 });
        p.rule("y", s.pass, { color: ink.theory, dash: [6, 4], width: 1.5 });
        p.line(x, coupons, { color: ink.random, width: 2, count: n });
        p.line(x, pass, { color: ink.drift, width: 2, count: n });
      },
    }),
  ],
  readouts: ({ coupons, pass }, { rho }, t) => [
    { label: "Five coupons save", value: num(coupons[at(t)], 1), theory: num(saved(rho).coupons, 1), ink: "random" },
    { label: "The pass saves", value: num(pass[at(t)], 1), theory: num(saved(rho).pass, 1), ink: "drift" },
  ],
  legend: [
    { mark: "bar", ink: "random", label: `Part of a price above ${FARE}, and the coupons` },
    { mark: "line", ink: "drift", label: "The pass" },
    { mark: "line", ink: "theory", label: `The fixed price of ${FARE}` },
    { mark: "dash", ink: "theory", label: "Exact averages" },
  ],
});

const MIN = 0.01;
const MAX = 0.06;
const strike = (t: number) => MIN + (MAX - MIN) * t;
const pct = (v: number) => `${num(100 * v, 1)}%`;
const thousand = (v: number) => int(Math.round(v / 1000));

/** Cap and floor against the strike. They cross at the swap rate, whatever the volatility. */
const cross = scene<{ move: number; steep: number }, Market>({
  title: "Where the cap meets the floor",
  description:
    "A fixed limit slides from 1 to 6 percent through the five forward rates of the years 3 to 7. On the left, the price of each yearly caplet stands upwards and that of each floorlet downwards. On the right, the price of the whole cap falls and that of the whole floor rises. They cross at the swap rate, 3.52 percent. More volatility lifts both curves and leaves the crossing where it is.",
  initial: { move: 0.009, steep: 1 },
  seconds: 8,
  controls: [
    { slider: "move", label: "Moves of a rate", min: 0.001, max: 0.018, step: 0.001, text: (v) => `${num(100 * v, 1)} points a year` },
    { slider: "steep", label: "Steepness of the forward rates", min: 0, max: 4, step: 0.5, text: (v) => `${num(v, 1)} times` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A cap protects the borrower for five years against rates above a limit. A floor with the same limit protects the lender. The five forward rates are 3.0, 3.3, 3.6, 3.8 and 4.0%. At which limit do cap and floor cost **the same**?",
        min: 2,
        max: 5,
        step: 0.02,
        start: 3,
        truth: 3.52,
        format: (v) => `${num(v, 2)}%`,
        why: "A cap less a floor is a swap. A swap is worth nothing at the swap rate, which is an average of the forward rates.",
      },
      caption: "A low limit makes the cap dear and the floor cheap. The two curves cross at the swap rate. Nobody had to say how much rates move.",
    },
    {
      from: 0,
      to: 1,
      params: { move: 0.018 },
      caption: "Twice the volatility. Both prices are higher, for every limit. **The difference between them has not changed anywhere**, and neither has the crossing.",
    },
    {
      from: 0,
      to: 0.492,
      params: { move: 0.001, steep: 4 },
      predict: {
        question: "Now the forward rates rise steeply, from 1.4% to 5.4%, and hardly move from there. The limit stops at the swap rate. What is the cap worth?",
        options: ["Almost nothing", "About as much as with 0.9 points of volatility and a flatter curve", "The value of the swap"],
        answer: 1,
        reveal: "The caps of the late years are far in the money. The floors of the early years are worth just as much.",
      },
      caption: "The limit is at the money for the five years *together*, and not for any single one of them. A cap is five options with one strike.",
    },
  ],
  time: { name: "Limit", text: (t) => `${num(100 * strike(t), 2)}%` },
  world: ({ steep }) => market(steep),
  panels: (m, { move }) => [
    chart({
      id: "years",
      label: "Price of the caplet upwards and of the floorlet downwards, for each year",
      height: 320,
      span: 6,
      x: { min: 2.4, max: 7.6, label: "Year of interest", ticks: [3, 4, 5, 6, 7] },
      y: { min: -400, max: 400, label: "Price, thousands", format: (v) => int(Math.abs(v)) },
      draw: (p, t, ink) => {
        const s = strip(m, strike(t), move);
        FIXED.forEach((T, i) => {
          const x = [T + 0.68, T + 1.32];
          const up = s.caplets[i] / 1000;
          const down = -s.floorlets[i] / 1000;
          p.band(x, [0, 0], [up, up], ink.random, 0.8);
          p.band(x, [down, down], [0, 0], ink.drift, 0.8);
        });
        p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
      },
      over: (p, _, ink) => m.forward.forEach((F, i) => p.note(pct(F), FIXED[i] + 1, 365, { align: "center", color: ink.ink })),
    }),
    chart({
      id: "whole",
      label: "Price of the whole cap and of the whole floor against the limit",
      height: 320,
      span: 6,
      x: { min: MIN, max: MAX, label: "Limit", format: pct },
      y: { min: 0, max: 1200, label: "Price, thousands" },
      draw: (p, t, ink) => {
        const x = range(MIN, strike(t), 60);
        const all = Array.from(x, (K) => strip(m, K, move));
        p.rule("x", m.swapRate, { color: ink.theory, dash: [6, 4], width: 1.75 });
        p.line(
          x,
          all.map((s) => s.cap / 1000),
          { color: ink.random, width: 2.5 },
        );
        p.line(
          x,
          all.map((s) => s.floor / 1000),
          { color: ink.drift, width: 2.5 },
        );
      },
    }),
  ],
  readouts: (m, { move }, t) => {
    const K = strike(t);
    const s = strip(m, K, move);
    return [
      { label: "Cap, thousands", value: thousand(s.cap), ink: "random" },
      { label: "Floor, thousands", value: thousand(s.floor), ink: "drift" },
      { label: "Cap less floor, thousands", value: thousand(s.cap - s.floor), theory: thousand(LOAN * m.annuity * (m.swapRate - K)) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Cap" },
    { mark: "line", ink: "drift", label: "Floor" },
    { mark: "dash", ink: "theory", label: "Swap rate" },
  ],
});

/** One forward rate sinks through zero. Three models look at it. */
const zero = scene<{ move: number; shift: number }, null>({
  title: "When the rate comes near zero",
  description:
    "The forward rate sinks from 3 percent to minus half a percent. On the left, where the rate may be in two years, in two models. If it moves in points, a growing part of the curve lies below zero. If it moves in percent, the curve is squeezed against zero and never crosses. On the right, the price of a floor at zero percent. It climbs in the model with points and in the shifted model, and stays at nothing in the model with percent.",
  initial: { move: 0.008, shift: 0.03 },
  seconds: 9,
  controls: [
    { slider: "move", label: "Moves of the rate", min: 0.004, max: 0.012, step: 0.001, text: (v) => `${num(100 * v, 1)} points a year` },
    { slider: "shift", label: "Shift", min: 0.01, max: 0.05, step: 0.005, text: (v) => `${num(100 * v, 1)}%` },
  ],
  steps: [
    {
      from: 0,
      to: 4 / 7,
      guess: {
        question: "A forward rate has come down to 1%. It moves by 0.8 points in a typical year. How likely is a rate **below zero** in two years, if the size of the moves stays as it is?",
        min: 0,
        max: 50,
        step: 1,
        start: 5,
        truth: 19,
        format: (v) => `${num(v, 0)}%`,
        why: "Over two years the typical move is 1.13 points, so zero is less than one standard deviation away.",
      },
      caption: "The bell curve moves to the left and part of it lies below zero. The curve for moves in percent has no room there. It says that this cannot happen.",
    },
    {
      from: 4 / 7,
      to: 5 / 7,
      caption: "At 0.5% the floor costs 232,000 if rates move in points. In percent it is still free. Somebody who trusts that model gives the floor away.",
    },
    {
      from: 5 / 7,
      to: 1,
      predict: {
        question: "The forward rate falls below zero, to −0.5%. What does the model in percent say now?",
        options: ["The floor is worth nothing", "The floor is worth its payment", "It has no answer"],
        answer: 2,
        reveal: "The logarithm of a negative number does not exist, so there is no curve and no price.",
      },
      caption: "Add 3% to the rate and let the *sum* move in percent. This works down to −3%. At −0.5% the price is close to the one of the model in points.",
    },
  ],
  time: { name: "Forward rate", text: (t) => `${num(100 * level(t), 2)}%` },
  world: () => null,
  panels: (_, { move, shift }) => {
    const x = range(-0.04, 0.07, 440);
    const f = range(LOW, HIGH, 120).reverse();
    return [
      chart({
        id: "where",
        label: "Where the rate may be in two years",
        height: 320,
        span: 6,
        x: { min: -0.04, max: 0.07, label: "Rate in two years", format: (v) => `${num(100 * v, 0)}%` },
        y: { min: 0, max: 80, label: "How likely", ticks: [] },
        draw: (p, t, ink) => {
          const F = level(t);
          const under = range(-0.04, 0, 80);
          p.area(
            under,
            under.map((r) => bellAt(r, F, move)),
            ink.random,
            0.35,
          );
          p.rule("x", 0, { color: ink.ink3, dash: [], width: 1.25 });
          p.line(
            x,
            x.map((r) => bellAt(r, F, move)),
            { color: ink.random, width: 2.25 },
          );
          if (F > 0.0002)
            p.line(
              x.filter((r) => r > 0),
              x.filter((r) => r > 0).map((r) => percentAt(r, F, move, 0)),
              { color: ink.drift, width: 2.25 },
            );
        },
      }),
      chart({
        id: "floor",
        label: "Price of a floor at zero percent against the forward rate",
        height: 320,
        span: 6,
        x: { min: LOW, max: HIGH, label: "Forward rate", format: pct },
        y: { min: 0, max: 900, label: "Floor at 0%, thousands" },
        draw: (p, t, ink) => {
          const F = level(t);
          const seen = f.filter((r) => r >= F - 1e-9);
          p.line(
            seen,
            seen.map((r) => floorShifted(r, move, shift) / 1000),
            { color: ink.theory, width: 2, dash: [6, 4] },
          );
          p.line(
            seen,
            seen.map((r) => floorPoints(r, move) / 1000),
            { color: ink.random, width: 2.5 },
          );
          const plus = seen.filter((r) => r > 0.0002);
          p.line(
            plus,
            plus.map(() => 2),
            { color: ink.drift, width: 2.5 },
          );
        },
      }),
    ];
  },
  readouts: (_, { move, shift }, t) => {
    const F = level(t);
    return [
      { label: "Chance of a rate below zero", value: `${num(100 * below(F, move), 0)}%`, ink: "random" },
      { label: "Floor, moves in points", value: int(Math.round(floorPoints(F, move))), ink: "random" },
      { label: "Floor, percent with a shift", value: int(Math.round(floorShifted(F, move, shift))), ink: "theory" },
      { label: "Floor, moves in percent", value: F > 0.0002 ? "0" : "no price", ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Moves in points" },
    { mark: "line", ink: "drift", label: "Moves in percent" },
    { mark: "dash", ink: "theory", label: "Percent, with a shift" },
  ],
});

export const scenes = { "coupons-or-a-pass": five, "where-cap-meets-floor": cross, "rates-near-zero": zero };
