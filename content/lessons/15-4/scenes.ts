import { chart, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { bumpError, delay, DELTA, GAMMA, GAP, type Kind, last, pay, reach, SAYS, SPREADS, waits } from "./maths";

const DAYS = 3600;
const dayAt = (t: number) => Math.max(1, Math.round(DAYS ** t));

/** On nearly every day nothing changes, and once in a while half an hour is lost. */
const lift = scene<{ late: number; way: string; seed: number }, { later: Float64Array; mean: Float64Array }>({
  title: "Ten seconds late",
  description:
    "On the left, the days follow each other from left to right, and the height shows how much later the walker arrives after leaving ten seconds later. Nearly all days lie on the zero line, where some of them are drawn as dots. A few are tall lines that reach thirty minutes, the days on which the car was just missed. On the right, the average delay over the days jumps up on each such day and slowly settles near ten seconds. If the walker goes all the way on foot, every day costs the same few seconds and the average is right from the first day.",
  initial: { late: 10, way: "car", seed: 11 },
  seconds: 9,
  controls: [
    { slider: "late", label: "Seconds later at the station", min: 1, max: 120, step: 1, text: (v) => `${v} s` },
    {
      choice: "way",
      label: "The rest of the way",
      options: [
        { value: "car", label: "by cable car, every 30 minutes" },
        { value: "walk", label: "on foot" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A cable car leaves every 30 minutes. You walk to the station without looking at the clock, and there you wait. From now on you leave home 10 seconds later. How many seconds later do you arrive at the top, on average over many days?",
        min: 0,
        max: 60,
        step: 1,
        start: 0,
        truth: 10,
        format: (v) => `${num(v, 0)} s`,
        why: "On 179 of 180 days you wait ten seconds less and take the same car. On one day you miss it and lose 1,800 seconds. That makes 10 seconds a day. **Rare and large counts as much as often and small.**",
      },
      caption: "Left: a tall line for each day on which a car is missed. Right: the average so far. It jumps on the same days.",
    },
    {
      from: 0,
      to: 1,
      params: { late: 1 },
      predict: {
        question: "Now you leave only 1 second later. On how many of 3,600 days does your arrival change?",
        options: ["On all, by one second", "On about 2 days", "On none"],
        answer: 1,
        reveal: "The chance to miss the car is 1 in 1,800. The smaller the change, the fewer days carry the whole effect, and each still costs half an hour.",
      },
      caption: "The average should be 1 second, but it rests on two days. **If you ask a single day how its arrival reacts to a tiny change, it says: not at all.**",
    },
    { from: 0, to: 1, params: { late: 10, way: "walk" }, caption: "On foot there is no jump. Each day alone gives the right answer, 10 seconds, and the average has nothing left to learn." },
  ],
  time: { name: "Days", text: (t) => `day ${int(dayAt(t))}` },
  world: ({ late, way, seed }) => {
    const wait = waits(createRng(seed), DAYS);
    const later = wait.map((w) => (way === "car" ? delay(w, late) : late));
    let sum = 0;
    return { later, mean: later.map((v, i) => (sum += v) / (i + 1)) };
  },
  panels: ({ later, mean }, { late }) => {
    const top = Math.max(40, late * 3);
    const xs = range(1, DAYS, DAYS - 1);
    return [
      chart({
        id: "days",
        label: "Delay of each day, one after the other",
        height: 320,
        span: 6,
        x: { min: 1, max: DAYS, log: true, ticks: [1, 10, 100, 1000], label: "Days (log scale)" },
        y: { min: -100, max: 2000, ticks: [0, 600, 1200, 1800], format: (v) => `${v / 60}`, label: "Minutes later at the top, each day" },
        draw: (p, t, ink) => {
          const n = dayAt(t);
          // On a log axis later days crowd together, so only some of them get a dot
          const apart = (i: number) => Math.floor(Math.log(i + 1) / Math.log(1.13));
          for (let i = 0; i < n; i++) if (later[i] < GAP && (i < 8 || apart(i) > apart(i - 1))) p.dot(i + 1, later[i], ink.random, 2.6);
          for (let i = 0; i < n; i++) {
            if (later[i] < GAP) continue;
            p.line([i + 1, i + 1], [0, GAP], { color: ink.drift, width: 1.75 });
            p.dot(i + 1, GAP, ink.drift, 4);
          }
        },
      }),
      chart({
        id: "average",
        label: "Average delay over the days so far, in seconds",
        height: 320,
        span: 6,
        x: { min: 1, max: DAYS, log: true, ticks: [1, 10, 100, 1000], label: "Days (log scale)" },
        y: { min: 0, max: top, label: "Average delay so far, in seconds" },
        draw: (p, t, ink) => {
          const n = dayAt(t);
          if (t > 0.02) p.rule("y", late, { color: ink.theory, width: 2 });
          p.line(xs, mean, { color: ink.drift, width: 2.75, count: n });
          p.dot(n, mean[n - 1], ink.drift, 5);
        },
      }),
    ];
  },
  readouts: ({ later, mean }, { late }, t) => {
    const n = dayAt(t);
    return [
      { label: "Average delay", value: `${num(mean[n - 1], 1)} s`, theory: num(late, 0), ink: "drift" },
      { label: "Days with a missed car", value: `${later.subarray(0, n).filter((v) => v === GAP).length} of ${int(n)}` },
      { label: "Slope on a single day", value: later[0] === late ? "1" : "0" },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "A day with the same car, or on foot" },
    { mark: "dot", ink: "drift", label: "A day with a missed car" },
    { mark: "dash", ink: "theory", label: "Average in the long run" },
  ],
});

const PATHS = 100_000;
const [SMALL, LARGE] = [0.01, 20];
/** The bump gets smaller while the story runs. */
const bumpAt = (t: number) => LARGE * (SMALL / LARGE) ** t;
const when = (h: number) => Math.log(h / LARGE) / Math.log(SMALL / LARGE);
const show = (h: number) => num(h, h < 0.1 ? 3 : h < 1 ? 2 : 1);

/** The error of a bumped delta: too large a bump is wrong, too small a bump is noisy. */
const bump = scene<{ kind: Kind; luck: string; seed: number }, { hs: number[]; error: number[]; other: number[]; z: Float64Array }>({
  title: "How small may the bump be?",
  description:
    "On the left, the error of a delta is drawn against the size of the bump on log axes, for a hundred thousand paths. If the two prices have random numbers of their own, the error falls at first and then rises steeply as the bump gets smaller. With common numbers the error for the call becomes flat, while for the bet it rises again, more slowly. On the right, one dot for each path shows what this path says about the slope. For the bet nearly all dots lie at zero, and a few jump higher and higher as the bump shrinks.",
  initial: { kind: "call", luck: "own", seed: 4 },
  seconds: 8,
  controls: [
    {
      choice: "kind",
      label: "The option",
      options: [
        { value: "call", label: "call, strike 100" },
        { value: "bet", label: "bet: 10 if above 100" },
      ],
    },
    {
      choice: "luck",
      label: "The two prices use",
      options: [
        { value: "own", label: "random numbers of their own" },
        { value: "common", label: "the same random numbers" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: when(0.1),
      guess: {
        question: "A program prices a call with 100,000 paths. Each price is typically off by 0.05. To get the delta, 0.64, you price again at 100.10 and at 99.90, with new random numbers each time, and divide the difference by 0.20. How far off is the delta?",
        min: 0,
        max: 1,
        step: 0.01,
        start: 0.05,
        truth: 0.33,
        format: (v) => num(v, 2),
        why: "The two errors do not cancel. Together they are about 0.066, and that is divided by 0.20. The true difference of the prices is only 0.13. **The luck is half as large as what you want to see.**",
      },
      caption: "The bump shrinks from right to left. Below 6 the orange error grows by as much as the bump falls.",
    },
    { from: 0, to: when(0.01), params: { luck: "common" }, caption: "Now both prices use the same random numbers, and their errors nearly cancel. The blue line becomes flat at 0.0018. Right: each path says something between 0 and about 2, whatever the bump." },
    {
      from: when(1),
      to: 1,
      params: { kind: "bet", luck: "common" },
      predict: {
        question: "The bet pays 10 if the share ends above 100. Both prices use the same random numbers. The bump goes from 1 down to 0.01. What happens to the error of its delta?",
        options: ["It falls further", "It stays the same, as for the call", "It grows by a factor of 10"],
        answer: 2,
        reveal: "Only the paths that end within the bump around 100 change their payoff. With a hundredth of the bump there are a hundredth of them, and each one counts a hundred times as much.",
      },
      caption: "Right: at a bump of 1, about 4% of the paths stood at 4.8. Now 0.04% stand at 476, far outside the picture, and all others say 0. It is the missed cable car again.",
    },
  ],
  time: { name: "Bump", text: (t) => `bump ${show(bumpAt(t))}` },
  world: ({ kind, luck, seed }) => {
    const hs = Array.from(range(0, 1, 60), bumpAt);
    const rng = createRng(seed);
    return {
      hs,
      error: hs.map((h) => bumpError(kind, h, PATHS, luck === "common").all),
      other: hs.map((h) => bumpError(kind, h, PATHS, luck !== "common").all),
      z: Float64Array.from({ length: 1200 }, () => rng.normal()),
    };
  },
  panels: ({ hs, error, other, z }, { kind, luck }) => {
    const reachTop = kind === "call" ? 4 : 12;
    return [
      chart({
        id: "error",
        label: "Typical error of delta against the size of the bump, on log axes",
        height: 330,
        span: 6,
        x: { min: SMALL, max: LARGE, log: true, ticks: [0.01, 0.1, 1, 10], label: "Size of the bump (log scale)" },
        y: { min: 0.0005, max: 5, log: true, ticks: [0.001, 0.01, 0.1, 1], label: "Typical error of delta (log scale)" },
        draw: (p, t, ink) => {
          const n = hs.filter((h) => h >= bumpAt(t) * 0.999).length;
          const [mine, off] = luck === "common" ? [ink.drift, ink.random] : [ink.random, ink.drift];
          if (luck === "common") p.line(hs, other, { color: off, width: 1.75, alpha: 0.5, count: n });
          p.line(hs, error, { color: mine, width: 3, count: n });
          const h = bumpAt(t);
          p.dot(h, bumpError(kind, h, PATHS, luck === "common").all, mine, 6);
        },
      }),
      chart({
        id: "says",
        label: "What each path says about the slope, against its final price",
        height: 330,
        span: 6,
        x: { min: 60, max: 160, label: "Final price of the path" },
        y: { min: -reachTop * 0.35, max: reachTop, label: "What one path says about delta" },
        draw: (p, t, ink) => {
          const h = bumpAt(t);
          for (let i = 0; i < z.length / 2; i++) {
            const other = luck === "common" ? z[i] : z[i + z.length / 2];
            const v = (pay(kind, last(z[i], 100 + h)) - pay(kind, last(other, 100 - h))) / (2 * h);
            p.dot(last(z[i]), Math.max(-reachTop * 0.33, Math.min(v, reachTop * 0.98)), luck === "common" ? ink.drift : ink.random, 2.6);
          }
          p.rule("y", DELTA[kind], { color: ink.theory, width: 2 });
        },
      }),
    ];
  },
  readouts: (_, { kind, luck }, t) => {
    const e = bumpError(kind, bumpAt(t), PATHS, luck === "common");
    const small = (v: number) => num(v, v < 0.095 ? 4 : 2);
    return [
      { label: "From the size of the bump", value: small(Math.abs(e.bias)) },
      { label: "From luck", value: small(e.luck), ink: luck === "common" ? "drift" : "random" },
      { label: "Typical error in all", value: small(e.all) },
    ];
  },
  legend: ({ luck }) => [
    { mark: "line", ink: "random", label: "Random numbers of their own" },
    ...(luck === "common" ? [{ mark: "line", ink: "drift", label: "Common random numbers" } as const] : []),
    { mark: "dash", ink: "theory", label: "True delta" },
  ],
});

type Greek = "call" | "bet" | "gamma";
const TRUE: Record<Greek, number> = { call: DELTA.call, bet: DELTA.bet, gamma: GAMMA };
const [TO, FROM] = [20_000, 50];
const nAt = (t: number) => Math.round(FROM * (TO / FROM) ** t);
const NONE = () => 0;
/** Two ways to turn one path into a statement about a slope: along the path, and with a weight. */
const WAYS: Record<Greek, { smooth: (z: number) => number; weight: (z: number) => number; sd: [number, number]; top: [number, number] }> = {
  call: { smooth: SAYS.callPath, weight: SAYS.callWeight, sd: [SPREADS.callPath, SPREADS.callWeight], top: [-1, 8] },
  bet: { smooth: NONE, weight: SAYS.betWeight, sd: [0, SPREADS.betWeight], top: [-0.5, 1.5] },
  gamma: { smooth: SAYS.gammaOne, weight: SAYS.gammaTwo, sd: [SPREADS.gammaOne, SPREADS.gammaTwo], top: [-0.15, 0.6] },
};

/** What each path contributes, and how fast the averages settle. */
const ways = scene<{ greek: Greek; seed: number }, { z: Float64Array; mean: Float64Array[]; half: Float64Array[] }>({
  title: "What each path says",
  description:
    "On the left, two curves show what a path contributes to a Greek, depending on its random number. The path-by-path curve for the delta of the call is zero below the strike and rises gently above it. The curve of the weights is negative just above the strike and grows steeply far out. On the right, the running averages of both close in on the true value, the weights with a wider range. For the bet, the path-by-path average stays at zero for ever, while the weights find the true value. For gamma, one weight combined with one slope is far more precise than two weights.",
  initial: { greek: "call", seed: 5 },
  seconds: 8,
  controls: [
    {
      choice: "greek",
      label: "Look for",
      options: [
        { value: "call", label: "delta of the call" },
        { value: "bet", label: "delta of the bet" },
        { value: "gamma", label: "gamma of the call" },
      ],
    },
    { seed: true },
  ],
  steps: [
    { from: 0, to: 1, caption: "Delta of the call. Both averages settle near 0.637. The weights spread 2.5 times as much, so they need 6.5 times as many paths for the same range." },
    {
      from: 0,
      to: 1,
      params: { greek: "bet" },
      predict: {
        question: "Now the bet that pays 10 above the strike. Its true delta is 0.188. What does the path-by-path method find?",
        options: ["0.188, with a wide range", "0.188, with a narrow range", "0, with a range of ±0"],
        answer: 2,
        reveal: "Along one path the payoff is flat: 0 on one side, 10 on the other. No path sees the jump. The answer is wrong, and it looks perfectly certain.",
      },
      caption: "The blue line stays at zero, however many paths there are. The weights never look at the payoff's slope, and they find 0.188.",
    },
    { from: 0, to: 1, params: { greek: "gamma" }, caption: "Gamma is the slope of a slope. Two weights work, but with a large spread. One weight and one slope along the path need 24 times fewer paths." },
  ],
  time: { name: "Paths", text: (t) => `${int(nAt(t))} paths` },
  world: ({ greek, seed }) => {
    const rng = createRng(seed);
    const z = Float64Array.from({ length: TO }, () => rng.normal());
    const k = reach(100);
    const mean: Float64Array[] = [];
    const half: Float64Array[] = [];
    for (const f of [WAYS[greek].smooth, WAYS[greek].weight]) {
      const [m, h] = [new Float64Array(TO + 1), new Float64Array(TO + 1)];
      let [sum, square] = [0, 0];
      for (let i = 1; i <= TO; i++) {
        const x = z[i - 1] > k ? f(z[i - 1]) : 0;
        sum += x;
        square += x * x;
        m[i] = sum / i;
        h[i] = 1.96 * Math.sqrt(Math.max(0, square / i - m[i] ** 2) / i);
      }
      mean.push(m);
      half.push(h);
    }
    return { z, mean, half };
  },
  panels: ({ z, mean, half }, { greek }) => {
    const { smooth, weight, sd, top } = WAYS[greek];
    const k = reach(100);
    const right = range(k, 3, 200);
    const wide = Math.max(1.96 * sd[1], TRUE[greek]) / Math.sqrt(FROM);
    const [low, high] = greek === "bet" ? [-0.06, 0.32] : [TRUE[greek] - wide * 1.15, TRUE[greek] + wide * 1.15];
    return [
      chart({
        id: "says",
        label: "What a path contributes, against its random number",
        height: 330,
        span: 6,
        x: { min: -3, max: 3, ticks: [-3, -2, -1, 0, 1, 2, 3], label: "Random number z of the path" },
        y: { min: top[0], max: top[1], label: "Contribution of one path" },
        draw: (p, t, ink) => {
          p.rule("x", k, { color: ink.ink3 });
          // The curves are drawn from left to right while the first paths arrive
          const shown = -3 + 6 * Math.min(1, t / 0.2);
          for (const [f, color] of [[weight, ink.random], [smooth, ink.drift]] as const) {
            if (t > 0) p.line([-3, Math.min(k, shown)], [0, 0], { color, width: 2.5 });
            p.line(right, right.map(f), { color, width: 2.5, count: right.filter((x) => x <= shown).length });
          }
          const now = Math.floor(t * 60);
          for (let i = 0; i <= now && t > 0; i++) {
            const v = z[i];
            p.dot(v, v > k ? weight(v) : 0, ink.random, i === now ? 5.5 : 2.4);
            p.dot(v, v > k ? smooth(v) : 0, ink.drift, i === now ? 5.5 : 2.4);
          }
        },
        over: (p, _, ink) => p.note("strike", k, top[1], { dx: -5, dy: 12, align: "right", color: ink.ink2 }),
      }),
      chart({
        id: "averages",
        label: "Running average of both methods with their 95% ranges",
        height: 330,
        span: 6,
        x: { min: FROM, max: TO, log: true, ticks: [100, 1000, 10_000], label: "Paths (log scale)" },
        y: { min: low, max: high, label: greek === "gamma" ? "Gamma so far" : "Delta so far" },
        draw: (p, t, ink) => {
          const n = nAt(t);
          const at: number[] = [];
          for (let x = FROM; x < n; x = Math.ceil(x * 1.02)) at.push(x);
          at.push(n);
          for (const i of [1, 0]) {
            const color = i ? ink.random : ink.drift;
            p.band(at, at.map((x) => mean[i][x] - half[i][x]), at.map((x) => mean[i][x] + half[i][x]), color, 0.2);
            p.line(at, at.map((x) => mean[i][x]), { color, width: 2.5 });
          }
          p.rule("y", TRUE[greek], { color: ink.theory, width: 2 });
        },
      }),
    ];
  },
  readouts: ({ mean, half }, { greek }, t) => {
    const n = nAt(t);
    const digits = greek === "gamma" ? 4 : 3;
    const text = (i: number) => `${num(mean[i][n], digits)} ± ${num(half[i][n], digits)}`;
    return [
      { label: greek === "gamma" ? "One weight, one slope" : "Path by path", value: text(0), theory: num(TRUE[greek], digits), ink: "drift" },
      { label: greek === "gamma" ? "Two weights" : "Weights", value: text(1), theory: num(TRUE[greek], digits), ink: "random" },
    ];
  },
  legend: ({ greek }) => [
    { mark: "line", ink: "drift", label: greek === "gamma" ? "One weight, one slope" : "Path by path" },
    { mark: "line", ink: "random", label: greek === "gamma" ? "Two weights" : "Weights" },
    { mark: "dash", ink: "theory", label: "True value" },
  ],
});

export const scenes = { "ten-seconds-late": lift, "how-small-a-bump": bump, "what-each-path-says": ways };
