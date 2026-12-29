import { chart, range, scene } from "@/lib/engine/scene";
import type { Painter } from "@/lib/engine/draw";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { finalTable, LINK, ratioOfYear, sameDayGain, stillHere, leaves, TEAMS } from "./maths";

const ROUNDS = 2 * (TEAMS - 1);
const EACH = TEAMS / 2;
const FINAL = finalTable(TEAMS, 2).share;

/** Who meets whom in every round: one team stays, the others move round the table. */
const PLAN = Array.from({ length: ROUNDS }, (_, r) => {
  const ring = Array.from({ length: TEAMS - 1 }, (_, k) => 1 + ((k + r) % (TEAMS - 1)));
  const seats = [0, ...ring];
  return Array.from({ length: EACH }, (_, k) => {
    const pair = [seats[k], seats[TEAMS - 1 - k]];
    return r % 2 ? pair.reverse() : pair;
  });
});

/** Coin-flip matches, and a bettor who trusts one of two tables. */
const league = scene<{ table: string; payout: string; seed: number }, { points: Uint8Array[]; money: Float64Array; other: Float64Array; wins: Uint16Array }>({
  title: "A league of equals",
  description:
    "Twenty equally good volleyball teams play a season of 380 matches. Every match is a coin flip. Bars show the points of the teams while the season runs. A second chart follows the money of a bettor who stakes 10 on the higher team of each match. With the final table of the season the money climbs steadily. With the table of the morning it wanders around zero, and sinks when the bookmaker keeps a share.",
  initial: { table: "final", payout: "2", seed: 3 },
  seconds: 10,
  controls: [
    {
      choice: "table",
      label: "Back the higher team in",
      options: [
        { value: "final", label: "the final table" },
        { value: "morning", label: "the table of the morning" },
      ],
    },
    {
      choice: "payout",
      label: "A won bet of 10 pays back",
      options: [
        { value: "2", label: "20, a fair bet" },
        { value: "1.9", label: "19, the bookmaker keeps a share" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A friend tested a rule on last season's file: in each match, back the team that is higher in the table. It won 59% of all bets. In truth all teams are equally good. How many bets will the rule win next season?",
        min: 40,
        max: 70,
        start: 59,
        truth: 50,
        format: (v) => `${int(v)}%`,
        why: "The file has only one table, the final one. A team stands high in it *because* it won its matches, and the match you bet on is one of them. Next season that table does not exist yet.",
      },
      caption: "The test on the old season. The money grows from the first day to the last, with hardly a setback. **Nothing here is skill.** The table already knows who won.",
    },
    {
      from: 0,
      to: 1,
      params: { table: "morning" },
      predict: { question: "Same season, same matches. But now the friend uses the table of the morning of each match. What happens?", options: ["The profit gets smaller", "The money wanders around zero", "It loses as much as it won before"], answer: 1, reveal: "The table of the morning holds only results of the past, and coins have no memory." },
      caption: "One word has changed in the rule, and the profit is gone. **The table is the same kind of table. Only its date is different.**",
    },
    { from: 0, to: 1, params: { table: "morning", payout: "1.9" }, caption: "The bookmaker pays 19 instead of 20. A coin flip now loses 0.50 on average per bet, 190 in a season. Being right half of the time is not enough: **52.6% are needed to break even**." },
  ],
  time: { name: "Match days", text: (t) => `day ${int(Math.max(1, t * ROUNDS))}` },
  world: ({ table, payout, seed }) => {
    const rng = createRng(seed);
    const wonByFirst = PLAN.map((round) => round.map(() => rng.uniform() < 0.5));
    const points = [new Uint8Array(TEAMS)];
    PLAN.forEach((round, r) => {
      const next = points[r].slice();
      round.forEach(([a, b], k) => next[wonByFirst[r][k] ? a : b]++);
      points.push(next);
    });
    const play = (kind: string) => {
      const money = new Float64Array(ROUNDS + 1);
      const wins = new Uint16Array(ROUNDS + 1);
      PLAN.forEach((round, r) => {
        const seen = kind === "final" ? points[ROUNDS] : points[r];
        let gain = 0;
        let won = 0;
        round.forEach(([a, b], k) => {
          const right = seen[a] >= seen[b] === wonByFirst[r][k];
          gain += right ? 10 * Number(payout) - 10 : -10;
          won += Number(right);
        });
        money[r + 1] = money[r] + gain;
        wins[r + 1] = wins[r] + won;
      });
      return { money, wins };
    };
    const mine = play(table);
    return { points, money: mine.money, wins: mine.wins, other: play(table === "final" ? "morning" : "final").money };
  },
  panels: ({ points, money, other }, { table, payout }) => {
    const day = range(0, ROUNDS, ROUNDS);
    const mean = 10 * EACH * ((table === "final" ? FINAL : 0.5) * Number(payout) - 1);
    const at = (t: number) => Math.max(1, Math.round(t * ROUNDS));
    return [
      chart({
        id: "table",
        label: "Matches won by each team so far, and the final table as dashes",
        height: 300,
        span: 5,
        x: { min: 0, max: TEAMS, ticks: [0.5, 4.5, 9.5, 14.5, 19.5], format: (v) => int(v + 0.5), label: "Team" },
        y: { min: 0, max: 30, label: "Matches won" },
        draw: (p, t, ink) => {
          p.bars(range(0, TEAMS, TEAMS).subarray(0, TEAMS), 1, [...points[at(t)]], ink.random, { alpha: 0.75, gap: 2 });
          points[ROUNDS].forEach((v, k) => p.line([k + 0.12, k + 0.88], [v, v], { color: ink.ink2, width: 1.5 }));
        },
      }),
      chart({
        id: "money",
        label: "Money of the bettor, stake 10 on each match",
        height: 300,
        span: 7,
        scrub: true,
        x: { min: 0, max: ROUNDS, label: "Match days" },
        y: { min: -500, max: 1100, label: "Money won since the start", format: (v) => int(v) },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          p.line([0, ROUNDS], [0, mean * ROUNDS], { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(day, other, { color: ink.ink3, width: 1.5, count: at(t) + 1 });
          p.line(day, money, { color: ink.random, width: 2.5, count: at(t) + 1 });
        },
        over: (p, t, ink) => p.dot(at(t), money[at(t)], ink.random),
      }),
    ];
  },
  readouts: ({ money, wins }, { table, payout }, t) => {
    const r = Math.max(1, Math.round(t * ROUNDS));
    const share = table === "final" ? FINAL : 0.5;
    return [
      { label: "Bets won", value: pct(wins[r] / (r * EACH), 0), theory: pct(share, 0), ink: "random" },
      { label: "Money", value: num(money[r], 0), theory: num(10 * EACH * r * (share * Number(payout) - 1), 0), ink: "random" },
      { label: "The table is known", value: table === "final" ? "after the season" : "before the match" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "This rule" },
    { mark: "line", ink: "ink", label: "The same rule with the other table" },
    { mark: "dash", ink: "theory", label: "Average, exact" },
  ],
});

const DAYS = 756;
const SHIFTS = [-2, -1, 0, 1, 2, 3];
const NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Which day of B the rule really reads when it asks for yesterday. */
function calendar(p: Painter, shift: number) {
  const { ctx, w, h, ink } = p;
  const cols = 6;
  const gap = 4;
  const wide = (w - 4 - gap * (cols - 1)) / cols;
  const tall = Math.min(24, h * 0.19);
  const x = (c: number) => 2 + c * (wide + gap);
  const today = 3;
  const real = (c: number) => NAMES[(c + shift + 14) % 7];
  const cheats = shift === 1;
  const mark = cheats ? ink.random : ink.drift;
  const top = 18;
  const low = h - tall - 2;
  const cell = (c: number, y: number, text: string, on: boolean) => {
    ctx.globalAlpha = on ? 0.9 : 0.16;
    ctx.fillStyle = on ? mark : ink.ink3;
    ctx.beginPath();
    ctx.roundRect(x(c), y, wide, tall, 6);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = on ? ink.sheet : ink.ink2;
    ctx.font = `600 ${Math.min(12, tall - 2)}px ${ink.font}`;
    ctx.textAlign = "center";
    ctx.fillText(text, x(c) + wide / 2, y + tall / 2 + 4);
  };
  const heading = (text: string, y: number) => {
    ctx.fillStyle = ink.ink2;
    ctx.font = `500 12px ${ink.font}`;
    ctx.textAlign = "left";
    ctx.fillText(text, 2, y);
  };
  ctx.save();
  heading(w > 520 ? "Share B in the file: the day on which it really moved" : "Share B in the file, true days", 12);
  heading(w > 520 ? "Share A: the day that the rule earns" : "Share A", low - 6);
  for (let c = 0; c < cols; c++) {
    cell(c, top, real(c), c === today - 1);
    cell(c, low, NAMES[c], c === today);
  }
  const from = x(today - 1) + wide / 2;
  const to = x(today) + wide / 2;
  ctx.strokeStyle = ctx.fillStyle = mark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(from, top + tall + 3);
  ctx.lineTo(to - 4, low - 6);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(to, low - 1);
  ctx.lineTo(to - 11, low - 5);
  ctx.lineTo(to - 2, low - 12);
  ctx.fill();
  if (w > 520) {
    ctx.font = `600 12px ${ink.font}`;
    ctx.textAlign = "left";
    ctx.fillText(cheats ? "reads Thursday to trade Thursday" : `reads ${real(today - 1)} to trade Thursday`, to + 14, (top + tall + low) / 2 + 2);
  }
  ctx.restore();
}

/** A correct rule on a file with a wrong date. */
const dateStamp = scene<{ shift: number; cost: boolean; seed: number }, { sum: Float64Array[]; ratio: number[] }>({
  title: "One day early",
  description:
    "Two shares move by 1% a day. Their moves on the same day have a correlation of 0.6, and nothing carries over to the next day. A rule buys share A when share B rose on the day before, according to the file. With correct dates the summed gains wander around zero. When the dates of B are one day too early, yesterday's entry is really today's move, and the gains climb in a nearly straight line to about 360% in three years. Bars show the yearly ratio for every shift of the dates: only the shift of one day stands out.",
  initial: { shift: 0, cost: false, seed: 25 },
  seconds: 10,
  controls: [
    { slider: "shift", label: "Dates of B too early by", min: -2, max: 3, step: 1, text: (v) => `${num(v, 0)} ${Math.abs(v) === 1 ? "day" : "days"}` },
    { toggle: "cost", label: "Pay 0.05% for each unit traded" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      params: { shift: 1 },
      guess: {
        question: "Shares A and B move by 1% a day. Their correlation is 0.6 on the same day and 0 from one day to the next. You hold one unit of A in the direction B moved yesterday. But B's file is dated a day too early. What does the rule seem to earn in a year?",
        min: 0,
        max: 200,
        start: 5,
        truth: 121,
        format: (v) => `${int(v)}%`,
        why: "The entry called \"yesterday\" is today's move of B. Knowing its direction is worth $0.6 \\times 1\\% \\times \\sqrt{2/\\pi} = 0.48\\%$ on each of 252 days.",
      },
      caption: "The code is correct: it reads the row above. The file is wrong. Look at the arrow: the row above **holds the day that is being traded**.",
    },
    { from: 0, to: 1, params: { shift: 0 }, caption: "The same rule on the same shares, with the right dates. Yesterday's row holds yesterday. The gains wander around zero." },
    {
      from: 0,
      to: 1,
      params: { shift: 2 },
      predict: { question: "Now B's dates are two days too early, so the rule reads the day after the one it trades. What will it show?", options: ["An even larger profit", "About the same profit", "Nothing"], answer: 2, reveal: "It looks into the future and finds nothing there, because the two shares are linked on the same day only." },
      caption: "A leak shows only if it hits the right day. In the bars, one stands alone. In lesson 19.1 the effect faded over a few days. **This one is a single needle.**",
    },
    { from: 0, to: 1, params: { shift: 1, cost: true }, caption: "Costs do not unmask the needle. The rule turns round on every second day and pays 13% a year. It still seems to earn 108%." },
  ],
  time: { name: "Days", text: (t) => `day ${int(Math.max(1, t * DAYS))}` },
  world: ({ cost, seed }) => {
    const rng = createRng(seed);
    const rest = Math.sqrt(1 - LINK * LINK);
    const a = new Float64Array(DAYS + 8);
    const b = new Float64Array(DAYS + 8);
    for (let d = 0; d < DAYS + 8; d++) {
      b[d] = rng.normal();
      a[d] = LINK * b[d] + rest * rng.normal();
    }
    const sum = SHIFTS.map(() => new Float64Array(DAYS + 1));
    const ratio = SHIFTS.map((shift, k) => {
      let before = 0;
      let squares = 0;
      for (let d = 1; d <= DAYS; d++) {
        const held = Math.sign(b[d + 3 + shift - 1]);
        const gain = held * a[d + 3] - (cost ? 0.05 * Math.abs(held - before) : 0);
        before = held;
        sum[k][d] = sum[k][d - 1] + gain;
        squares += gain * gain;
      }
      const mean = sum[k][DAYS] / DAYS;
      return (mean / Math.sqrt(squares / DAYS - mean * mean)) * Math.sqrt(252);
    });
    return { sum, ratio };
  },
  panels: ({ sum, ratio }, { shift, cost }) => {
    const day = range(0, DAYS, DAYS);
    const mine = sum[SHIFTS.indexOf(shift)];
    const mean = (shift === 1 ? sameDayGain(LINK) : 0) - (cost ? 0.05 : 0);
    const at = (t: number) => Math.max(1, Math.round(t * DAYS));
    return [
      { id: "calendar", label: "Which day the rule reads, and which day it earns", height: 128, draw: (p) => calendar(p, shift) },
      chart({
        id: "sum",
        label: "Gains of the rule, added up",
        height: 240,
        span: 7,
        scrub: true,
        x: { min: 0, max: DAYS, ticks: [0, 252, 504, 756], format: (v) => num(v / 252, 0), label: "Years" },
        y: { min: -100, max: 420, label: "Summed gains of one unit, %" },
        draw: (p, t, ink) => {
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          p.line([0, DAYS], [0, mean * DAYS], { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(day, mine, { color: ink.random, width: 2.5, count: at(t) + 1 });
        },
        over: (p, t, ink) => p.dot(at(t), mine[at(t)], ink.random),
      }),
      chart({
        id: "needle",
        label: "Yearly ratio for every shift of the dates",
        height: 240,
        span: 5,
        x: { min: -2.6, max: 3.6, ticks: SHIFTS, format: (v) => num(v, 0), label: "Dates of B too early by, days" },
        y: { min: -3, max: 10, label: "Yearly ratio, three years" },
        draw: (p, _, ink) => {
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          SHIFTS.forEach((s, k) => p.bars([s - 0.4], 0.8, [ratio[k]], ink.random, { alpha: s === shift ? 0.95 : 0.35, gap: 0 }));
        },
      }),
    ];
  },
  readouts: ({ sum, ratio }, { shift, cost }, t) => {
    const d = Math.max(1, Math.round(t * DAYS));
    const k = SHIFTS.indexOf(shift);
    const mean = (shift === 1 ? sameDayGain(LINK) : 0) - (cost ? 0.05 : 0);
    return [
      { label: "Summed gains", value: `${num(sum[k][d], 0)}%`, theory: `${num(mean * d, 0)}%`, ink: "random" },
      { label: "Gain of a year, exact", value: `${num(mean * 252, 0)}%`, ink: "theory" },
      { label: "Yearly ratio, three years", value: num(ratio[k], 1), theory: cost ? undefined : num(shift === 1 ? ratioOfYear(sameDayGain(LINK)) : 0, 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "What the backtest shows" },
    { mark: "dash", ink: "theory", label: "Average, exact" },
  ],
});

const YEARS = 5;
const STEPS = 60;
const SHARES = 600;
const SHOWN = 36;

/** Fair prices, and a file that forgets those who left. */
const survivors = scene<{ out: number; vol: number; seed: number }, { path: Float32Array[]; left: Float32Array; file: Float64Array; all: Float64Array; here: Uint16Array }>({
  title: "Who is still here",
  description:
    "Many share prices start at 100 and move without any drift. A share leaves the market when its price has fallen to 50. Its line stops there. A second chart shows two averages. The average over all shares, with the leavers at 50, stays near 100. The average over the shares that are still in the file climbs to about 135 in five years, although nobody has gained on average.",
  initial: { out: 50, vol: 0.3, seed: 11 },
  seconds: 10,
  controls: [
    { slider: "out", label: "A share leaves at a price of", min: 30, max: 80, step: 5, text: (v) => int(v) },
    { slider: "vol", label: "Volatility", min: 0.1, max: 0.5, step: 0.05, text: (v) => pct(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Many shares start at 100. None has a drift, so on average nobody gains. A share that falls to 50 leaves the market, and the file you buy today no longer contains it. What is the average price in that file after five years?",
        min: 60,
        max: 200,
        start: 100,
        truth: 135,
        format: (v) => int(v),
        why: "41% have left at 50. All together still average 100, so the 59% who stayed must hold what the others lost: $(100 - 0.41 \\times 50)/0.59 = 135$.",
      },
      caption: "Lines that stop are shares that left. The blue average counts everybody and stays near 100. The orange one is what the file shows.",
    },
    {
      from: 0,
      to: 1,
      params: { vol: 0.5 },
      predict: { question: "The same market with wilder shares: 50% volatility instead of 30%. Still no drift. What happens to the average in the file?", options: ["It rises further", "It stays at 135", "It falls below 100"], answer: 0, reveal: "More shares leave, and those who stay have to have been luckier." },
      caption: "Now 71% have left, and the file shows an average of 225. **The riskier the shares, the better they look afterwards**, if only the survivors are counted.",
    },
    { from: 0, to: 1, params: { out: 80 }, caption: "Back to 30%, but a share leaves at 80 already. Each loss is small, yet 82% of the shares go, and the few who stay average 189. The cure is a list of all shares that existed **on each day**, with the last price of those who left." },
  ],
  time: { name: "Years", text: (t) => `year ${num(t * YEARS, 1)}` },
  world: ({ out, vol, seed }) => {
    const rng = createRng(seed);
    const dt = YEARS / STEPS;
    const sd = vol * Math.sqrt(dt);
    const wall = Math.log(out / 100);
    const path: Float32Array[] = [];
    const left = new Float32Array(SHARES).fill(Infinity);
    const file = new Float64Array(STEPS + 1);
    const all = new Float64Array(STEPS + 1);
    const here = new Uint16Array(STEPS + 1);
    for (let k = 0; k < SHARES; k++) {
      const line = new Float32Array(STEPS + 1);
      let x = 0;
      let gone = false;
      for (let s = 0; s <= STEPS; s++) {
        if (s && !gone) {
          const next = x - 0.5 * sd * sd + sd * rng.normal();
          // chance that the price touched the wall between two steps
          if (next <= wall || rng.uniform() < Math.exp((-2 * (x - wall) * (next - wall)) / (sd * sd))) {
            gone = true;
            left[k] = s;
          }
          x = next;
        }
        const price = gone ? out : 100 * Math.exp(x);
        line[s] = price;
        all[s] += price / SHARES;
        if (!gone) {
          file[s] += price;
          here[s]++;
        }
      }
      if (k < SHOWN) path.push(line);
    }
    for (let s = 0; s <= STEPS; s++) file[s] = here[s] ? file[s] / here[s] : 100;
    return { path, left, file, all, here };
  },
  panels: ({ path, left, file, all }, { out, vol }) => {
    const year = range(0, YEARS, STEPS);
    const at = (t: number) => Math.round(t * STEPS);
    const exact = year.map((y) => stillHere(out, vol, y));
    const top = Math.max(160, Math.ceil((exact[STEPS] * 1.15) / 20) * 20);
    return [
      chart({
        id: "paths",
        label: "36 of the 600 shares. A line stops when the share leaves",
        height: 310,
        span: 7,
        scrub: true,
        x: { min: 0, max: YEARS, label: "Years" },
        y: { min: 0, max: 300, label: "Price" },
        draw: (p, t, ink) => {
          p.rule("y", out, { color: ink.ink2, width: 1.5 });
          path.forEach((line, k) => {
            const gone = left[k] <= at(t);
            const n = Math.min(at(t), gone ? left[k] : STEPS) + 1;
            p.line(year, line, { color: gone ? ink.ink3 : ink.random, width: gone ? 1 : 1.4, alpha: gone ? 0.55 : 0.8, count: n });
            if (gone) p.dot(year[left[k]], out, ink.ink3, 2.5);
          });
        },
      }),
      chart({
        id: "averages",
        label: "Average price: all shares, and those still in the file",
        height: 310,
        span: 5,
        scrub: true,
        x: { min: 0, max: YEARS, label: "Years" },
        y: { min: 60, max: top, label: "Average price" },
        draw: (p, t, ink) => {
          p.line(year, exact, { color: ink.theory, width: 2, dash: [6, 4] });
          p.line([0, YEARS], [100, 100], { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(year, all, { color: ink.drift, width: 2.5, count: at(t) + 1 });
          p.line(year, file, { color: ink.random, width: 2.5, count: at(t) + 1 });
        },
        over: (p, t, ink) => {
          p.dot(year[at(t)], file[at(t)], ink.random);
          p.dot(year[at(t)], all[at(t)], ink.drift);
        },
      }),
    ];
  },
  readouts: ({ file, all, here }, { out, vol }, t) => {
    const s = Math.round(t * STEPS);
    const y = (s / STEPS) * YEARS;
    return [
      { label: "Average in the file", value: num(file[s], 0), theory: num(stillHere(out, vol, y), 0), ink: "random" },
      { label: "Average of all shares", value: num(all[s], 0), theory: "100", ink: "drift" },
      { label: "Have left", value: pct(1 - here[s] / SHARES, 0), theory: pct(leaves(out, vol, y), 0) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Still in the file" },
    { mark: "line", ink: "ink", label: "Left the market" },
    { mark: "line", ink: "drift", label: "All shares" },
    { mark: "dash", ink: "theory", label: "Exact" },
  ],
});

export const scenes = { "league-of-equals": league, "wrong-date-stamp": dateStamp, "who-is-still-here": survivors };

