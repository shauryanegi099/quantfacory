import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { BASE, contact, early, hill, interest, late, line, PLACES, REACH, SHOWN, straight, tighten } from "./maths";

const FRAMES = 160;
const HILL = PLACES.map(hill);

const cableOverAHill = scene<{ peg: boolean; at: number }, { frames: Float64Array[] }>({
  title: "A cable pulled tight over a hill",
  description:
    "A hill nine metres high, and a slack cable above it that is tied to the ground 50 metres away on both sides. The cable is pulled tight. It sinks, meets the top of the hill first, and comes to lie on it over a longer and longer piece, until ten metres on each side touch the ground. From there it runs in a straight line to its end. If the cable is pegged to another point of the hill, it either has a corner there or cuts through the hill.",
  initial: { peg: false, at: 20 },
  seconds: 8,
  controls: [
    { toggle: "peg", label: "Peg the cable to the hill" },
    { slider: "at", label: "Peg, metres from the top", min: 2, max: 28, step: 1, text: (v) => num(v, 0), when: (p) => p.peg },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A hill is **9 m** high, and its height falls by one hundredth of the square of the distance from the top. Its foot is 30 m from the top. A cable is tied to the ground 50 m from the top on both sides and pulled tight. How many metres from the top does it leave the hill?",
        min: 0,
        max: 30,
        step: 1,
        start: 20,
        truth: 10,
        format: (v) => num(v, 0),
        why: "The cable is straight where it is free, and it leaves the hill in the **direction of the hill**. At 10 m the hill is 8 m high and falls by 0.2 per metre. A straight line with this slope reaches the ground after 40 more metres.",
      },
      caption: "The cable sinks until the hill or its own tension stops it. Nobody told it where to leave the ground.",
    },
    {
      from: 0,
      to: 1,
      params: { peg: true, at: 20 },
      caption: "Now a peg holds the cable on the hill 20 m from the top. It has a **corner** there that points down. Take the peg away, and the cable jumps up from the hill.",
    },
    {
      from: 0,
      to: 1,
      params: { peg: true, at: 4 },
      caption: "A peg 4 m from the top. The straight line to the end would have to go **through** the hill. Only one point is left where neither happens, and there the two directions agree.",
    },
  ],
  time: { name: "Pulling", text: (t, _, { peg }) => (peg ? `${int(100 * ease(phase(t, 0, 0.6)))}% of the cable laid` : `${int(100 * t)}% of the time`) },
  world: () => ({ frames: tighten(FRAMES + 1) }),
  panels: ({ frames }, { peg, at }) => [
    chart({
      id: "hill",
      label: "A cable over a hill",
      height: 320,
      span: 12,
      x: { min: -REACH, max: REACH, label: "Metres from the top" },
      y: { min: 0, max: 17, label: "Height in metres" },
      still: (p, ink) => p.area(PLACES, HILL, ink.ink3, 0.35),
      draw: (p, t, ink) => {
        p.line(PLACES, HILL, { color: ink.theory, width: 2 });
        if (!peg) p.line(PLACES, frames[Math.round(t * FRAMES)], { color: ink.drift, width: 3.5 });
        else {
          const out = at + (REACH - at) * ease(phase(t, 0, 0.6));
          for (const side of [-1, 1]) {
            const on = range(0, at, 40);
            p.line(on.map((x) => side * x), on.map(hill), { color: ink.drift, width: 3.5 });
            p.line([side * at, side * out], [hill(at), straight(out, at)], { color: ink.drift, width: 3.5 });
          }
        }
      },
      over: (p, t, ink) => {
        const a = peg ? at : contact(frames[Math.round(t * FRAMES)]);
        if (a > 0) for (const side of [-1, 1]) p.dot(side * a, hill(a), ink.random, 6);
      },
    }),
  ],
  readouts: ({ frames }, { peg, at }, t) => {
    const a = peg ? at : contact(frames[Math.round(t * FRAMES)]);
    return [
      { label: "Leaves the hill at", value: a ? `${num(a, 1)} m` : "not yet", ink: "random" },
      { label: "Slope of the hill there", value: a ? num(-0.02 * a, 3) : "not yet", ink: "theory" },
      { label: "Slope of the straight part", value: a ? num(-straight(REACH - 1, a), 3) : "not yet", ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "The hill" },
    { mark: "line", ink: "drift", label: "The cable" },
    { mark: "dot", ink: "random", label: "Where the cable leaves the hill" },
  ],
});

const CUTS = 81;
const LINE = 1200;
const percent = (v: number) => `${num(100 * v, 0)}%`;

const oneOfTwoIsZero = scene<{ q: number; r: number; sigma: number }, ReturnType<typeof line>>({
  title: "One of the two is always zero",
  description:
    "An American put with strike 100, followed backward from its last minute to a year before. On the left the exercise line grows from right to left. On the right are two curves against the share price: how much the value is above the payoff, and what waiting would cost per year. Left of the line only the second is above zero, right of the line only the first. With dividends of 8 percent and interest of 5 percent the line begins at 62.5. Without dividends it begins at the strike and falls to 81.",
  initial: { q: 0.08, r: 0.05, sigma: 0.2 },
  seconds: 9,
  controls: [
    { slider: "q", label: "Dividends per year", min: 0, max: 0.1, step: 0.01, text: percent },
    { slider: "r", label: "Interest rate", min: 0.01, max: 0.1, step: 0.01, text: percent },
    { slider: "sigma", label: "Volatility", min: 0.1, max: 0.4, step: 0.05, text: percent },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A put with strike 100 can be used at any moment. It has five minutes left. The bank pays **5%** a year, and the share pays dividends of **8%** a year. Below which share price does the owner act at once, and not wait for the end?",
        min: 0,
        max: 100,
        step: 0.5,
        start: 100,
        truth: 62.5,
        format: (v) => num(v, v % 1 ? 1 : 0),
        why: "Acting early brings interest on the strike, 5 a year. It gives away the dividends, 8% of the share price. The two balance at $5/0.08 = 62.5$. Above that, even a put that is deep in the money waits.",
      },
      caption: "Time runs backward, from the last minute to a year before. Right picture: on the left of the line waiting costs something, on the right the value is above the payoff.",
    },
    {
      from: 0,
      to: 1,
      params: { q: 0 },
      caption: "Without dividends waiting costs 5 a year at every price below the line. So the line begins at the strike, falls fast at first, and reaches 81 a year before the end.",
    },
    {
      from: 0,
      to: 1,
      params: { q: 0.05 },
      predict: {
        question: "Now the dividends are 5% as well, and the interest is 5%. Compared with no dividends, what happens to the line?",
        options: ["It begins at 100 again, but falls lower", "It is the same line", "It begins far below 100"],
        answer: 0,
        reveal: "At 100 the two rates balance, so just below 100 waiting costs almost nothing. A small chance of a better price is enough to wait for.",
      },
      caption: "Waiting costs 5% of what the put is in the money, and nothing at the strike. A year before the end the line is at **70.7**. This is also the case of an option on a future.",
    },
  ],
  time: { name: "Time left", text: (t) => (t < 0.004 ? "the last minutes" : `${num(12 * t, 1)} months left`) },
  world: ({ q, r, sigma }) => line({ q, r, sigma, n: LINE, cuts: CUTS }),
  panels: ({ S, level, cuts }) => {
    const months = range(0, 12, LINE);
    const cutAt = (t: number) => cuts[Math.round(t * (CUTS - 1))];
    const now = (t: number) => LINE - Math.round(t * LINE);
    return [
      chart({
        id: "plane",
        label: "The exercise line against time, drawn from the last day backward",
        height: 340,
        span: 6,
        x: { min: 0, max: 12, label: "Months gone" },
        y: { min: 40, max: 130, label: "Share price" },
        draw: (p, t, ink) => {
          p.rule("y", BASE.K, { color: ink.ink3, width: 1 });
          if (t < 0.004) return;
          const k = now(t);
          const [x, y] = [months.subarray(k), level.subarray(k)];
          p.band(x, y.map(() => 40), y, ink.random, 0.2);
          p.band(x, y, y.map(() => 130), ink.drift, 0.12);
          p.line(x, y, { color: ink.theory, width: 3 });
        },
        over: (p, t, ink) => {
          if (t < 0.004) return;
          p.dot(months[now(t)], level[now(t)], ink.theory, 6);
          if (t > 0.3) {
            p.note("wait", 11.7, 118, { align: "right", color: ink.drift });
            p.note("act", 11.7, 46, { align: "right", color: ink.random });
          }
        },
      }),
      chart({
        id: "two",
        label: "Value less payoff, and the cost of waiting, against the share price",
        height: 340,
        span: 6,
        x: { min: 40, max: 130, label: "Share price" },
        y: { min: 0, max: 10, label: "Value above payoff, cost per year" },
        draw: (p, t, ink) => {
          if (t < 0.004) return;
          const { over, cost } = cutAt(t);
          p.area(S, cost, ink.random, 0.2);
          p.line(S, cost, { color: ink.random, width: 3 });
          p.area(S, over, ink.drift, 0.15);
          p.line(S, over, { color: ink.drift, width: 3 });
          p.rule("x", level[now(t)], { color: ink.theory, width: 2 });
        },
      }),
    ];
  },
  readouts: ({ level }, { q, r }, t) => {
    const b = level[LINE - Math.round(t * LINE)];
    const before = t < 0.004;
    return [
      { label: "The line", value: before ? "not yet" : num(b, 1), ink: "theory" },
      { label: "Interest on the strike, a year", value: num(100 * r, 2), ink: "random" },
      { label: "Dividends at the line, a year", value: before ? "not yet" : num(q * b, 2), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "The exercise line" },
    { mark: "line", ink: "random", label: "What waiting costs per year" },
    { mark: "line", ink: "drift", label: "Value less payoff" },
  ],
});

const PATHS = 2000;
const STEPS = 200;
/** Slow at first, so that single paths can be followed. */
const drawn = (t: number) => Math.max(1, Math.round(1 + (PATHS - 1) * t ** 3));

const interestBelowTheLine = scene<{ q: number; seed: number }, ReturnType<typeof interest> & { exact: number }>({
  title: "Interest lost below the line",
  description:
    "Paths of a share over one year, with the exercise line of a put with strike 100. The line starts near 81 and climbs to 100 at the end. Where a path is below the line, it is drawn in orange. An owner who may act would have sold there and would earn interest. On the right, the average of the interest that is lost below the line settles on 0.52, the price of the right to act early. With dividends of 8 percent the line ends at 62.5, and almost nothing is lost.",
  initial: { q: 0, seed: 11 },
  seconds: 12,
  controls: [{ slider: "q", label: "Dividends per year", min: 0, max: 0.08, step: 0.01, text: (v) => `${num(100 * v, 0)}%` }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.45,
      guess: {
        question: "A put has the strike 100 and one year to go. The share starts at 100, the rate is 5%. Below the line in the picture, the owner of an American put acts. On how many of the **252 trading days** is the share below the line, on average over all paths under $\\mathbb Q$?",
        min: 0,
        max: 200,
        step: 1,
        start: 90,
        truth: 27,
        format: (v) => num(v, 0),
        why: "The line lies far below 100 for most of the year. On these 27 days the owner of a *European* put loses interest on the strike: 5 a year, for 0.11 years. That is about 0.52.",
      },
      caption: "Orange: the share is below the line. An owner who may not act early waits there for nothing.",
    },
    { from: 0.45, to: 1, caption: "The average of the lost interest settles near **0.52**. The same number is the difference between the prices of the American and the European put, 6.09 and 5.57." },
    {
      from: 0,
      to: 1,
      params: { q: 0.08 },
      caption: "With dividends of 8% the line ends at 62.5. The share is rarely below it, and there it pays nearly as much as the bank. The right to act early is worth about **0.001**.",
    },
  ],
  time: { name: "Paths", text: (t) => `${int(drawn(t))} paths` },
  world: ({ q, seed }) => ({ ...interest(seed, PATHS, { q, steps: STEPS }), exact: early({ q }) - late({ q }) }),
  panels: ({ share, mean, at, exact }) => {
    const days = range(0, 252, STEPS);
    const count = range(0, PATHS, PATHS);
    return [
      chart({
        id: "paths",
        label: "Share prices over the year, orange below the exercise line",
        height: 340,
        span: 7,
        x: { min: 0, max: 252, label: "Trading day" },
        y: { min: 50, max: 150, label: "Share price" },
        draw: (p, t, ink) => {
          const n = drawn(t);
          const first = Math.max(0, Math.min(n, SHOWN) - 14);
          for (let i = first; i < Math.min(n, SHOWN); i++) {
            p.line(days, share[i], { color: ink.ink3, width: 1.25, alpha: 0.55 });
            for (let k = 0; k < STEPS; k++) {
              if (share[i][k] >= at[k]) continue;
              let end = k;
              while (end < STEPS && share[i][end + 1] < at[end + 1]) end++;
              p.line(days.subarray(k, end + 1), share[i].subarray(k, end + 1), { color: ink.random, width: 2.5 });
              k = end;
            }
          }
          p.line(days, at, { color: ink.theory, width: 3 });
        },
      }),
      chart({
        id: "lost",
        label: "Average of the interest lost below the line, against the number of paths",
        height: 340,
        span: 5,
        x: { min: 0, max: PATHS, label: "Paths" },
        y: { min: 0, max: 1, label: "Interest lost, on average" },
        draw: (p, t, ink) => {
          p.rule("y", exact, { color: ink.theory, width: 2 });
          p.line(count.subarray(1), mean.subarray(1), { color: ink.random, width: 2.75, count: drawn(t) });
        },
      }),
    ];
  },
  readouts: ({ mean, exact, at }, { q }, t) => [
      { label: "Interest lost, on average", value: num(mean[drawn(t)], q ? 3 : 2), theory: num(exact, q ? 3 : 2), ink: "random" },
      { label: "The line today", value: num(at[0], 1), ink: "theory" },
      { label: "The line at the end", value: num(at[STEPS], 1), ink: "theory" },
  ],
  legend: [
    { mark: "line", ink: "ink3", label: "Share prices" },
    { mark: "line", ink: "random", label: "Below the line, and the average that is lost there" },
    { mark: "line", ink: "theory", label: "The exercise line, and the price of acting early" },
  ],
});

export const scenes = {
  "cable-over-a-hill": cableOverAHill,
  "one-of-two-is-zero": oneOfTwoIsZero,
  "interest-below-the-line": interestBelowTheLine,
};
