import { chart, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { DAYS, drivingOn, evenly, FAR, GARAGE, IMPACT, judge, LOTS, marksTo, meanPath, MOVE, parkingCost, parkingSchool, practise, RISK, solve } from "./maths";

const EVENINGS = [0, 1, 2, 3, 5, 7, 10, 15, 20, 30, 45, 65, 100, 150, 220, 330, 500, 700, 1000];
const EXACT = drivingOn();
const BEST = parkingCost((d) => d < EXACT[d]);
/** The largest distance at which a rule takes a free place. */
const from = (w: ArrayLike<number>) => {
  let out = 0;
  for (let d = 1; d <= FAR; d++) if (d <= w[d]) out = d;
  return out;
};

type How = "think" | "hope" | "fear";
const parking = scene<{ how: How; seed: number }, { beliefs: Float64Array[]; costs: number[] }>({
  title: "A place before the theatre",
  description:
    "You drive towards a theatre along 30 parking places. Each one is free with probability one fifth. The garage at the end costs as much as walking 30 places. Left: the walk from each place as a dashed line, and the average cost of driving on as a curve. It is worked out from the theatre backwards. From 9 places on, walking is cheaper than driving on, so you take the first free place there. In the other steps a driver learns the curve from evenings. Whoever starts full of hope drives far and learns quickly. Whoever expects the garage takes the first free place far away, and needs many more evenings. Right: average cost of the rule after each number of evenings.",
  initial: { how: "think", seed: 2 },
  seconds: 9,
  controls: [
    {
      choice: "how",
      label: "How do you find the rule?",
      options: [
        { value: "think", label: "Work back from the end" },
        { value: "hope", label: "Try, start with hope" },
        { value: "fear", label: "Try, start with fear" },
      ],
    },
    { seed: true, label: "Other evenings" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "There are 30 places before the theatre, and each is free with chance one in five. The garage at the end costs as much as a walk of 30 places. You cannot turn back. From how many places away do you take the first free one?",
        min: 1,
        max: 30,
        start: 5,
        truth: 9,
        format: (v) => int(v),
        why: "Nine. At 9 places a walk of 9 is a little cheaper than the average of driving on, 9.7. At 10 it is not.",
      },
      caption: "Read it from the theatre to the left. **At the last place driving on means the garage. One place earlier you already know what the next one is worth,** and so on. Where the lines cross, the rule changes.",
    },
    { from: 0, to: 1, params: { how: "hope" }, caption: "This driver knows neither the chances nor the price of the garage, and hopes that driving on is free. Each evening corrects the curve a little. After about 30 evenings the rule is close to the best one." },
    {
      from: 0,
      to: 1,
      params: { how: "fear" },
      predict: { question: "Another driver expects the garage from the start, and takes any free place at once. Who learns the rule faster?", options: ["This one, because fear is careful", "Both the same", "The driver full of hope"], answer: 2, reveal: "Whoever stops early never sees the places near the theatre. The fear is not corrected, because it is not tested." },
      caption: "The curve near the theatre moves only on evenings on which everything before it was taken. **A choice also decides what you will learn.**",
    },
  ],
  time: { name: "Progress", text: (t, _, { how }) => (how === "think" ? `${int(1 + t * (FAR - 1))} from the theatre` : `${int(EVENINGS[Math.round(t * (EVENINGS.length - 1))])} evenings`) },
  world: ({ how, seed }) => {
    const beliefs = how === "think" ? [] : parkingSchool(createRng(seed), EVENINGS, how === "hope" ? 0 : GARAGE, 0);
    return { beliefs, costs: beliefs.map((w) => parkingCost((d) => d <= w[d])) };
  },
  panels: ({ beliefs, costs }, { how }) => {
    const d = range(1, FAR, FAR - 1);
    const values = d.map((x) => EXACT[Math.round(x)]);
    const log = (k: number) => Math.log10(k + 1);
    const row = (t: number) => Math.round(t * (EVENINGS.length - 1));
    return [
      chart({
        id: "value",
        label: "Walk now, or drive on?",
        height: 320,
        span: 7,
        x: { min: 0, max: FAR, label: "Places from the theatre" },
        y: { min: 0, max: 32, label: "Cost in places of walking" },
        draw: (p, t, ink) => {
          const ready = how === "think" ? 1 + t * (FAR - 1) : FAR;
          p.line([0, FAR], [0, FAR], { color: ink.ink3, width: 1.75, dash: [6, 4] });
          p.line(d, values, { color: ink.theory, width: 2.5, count: how === "think" ? Math.floor(ready) : undefined, dash: how === "think" ? undefined : [6, 4] });
          if (how !== "think") p.line(d, d.map((x) => beliefs[row(t)][Math.round(x)]), { color: ink.random, width: 3 });
          else if (ready >= 10) p.rule("x", 9, { color: ink.theory, width: 1.5 });
        },
      }),
      chart({
        id: "cost",
        label: how === "think" ? "Average cost if you take free places from here on" : "Average cost of the rule, by evenings",
        height: 320,
        span: 5,
        x: how === "think" ? { min: 0, max: FAR, label: "Take free places from this distance" } : { min: 0, max: log(1000), label: "Evenings", ticks: [0, 10, 100, 1000].map(log), format: (v) => int(10 ** v - 1) },
        y: { min: 0, max: 32, label: "Average cost" },
        draw: (p, t, ink) => {
          p.rule("y", BEST, { color: ink.theory, width: 1.75 });
          if (how === "think") {
            const count = Math.floor(1 + t * (FAR - 1));
            p.line(d, d.map((x) => parkingCost((k) => k <= x)), { color: ink.drift, width: 2.5, count });
          } else p.line(EVENINGS.map(log), costs, { color: ink.random, width: 2.5, count: row(t) + 1 });
        },
      }),
    ];
  },
  readouts: ({ beliefs, costs }, { how }, t) => {
    if (how === "think") {
      const d = Math.floor(1 + t * (FAR - 1));
      return [
        { label: "Places from the theatre", value: int(d) },
        { label: "Walk from here", value: int(d) },
        { label: "Drive on, on average", value: num(EXACT[d], 1), ink: "theory" },
        { label: "Take a free place here?", value: d < EXACT[d] ? "Yes" : "No" },
      ];
    }
    const i = Math.round(t * (EVENINGS.length - 1));
    return [
      { label: "Evenings", value: int(EVENINGS[i]) },
      { label: "Takes free places from", value: int(from(beliefs[i])), theory: "9", ink: "random" },
      { label: "Average cost of this rule", value: num(costs[i], 1), theory: num(BEST, 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "dash", ink: "ink3", label: "Walk from this place" },
    { mark: "line", ink: "theory", label: "Exact" },
    { mark: "line", ink: "random", label: "Learned from evenings" },
    { mark: "line", ink: "drift", label: "Cost of a rule" },
  ],
});

const RULE = solve().sell;
const SCORE = judge(RULE);
const EVEN = judge(evenly) / SCORE - 1;
const PATH = meanPath(RULE);
const days = range(0, DAYS, DAYS);
const PUPILS = 4;

const school = scene<{ part: string; seed: number }, { marks: number[]; extra: number[][]; paths: number[][][] }>({
  title: "Sixty years of practice",
  description:
    "Four learners sell ten lots in five days again and again, and improve their rules by trial and error. Left: average number of lots left on each day under their present rules, and under the exact rule. Right: how much dearer each rule is than the exact one, by number of practice sales. If the learners see the whole bill, with the moves of the price in it, their rules are still far worse than selling two lots every day after 3,000 sales. If the part of the market is taken out, all four come within one percent of the exact rule.",
  initial: { part: "whole", seed: 1 },
  seconds: 10,
  controls: [
    {
      choice: "part",
      label: "The learners see",
      options: [
        { value: "whole", label: "The whole bill" },
        { value: "own", label: "Their own part of it" },
      ],
    },
    { seed: true, label: "Other learners" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A learner practises on 3,000 sales of five days each, which is 60 years of trading days. After every day it sees the bill. Selling two lots every day is 40% dearer than the best rule. How much dearer is the rule of the learner, on average?",
        min: 0,
        max: 200,
        start: 5,
        truth: 80,
        format: (v) => `${int(v)}%`,
        why: "The price of a lot moves by 20,000 a night, and a better decision saves a few hundred. The learner cannot hear the difference in this noise.",
      },
      caption: "Each line is one learner. **After 60 years of practice most of them are worse than a plan without any thought.** They follow the luck of the price.",
    },
    {
      from: 0,
      to: 1,
      params: { part: "own" },
      predict: { question: "The learner can see the price of the share. So we subtract what the market did by itself. What changes?", options: ["Little, because the average stays the same", "It comes very close to the exact rule", "It learns a different rule"], answer: 1, reveal: "The average bill of each decision is the same as before. Only the noise around it is gone, and with it most of the tries." },
      caption: "The same method, the same number of tries. **Do not let a machine learn what you can see.**",
    },
    { from: 0, to: 0.45, params: { part: "own" }, caption: "The first tries are still poor: after about 140 sales the rules are worse than the even plan. A learner pays for its mistakes, and here it pays in a simulator." },
  ],
  time: { name: "Practice sales", text: (t, { marks }) => `${int(marks[Math.round(t * (marks.length - 1))])} sales` },
  world: ({ part, seed }) => {
    const marks = marksTo(3000, 24);
    const rules = Array.from({ length: PUPILS }, (_, j) => practise(seed * 10 + j, marks, part === "whole" ? MOVE : 0));
    return { marks, extra: rules.map((r) => r.map((x) => judge(x) / SCORE - 1)), paths: rules.map((r) => r.map(meanPath)) };
  },
  panels: ({ marks, extra, paths }) => {
    const x = marks.map((k) => Math.log10(k));
    const row = (t: number) => Math.round(t * (marks.length - 1));
    return [
      chart({
        id: "plan",
        label: "Lots left, on average",
        height: 320,
        span: 6,
        x: { min: 0, max: DAYS, label: "Days", ticks: [0, 1, 2, 3, 4, 5] },
        y: { min: 0, max: LOTS, label: "Lots left" },
        draw: (p, t, ink) => {
          p.line([0, DAYS], [LOTS, 0], { color: ink.ink3, width: 1.75, dash: [5, 4] });
          for (const path of paths) p.line(days, path[row(t)], { color: ink.random, width: 2, alpha: 0.8 });
          p.line(days, PATH, { color: ink.theory, width: 2.75 });
        },
      }),
      chart({
        id: "extra",
        label: "Extra cost of the learned rules",
        height: 320,
        span: 6,
        x: { min: 1, max: Math.log10(3000), label: "Practice sales", ticks: [10, 30, 100, 300, 1000, 3000].map(Math.log10), format: (v) => int(10 ** v) },
        y: { min: 0, max: 3, label: "Dearer than the exact rule", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          p.rule("y", EVEN, { color: ink.ink3, width: 1.75, dash: [5, 4] });
          for (const line of extra) p.line(x, line, { color: ink.random, width: 2, alpha: 0.85, count: row(t) + 1 });
        },
      }),
    ];
  },
  readouts: ({ marks, extra }, _, t) => {
    const i = Math.round(t * (marks.length - 1));
    return [
      { label: "Practice sales", value: int(marks[i]) },
      { label: "Extra cost, average of four", value: pct(extra.reduce((s, e) => s + e[i], 0) / PUPILS, 0), ink: "random" },
      { label: "Extra cost, two lots every day", value: pct(EVEN, 0) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Four learners" },
    { mark: "line", ink: "theory", label: "Exact rule" },
    { mark: "dash", ink: "ink3", label: "Two lots every day" },
  ],
});

type Wrong = "small" | "large" | "sticky";
/** The number that is wrong in the simulator, at time t. */
const setting = (what: Wrong, t: number) => (what === "small" ? 1 - t : what === "large" ? 1 + 3 * t : 0.5 + 0.5 * t);
const ruleOf = (what: Wrong, v: number) => (what === "sticky" ? solve(IMPACT, RISK, v) : solve(IMPACT.map((e) => e * v))).sell;

const simulator = scene<{ what: Wrong }, { rules: Uint8Array[]; extra: number[] }>({
  title: "The best pupil of a wrong teacher",
  description:
    "A learner reaches the perfect rule for its simulator, and then sells in the real market. Left: lots left on each day under this rule, and under the rule that is best in reality. Right: how much dearer it is, against the number that is wrong in the simulator. If the simulator has less impact than reality, the rule sells too fast. Without any impact it sells everything on the first day, and pays 170 percent more. With four times the real impact it is 9 percent dearer. If the simulator believes that busy days follow busy days, the harm is at most 4 percent.",
  initial: { what: "small" },
  seconds: 8,
  controls: [
    {
      choice: "what",
      label: "What is wrong in the simulator?",
      options: [
        { value: "small", label: "Too little impact" },
        { value: "large", label: "Too much impact" },
        { value: "sticky", label: "Busy days that last" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A simulator replays old prices. They do not react to the orders of the learner. In this world it learns the perfect rule. How much more does this rule cost in the real market than the best one?",
        min: 0,
        max: 300,
        start: 20,
        truth: 170,
        format: (v) => `${int(v)}%`,
        why: "Without impact there is no reason to wait. The rule sells everything on the first day, and pays the whole impact in reality.",
      },
      caption: "From left to right the simulator loses its impact. With half of the real impact the rule is still good. **Without any it is worse than every plan that a careful person would make.**",
    },
    {
      from: 0,
      to: 1,
      params: { what: "large" },
      predict: { question: "Now the simulator has too much impact, up to four times the real one. Is this as bad?", options: ["Yes, wrong is wrong", "Worse", "Much less bad"], answer: 2, reveal: "The learner becomes too patient. This costs some risk, and never the square of ten lots in one day." },
      caption: "The two errors do not cost the same. If you do not know the impact, it is cheaper to assume too much than too little.",
    },
    { from: 0, to: 1, params: { what: "sticky" }, caption: "Another error: in reality every day is busy or quiet by chance, and the simulator believes that days are like the day before. The harm is small. **Ask of each error in a simulator what it does to the decision.**" },
  ],
  time: { name: "Setting", text: (t, _, { what }) => (what === "sticky" ? `chance ${num(setting(what, t), 2)}` : `${num(setting(what, t), 2)} of the real impact`) },
  world: ({ what }) => {
    const rules = Array.from(range(0, 1, 60), (t) => ruleOf(what, setting(what, t)));
    return { rules, extra: rules.map((r) => judge(r) / SCORE - 1) };
  },
  panels: ({ rules, extra }, { what }) => {
    const grid = range(0, 1, 60);
    return [
      chart({
        id: "plan",
        label: "Lots left, on average",
        height: 310,
        span: 6,
        x: { min: 0, max: DAYS, label: "Days", ticks: [0, 1, 2, 3, 4, 5] },
        y: { min: 0, max: LOTS, label: "Lots left" },
        draw: (p, t, ink) => {
          p.line(days, PATH, { color: ink.theory, width: 2.75 });
          p.line(days, meanPath(rules[Math.round(t * 60)]), { color: ink.drift, width: 3 });
        },
      }),
      chart({
        id: "harm",
        label: "Extra cost in the real market",
        height: 310,
        span: 6,
        scrub: true,
        x:
          what === "sticky"
            ? { min: 0, max: 1, label: "Chance that tomorrow is like today", ticks: [0, 0.5, 1], format: (v) => num(setting(what, v), 2) }
            : { min: 0, max: 1, label: "Impact in the simulator, times the real one", ticks: what === "small" ? [0, 0.25, 0.5, 0.75, 1] : [0, 1 / 3, 2 / 3, 1], format: (v) => num(setting(what, v), what === "small" ? 2 : 0) },
        y: { min: 0, max: 1.8, label: "Dearer than the exact rule", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          p.rule("y", EVEN, { color: ink.ink3, width: 1.75, dash: [5, 4] });
          p.line(grid, extra, { color: ink.drift, width: 3, count: phase(t, 0, 1) * 60 + 1 });
        },
        over: (p, t, ink) => p.dot(t, extra[Math.round(t * 60)], ink.drift, 5),
      }),
    ];
  },
  readouts: ({ rules, extra }, { what }, t) => {
    const i = Math.round(t * 60);
    return [
      { label: what === "sticky" ? "Chance in the simulator" : "Impact in the simulator", value: num(setting(what, t), 2), theory: what === "sticky" ? "0.50" : "1.00" },
      { label: "Sold on the first day", value: num(LOTS - meanPath(rules[i])[1], 1), theory: num(LOTS - PATH[1], 1), ink: "drift" },
      { label: "Extra cost in reality", value: pct(extra[i], 0), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Rule learned in the simulator" },
    { mark: "line", ink: "theory", label: "Exact rule for the real market" },
    { mark: "dash", ink: "ink3", label: "Two lots every day" },
  ],
});

export const scenes = { "place-before-the-theatre": parking, "sixty-years-of-practice": school, "wrong-teacher": simulator };
