import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { forward, jumps, kiln, level, miss, plan, type Rule, shift, skipped, TERMS, through } from "./maths";

const HOURS = 9;

const oven = scene<{ ahead: boolean; jump: boolean }, { temp: Float64Array; setting: Float64Array; hours: Float64Array; want: Float64Array }>({
  title: "A kiln that lags behind its plan",
  description:
    "A plan for a kiln rises by 100 degrees an hour for five hours and then stays at 520 degrees. The kiln closes half of its gap to the setting every 1.4 hours. With the setting equal to the plan, the kiln falls further and further behind, by 184 degrees after five hours. With a setting that runs 200 degrees ahead while the plan rises, the kiln follows the plan exactly. If the plan jumps by 100 degrees at one moment, the setting needs a spike that is higher the shorter it lasts.",
  initial: { ahead: false, jump: false },
  seconds: 9,
  controls: [
    { toggle: "ahead", label: "Set the kiln ahead of the plan" },
    { toggle: "jump", label: "The plan jumps by 100 degrees after 6.5 hours" },
  ],
  steps: [
    {
      from: 0,
      to: 5 / HOURS,
      guess: {
        question: "A kiln closes a gap to its setting at the speed 0.5 per hour. The plan rises by 100 degrees an hour, and the potter always sets the kiln to the plan. How many degrees behind the plan is it after five hours?",
        min: 0,
        max: 400,
        step: 5,
        start: 0,
        truth: 184,
        format: (v) => `${num(v, 0)} degrees`,
        why: "The kiln climbs at 100 degrees an hour only if the gap is $100/0.5 = 200$ degrees. So the gap grows towards 200, and after five hours it is $200\\,(1 - e^{-2.5}) = 184$.",
      },
      caption: "The kiln is always pulled to where the plan is now, and never to where it will be.",
    },
    {
      from: 0,
      to: 1,
      params: { ahead: true },
      caption: "Now the setting runs ahead by 200 degrees, the slope of the plan divided by the speed of the pull. **The kiln sits on the plan.** When the plan is level, the lead is gone.",
    },
    {
      from: 5.5 / HOURS,
      to: 1,
      params: { ahead: true, jump: true },
      predict: {
        question: "After 6.5 hours the plan jumps by 100 degrees, at one moment. Which setting makes the kiln follow?",
        options: ["100 degrees above the plan", "200 degrees above the plan", "None that is finite"],
        answer: 2,
        reveal: "In the picture the setting is about 2,000 degrees too high for six minutes. In half of the time it would need twice as much. For a true jump the spike is infinitely high and has no width.",
      },
      caption: "The spike leaves the picture. A plan with a corner is no problem, a plan with a jump is.",
    },
  ],
  time: { name: "Hours", text: (t) => num(t * HOURS, 1) },
  world: ({ ahead, jump }) => {
    const k = kiln(ahead, jump);
    return { ...k, want: k.hours.map((h) => plan(h, jump)) };
  },
  panels: ({ temp, setting, hours, want }) => [
    chart({
      id: "kiln",
      label: "Plan, setting and temperature of the kiln",
      height: 320,
      span: 12,
      scrub: true,
      reveal: true,
      x: { min: 0, max: HOURS, label: "Hour" },
      y: { min: 0, max: 900, label: "Degrees", format: (v) => num(v, 0) },
      still: (p, ink) => {
        p.line(hours, setting, { color: ink.drift, width: 2 });
        p.line(hours, want, { color: ink.theory, width: 5, alpha: 0.6 });
        p.line(hours, temp, { color: ink.random, width: 2.5 });
      },
      over: (p, t, ink) => {
        const i = Math.round(t * (hours.length - 1));
        p.dot(hours[i], temp[i], ink.random);
      },
    }),
  ],
  readouts: ({ temp, setting, want }, _, t) => {
    const i = Math.round(t * (temp.length - 1));
    return [
      { label: "Plan", value: int(want[i]), ink: "theory" },
      { label: "Setting", value: int(setting[i]), ink: "drift" },
      { label: "Kiln", value: int(temp[i]), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Plan" },
    { mark: "line", ink: "drift", label: "Setting" },
    { mark: "line", ink: "random", label: "Kiln" },
  ],
});

const LAST = 10;
const GRID = range(0, LAST, 40);
const FINE = range(1, LAST, 180);

const fitted = scene<{ kappa: number; sigma: number; seed: number }, { shown: Float64Array[]; known: Float64Array; error: Float64Array; now: Float64Array }>({
  title: "One curve misses, one curve fits",
  description:
    "On the left, 20 paths of a Hull-White short rate over ten years. They swing around a shift that follows today's forward curve and lies a little above it. On the right, the distance between model and market in basis points, for terms up to ten years. The closest model with a constant level misses the six quoted dates by up to 10 basis points. The Hull-White model, priced from 800 simulated paths, stays near zero. More luck or another pull changes the fan on the left and leaves the line on the right near zero.",
  initial: { kappa: 0.1, sigma: 0.01, seed: 4 },
  seconds: 10,
  controls: [
    { slider: "sigma", label: "Luck per root of a year", min: 0, max: 0.02, step: 0.0025, text: (v) => `${num(100 * v, 2)} points` },
    { slider: "kappa", label: "Pull per year", min: 0.05, max: 1, step: 0.05, text: (v) => num(v, 2) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Take the Vasicek model with $\\sigma = 1\\%$ and choose today's rate, the pull and the level so that it comes as close as possible to six quoted zero rates. By how many basis points does it miss the worst of them?",
        min: 0,
        max: 30,
        step: 0.1,
        start: 0,
        truth: 10.4,
        format: (v) => `${num(v, 1)} basis points`,
        why: "Three free numbers for six quotes. The worst miss is at five years. On a five-year bond of 100 million, 10.4 basis points are about 440,000.",
      },
      caption: "Blue: the closest model with a constant level. Orange: the same kind of model with a level that depends on time. **It has as many free values as the curve has points.**",
    },
    {
      from: 0,
      to: 1,
      params: { sigma: 0.02 },
      predict: {
        question: "The luck of the Hull-White model is doubled, and its level is computed again. What happens to its prices of today's bonds?",
        options: ["They all rise, because of convexity", "Nothing", "Long bonds are missed by more"],
        answer: 1,
        reveal: "The shift takes up the extra convexity. The orange line moves only by the error of the simulation, which has grown.",
      },
      caption: "The fan is twice as wide, and today's bonds have the same prices. **So these prices cannot tell you how large the luck is.**",
    },
    {
      from: 0,
      to: 1,
      params: { kappa: 1 },
      caption: "Another pull gives another fan, and the same bonds again. The pull and the luck must come from other prices, or from history.",
    },
  ],
  time: { name: "Term in years", text: (t) => num(t * LAST, 1) },
  world: ({ kappa, sigma, seed }) => {
    const rng = createRng(seed);
    return { ...through(() => rng.normal(), 400, kappa, sigma), now: GRID.map((t) => forward(t, "spline")) };
  },
  panels: ({ shown, known, error, now }) => {
    const x = { min: 0, max: LAST, ticks: [0, 2, 4, 6, 8, 10] };
    return [
      chart({
        id: "fan",
        label: "Paths of the Hull-White rate, their centre and today's forward curve",
        height: 310,
        span: 6,
        scrub: true,
        reveal: true,
        x: { ...x, label: "Year" },
        y: { min: -0.05, max: 0.13, label: "Short rate", format: (v) => pct(v, 0) },
        still: (p, ink) => {
          for (const s of shown) p.line(GRID, s, { color: ink.random, width: 1, alpha: 0.5 });
          p.line(GRID, known, { color: ink.random, width: 3 });
          p.line(GRID, now, { color: ink.theory, width: 2.5, dash: [6, 4] });
        },
      }),
      chart({
        id: "miss",
        label: "Model minus market, basis points of the zero rate",
        height: 310,
        span: 6,
        scrub: true,
        reveal: true,
        x: { ...x, label: "Term in years" },
        y: { min: -14, max: 14, ticks: [-10, -5, 0, 5, 10], label: "Miss, basis points", format: (v) => num(v, 0) },
        still: (p, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1.25 });
          p.line(FINE, FINE.map(miss), { color: ink.drift, width: 2 });
          for (const T of TERMS) p.dot(T, miss(T), ink.drift, 4.5);
          p.line(GRID, error, { color: ink.random, width: 2.5 });
        },
      }),
    ];
  },
  readouts: ({ error }, _, t) => {
    const T = t * LAST;
    const k = TERMS.filter((s) => s <= T + 1e-9).length - 1;
    return [
      { label: "Last quoted date", value: k >= 0 ? `${TERMS[k]} years` : "none yet" },
      { label: "Constant level misses by", value: k >= 0 ? `${num(miss(TERMS[k]), 1)} bp` : "0.0 bp", ink: "drift" },
      { label: "Hull-White, simulated", value: k >= 0 ? `${num(error[TERMS[k] * 4], 1)} bp` : "0.0 bp", theory: "0.0 bp", ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Hull-White" },
    { mark: "line", ink: "drift", label: "Closest constant level" },
    { mark: "dash", ink: "theory", label: "Today's forward curve" },
  ],
});

const PULL = 0.1;
const LUCK = 0.01;
const RULES: Record<Rule, string> = { flat: "forward rates in steps", zero: "straight lines in the zero rate", spline: "smooth curve" };

const spike = scene<{ rule: Rule; useShift: boolean }, { t: Float64Array; f: Float64Array; theta: Float64Array; error: Float64Array }>({
  title: "A small kink, a wrong price",
  description:
    "Three views of the same six quotes. On the left, today's forward curve, in steps, as a saw, or smooth. In the middle, the level that the formula gives between the quoted dates, for a pull of 0.1. For the curve in steps it looks harmless, but at each step an infinite spike is missing. On the right, the error of the bond prices if a simulation reads this level and skips the spikes. With steps, the ten-year bond comes out 12 percent too expensive. With a smooth curve, or with the shift in place of the level, the error is zero.",
  initial: { rule: "flat", useShift: false },
  seconds: 9,
  controls: [
    { choice: "rule", label: "Curve between the quotes", options: (Object.keys(RULES) as Rule[]).map((value) => ({ value, label: RULES[value] })) },
    { toggle: "useShift", label: "Simulate with the shift, not with the level" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Today's forward curve has five steps, each below one point. A simulation takes the level $\\theta(t)$ from the formula, with $f' = 0$ between the steps. The pull is 0.1. By how many percent is the ten-year bond wrong?",
        min: 0,
        max: 30,
        step: 0.1,
        start: 0,
        truth: 12.2,
        format: (v) => `${num(v, 1)}%`,
        why: "Each step is missed, and a missed step of 0.8 points lasts for years, because the pull is weak. The effects add up: $\\sum \\Delta f_k\\,B(10 - T_k) = 0.115$, and $e^{0.115} = 1.122$.",
      },
      caption: "The level in the middle shows no sign of trouble. **The error is in the spikes that nobody has drawn.**",
    },
    {
      from: 0,
      to: 1,
      params: { rule: "spline" },
      caption: "A smooth curve has a slope everywhere, and the prices are right. Look at the level: it climbs to 12%, although no forward rate is above 4.4%. It is the setting of the kiln and not a forecast.",
    },
    {
      from: 0,
      to: 1,
      params: { rule: "flat", useShift: true },
      predict: {
        question: "Back to the curve in steps. The simulation now draws $x$ and adds the shift $\\varphi(t) = f(t) + \\frac12\\sigma^2B(t)^2$. How wrong is the ten-year bond?",
        options: ["Not at all", "By 12% again", "By about 6%"],
        answer: 0,
        reveal: "The shift needs the forward curve itself and not its slope. A step in the curve is a step in the rate, and that is all.",
      },
      caption: "It is the same model, written in another way. **This one never asks for a derivative.**",
    },
  ],
  time: { name: "Term in years", text: (t) => num(t * LAST, 1) },
  world: ({ rule, useShift }) => {
    const t = range(0, LAST, 400);
    return {
      t,
      f: t.map((s) => forward(s, rule)),
      theta: t.map((s) => (useShift ? shift(s, rule, PULL, LUCK) : level(s, rule, PULL, LUCK))),
      error: t.map((s) => (useShift ? 0 : 100 * Math.expm1(skipped(s, rule, PULL)))),
    };
  },
  panels: ({ t, f, theta, error }, { useShift }) => {
    const x = { min: 0, max: LAST, ticks: [0, 2, 4, 6, 8, 10], label: "Years" };
    return [
      chart({
        id: "forward",
        label: "Today's forward curve",
        height: 320,
        span: 4,
        scrub: true,
        reveal: true,
        x,
        y: { min: 0.01, max: 0.055, label: "Forward rate", format: (v) => pct(v, 0) },
        still: (p, ink) => p.line(t, f, { color: ink.theory, width: 2.5 }),
      }),
      chart({
        id: "level",
        label: useShift ? "Shift of the rate" : "Level of the rate between the quoted dates",
        height: 320,
        span: 4,
        scrub: true,
        reveal: true,
        x,
        y: { min: 0, max: 0.14, label: useShift ? "Shift" : "Level", format: (v) => pct(v, 0) },
        still: (p, ink) => p.line(t, theta, { color: ink.drift, width: 2.5 }),
      }),
      chart({
        id: "error",
        label: "Error of the bond price in percent",
        height: 320,
        span: 4,
        scrub: true,
        reveal: true,
        x: { ...x, label: "Term in years" },
        y: { min: -6, max: 14, ticks: [-5, 0, 5, 10], label: "Error of the price, %", format: (v) => num(v, 0) },
        still: (p, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1.25 });
          p.line(t, error, { color: ink.random, width: 3 });
        },
        over: (p, time, ink) => p.dot(t[Math.round(time * 400)], error[Math.round(time * 400)], ink.random),
      }),
    ];
  },
  readouts: ({ f, theta, error }, { useShift, rule }, t) => {
    const i = Math.round(t * 400);
    return [
      { label: "Forward rate", value: pct(f[i], 2), ink: "theory" },
      { label: useShift ? "Shift" : "Level", value: pct(theta[i], 2), ink: "drift" },
      { label: "Error of the price", value: `${num(error[i], 1)}%`, ink: "random" },
      { label: "Largest step of the curve", value: `${num(100 * Math.max(...jumps(rule).map(Math.abs)), 2)} points` },
    ];
  },
  legend: ({ useShift }) => [
    { mark: "line", ink: "theory", label: "Today's forward curve" },
    { mark: "line", ink: "drift", label: useShift ? "Shift" : "Level" },
    { mark: "line", ink: "random", label: "Error of the price" },
  ],
});

export const scenes = { "kiln-behind-its-plan": oven, "through-every-dot": fitted, "kink-becomes-spike": spike };
