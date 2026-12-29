import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { quantile } from "@/lib/quant/stats";
import { average, exact, factors, heads50, margin, middle, ROUNDS, START, streamSeed } from "./maths";

const SIDE = 20;
const PLAYERS = SIDE * SIDE;
/** Rounds played so far. Two at a time, so that there is always a player exactly in the middle. */
const played = (t: number) => 2 * Math.min(ROUNDS / 2, Math.floor((t * ROUNDS) / 2 + 1e-9));

/** Four hundred players of a favourable game. */
const mostLose = scene<{ share: number; seed: number }, { money: Float64Array[]; mean: Float64Array; mid: Float64Array }>({
  title: "Four hundred players of a good game",
  description:
    "On the left, 400 dots, one for each player. All start with 100. An orange dot has more than that, a small grey dot has less, and the size grows with the money. Round after round more dots turn grey, and a few grow large. On the right, the money of some players on a scale where each line is ten times the one below. The blue average climbs, while the player in the middle sinks.",
  initial: { share: 25, seed: 4 },
  seconds: 11,
  controls: [{ slider: "share", label: "Share of the money staked in each round", min: 5, max: 40, step: 5, text: (v) => `${v}%` }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Everybody starts with 100 and stakes a quarter of their money in each round. Heads: the stake comes back with 1.2 times the stake on top. Tails: it is gone. After 50 rounds the **average** is 344. Now all players stand in line from poor to rich. What does the one **in the middle** have?",
        min: 0,
        max: 600,
        start: 340,
        truth: 53,
        format: (v) => num(v, 0),
        why: "One good and one bad round multiply the money by $1.3 \\times 0.75 = 0.975$. A player with 25 of each keeps 53. The average is carried by a few with much more luck.",
      },
      caption: "About two in three dots turn grey. The blue average climbs all the same, because the few large dots are **very** large.",
    },
    {
      from: 0,
      to: 1,
      params: { share: 10 },
      predict: {
        question: "The same coin, the same odds. Now everybody stakes only a tenth. The average after 50 rounds drops from 344 to 164. And the player in the middle?",
        options: ["Has less than 53 now", "Still has 53, the coin is the same", "Has more than 100"],
        answer: 2,
        reveal: "Now a good and a bad round multiply the money by 1.12 × 0.90 = 1.008. The middle player ends with 122.",
      },
      caption: "A smaller stake lowers the average and lifts the middle. The coin did not change. **The rule for the stake decides who profits.**",
    },
    {
      from: 0,
      to: 1,
      params: { share: 40 },
      caption: "With 40% at stake, 84% of players lose. The exact average is 711. A group of 400 players usually stays below it, because the few who would lift it are too rare to be in the group.",
    },
  ],
  time: { name: "Rounds", text: (t) => `round ${played(t)}` },
  world: ({ share, seed }) => {
    const rng = createRng(seed);
    const { up, down } = factors(share / 100);
    const money = Array.from({ length: PLAYERS }, () => {
      const line = new Float64Array(ROUNDS + 1).fill(START);
      for (let k = 1; k <= ROUNDS; k++) line[k] = line[k - 1] * (rng.uniform() < 0.5 ? up : down);
      return line;
    });
    const at = (k: number) => Float64Array.from(money, (m) => m[k]);
    const rounds = Array.from({ length: ROUNDS + 1 }, (_, k) => k);
    return { money, mean: Float64Array.from(rounds, (k) => at(k).reduce((a, b) => a + b, 0) / PLAYERS), mid: Float64Array.from(rounds, (k) => quantile(at(k), 0.5)) };
  },
  panels: ({ money, mean, mid }, { share }) => {
    const rounds = range(0, ROUNDS, ROUNDS);
    const even = range(0, ROUNDS, ROUNDS / 2);
    return [
      {
        id: "crowd",
        label: "Four hundred players: orange dots have more than they started with",
        height: 340,
        span: 6,
        draw(p, t) {
          const k = played(t);
          const cell = Math.min(p.w / SIDE, (p.h - 24) / SIDE);
          const [left, top] = [(p.w - cell * SIDE) / 2, 22 + (p.h - 24 - cell * SIDE) / 2];
          p.ctx.save();
          p.ctx.font = `500 12px ${p.ink.font}`;
          p.ctx.fillStyle = p.ink.ink2;
          p.ctx.fillText("One dot for each player", 2, 13);
          money.forEach((m, i) => {
            const won = m[k] > START + 1e-9;
            // The size follows the number of digits of the money, so a dot of twice the size is far more than twice as rich.
            const size = Math.min(Math.max(0.42 + 0.13 * Math.log(m[k] / START), 0.14), 1.05);
            p.ctx.globalAlpha = won ? 0.92 : 0.55;
            p.ctx.fillStyle = won ? p.ink.random : p.ink.ink3;
            p.ctx.beginPath();
            p.ctx.arc(left + cell * ((i % SIDE) + 0.5), top + cell * (Math.floor(i / SIDE) + 0.5), (cell / 2) * size, 0, 7);
            p.ctx.fill();
          });
          p.ctx.restore();
        },
      },
      chart({
        id: "money",
        label: "Money of each player, on a scale with steps of ten times",
        height: 340,
        span: 6,
        scrub: true,
        x: { min: 0, max: ROUNDS, label: "Rounds" },
        y: { min: 1, max: 10_000, log: true, format: int, label: "Money, each line ten times the last" },
        margin: { left: 52 },
        draw: (p, t, ink) => {
          const k = played(t);
          for (let i = 0; i < 70; i++) p.line(rounds, money[i], { color: ink.random, width: 1, alpha: 0.22, count: k + 1 });
          p.rule("y", START, { color: ink.ink3, width: 1 });
          if (!k) return;
          p.curve((n) => average(n, share / 100), { color: ink.theory, dash: [6, 4], width: 2, to: k });
          p.curve((n) => middle(n, share / 100), { color: ink.theory, dash: [2, 4], width: 2, to: k });
          p.line(rounds, mean, { color: ink.drift, width: 3, count: k + 1 });
          p.line(even, even.map((n) => mid[n]), { color: ink.random, width: 3, count: k / 2 + 1 });
        },
        over: (p, t, ink) => {
          const k = played(t);
          p.dot(k, mean[k], ink.drift, 5);
          p.dot(k, mid[k], ink.random, 5);
          if (k < 16) return;
          p.note("average", k, mean[k], { dx: -8, dy: -10, align: "right", color: ink.drift });
          p.note("in the middle", k, mid[k], { dx: -8, dy: share <= 15 ? 20 : 22, align: "right", color: ink.random });
        },
      }),
    ];
  },
  readouts: ({ money, mean, mid }, { share }, t) => {
    const k = played(t);
    const lost = money.filter((m) => m[k] < START - 1e-9).length;
    return [
      { label: "Average of the 400", value: num(mean[k], 0), theory: num(average(k, share / 100), 0), ink: "drift" },
      { label: "Player in the middle", value: num(mid[k], 0), theory: num(middle(k, share / 100), 0), ink: "random" },
      { label: "Players below 100", value: pct(lost / PLAYERS, 0), theory: pct(exact(k, share / 100).lose, 0) },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "More than 100" },
    { mark: "line", ink: "drift", label: "Average of the players" },
    { mark: "line", ink: "random", label: "Player in the middle" },
    { mark: "dash", ink: "theory", label: "Exact values" },
  ],
});

/** Two runs of the game, each with its own seed. */
const oneSeed = scene<{ seedA: number; seedB: number; shareB: number }, { a: Uint8Array; b: Uint8Array; ma: Float64Array; mb: Float64Array }>({
  title: "One seed, one list of coins",
  description:
    "On the left, the 50 coin tosses of run A and the 50 of run B, as two blocks of ten by five coins. Heads are filled, tails are empty. A teal ring marks each toss of run B that agrees with run A. On the right, the money of both runs. With two different seeds about half of the tosses agree and the two lines go separate ways. With the same seed all tosses agree and the lines are one.",
  initial: { seedA: 7, seedB: 8, shareB: 25 },
  seconds: 9,
  controls: [
    { slider: "seedA", label: "Seed of run A", min: 1, max: 40, step: 1, text: (v) => num(v, 0) },
    { slider: "seedB", label: "Seed of run B", min: 1, max: 40, step: 1, text: (v) => num(v, 0) },
    { slider: "shareB", label: "Share staked in run B (A stakes 25%)", min: 5, max: 40, step: 5, text: (v) => `${v}%` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Two runs of the game: one starts from seed 7, the other from its neighbour, seed 8. Take many such pairs of neighbours. In how many of the 50 rounds do the two coins agree, on average?",
        min: 0,
        max: 50,
        start: 40,
        truth: 25,
        format: (v) => num(v, 0),
        why: "The seed is stirred well before the first number comes out. After that, 7 and 8 have nothing visible in common, and two unrelated fair coins agree half of the time.",
      },
      caption: "Teal rings mark the rounds in which both coins agree. The two lines have nothing to do with each other. **Another seed is another run.**",
    },
    { from: 0, to: 1, params: { seedB: 7 }, caption: "Now both runs start from seed 7. All 50 coins agree and the two lines are one. Anybody can repeat your run to the last digit. But a second run with the same seed is **no second opinion**." },
    {
      from: 0,
      to: 1,
      params: { seedB: 7, shareB: 10 },
      caption: "The same coins, but run B stakes only a tenth. Every difference between the lines now comes from **the rule**, and none of it from luck. This is how two rules should be compared.",
    },
  ],
  time: { name: "Rounds", text: (t) => `round ${Math.round(t * ROUNDS)}` },
  world: ({ seedA, seedB, shareB }) => {
    const run = (seed: number, share: number) => {
      const rng = createRng(seed);
      const { up, down } = factors(share);
      const coins = Uint8Array.from({ length: ROUNDS }, () => (rng.uniform() < 0.5 ? 1 : 0));
      const money = new Float64Array(ROUNDS + 1).fill(START);
      coins.forEach((c, k) => (money[k + 1] = money[k] * (c ? up : down)));
      return { coins, money };
    };
    const [A, B] = [run(seedA, 0.25), run(seedB, shareB / 100)];
    return { a: A.coins, b: B.coins, ma: A.money, mb: B.money };
  },
  panels: ({ a, b, ma, mb }, { seedA, seedB }) => {
    const rounds = range(0, ROUNDS, ROUNDS);
    return [
      {
        id: "coins",
        label: "The coins of both runs. Filled means heads",
        height: 340,
        span: 6,
        draw(p, t) {
          const { ctx, ink } = p;
          const done = Math.round(t * ROUNDS);
          const block = (p.h - 8) / 2;
          const cell = Math.min((p.w - 8) / 10, (block - 26) / 5);
          const left = (p.w - 10 * cell) / 2;
          ctx.save();
          [a, b].forEach((coins, row) => {
            const top = row * (block + 4);
            ctx.font = `600 12.5px ${ink.font}`;
            ctx.fillStyle = ink.ink2;
            ctx.globalAlpha = 1;
            ctx.fillText(`Run ${row ? "B" : "A"}, seed ${row ? seedB : seedA}`, left, top + 14);
            for (let k = 0; k < ROUNDS; k++) {
              const [x, y] = [left + cell * ((k % 10) + 0.5), top + 24 + cell * (Math.floor(k / 10) + 0.5)];
              ctx.beginPath();
              ctx.arc(x, y, cell * 0.3, 0, 7);
              ctx.lineWidth = 1.5;
              if (k >= done) {
                ctx.globalAlpha = 0.35;
                ctx.strokeStyle = ink.line;
                ctx.stroke();
                continue;
              }
              ctx.globalAlpha = 1;
              ctx.strokeStyle = ink.random;
              ctx.fillStyle = ink.random;
              ctx.stroke();
              if (coins[k]) ctx.fill();
              if (row && a[k] === b[k]) {
                ctx.beginPath();
                ctx.arc(x, y, cell * 0.44, 0, 7);
                ctx.strokeStyle = ink.theory;
                ctx.lineWidth = 2;
                ctx.stroke();
              }
            }
          });
          ctx.restore();
        },
      },
      chart({
        id: "two-runs",
        label: "Money of both runs, round by round",
        height: 340,
        span: 6,
        scrub: true,
        x: { min: 0, max: ROUNDS, label: "Rounds" },
        y: { min: 1, max: 10_000, log: true, format: int, label: "Money" },
        margin: { left: 52 },
        draw: (p, t, ink) => {
          const count = Math.round(t * ROUNDS) + 1;
          p.rule("y", START, { color: ink.ink3, width: 1 });
          p.line(rounds, ma, { color: ink.random, width: 4, count });
          p.line(rounds, mb, { color: ink.ink, width: 2, dash: [5, 4], count });
        },
        over: (p, t, ink) => {
          const k = Math.round(t * ROUNDS);
          p.dot(k, ma[k], ink.random, 5.5);
          p.dot(k, mb[k], ink.ink, 4);
        },
      }),
    ];
  },
  readouts: ({ a, b, ma, mb }, _, t) => {
    const k = Math.round(t * ROUNDS);
    let same = 0;
    for (let i = 0; i < k; i++) if (a[i] === b[i]) same++;
    return [
      { label: "Rounds in which both agree", value: `${same} of ${k}`, ink: "theory" },
      { label: "Money in run A", value: num(ma[k], 1), ink: "random" },
      { label: "Money in run B", value: num(mb[k], 1) },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Heads (empty: tails)" },
    { mark: "line", ink: "random", label: "Run A" },
    { mark: "dash", ink: "ink", label: "Run B" },
    { mark: "dot", ink: "theory", label: "Ring: both agree" },
  ],
});

const SIMS = 8;
const MOST = 100_000;
/** Numbers of runs at which the answers are written down: evenly spaced on a log scale from 10 to 100,000. */
const STOPS = [...new Set(Array.from(range(1, 5, 160), (e) => Math.round(10 ** e)))];
/** The last of these numbers that the simulation has reached at time t. */
const stopAt = (t: number) => STOPS.findLastIndex((n) => n <= Math.round(10 ** (1 + 4 * t)));

/** Two questions asked of the same simulated players. */
const twoQuestions = scene<{ share: number; seed: number }, { lose: Float64Array[]; mean: Float64Array[] }>({
  title: "One simulation, two questions",
  description:
    "Eight simulations with eight seeds grow from 10 to 100,000 players. On the left, the share of players who lose, as a deviation from its exact value in per cent. All eight lines slide into a narrow funnel around zero. On the right, the average money of the same players, on the same scale. The lines stay far apart for a long time. Many creep along below zero and leap up when one very lucky player appears.",
  initial: { share: 25, seed: 11 },
  seconds: 11,
  controls: [{ slider: "share", label: "Share of the money staked in each round", min: 5, max: 30, step: 5, text: (v) => `${v}%` }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.75,
      guess: {
        question: "A simulation of 10,000 players tells you the share of losers to within 1.4% of its value, at 95% confidence. The same players also give you the average money. To within how many percent of its value?",
        min: 0,
        max: 50,
        start: 1,
        truth: 11,
        format: (v) => `${num(v, 0)}%`,
        why: "The average hangs on a few very rich players. Whether one more or one fewer of them is in your sample moves it a lot. The share of losers counts every player the same.",
      },
      caption: "Eight simulations, one line each. On the left they agree soon. On the right they creep along, often too low, and leap when a very lucky player turns up.",
    },
    {
      from: 0.75,
      to: 1,
      predict: {
        question: "You have 10,000 runs and want half the error. How many runs do you need in total?",
        options: ["20,000", "40,000", "100,000"],
        answer: 1,
        reveal: "The error shrinks with the square root of the number of runs. Half the error costs four times the runs.",
      },
      caption: "Ten times the runs make the funnels about three times narrower ($\\sqrt{10} = 3.16$). At 100,000 players the right one is still ±3.5% wide.",
    },
    {
      from: 0,
      to: 1,
      params: { share: 10 },
      caption: "With a stake of 10% nobody gets immensely rich. Now both questions are about equally easy. **How many runs you need depends on the question and on the game,** and not on a rule of thumb.",
    },
  ],
  time: { name: "Players simulated", text: (t) => int(STOPS[stopAt(t)]) },
  world: ({ share, seed }) => {
    const { end, mean: exactMean, lose: exactLose } = exact(ROUNDS, share / 100);
    const lose: Float64Array[] = [];
    const mean: Float64Array[] = [];
    for (let s = 0; s < SIMS; s++) {
      const rng = createRng(streamSeed(seed, s));
      const [l, m] = [new Float64Array(STOPS.length), new Float64Array(STOPS.length)];
      let [losers, sum, at] = [0, 0, 0];
      for (let i = 1; i <= MOST; i++) {
        const x = end[heads50(rng)];
        sum += x;
        if (x < START - 1e-9) losers++;
        if (i === STOPS[at]) {
          l[at] = losers / i / exactLose - 1;
          m[at++] = sum / i / exactMean - 1;
        }
      }
      lose.push(l);
      mean.push(m);
    }
    return { lose, mean };
  },
  panels: ({ lose, mean }, { share }) => {
    const { mean: m, sd, lose: l, sdLose } = exact(ROUNDS, share / 100);
    const x = { min: 10, max: MOST, log: true, format: (v: number) => (v >= 1000 ? `${int(v / 1000)}K` : int(v)), label: "Players simulated" };
    const panel = (id: string, label: string, title: string, lines: Float64Array[], relative: number) =>
      chart({
        id,
        label,
        height: 340,
        span: 6,
        scrub: true,
        x,
        y: { min: -0.6, max: 0.6, ticks: [-0.5, -0.25, 0, 0.25, 0.5], format: (v) => pct(v, 0), label: title },
        margin: { left: 48 },
        draw: (p, t, ink) => {
          const count = stopAt(t) + 1;
          const half = STOPS.map((n) => margin(relative, n));
          p.band(STOPS, half.map((h) => -h), half, ink.theory, 0.14);
          p.rule("y", 0, { color: ink.theory, width: 1.5 });
          for (let s = 1; s < SIMS; s++) p.line(STOPS, lines[s], { color: ink.random, width: 1.5, alpha: 0.5, count });
          p.line(STOPS, lines[0], { color: ink.random, width: 3, count });
        },
      });
    return [panel("losers", "Error of the share of losers, against the number of players", "Share of losers: error", lose, sdLose / l), panel("average", "Error of the average money, against the number of players", "Average money: error", mean, sd / m)];
  },
  readouts: ({ lose, mean }, { share }, t) => {
    const i = stopAt(t);
    const n = STOPS[i];
    const { mean: m, sd, lose: l, sdLose } = exact(ROUNDS, share / 100);
    return [
      { label: "Share of losers, bold run", value: pct(l * (1 + lose[0][i]), 1), theory: `${pct(l, 1)} ± ${pct(margin(sdLose, n), 1)}`, ink: "random" },
      { label: "Average money, bold run", value: num(m * (1 + mean[0][i]), 0), theory: `${num(m, 0)} ± ${num(margin(sd, n), 0)}`, ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Eight simulations, one of them bold" },
    { mark: "band", ink: "theory", label: "95% range from the formula" },
    { mark: "dash", ink: "theory", label: "Exact value" },
  ],
});

export const scenes = { "most-players-lose": mostLose, "one-seed-one-list": oneSeed, "two-questions-one-run": twoQuestions };
