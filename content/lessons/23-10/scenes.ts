import { chart, range, scene } from "@/lib/engine/scene";
import { num } from "@/lib/format";
import { learned, manyDays, MOST, signature, twoShares, walkUntil, type Learned, type Pay, type Walk } from "./maths";

const FRAMES = 80;
const frame = (t: number) => Math.round(t * FRAMES);
const walk = scene<{ walk: string }, { path: [number, number][]; east: number; north: number }[]>({
  title: "The order of a walk",
  description:
    "A walk of three blocks to the east and two to the north. Whatever the order, it ends at the same corner. The number east then north adds up how far east we already are, each time we go north. If we go east first, it is 6, and the number north then east is 0. If we go north first, it is the other way round. For stairs both are 3. The sum is always 6. Whoever walks once around the block before ends at the same corner with 12 and minus 6.",
  initial: { walk: "east" },
  seconds: 6,
  controls: [
    {
      choice: "walk",
      label: "Walk",
      options: [
        { value: "east", label: "east first" },
        { value: "north", label: "north first" },
        { value: "stairs", label: "stairs" },
        { value: "loop", label: "once around, then east first" },
      ],
    },
  ],
  steps: [
    { from: 0, to: 1, caption: "First 3 blocks east, then 2 blocks north. While we go north, we are already 3 blocks east. **So the number \"east, then north\" is 3 times 2, which is 6.**" },
    {
      from: 0,
      to: 1,
      params: { walk: "north" },
      predict: {
        question: "Now north first, then east. The walk ends at the same corner. What happens to the two numbers?",
        options: ["They stay the same", "They change places", "Both become 3"],
        answer: 1,
        reveal: "While we go north, we are not east yet. While we go east, we are already 2 blocks north.",
      },
      caption: "The end is the same, and the two numbers have changed places. **They remember the order.**",
    },
    { from: 0, to: 1, params: { walk: "stairs" }, caption: "On stairs neither direction comes first, and both numbers are 3. **The sum is 6 for every walk to this corner.** Only the difference is new." },
    { from: 0, to: 1, params: { walk: "loop" }, caption: "Once around the block, and then as at first. The end does not show the detour. The two numbers do: 12 and −6." },
  ],
  time: { name: "Part of the walk", text: (t) => `${num(100 * t, 0)}%` },
  world: ({ walk }) =>
    Array.from({ length: FRAMES + 1 }, (_, i) => {
      const path = walkUntil(walk as Walk, i / FRAMES);
      const s = signature(path.map((p) => p[0]), path.map((p) => p[1]), 2);
      return { path, east: s[3], north: s[4] };
    }),
  panels: (frames) => [
    chart({
      id: "map",
      label: "The walk",
      height: 340,
      span: 7,
      x: { min: -0.4, max: 3.4, ticks: [0, 1, 2, 3], label: "Blocks to the east" },
      y: { min: -0.35, max: 2.35, ticks: [0, 1, 2], label: "Blocks to the north" },
      still: (p, ink) => p.line(Float64Array.of(0, 3), Float64Array.of(0, 2), { color: ink.ink3, width: 1.5, dash: [2, 4] }),
      draw: (p, t, ink) => {
        const { path } = frames[frame(t)];
        p.line(Float64Array.from(path, (q) => q[0]), Float64Array.from(path, (q) => q[1]), { color: ink.drift, width: 4 });
      },
      over: (p, t, ink) => {
        const { path } = frames[frame(t)];
        p.dot(path[path.length - 1][0], path[path.length - 1][1], ink.drift, 6);
      },
    }),
    chart({
      id: "numbers",
      label: "Two numbers of the second level",
      height: 340,
      span: 5,
      x: { min: -0.6, max: 1.6, ticks: [0, 1], format: (v) => (v < 0.5 ? "east, then north" : "north, then east"), label: "" },
      y: { min: -7, max: 13, ticks: [-6, 0, 6, 12], label: "Value" },
      still: (p, ink) => p.rule("y", 0, { color: ink.ink3, width: 1 }),
      draw: (p, t, ink) => {
        p.bars(Float64Array.of(-0.3), 0.6, Float64Array.of(frames[frame(t)].east), ink.random, { alpha: 0.8 });
        p.bars(Float64Array.of(0.7), 0.6, Float64Array.of(frames[frame(t)].north), ink.theory, { alpha: 0.8 });
      },
    }),
  ],
  readouts: (frames, _, t) => {
    const { east, north } = frames[frame(t)];
    return [
      { label: "East, then north", value: num(east, 1), ink: "random" },
      { label: "North, then east", value: num(north, 1), ink: "theory" },
      { label: "Area: half the difference", value: num((east - north) / 2, 1) },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Walk" },
    { mark: "dash", ink: "ink3", label: "Straight line" },
    { mark: "bar", ink: "random", label: "East, then north" },
    { mark: "bar", ink: "theory", label: "North, then east" },
  ],
});

const BARS = 78;
const HOURS = Float64Array.from({ length: BARS + 1 }, (_, i) => (6.5 * i) / BARS);
const bar = (t: number) => Math.round(t * BARS);
const first = scene<{ lead: number; seed: number }, ReturnType<typeof twoShares> & { mean: number }>({
  title: "Who moves first?",
  description:
    "Two shares during one day, in steps of five minutes. The second one follows the first with a delay of four steps. The returns at the same time have almost nothing in common. The area between the two paths grows during the day. A single day may be misleading, but the average of sixty days is well above zero. Without a delay it is close to zero, and if the second share leads, it is below zero.",
  initial: { lead: 4, seed: 23 },
  seconds: 8,
  controls: [{ slider: "lead", label: "Steps by which share 1 leads", min: -6, max: 6, step: 1, text: (v) => num(v, 0) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      predict: {
        question: "Share 2 repeats part of the moves of share 1, but 20 minutes later. You look at the correlation of the returns in the same five minutes. What do you find?",
        options: ["About zero", "A strong positive one", "A negative one"],
        answer: 0,
        reveal: "In the same five minutes the two have nothing in common. The link lies in the order.",
      },
      caption: "The area is large if share 1 is already up when share 2 goes up. **It sees who moves first, and it does not need to know the delay.**",
    },
    { from: 0, to: 1, params: { lead: 0 }, caption: "Without a delay the area goes up and down by chance. The average of 60 days is near 0." },
    { from: 0, to: 1, params: { lead: -4 }, caption: "Now share 2 leads. The average area has the other sign. **One number says who leads.**" },
  ],
  time: { name: "Hours", text: (t) => num((6.5 * bar(t)) / BARS, 1) },
  world: ({ lead, seed }) => ({ ...twoShares(lead, seed), mean: manyDays(lead, seed, 60)[59] / 60 }),
  panels: ({ a, b, area }) => {
    const both = [...a, ...b];
    const most = Math.max(0.5, ...area.map(Math.abs));
    return [
      chart({
        id: "day",
        label: "Two shares, one day",
        height: 340,
        span: 7,
        x: { min: 0, max: 6.5, ticks: [0, 2, 4, 6], label: "Hours since the opening" },
        y: { min: Math.min(...both) - 0.15, max: Math.max(...both) + 0.15, label: "Return since the opening, %" },
        still: (p, ink) => p.rule("y", 0, { color: ink.ink3, width: 1 }),
        draw: (p, t, ink) => {
          p.line(HOURS, a, { color: ink.drift, width: 3, count: bar(t) + 1 });
          p.line(HOURS, b, { color: ink.random, width: 3, count: bar(t) + 1 });
        },
      }),
      chart({
        id: "area",
        label: "Area between the two paths",
        height: 340,
        span: 5,
        x: { min: 0, max: 6.5, ticks: [0, 2, 4, 6], label: "Hours since the opening" },
        y: { min: -1.1 * most, max: 1.1 * most, label: "Area" },
        still: (p, ink) => p.rule("y", 0, { color: ink.ink3, width: 1 }),
        draw: (p, t, ink) => p.line(HOURS, area, { color: ink.theory, width: 3, count: bar(t) + 1 }),
        over: (p, t, ink) => p.dot(HOURS[bar(t)], area[bar(t)], ink.theory),
      }),
    ];
  },
  readouts: ({ area, mean }, _, t) => [
    { label: "Area of this day", value: num(area[bar(t)], 2), ink: "theory" },
    { label: "Average of 60 days", value: num(mean, 2) },
  ],
  legend: [
    { mark: "line", ink: "drift", label: "Share 1" },
    { mark: "line", ink: "random", label: "Share 2" },
    { mark: "line", ink: "theory", label: "Area" },
  ],
});

const level = (t: number) => Math.min(MOST - 1, Math.round(t * (MOST - 1)));
const COUNTS = [2, 6, 14, 30, 62];
const rule = scene<{ pay: string }, Learned>({
  title: "A straight rule for a crooked payoff",
  description:
    "Four hundred new price paths of 30 days. For each one, the true payoff of a contract and the answer of a linear rule that knows only the signature of the path. With the two numbers of level one the points form a wide cloud. With 14 numbers, up to level three, the rule explains 97 percent of the differences for a call on the average price. With 62 numbers it is 99 percent.",
  initial: { pay: "average" },
  seconds: 7,
  controls: [
    {
      choice: "pay",
      label: "Contract",
      options: [
        { value: "average", label: "call on the average" },
        { value: "end", label: "call at the end" },
        { value: "fall", label: "fall from the top" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 0.5,
      guess: {
        question: "A call on the average price depends on all 30 daily prices. A rule may only add up 14 numbers of the signature with fixed weights. What part of the differences between new paths does it explain?",
        min: 0,
        max: 100,
        step: 1,
        start: 47,
        truth: 97,
        format: (v) => `${num(v, 0)}%`,
        why: "The numbers of the signature are made so that sums of them can follow almost any function of the path.",
      },
      caption: "From level 1 to level 3 the cloud becomes a line. **The payoff has a kink, and the rule only adds.** The products it needs are already among the numbers.",
    },
    { from: 0.5, to: 1, caption: "Levels 4 and 5 add little here, and they cost much: 62 numbers instead of 14." },
    { from: 0, to: 1, params: { pay: "fall" }, caption: "How far the price is below its highest point. The highest point is hard for a smooth rule, and still 97% are explained in the end." },
  ],
  time: { name: "Numbers of the signature", text: (t) => num(COUNTS[level(t)], 0) },
  world: ({ pay }) => learned(pay as Pay),
  panels: ({ truth, rule, explained }) => {
    const top = 1.05 * Math.max(...truth);
    const low = Math.min(-0.15 * top, ...rule.map((r) => Math.min(...r)));
    return [
      chart({
        id: "cloud",
        label: "400 new paths",
        height: 340,
        span: 7,
        x: { min: 0, max: top, label: "True payoff" },
        y: { min: low, max: top, label: "What the rule says" },
        still: (p, ink) => p.line(Float64Array.of(0, top), Float64Array.of(0, top), { color: ink.theory, width: 2, dash: [6, 4] }),
        draw: (p, t, ink) => truth.forEach((x, i) => p.dot(x, rule[level(t)][i], ink.random, 2.2)),
      }),
      chart({
        id: "explained",
        label: "Explained part, by level",
        height: 340,
        span: 5,
        x: { min: 0.7, max: MOST + 0.3, ticks: [1, 2, 3, 4, 5], label: "Levels of the signature" },
        y: { min: 0, max: 105, ticks: [0, 25, 50, 75, 100], format: (v) => `${num(v, 0)}%`, label: "Explained part" },
        still: (p, ink) => p.rule("y", 100, { color: ink.ink3, width: 1.5, dash: [2, 4] }),
        draw: (p, t, ink) => p.line(range(1, MOST, MOST - 1), Float64Array.from(explained, (v) => 100 * v), { color: ink.drift, width: 3, count: level(t) + 1 }),
        over: (p, t, ink) => p.dot(level(t) + 1, 100 * explained[level(t)], ink.drift),
      }),
    ];
  },
  readouts: ({ explained }, _, t) => [
    { label: "Levels", value: num(level(t) + 1, 0) },
    { label: "Explained", value: `${num(100 * explained[level(t)], 0)}%`, ink: "drift" },
  ],
  legend: [
    { mark: "dot", ink: "random", label: "One path" },
    { mark: "dash", ink: "theory", label: "Exactly right" },
    { mark: "line", ink: "drift", label: "Explained part" },
  ],
});

export const scenes = { "the-order-of-a-walk": walk, "who-moves-first": first, "a-straight-rule-for-a-crooked-payoff": rule };
