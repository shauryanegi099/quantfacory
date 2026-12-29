import { chart, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { exact, followSum, makeWorld, netBeta, type World } from "./maths";

const MOVES = 250;
const RUNS = 200;

/** One series of ±1 moves: who follows the last move, and who bets against it. */
const follow = scene<{ p: number; cost: string; seed: number }, { path: Float64Array; goes: Uint8Array; sums: Float64Array[]; mean: Float64Array; error: number }>({
  title: "Follow or fade",
  description:
    "On the left a price moves up or down by one point at a time. A move that continues the last one is blue, a move that turns is orange. On the right are the points of somebody who always bets on the last direction, in 200 runs. If moves continue in 55% of all cases, the runs drift up by a tenth of a point per move. With a fair coin they spread around zero, although the price on the left still shows long streaks. With costs, all of them drift down.",
  initial: { p: 0.55, cost: "0", seed: 4 },
  seconds: 10,
  controls: [
    { slider: "p", label: "Chance that a move continues", min: 0.35, max: 0.65, step: 0.01, text: (v) => num(v, 2) },
    {
      choice: "cost",
      label: "Cost for each unit traded",
      options: [
        { value: "0", label: "nothing" },
        { value: "0.05", label: "0.05 points" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A price moves by one point up or down. In 55 of 100 cases a move goes on in the direction of the one before. You always bet one point on the last direction. How many points do you have after 250 moves, on average?",
        min: 0,
        max: 140,
        start: 12,
        truth: 25,
        format: (v) => `${int(v)} points`,
        why: "In 100 bets you win 55 points and lose 45. That is 0.10 for each bet, and there are 249 bets.",
      },
      caption: "Count the colours on the left. **Your points are the blue moves minus the orange ones.** Nothing else about the path matters.",
    },
    {
      from: 0,
      to: 1,
      params: { p: 0.5 },
      predict: { question: "Now each move is a fair coin. The path on the left still shows streaks and trends. What does the follower earn on average?", options: ["A little, because streaks can be ridden", "Nothing", "A small loss before costs"], answer: 1, reveal: "A streak is only visible when it is there. Whether the next move belongs to it is again a coin flip." },
      caption: "Single runs end far from zero, up or down. **The average of all 200 stays at zero.** One run with a nice slope proves nothing.",
    },
    { from: 0, to: 1, params: { p: 0.5, cost: "0.05" }, caption: "The same coins with a small cost. Half of the moves turn, and each turn trades two units. So a day costs 0.05 points on average, and **the follower pays for nothing**." },
    { from: 0, to: 1, params: { p: 0.45 }, caption: "Now moves turn more often than they continue. The follower loses 25 points on average. Whoever bets **against** the last move earns exactly what the follower loses." },
  ],
  time: { name: "Moves", text: (t) => `move ${int(Math.max(2, t * MOVES))}` },
  world: ({ p, cost, seed }) => {
    const rng = createRng(seed);
    const c = Number(cost);
    const path = new Float64Array(MOVES + 1);
    const goes = new Uint8Array(MOVES + 1);
    const mean = new Float64Array(MOVES + 1);
    const sums: Float64Array[] = [];
    for (let k = 0; k < RUNS; k++) {
      const s = new Float64Array(MOVES + 1);
      let last = rng.uniform() < 0.5 ? 1 : -1;
      let held = last;
      if (!k) path[1] = last;
      for (let d = 2; d <= MOVES; d++) {
        const on = rng.uniform() < p;
        const move = on ? last : -last;
        s[d] = s[d - 1] + last * move - c * Math.abs(last - held);
        held = last;
        last = move;
        if (!k) {
          path[d] = path[d - 1] + move;
          goes[d] = on ? 1 : 0;
        }
        mean[d] += s[d] / RUNS;
      }
      sums.push(s);
    }
    const end = sums.map((s) => s[MOVES]);
    const error = Math.sqrt(end.reduce((a, v) => a + (v - mean[MOVES]) ** 2, 0) / RUNS / RUNS);
    return { path, goes, sums, mean, error };
  },
  panels: ({ path, goes, sums, mean }, { p, cost }) => {
    const step = range(0, MOVES, MOVES);
    const low = Math.min(...path);
    const high = Math.max(...path);
    const middle = Math.round((low + high) / 2);
    const half = Math.max(16, Math.ceil((high - low) / 2) + 2);
    const slope = followSum(p, 2) - Number(cost) * 2 * (1 - p);
    return [
      chart({
        id: "path",
        label: "The price of the first run",
        height: 320,
        span: 6,
        scrub: true,
        reveal: true,
        x: { min: 0, max: MOVES, label: "Moves" },
        y: { min: middle - half, max: middle + half, label: "Price, points since the start" },
        still: (plot, ink) => {
          for (let d = 2; d <= MOVES; d++) plot.line([d - 1, d], [path[d - 1], path[d]], { color: goes[d] ? ink.drift : ink.random, width: 2.25 });
        },
        draw: () => {},
      }),
      chart({
        id: "points",
        label: "Points of the follower in 200 runs",
        height: 320,
        span: 6,
        scrub: true,
        reveal: true,
        x: { min: 0, max: MOVES, label: "Moves" },
        y: { min: -70, max: 70, label: "Points of the follower" },
        still: (plot, ink) => {
          for (let k = 1; k < 90; k++) plot.line(step, sums[k], { color: ink.ink3, width: 1, alpha: 0.22 });
          plot.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          plot.line(step, sums[0], { color: ink.random, width: 2 });
          plot.line([1, MOVES], [0, slope * (MOVES - 1)], { color: ink.theory, width: 2, dash: [6, 4] });
          plot.line(step, mean, { color: ink.drift, width: 2.75 });
        },
        draw: () => {},
      }),
    ];
  },
  readouts: ({ goes, sums, mean, error }, { p, cost }, t) => {
    const n = Math.max(2, Math.round(t * MOVES));
    let on = 0;
    for (let d = 2; d <= n; d++) on += goes[d];
    const slope = followSum(p, 2) - Number(cost) * 2 * (1 - p);
    return [
      { label: "First run: moves that continue, that turn", value: `${on} and ${n - 1 - on}` },
      { label: "Points of the first run", value: num(sums[0][n], 0), ink: "random" },
      { label: "Average of 200 runs", value: t > 0.99 ? `${num(mean[n], 1)} ± ${num(1.96 * error, 1)}` : num(mean[n], 1), theory: num(slope * (n - 1), 1), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "A move that continues; the average run" },
    { mark: "line", ink: "random", label: "A move that turns; the first run" },
    { mark: "dash", ink: "theory", label: "Average, exact" },
  ],
});

const SHARES = 20;
const MONTHS = 240;
const NAMES: Record<string, string> = { own: "own memory", market: "common memory", averages: "different averages", leaders: "leaders and followers" };

/** The two rules on the same shares, in four worlds whose recipe is known. */
const worlds = scene<{ world: string; seed: number }, { prices: Float64Array[]; own: Float64Array; average: Float64Array; across: Float64Array }>({
  title: "Rank or follow",
  description:
    "Twenty made-up shares over 240 months. On the left are their prices. On the right the gains of three holdings are added up: each share in the direction of its own last return, the average share in the direction of its last return, and the ranking, which buys what did better than the average and sells what did worse. The ranking is at each moment the first minus the second. In a world with a common mood the first two rise together and the ranking stays near zero.",
  initial: { world: "market", seed: 9 },
  seconds: 10,
  controls: [
    {
      choice: "world",
      label: "What the made-up market remembers",
      options: [
        { value: "market", label: "a mood that all shares have in common" },
        { value: "own", label: "each share its own last move" },
        { value: "averages", label: "nothing, but some shares rise and some fall on average" },
        { value: "leaders", label: "nothing of its own, but ten shares follow the other ten" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Here every share has a memory, because the mood of the whole market lasts. Holding each share in the direction of its own last return earns 12 usual moves in 240 months, on average. A second rule ranks the shares, buys those that beat the average and sells the others. What does it earn on average?",
        min: -15,
        max: 25,
        start: 12,
        truth: 0,
        format: (v) => int(v),
        why: "The mood lifts winners and losers alike. A ranking buys one and sells the other, so the mood drops out, and what is left has no memory.",
      },
      caption: "Blue and grey climb together: each share earns only what the market as a whole gives. **The ranking is their difference, and nothing is left for it.**",
    },
    { from: 0, to: 1, params: { world: "own" }, caption: "Now each share remembers its own last move and has nothing to do with the others. The average share hardly remembers anything. **Both rules earn, and they earn nearly the same.**" },
    { from: 0, to: 1, params: { world: "averages" }, caption: "Here no month says anything about the next. Ten shares rise on average and ten fall. Both rules earn, **without any trend**: the past return only tells which kind of share it is." },
    {
      from: 0,
      to: 1,
      params: { world: "leaders" },
      predict: { question: "Ten shares move first, and the other ten repeat a part of it a month later. No share remembers its own past. What does buying the winners and selling the losers earn?", options: ["A gain, because the followers catch up", "Nothing, because no share has a memory", "A loss"], answer: 2, reveal: "After a good month of the leaders they are the winners, and next month the followers rise. The ranking has sold them." },
      caption: "The ranking loses, so its opposite, buying the losers, earns. **It looks like prices that turn round, and no price does.**",
    },
  ],
  time: { name: "Months", text: (t) => `month ${int(Math.max(1, t * MONTHS))}` },
  world: ({ world, seed }) => {
    const r = makeWorld(world as World, SHARES, MONTHS, createRng(seed));
    const prices = Array.from({ length: SHARES }, () => new Float64Array(MONTHS + 1));
    const own = new Float64Array(MONTHS + 1);
    const average = new Float64Array(MONTHS + 1);
    const across = new Float64Array(MONTHS + 1);
    const mean = r.map((row) => row.reduce((a, v) => a + v, 0) / SHARES);
    for (let t = 1; t <= MONTHS; t++) {
      let g = 0;
      for (let i = 0; i < SHARES; i++) {
        prices[i][t] = prices[i][t - 1] + r[t][i];
        g += (r[t - 1][i] * r[t][i]) / SHARES;
      }
      own[t] = own[t - 1] + g;
      average[t] = average[t - 1] + mean[t - 1] * mean[t];
      across[t] = own[t] - average[t];
    }
    return { prices, own, average, across };
  },
  panels: ({ prices, own, average, across }, { world }) => {
    const month = range(0, MONTHS, MONTHS);
    const truth = exact(world as World, SHARES);
    return [
      chart({
        id: "prices",
        label: "Twenty made-up shares",
        height: 330,
        span: 5,
        scrub: true,
        reveal: true,
        x: { min: 0, max: MONTHS, label: "Months", ticks: [0, 60, 120, 180, 240] },
        y: { min: world === "averages" ? -90 : -45, max: world === "averages" ? 90 : 45, label: "Price, usual moves since the start" },
        still: (p, ink) => {
          prices.forEach((s, i) => p.line(month, s, { color: world === "leaders" && i < SHARES / 2 ? ink.ink : ink.ink3, width: 1.25, alpha: 0.6 }));
        },
        draw: () => {},
      }),
      chart({
        id: "sums",
        label: "Gains of the two rules, added up",
        height: 330,
        span: 7,
        scrub: true,
        reveal: true,
        x: { min: 0, max: MONTHS, label: "Months", ticks: [0, 60, 120, 180, 240] },
        y: { min: -20, max: 25, label: "Summed gain, usual moves" },
        still: (p, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          p.line([0, MONTHS], [0, truth.own * MONTHS], { color: ink.theory, width: 1.75, dash: [6, 4] });
          p.line([0, MONTHS], [0, truth.across * MONTHS], { color: ink.theory, width: 1.75, dash: [6, 4] });
          p.line(month, average, { color: ink.ink3, width: 2 });
          p.line(month, own, { color: ink.drift, width: 2.5 });
          p.line(month, across, { color: ink.random, width: 2.75 });
        },
        draw: () => {},
      }),
    ];
  },
  readouts: ({ own, average, across }, { world }, t) => {
    const n = Math.max(1, Math.round(t * MONTHS));
    const truth = exact(world as World, SHARES);
    return [
      { label: "Each share on its own past", value: num(own[n], 1), theory: num(truth.own * n, 1), ink: "drift" },
      { label: "The average share", value: num(average[n], 1), theory: num(truth.average * n, 1) },
      { label: `Ranking, ${NAMES[world]}`, value: num(across[n], 1), theory: num(truth.across * n, 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Each share on its own past" },
    { mark: "line", ink: "ink3", label: "The average share on its past" },
    { mark: "line", ink: "random", label: "Ranking: the difference" },
    { mark: "dash", ink: "theory", label: "Average gain, exact" },
  ],
});

const CROWD = 100;
const HALF = 26;
const AFTER = 8;
const FIFTH = CROWD / 5;
const SPREAD = 0.4;
const OWN = 25;
const JUMP = 25;

/** What a ranking holds after half a year in which the market moved a lot. */
const crash = scene<
  { fall: number; seed: number },
  { beta: Float64Array; past: Float64Array[]; market: Float64Array; win: Float64Array; lose: Float64Array; kind: Int8Array; held: number }
>({
  title: "Winners after a fall",
  description:
    "Left: one hundred made-up shares, each with its beta on the horizontal axis and its return since the start of the ranking on the vertical axis. While the market falls by 30%, shares with a high beta sink most, so the cloud tilts. After half a year the best twenty are bought and the worst twenty sold: mostly low betas bought and high betas sold. Right: the market jumps by 25% in eight weeks, the sold shares jump much more than the bought ones, and the difference is a loss.",
  initial: { fall: -30, seed: 218 },
  seconds: 11,
  controls: [
    { slider: "fall", label: "Move of the market in the ranking half-year", min: -40, max: 40, step: 5, text: (v) => `${int(v)}%` },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The market has fallen by 30% in half a year. You buy the best fifth of the shares of that time and sell the worst fifth, the same amount of each. Then the market jumps by 25% in eight weeks. What do you make on average?",
        min: -40,
        max: 40,
        start: 0,
        truth: -12,
        format: (v) => `${int(v)}%`,
        why: "In a falling market the shares with a high beta fall most. They are your losers, and you have sold them. In the jump they rise most.",
      },
      caption: "Watch the cloud tilt while the market falls. The ranking then buys low betas and sells high ones. **It looks neutral, and it is a bet of half a unit against the market.**",
    },
    {
      from: 0,
      to: 1,
      params: { fall: 30 },
      predict: { question: "Now the market has risen by 30% in half a year, and then the same jump of 25% comes. What does the same rule make?", options: ["About +12%", "About 0%", "About −12%"], answer: 0, reveal: "The cloud tilts the other way. Winners are now the high betas, and you own them." },
      caption: "The same rule holds the opposite bet. **What you own depends on what the market did before you came.**",
    },
    { from: 0, to: 1, params: { fall: 0 }, caption: "After a flat half-year, winners and losers are mixed from all betas. The jump lifts both groups alike, and only the luck of single shares is left." },
  ],
  time: {
    name: "Weeks",
    text: (t) => {
      const w = Math.round(t * (HALF + AFTER));
      return w <= HALF ? `week ${w} of the ranking` : `week ${w - HALF} after the ranking`;
    },
  },
  world: ({ fall, seed }) => {
    const rng = createRng(seed);
    const beta = Float64Array.from({ length: CROWD }, () => 1 + SPREAD * rng.normal());
    const weeks = HALF + AFTER;
    const market = new Float64Array(weeks + 1);
    // The market wanders to exactly the given total, in both stretches
    const bridge = (from: number, n: number, total: number, wild: number) => {
      const walk = new Float64Array(n + 1);
      for (let k = 1; k <= n; k++) walk[k] = walk[k - 1] + wild * rng.normal();
      for (let k = 1; k <= n; k++) market[from + k] = market[from] + walk[k] - (k / n) * walk[n] + (k / n) * total;
    };
    bridge(0, HALF, fall, 1.8);
    bridge(HALF, AFTER, JUMP, 1.8);
    const week = OWN / Math.sqrt(HALF);
    const past = Array.from({ length: weeks + 1 }, () => new Float64Array(CROWD));
    for (let w = 1; w <= weeks; w++) for (let i = 0; i < CROWD; i++) past[w][i] = past[w - 1][i] + beta[i] * (market[w] - market[w - 1]) + week * rng.normal();
    const order = Array.from({ length: CROWD }, (_, i) => i).sort((a, b) => past[HALF][a] - past[HALF][b]);
    const kind = new Int8Array(CROWD);
    order.slice(0, FIFTH).forEach((i) => (kind[i] = -1));
    order.slice(-FIFTH).forEach((i) => (kind[i] = 1));
    const win = new Float64Array(AFTER + 1);
    const lose = new Float64Array(AFTER + 1);
    let held = 0;
    for (let i = 0; i < CROWD; i++) {
      held += (kind[i] * beta[i]) / FIFTH;
      for (let w = 1; w <= AFTER; w++) {
        const gain = (past[HALF + w][i] - past[HALF][i]) / FIFTH;
        if (kind[i] > 0) win[w] += gain;
        if (kind[i] < 0) lose[w] += gain;
      }
    }
    return { beta, past, market, win, lose, kind, held };
  },
  panels: ({ beta, past, market, win, lose, kind }) => {
    const weeks = HALF + AFTER;
    const at = range(0, weeks, weeks);
    const late = range(HALF, weeks, AFTER);
    const base = market[HALF];
    return [
      chart({
        id: "cloud",
        label: "Beta and return while the ranking is made",
        height: 330,
        span: 6,
        x: { min: -0.2, max: 2.4, label: "Beta of the share", format: (v) => num(v, 1) },
        y: { min: -110, max: 110, label: "Return since the start, %" },
        draw: (p, t, ink) => {
          const w = Math.min(HALF, t * weeks);
          const lo = Math.floor(w);
          const hi = Math.min(HALF, lo + 1);
          const mix = w - lo;
          const ranked = t * weeks >= HALF;
          const move = market[lo] + mix * (market[hi] - market[lo]);
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          p.curve((b) => b * move, { color: ink.theory, width: 2, dash: [6, 4] });
          const { ctx } = p.p;
          for (let i = 0; i < CROWD; i++) {
            const y = past[lo][i] + mix * (past[hi][i] - past[lo][i]);
            ctx.beginPath();
            ctx.fillStyle = !ranked || !kind[i] ? ink.ink3 : kind[i] > 0 ? ink.drift : ink.random;
            ctx.globalAlpha = !ranked || !kind[i] ? 0.55 : 1;
            ctx.arc(p.x(beta[i]), p.y(y), ranked && kind[i] ? 4 : 3, 0, 7);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        },
      }),
      chart({
        id: "after",
        label: "The market, and the two groups after the ranking",
        height: 330,
        span: 6,
        scrub: true,
        reveal: true,
        x: { min: 0, max: weeks, label: "Weeks", ticks: [0, 13, 26, 34] },
        y: { min: -50, max: 60, label: "Since the ranking, %" },
        still: (p, ink) => {
          p.rule("y", 0, { color: ink.ink3, width: 1, dash: [] });
          p.line(at, market.map((v) => v - base), { color: ink.ink3, width: 2 });
          p.line(late, lose, { color: ink.random, width: 2.75 });
          p.line(late, win, { color: ink.drift, width: 2.75 });
        },
        draw: (p, _, ink) => p.rule("x", HALF, { color: ink.ink3, width: 1 }),
      }),
    ];
  },
  readouts: ({ win, lose, held }, { fall }, t) => {
    const w = Math.round(t * (HALF + AFTER)) - HALF;
    const known = w >= 0;
    const beta = netBeta(fall, SPREAD, OWN);
    return [
      { label: "Beta bought minus beta sold", value: known ? num(held, 2) : "not yet ranked", theory: num(beta, 2) },
      { label: "Winners, losers", value: known ? `${num(win[w], 0)}% and ${num(lose[w], 0)}%` : "not yet ranked" },
      { label: "Bought minus sold", value: known ? `${num(win[w] - lose[w], 0)}%` : "not yet ranked", theory: `${num(beta * JUMP, 0)}% in the end`, ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Bought: the best fifth" },
    { mark: "line", ink: "random", label: "Sold: the worst fifth" },
    { mark: "line", ink: "ink3", label: "Market" },
    { mark: "dash", ink: "theory", label: "Beta times the move of the market" },
  ],
});

export const scenes = { "follow-or-fade": follow, "rank-or-follow": worlds, "winners-after-a-fall": crash };
