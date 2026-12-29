import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { AVERAGE, bet, holding, left, LEFT_HIGHEST, leftByJumps, leftByNoise, SPREAD, worth, type Payoff } from "./maths";

const signed = (v: number) => (v > 0 ? "+" : "") + num(v, v % 1 ? 2 : 0);
/** The score after each game, until somebody has won the series. */
function play(need: number, seed: number) {
  const rng = createRng(seed);
  const scores: [number, number][] = [[0, 0]];
  for (;;) {
    const [w, l] = scores[scores.length - 1];
    if (w === need || l === need) return { scores, rain: rng.uniform() < 0.5 };
    scores.push(rng.uniform() < 0.5 ? [w + 1, l] : [w, l + 1]);
  }
}

const series = scene<{ need: number; rain: boolean; seed: number }, { scores: [number, number][]; rain: boolean; purse: number[]; size: number }>({
  title: "A promise about a series, kept with bets on single games",
  description:
    "A tree shows every possible score of a series between two teams. An orange path walks through it, game by game. At each score it reaches, a teal number says what the promise is worth there, and a line below the picture gives the next bet. On the right a staircase shows the money in the purse. It lands on the value at each step and ends at plus or minus one hundred. If the promise also depends on the rain, the purse ends in the middle between two possible results.",
  initial: { need: 4, rain: false, seed: 2 },
  seconds: 9,
  controls: [
    { slider: "need", label: "Wins needed for the series", min: 2, max: 5 },
    { toggle: "rain", label: "All sums double if it rains at the end" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Two equal teams play a series. The first to win four games wins it. Your friend has bet 100 with you that the Blues win. To be safe you need exactly 100 more if they win, and 100 less if they lose. But you can only bet on single games, at even odds. How much do you put on the Blues in the first game?",
        min: 0,
        max: 100,
        step: 0.25,
        start: 50,
        truth: bet(4, 0, 0),
        format: (v) => num(v, v % 1 ? 2 : 0),
        why: "After a won first game the promise is worth 31.25, after a lost one −31.25. The bet has to produce these two numbers, and then the next bet starts from there. **After every possible course of the series the purse holds exactly what was promised.**",
      },
      caption: "Follow the orange path. The purse on the right lands on the teal value after each game, and at the end on the promise.",
    },
    {
      from: 0,
      to: 1,
      params: { seed: 21 },
      predict: {
        question: "Another series, and it goes to the last game. The score is 3 to 3. How much is the bet now?",
        options: ["31.25, the same as at the start", "50, since half of the way is done", "100, the full promise"],
        answer: 2,
        reveal: "The next game decides everything. One result needs +100 and the other −100, and the purse is at 0.",
      },
      caption: "The bets change from game to game. They follow a rule that you can read off the tree: **half the gap between the two next values**. No bet uses a result that is not known yet.",
    },
    {
      from: 0,
      to: 1,
      params: { seed: 21, rain: true },
      caption: "Now all sums double if it rains on the last day, and nobody takes bets on the rain. The best you can do is aim at the average, 150. The purse misses by 50 either way. **You can copy only the chance that you can bet on.**",
    },
  ],
  time: {
    name: "Game",
    text: (t, { scores }) => {
      const k = Math.min(Math.floor(t * scores.length), scores.length - 1);
      return k ? `after game ${k}` : "before game 1";
    },
  },
  world: ({ need, rain: on, seed }) => {
    const { scores, rain } = play(need, seed);
    const size = on ? 1.5 : 1;
    return { scores, rain, size, purse: scores.map(([w, l]) => size * worth(need, w, l)) };
  },
  panels: ({ scores, purse, rain, size }, { need, rain: on }) => {
    const games = 2 * need - 1;
    const place = (t: number) => Math.min(t * scores.length, scores.length - 1);
    return [
      {
        id: "tree",
        label: "The tree of scores with the path of this series",
        height: 340,
        span: 7,
        draw(p, t) {
          const { ctx, w, h, ink } = p;
          const x = (g: number) => 26 + ((w - 60) * g) / games;
          const y = (d: number) => (h - 22) / 2 - (d * (h - 74)) / (2 * need);
          const now = place(t);
          const k = Math.floor(now + 1e-9);
          ctx.save();
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = ink.ink3;
          ctx.globalAlpha = 0.45;
          for (let a = 0; a < need; a++)
            for (let b = 0; b < need; b++)
              for (const s of [1, -1]) {
                ctx.beginPath();
                ctx.moveTo(x(a + b), y(a - b));
                ctx.lineTo(x(a + b + 1), y(a - b + s));
                ctx.stroke();
              }
          for (let a = 0; a <= need; a++)
            for (let b = 0; b <= need; b++) {
              if (a === need && b === need) continue;
              ctx.beginPath();
              ctx.arc(x(a + b), y(a - b), 4, 0, 7);
              ctx.fillStyle = ink.ink3;
              ctx.fill();
            }
          ctx.globalAlpha = 1;
          ctx.strokeStyle = ink.random;
          ctx.lineWidth = 4;
          ctx.lineJoin = "round";
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(x(0), y(0));
          for (let i = 1; i <= Math.ceil(now); i++) {
            const f = Math.min(now - i + 1, 1);
            const [g0, d0] = [i - 1, scores[i - 1][0] - scores[i - 1][1]];
            const d1 = scores[i][0] - scores[i][1];
            ctx.lineTo(x(g0 + f), y(d0 + f * (d1 - d0)));
          }
          ctx.stroke();
          ctx.font = `600 12px ${ink.font}`;
          ctx.textAlign = "center";
          for (let i = 0; i <= k; i++) {
            const [a, b] = scores[i];
            const up = i > 0 && scores[i][0] > scores[i - 1][0];
            ctx.beginPath();
            ctx.arc(x(i), y(a - b), 6, 0, 7);
            ctx.fillStyle = ink.theory;
            ctx.fill();
            ctx.fillText(signed(purse[i]), x(i), y(a - b) + (up || i === 0 ? -14 : 24));
          }
          ctx.font = `600 13px ${ink.font}`;
          ctx.textAlign = "left";
          ctx.fillStyle = ink.ink2;
          const [a, b] = scores[k];
          const last = k === scores.length - 1;
          ctx.fillText(last ? `Final score ${a} to ${b}` : `Score ${a} to ${b}. Next bet: ${num(size * bet(need, a, b), 2)}`, 4, h - 8);
          ctx.restore();
        },
      },
      chart({
        id: "purse",
        label: "Money in the purse after each game",
        height: 340,
        span: 5,
        x: { min: 0, max: games + 0.4, ticks: range(0, games, games).filter((g) => games < 6 || g % 2 === 1) as unknown as number[], label: "Game" },
        y: { min: on ? -220 : -115, max: on ? 220 : 115, ticks: on ? [-200, -100, 0, 100, 200] : [-100, -50, 0, 50, 100], label: "Purse" },
        draw: (p, t, ink) => {
          const now = place(t);
          const k = Math.floor(now + 1e-9);
          const xs: number[] = [];
          const ys: number[] = [];
          for (let i = 0; i <= k; i++) {
            if (i) {
              xs.push(i);
              ys.push(purse[i - 1]);
            }
            xs.push(i);
            ys.push(purse[i]);
          }
          xs.push(Math.max(now, k));
          ys.push(purse[k]);
          p.line(xs, ys, { color: ink.random, width: 3.5 });
          for (let i = 0; i <= k; i++) p.dot(i, purse[i], ink.theory, 5);
          if (k === scores.length - 1 && on) {
            const sign = Math.sign(purse[k]);
            p.dot(k, sign * (rain ? 200 : 100), ink.drift, 7);
            p.line([k, k], [purse[k], sign * (rain ? 200 : 100)], { color: ink.drift, width: 2, dash: [4, 4] });
          }
        },
      }),
    ];
  },
  readouts: ({ scores, purse, rain }, { need, rain: on }, t) => {
    const k = Math.min(Math.floor(t * scores.length + 1e-9), scores.length - 1);
    const last = k === scores.length - 1;
    const promised = Math.sign(purse[scores.length - 1]) * (on && rain ? 200 : 100);
    return [
      { label: "Purse", value: num(purse[k], 2), ink: "random" },
      { label: "Bet on the first game", value: num((on ? 1.5 : 1) * bet(need, 0, 0), 2), ink: "theory" },
      { label: "Promised", value: last ? `${int(promised)}${on ? (rain ? ", rain" : ", dry") : ""}` : "not yet known", ink: "drift" },
    ];
  },
  legend: ({ rain }) => [
    { mark: "line", ink: "random", label: "This series, and the purse" },
    { mark: "dot", ink: "theory", label: rain ? "Best aim at each score" : "Worth of the promise at each score" },
    ...(rain ? [{ mark: "dot" as const, ink: "drift" as const, label: "What the promise asks for" }] : []),
  ],
});

const N = 250;
const PATHS = 420;
const FRAMES = 50;

const climb = scene<{ payoff: string; trades: string; seed: number }, { path: Float64Array[]; hold: Float64Array[]; gain: Float64Array[]; pay: Float64Array; share: number[] }>({
  title: "Every payoff climbs onto the line",
  description:
    "On the left one random path runs over a year. It is drawn thick where a trading rule holds much of it and thin where it holds little. On the right there is one dot for each of 420 paths. Its position from left to right is what a contract pays in the end, and its height is what the trading rule has earned so far. At first all dots lie on one level. As the year passes they climb or sink, and at the end they lie on a straight line: the rule has earned what the contract pays.",
  initial: { payoff: "highest", trades: "250", seed: 10 },
  seconds: 9,
  controls: [
    {
      choice: "payoff",
      label: "The contract pays",
      options: [
        { value: "highest", label: "the highest point" },
        { value: "square", label: "the end, squared" },
        { value: "cube", label: "the end, cubed" },
        { value: "above", label: "1 if it ends above 0" },
      ],
    },
    {
      choice: "trades",
      label: "Trades in the year",
      options: ["10", "50", "250"].map((value) => ({ value, label: value })),
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A contract pays the highest point that a Brownian path reaches in a year. Nobody knows when that will be. You may trade only the path itself, 250 times. With the best rule, how much of the spread of the payoff is left over?",
        min: 0,
        max: 100,
        start: 50,
        truth: 100 * LEFT_HIGHEST,
        format: (v) => `${num(v, v % 1 ? 1 : 0)}%`,
        why: "With 250 trades about 7% is left, and with more trades less and less. **The theorem says that such a rule exists for every payoff that the path decides**, however strange, as long as its variance is finite.",
      },
      caption: "At the start every dot has the same height, because the rule has earned nothing. During the year each dot finds its place on the line.",
    },
    {
      from: 0,
      to: 1,
      params: { payoff: "above" },
      predict: {
        question: "Now the contract pays 1 if the path ends above 0, and nothing otherwise. The rule trades 250 times again. Compare what is left over with the 7% from before.",
        options: ["Less, since there are only two results", "About the same", "Much more, about 20%"],
        answer: 2,
        reveal: "If the path is near 0 shortly before the end, the rule would have to buy and sell large amounts all the time. With 250 trades it comes too late.",
      },
      caption: "Most dots reach 0 or 1. The stragglers are paths that ended close to 0. The theorem still holds, but it speaks of trading without pause.",
    },
    { from: 0, to: 1, params: { trades: "10" }, caption: "The highest point again, with 10 trades. The dots gather around the line and do not reach it: 29% is left. **The theorem promises a perfect copy only in the limit of ever more trades.**" },
    { from: 0, to: 1, params: { payoff: "square" }, caption: "The end, squared. The rule is to hold twice the path, which lesson 7.4 found with Itô's lemma. Here the share left over is $1/\\sqrt{250} = 6.3\\%$." },
  ],
  time: { name: "Year", text: (t) => `${int(100 * t)}% of the year` },
  world: ({ payoff, trades, seed }) => {
    const kind = payoff as Payoff;
    const every = N / Number(trades);
    const rng = createRng(seed);
    const h = 1 / N;
    const path: Float64Array[] = [];
    const hold: Float64Array[] = [];
    const gain = Array.from({ length: FRAMES + 1 }, () => new Float64Array(PATHS));
    const pay = new Float64Array(PATHS);
    for (let j = 0; j < PATHS; j++) {
      const one = new Float64Array(N + 1);
      const held = new Float64Array(N + 1);
      let [b, m, g, H] = [0, 0, 0, 0];
      for (let i = 0; i < N; i++) {
        if (i % every === 0) H = holding(kind, b, m, 1 - i * h);
        const d = Math.sqrt(h) * rng.normal();
        // the highest point between two looks, drawn from its exact distribution
        if (kind === "highest") m = Math.max(m, b + (d + Math.sqrt(d * d - 2 * h * Math.log(1 - rng.uniform()))) / 2);
        b += d;
        g += H * d;
        one[i + 1] = b;
        held[i] = H;
        if ((i + 1) % 5 === 0) gain[(i + 1) / 5][j] = g;
      }
      held[N] = H;
      pay[j] = kind === "highest" ? m : kind === "square" ? b * b : kind === "cube" ? b ** 3 : b > 0 ? 1 : 0;
      if (j < 12) {
        path.push(one);
        hold.push(held);
      }
    }
    const share = gain.map((g) => {
      const miss = pay.map((x, j) => x - AVERAGE[kind] - g[j]);
      const mean = miss.reduce((a, x) => a + x, 0) / PATHS;
      return Math.sqrt(miss.reduce((a, x) => a + (x - mean) ** 2, 0) / PATHS) / SPREAD[kind];
    });
    return { path, hold, gain, pay, share };
  },
  panels: ({ path, hold, gain, pay }, { payoff, seed }) => {
    const kind = payoff as Payoff;
    const times = range(0, 1, N);
    const [low, high] = kind === "highest" ? [-0.4, 3] : kind === "square" ? [-1, 7] : kind === "cube" ? [-20, 20] : [-0.5, 1.5];
    const most = kind === "highest" ? 1 : kind === "square" ? 3.5 : kind === "cube" ? 10 : 2;
    // a small shake to the side, so that the two values of the last contract do not hide the dots
    const shake = createRng(seed + 1000);
    const side = Array.from(pay, () => (kind === "above" ? 0.16 * (shake.uniform() - 0.5) : 0));
    return [
      chart({
        id: "path",
        label: "One path, thick where the rule holds much",
        height: 340,
        span: 6,
        scrub: true,
        x: { min: 0, max: 1, ticks: [0, 0.5, 1], label: "Year" },
        y: { min: -2.6, max: 2.6, ticks: [-2, -1, 0, 1, 2], label: "One of the paths" },
        draw: (p, t, ink) => {
          const n = Math.round(t * N);
          for (let i = 0; i < n; i++) {
            const H = hold[0][i];
            p.line([times[i], times[i + 1]], [path[0][i], path[0][i + 1]], { color: H >= 0 ? ink.random : ink.drift, width: 1.2 + 6 * Math.min(Math.abs(H) / most, 1) });
          }
          if (kind === "highest") {
            let m = 0;
            for (let i = 0; i <= n; i++) m = Math.max(m, path[0][i]);
            p.line([0, t], [m, m], { color: ink.theory, width: 1.8, dash: [5, 4] });
          }
          p.dot(times[n], path[0][n], ink.random, 5);
        },
      }),
      chart({
        id: "cloud",
        label: "What the contract pays against what the rule has earned",
        height: 340,
        span: 6,
        x: { min: low, max: high, ticks: kind === "above" ? [0, 1] : undefined, label: "What the contract will pay" },
        y: { min: low, max: high, ticks: kind === "above" ? [0, 0.5, 1] : undefined, label: "Average, plus earned so far" },
        draw: (p, t, ink) => {
          const at = t * FRAMES;
          const k = Math.min(Math.floor(at), FRAMES - 1);
          const f = at - k;
          p.line([low, high], [low, high], { color: ink.theory, width: 2 });
          for (let j = 0; j < PATHS; j++) {
            const y = AVERAGE[kind] + gain[k][j] * (1 - f) + gain[k + 1][j] * f;
            p.dot(pay[j] + side[j], y, ink.random, j ? 2.4 : 6);
          }
        },
      }),
    ];
  },
  readouts: ({ hold, share }, { payoff, trades }, t) => {
    const kind = payoff as Payoff;
    const n = Number(trades);
    const k = Math.min(Math.floor(t * FRAMES + 1e-9), FRAMES);
    const theory = kind === "highest" ? (n === 250 ? pct(LEFT_HIGHEST, 0) : undefined) : pct(left(kind, n), 0);
    return [
      { label: "Held on the path at the left", value: num(hold[0][Math.min(Math.round(t * N), N)]), ink: "random" },
      { label: "Spread not yet copied", value: pct(share[k], 0), theory: t > 0.999 ? theory : undefined, ink: "random" },
    ];
  },
  legend: ({ payoff }) => [
    { mark: "dot", ink: "random", label: "420 paths, the large dot is the one at the left" },
    { mark: "line", ink: "theory", label: "Earned = paid" },
    ...(payoff === "square" ? [{ mark: "line" as const, ink: "drift" as const, label: "Rule is short (holds less than nothing)" }] : []),
  ],
});

const POINTS = 600;
const JUMP = 0.7; // size of a jump
const second = scene<{ other: string; rho: number; rate: number; trades: string; seed: number }, { pay: Float64Array; gain: Float64Array[]; share: number[]; count: Int8Array; own: Float64Array[]; traded: Float64Array[]; shown: number }>({
  title: "What one asset cannot copy",
  description:
    "On the left one possible year: the asset on which the contract depends, and the asset that is traded. On the right six hundred dots, one for each possible year. From left to right stands what a contract pays, from bottom to top what the best trading rule in one asset has earned so far. With a second source of chance the dots gather in a wide cloud around the line and stay there, however often the rule trades. With jumps the dots end on several parallel lines, one for each number of jumps.",
  initial: { other: "noise", rho: 0.9, rate: 1, trades: "250", seed: 5 },
  seconds: 8,
  controls: [
    {
      choice: "other",
      label: "Besides the traded noise",
      options: [
        { value: "noise", label: "a second noise" },
        { value: "jumps", label: "jumps" },
      ],
    },
    { slider: "rho", label: "Correlation with the traded asset", min: 0, max: 1, step: 0.05, text: (v) => num(v), when: (p) => p.other === "noise" },
    { slider: "rate", label: "Jumps per year, on average", min: 0, max: 2, step: 0.25, text: (v) => num(v), when: (p) => p.other === "jumps" },
    { choice: "trades", label: "Trades in the year", options: ["25", "250"].map((value) => ({ value, label: value })) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A contract pays the squared move of the barley price over a year. Only wheat can be traded, and the two prices move with a correlation of 0.9. You trade wheat as well as anybody can. How much of the spread of the contract is left?",
        min: 0,
        max: 100,
        start: 10,
        truth: 100 * leftByNoise(0.9),
        format: (v) => `${int(v)}%`,
        why: "The part of barley that has nothing to do with wheat has the size $\\sqrt{1 - 0.9^2} = 0.44$. It is there for **every** contract on barley, whatever it pays.",
      },
      caption: "The dots gather around the line and stop at a distance. What is missing is luck that wheat never saw.",
    },
    {
      from: 0,
      to: 1,
      params: { trades: "25" },
      predict: {
        question: "That was with 250 trades. With only 25 trades, how much is left?",
        options: ["About three times as much, since the trades are ten times fewer", "Nearly the same, 47%", "All of it"],
        answer: 1,
        reveal: "Trading rarely adds a little. Trading often takes only this little away again.",
      },
      caption: "In a world with one source of chance, more trades close the gap. Here they do not. **The missing part needs a second asset, not a second trade.**",
    },
    {
      from: 0,
      to: 1,
      params: { other: "jumps" },
      predict: {
        question: "Now the asset itself is traded, but once a year on average it jumps by 0.7, up or down. The contract pays the square of its value at the end. How will the dots lie?",
        options: ["All on one line", "In a round cloud", "On several parallel lines"],
        answer: 2,
        reveal: "There is one line for each number of jumps. Years without a jump lie above the diagonal, and years with several lie below it.",
      },
      caption: "Between jumps the rule does its work. Each jump adds $0.7^2$ to the contract, and no holding chosen before the jump could have earned that on both sides.",
    },
  ],
  time: { name: "Year", text: (t) => `${int(100 * t)}% of the year` },
  world: ({ other, rho, rate, trades, seed }) => {
    const rng = createRng(seed);
    const h = 1 / N;
    const every = N / Number(trades);
    const gain = Array.from({ length: FRAMES + 1 }, () => new Float64Array(POINTS));
    const pay = new Float64Array(POINTS);
    const count = new Int8Array(POINTS);
    const own = Math.sqrt(1 - rho * rho);
    const calm = Math.sqrt(1 - rate * JUMP * JUMP);
    const target: Float64Array[] = [];
    const traded: Float64Array[] = [];
    for (let j = 0; j < POINTS; j++) {
      let [x, g, H, b] = [0, 0, 0, 0];
      const [line, line2] = [new Float64Array(N + 1), new Float64Array(N + 1)];
      for (let i = 0; i < N; i++) {
        if (i % every === 0) H = 2 * x * (other === "noise" ? rho : 1);
        const z = Math.sqrt(h) * rng.normal();
        if (other === "noise") {
          x += rho * z + own * Math.sqrt(h) * rng.normal();
          b += z;
          g += H * z;
        } else {
          let d = calm * z;
          if (rng.uniform() < rate * h) {
            d += rng.uniform() < 0.5 ? JUMP : -JUMP;
            count[j]++;
          }
          x += d;
          g += H * d;
        }
        line[i + 1] = x;
        line2[i + 1] = b;
        if ((i + 1) % 5 === 0) gain[(i + 1) / 5][j] = g;
      }
      pay[j] = x * x;
      if (j < 20) {
        target.push(line);
        traded.push(line2);
      }
    }
    let shown = 0;
    if (other === "jumps") for (let j = 0; j < 20; j++) if (count[j] > count[shown]) shown = j;
    const spread = Math.sqrt(2 + (other === "jumps" ? rate * JUMP ** 4 : 0));
    const share = gain.map((g) => {
      const miss = pay.map((v, j) => v - 1 - g[j]);
      const mean = miss.reduce((a, v) => a + v, 0) / POINTS;
      return Math.sqrt(miss.reduce((a, v) => a + (v - mean) ** 2, 0) / POINTS) / spread;
    });
    return { pay, gain, share, count, own: target, traded, shown };
  },
  panels: ({ pay, gain, count, own, traded, shown }, { other }) => [
    chart({
      id: "year",
      label: "One of the years",
      height: 340,
      span: 5,
      scrub: true,
      x: { min: 0, max: 1, ticks: [0, 0.5, 1], label: "Year" },
      y: { min: -2.6, max: 2.6, ticks: [-2, -1, 0, 1, 2], label: other === "noise" ? "Barley and wheat in one year" : "The asset in one year" },
      draw: (p, t, ink) => {
        const n = Math.round(t * N);
        const times = range(0, 1, N);
        if (other === "noise") p.line(times, traded[shown], { color: ink.drift, width: 1.8, count: n + 1 });
        p.line(times, own[shown], { color: ink.random, width: 2.4, count: n + 1 });
        p.dot(times[n], own[shown][n], ink.random, 5);
      },
    }),
    chart({
      id: "dots",
      label: "What the contract pays against what the best rule has earned",
      height: 340,
      span: 7,
      x: { min: -0.5, max: 6.5, ticks: [0, 2, 4, 6], label: "What the contract will pay" },
      y: { min: -1.5, max: 6.5, ticks: [0, 2, 4, 6], label: "Average, plus earned so far" },
      draw: (p, t, ink) => {
        const at = t * FRAMES;
        const k = Math.min(Math.floor(at), FRAMES - 1);
        const f = at - k;
        p.line([-1.5, 6.5], [-1.5, 6.5], { color: ink.theory, width: 2 });
        for (let j = 0; j < POINTS; j++) p.dot(pay[j], 1 + gain[k][j] * (1 - f) + gain[k + 1][j] * f, other === "jumps" && !count[j] ? ink.theory : ink.random, j === shown ? 6 : 2.4);
      },
    }),
  ],
  readouts: ({ share }, { other, rho, rate, trades }, t) => {
    const n = Number(trades);
    const k = Math.min(Math.floor(t * FRAMES + 1e-9), FRAMES);
    return [
      { label: "Spread not yet copied", value: pct(share[k], 0), theory: t > 0.999 ? pct(other === "noise" ? leftByNoise(rho, n) : leftByJumps(rate, JUMP, n), 0) : undefined, ink: "random" },
      { label: "Left with trading without pause", value: pct(other === "noise" ? leftByNoise(rho) : leftByJumps(rate, JUMP), 0), ink: "theory" },
    ];
  },
  legend: ({ other }) =>
    other === "noise"
      ? [
          { mark: "line", ink: "random", label: "Barley, and 600 possible years" },
          { mark: "line", ink: "drift", label: "Wheat, which is traded" },
          { mark: "line", ink: "theory", label: "Earned = paid" },
        ]
      : [
          { mark: "dot", ink: "random", label: "Years with jumps" },
          { mark: "dot", ink: "theory", label: "Years without a jump" },
          { mark: "line", ink: "theory", label: "Earned = paid" },
        ],
});


export const scenes = { "bets-copy-a-series": series, "payoffs-climb-the-line": climb, "one-asset-is-not-enough": second };
