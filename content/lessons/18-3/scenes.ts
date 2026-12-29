import { chart, phase, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { std } from "@/lib/quant/stats";
import { FUNDS } from "../18-2/maths";
import { alphaError, AVERSION, BARRELS, cov3, fairExcess, fairFor, MARKET_EXCESS, MARKET_VOL, RATE, SHOCKS, stakePrice, SUPPLY, table, trading, VALLEY, VINES, type Round } from "./maths";

const YEARS = 24;
const year = range(1, YEARS, YEARS - 1);

/** Two stakes with the same average and the same spread. Time is the price of risk. */
const workshops = scene<{ k: number; clock: boolean; seed: number }, { harvest: number[]; luck: number[] }>({
  title: "Two workshops in a wine valley",
  description:
    "On the left, twenty-four years pass. A thick line shows the income of a wine valley, which is high after a good harvest and low after a poor one. The barrel maker's takings rise and fall with it. The vine nursery's takings do the opposite. On the right, a chart with covariance with the valley's income across and price upwards. A line starts flat at 20 and tilts downwards as the price of risk rises. Two dots slide along it. The barrel maker ends at 18, below its average takings. The nursery ends at 22, above its average takings, because it pays when the valley is short of money.",
  initial: { k: 0.01, clock: false, seed: 5 },
  seconds: 8,
  controls: [
    { slider: "k", label: "Price of one unit of risk", min: 0, max: 0.03, step: 0.002, text: (v) => num(v, 3) },
    { toggle: "clock", label: "Add the clock maker" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A wine valley earns 120, 90 or 60 a year, after a good, normal or poor harvest. The barrel maker takes in 30, 20 or 10. The nursery that sells young vines takes in 10, 20 or 30, because poor years kill vines. A stake in the barrel maker costs 18. People who live from this valley trade the stakes among themselves. What does a stake in the nursery cost?",
        min: 14,
        max: 26,
        step: 0.1,
        start: 18,
        truth: 22,
        format: (v) => num(v, 1),
        why: "Both bring 20 on average, with the same spread. But the nursery pays most when everything else pays little. For that you accept less than you would get on average.",
      },
      caption: "On the left, both workshops swing by the same amount, one **with** the valley and one **against** it. On the right, the more people mind risk, the further the two prices move apart.",
    },
    {
      from: 0,
      to: 1,
      params: { clock: true },
      predict: { question: "The clock maker also takes in 30, 20 or 10, but by luck. It has nothing to do with the harvest. What is this stake worth?", options: ["18, like the barrel maker, because it swings as much", "Just below 20", "22, because it is not tied to the harvest"], answer: 1, reveal: "The price is 19.3. The clock maker's risk is all its own, and the valley hardly feels it. The small reduction is there because this stake is itself a part of the valley's income." },
      caption: "**Same average, same spread, three prices.** The spread of a stake does not set its price. What sets it is the covariance with everything that people own.",
    },
    { from: 0, to: 1, params: { k: 0.02, clock: true }, caption: "People who mind risk twice as much. The line is twice as steep, and the prices are 16, 24 and 18.7. The order stays the same." },
  ],
  time: { name: "Price of risk", text: (t, _, { k }) => num(t * k, 4) },
  world: ({ seed }) => {
    const rng = createRng(seed);
    return { harvest: Array.from({ length: YEARS }, () => Math.floor(3 * rng.uniform())), luck: Array.from({ length: YEARS }, () => Math.floor(3 * rng.uniform())) };
  },
  panels: ({ harvest, luck }, { k, clock }) => [
    chart({
      id: "years",
      label: "Income of the valley and of the workshops over 24 made-up years",
      height: 330,
      span: 6,
      x: { min: 1, max: YEARS, ticks: [1, 6, 12, 18, 24], label: "Year" },
      y: { min: 0, max: 135, label: "Income" },
      draw: (p, t, ink) => {
        const count = Math.max(1, Math.round(phase(t, 0, 0.8) * YEARS));
        p.line(year, harvest.map((h) => VALLEY[h]), { color: ink.ink, width: 3, count });
        p.line(year, harvest.map((h) => BARRELS[h]), { color: ink.random, width: 2.25, count });
        p.line(year, harvest.map((h) => VINES[h]), { color: ink.drift, width: 2.25, count });
        if (clock) p.line(year, luck.map((h) => BARRELS[h]), { color: ink.ink3, width: 1.5, dash: [4, 3], count });
      },
    }),
    chart({
      id: "price",
      label: "Price of a stake against its covariance with the income of the valley",
      height: 330,
      span: 6,
      x: { min: -300, max: 300, ticks: [-200, 0, 200], label: "Covariance with the valley's income" },
      y: { min: 10, max: 30, label: "Price of a stake" },
      draw: (p, t, ink) => {
        p.rule("y", 20, { color: ink.ink3 });
        p.curve((c) => 20 - t * k * c, { color: ink.theory, width: 2.75 });
      },
      over: (p, t, ink) => {
        const at = (x: number[], total: number[], name: string, color: string, dy: number) => {
          const [c, y] = [cov3(x, total), stakePrice(x, t * k, total)];
          p.dot(c, y, color, 6.5);
          p.note(`${name} ${num(y, 1)}`, c, y, { dy, align: "center", color: ink.ink2 });
        };
        at(BARRELS, VALLEY, "barrels", ink.random, 21);
        at(VINES, VALLEY, "vines", ink.drift, -13);
        if (clock) at(BARRELS, BARRELS, "clocks", ink.ink3, 21);
        p.note("average takings", -295, 20, { dy: 15, color: ink.ink3 });
      },
    }),
  ],
  readouts: ({ harvest }, { k }, t) => {
    const [barrel, vine] = [stakePrice(BARRELS, t * k), stakePrice(VINES, t * k)];
    return [
      { label: "Average return, barrels", value: pct(20 / barrel - 1, 1), ink: "random" },
      { label: "Average return, vines", value: pct(20 / vine - 1, 1), ink: "drift" },
      { label: "Spread of each, these years", value: num(std(harvest.map((h) => BARRELS[h])), 1) },
    ];
  },
  legend: ({ clock }) => [
    { mark: "line", ink: "ink", label: "The valley" },
    { mark: "line", ink: "random", label: "Barrel maker" },
    { mark: "line", ink: "drift", label: "Vine nursery" },
    ...(clock ? [{ mark: "dash" as const, ink: "ink3" as const, label: "Clock maker" }] : []),
    { mark: "line", ink: "theory", label: "Price, exact" },
  ],
});

const ROUNDS = 60;
/** Most of the movement comes early, so the first rounds get more time. */
const roundAt = (t: number) => Math.round(ROUNDS * t ** 1.8);
/** Prices move with excess demand until the market holds what there is. */
const line = scene<{ gamma: number; metals: number }, Round[]>({
  title: "Prices find the line",
  description:
    "On the left, a chart with beta across and the average return of four funds upwards. A straight line runs from cash through the market. At the start all four funds offer 5%, and they lie on a flat row, far from the line. On the right, bars show how much of each fund people want at the current prices, and short lines show how much of it there is. Bonds and metals are wanted about six times over. Shares and property are not wanted enough. Round by round, wanted funds become dearer and unwanted ones cheaper. The bars settle on the lines, and at that moment the four dots lie on the line.",
  initial: { gamma: AVERSION, metals: 0.1 },
  seconds: 9,
  controls: [
    { slider: "gamma", label: "Risk aversion of the market", min: 2, max: 8, step: 0.5, text: (v) => num(v, 1) },
    { slider: "metals", label: "Correlation of metals and shares", min: 0, max: 0.5, step: 0.05, text: (v) => num(v, 2) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Four made-up funds are all there is to own. Shares have a volatility of 16%, and metals 15%. The metals hardly move with the other funds. People trade until every piece has an owner. Then the shares offer 5.9% a year above cash. What do the metals offer above cash?",
        min: 0,
        max: 10,
        step: 0.1,
        start: 5.5,
        truth: 1,
        format: (v) => `${num(v, 1)}%`,
        why: "Nobody holds metals alone. In a mix they add little risk, so people are happy to hold them for little.",
      },
      caption: "All funds start with an average of 5%. At these prices people want about six times the bonds and metals there are, and hardly any property. Prices move until each bar meets its mark. **At that moment, and not before, the dots lie on the line.**",
    },
    {
      from: 0,
      to: 1,
      params: { gamma: 8 },
      predict: { question: "Now everybody is twice as careful. When trading is over, how many shares do people hold?", options: ["About half as many", "Exactly as many as before", "None, all of them hold cash"], answer: 1, reveal: "The shares do not vanish. Somebody has to hold them. What changes is the price at which people agree to do so." },
      caption: "The amounts are the same and the prices are lower. Lower prices mean higher average returns: the line is about **twice as steep**.",
    },
    { from: 0, to: 1, params: { metals: 0.5 }, caption: "Metals keep their volatility of 15% and now move with the shares. Their beta climbs from 0.28 to 0.72, and they must offer 2.8% above cash in place of 1.0%. A new correlation is enough to change the price." },
  ],
  time: { name: "Rounds of trading", text: (t) => num(roundAt(t), 0) },
  world: ({ gamma, metals }) => trading(gamma, metals, ROUNDS),
  panels: (rounds, { gamma }) => [
    chart({
      id: "line",
      label: "Average return against beta for four funds, with the line through cash and the market",
      height: 340,
      span: 6,
      x: { min: 0, max: 2, label: "Beta" },
      y: { min: 0, max: gamma > 5 ? 16 : 10, ticks: gamma > 5 ? [0, 5, 10, 15] : [0, 2, 4, 6, 8, 10], label: "Average return a year", format: (v) => `${num(v, 0)}%` },
      draw: (p, t, ink) => {
        const now = rounds[roundAt(t)];
        p.line([0, 2], [RATE, RATE + 2 * (now.market - RATE)], { color: ink.theory, width: 2.75 });
        now.beta.forEach((b, i) => p.line([b, b], [now.mean[i], RATE + b * (now.market - RATE)], { color: ink.random, width: 1.5, dash: [3, 3] }));
      },
      over: (p, t, ink) => {
        const now = rounds[roundAt(t)];
        p.dot(0, RATE, ink.drift, 5);
        p.note("cash", 0, RATE, { dx: 8, dy: 15, color: ink.drift });
        p.dot(1, now.market, ink.ink, 4.5);
        p.note("market", 1, now.market, { dy: -11, align: "right", color: ink.ink2 });
        now.beta.forEach((b, i) => {
          p.dot(b, now.mean[i], ink.random, 6);
          p.note(FUNDS[i].toLowerCase(), b, now.mean[i], i === 1 ? { dy: -12, align: "center" } : i === 3 ? { dx: 9, dy: 14 } : { dy: i === 0 ? -12 : 21, align: "center" });
        });
      },
    }),
    chart({
      id: "demand",
      label: "How much of each fund people want, and how much there is",
      height: 340,
      span: 6,
      x: { min: 0, max: 4, ticks: [0.5, 1.5, 2.5, 3.5], format: (v) => ["Shares", "Bonds", "Prop.", "Metals"][Math.floor(v)] },
      y: { min: -0.4, max: 2, label: "Part of all the money", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        const now = rounds[roundAt(t)];
        p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
        p.bars([0.2, 1.2, 2.2, 3.2], 0.6, now.demand.map((v) => Math.max(-0.4, Math.min(2, v))), ink.drift, { alpha: 0.8 });
        SUPPLY.forEach((s, i) => p.line([i + 0.08, i + 0.92], [s, s], { color: ink.ink, width: 3 }));
      },
    }),
  ],
  readouts: (rounds, { gamma, metals }, t) => {
    const now = rounds[roundAt(t)];
    const gap = Math.max(...now.beta.map((b, i) => Math.abs(now.mean[i] - RATE - b * (now.market - RATE))));
    return [
      { label: "Largest gap to the line", value: `${num(gap, 2)} points`, ink: "random" },
      { label: "Metals, above cash", value: `${num(now.mean[3] - RATE, 2)}%`, ...(gamma === AVERSION && metals === 0.1 ? { theory: `${num(fairExcess(AVERSION, table())[3], 2)}%` } : {}) },
      { label: "Market, above cash", value: `${num(now.market - RATE, 2)}%`, ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Line through cash and the market" },
    { mark: "dot", ink: "random", label: "Funds" },
    { mark: "bar", ink: "drift", label: "Wanted" },
    { mark: "line", ink: "ink", label: "Available" },
  ],
});

const FUND_COUNT = 24;
const GRID = 60;
const yearsAt = (t: number) => 2 * 30 ** t;
interface Fit {
  beta: number;
  mean: number;
  alpha: number;
  se: number;
}
/** Regression of every fund on the chosen market, for growing histories. */
const measured = scene<{ own: number; listed: boolean; seed: number }, { fits: Fit[][]; market: number[] }>({
  title: "Alpha and its error bar",
  description:
    "Twenty-four made-up funds whose true alpha is zero. On the left, each dot is a fund, with its measured beta across and its measured average return above cash upwards, and a line through the origin and the market. On the right, each fund has a vertical bar from two standard errors below its measured alpha to two above. After two years the bars are longer than any plausible alpha. As the years pass, the dots gather at the line and the bars shrink slowly. When the market is measured with the listed firms only, some bars move away from zero and stay there, although no fund has any skill.",
  initial: { own: 15, listed: false, seed: 4 },
  seconds: 9,
  controls: [
    { slider: "own", label: "Own risk of a fund", min: 4, max: 20, step: 1, text: (v) => `${num(v, 0)}%` },
    { toggle: "listed", label: "Measure the market by listed firms only" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: Math.log(5) / Math.log(30),
      guess: {
        question: "A fund moves with the market, and also has an own risk of 15% a year. After ten years you measure its alpha, the average return that the market does not explain. How large must the measured alpha be, per year, to lie two standard errors above zero?",
        min: 0,
        max: 20,
        step: 0.1,
        start: 3,
        truth: 9.5,
        format: (v) => `${num(v, 1)}%`,
        why: "One standard error is about 15 divided by the root of 10, close to 5 points. A true alpha of 3% a year would be invisible after ten years.",
      },
      caption: "Every one of these funds has a **true alpha of zero**. After ten years the bars still reach 10 points up and 10 points down.",
    },
    {
      from: Math.log(5) / Math.log(30),
      to: 1,
      predict: { question: "None of the 24 funds has any skill. How many should you expect to lie more than two standard errors from zero?", options: ["None", "About one", "About eight"], answer: 1, reveal: "By chance, one fund in about twenty lies outside two standard errors, for every length of the history." },
      caption: "Sixty years. The bars are shorter, and luck still pushes about one fund in twenty beyond them. Somebody will call that fund skilled.",
    },
    { from: 0, to: 1, params: { own: 6, listed: true }, caption: "The funds are priced exactly as the theory says. But now the market is measured by the **listed firms only**, and people own other things too. Many alphas settle away from zero. More data makes the wrong answer more certain." },
  ],
  time: { name: "Years of data", text: (t) => num(yearsAt(t), 0) },
  world: ({ own, listed, seed }) => {
    const rng = createRng(seed);
    const months = 720;
    const X = new Float64Array(months);
    const Y = new Float64Array(months);
    const root = Math.sqrt(12);
    for (let m = 0; m < months; m++) {
      X[m] = fairFor(1, 0) / 12 + (SHOCKS.x / root) * rng.normal();
      Y[m] = fairFor(0, 1) / 12 + (SHOCKS.y / root) * rng.normal();
    }
    const market = X.map((x, m) => (listed ? x : 0.5 * x + 0.5 * Y[m]));
    const ends = Array.from(range(0, 1, GRID), (t) => Math.min(months, Math.round(12 * yearsAt(t))));
    const fits: Fit[][] = ends.map(() => []);
    const averages: number[] = [];
    for (let f = 0; f < FUND_COUNT; f++) {
      const a = 0.3 + (1.1 * ((f * 7) % FUND_COUNT)) / FUND_COUNT;
      const b = -0.6 + (1.8 * f) / (FUND_COUNT - 1);
      let [sx, sy, sxx, sxy, syy] = [0, 0, 0, 0, 0];
      let g = 0;
      for (let m = 0; m < months; m++) {
        const [x, y] = [market[m], a * X[m] + b * Y[m] + (own / root) * rng.normal()];
        sx += x;
        sy += y;
        sxx += x * x;
        sxy += x * y;
        syy += y * y;
        while (g < ends.length && m + 1 === ends[g]) {
          const n = m + 1;
          const [mx, my] = [sx / n, sy / n];
          const vx = sxx / n - mx * mx;
          const beta = (sxy / n - mx * my) / vx;
          const s2 = (n * (syy / n - my * my - beta * beta * vx)) / (n - 2);
          fits[g][f] = { beta, mean: 12 * my, alpha: 12 * (my - beta * mx), se: 12 * Math.sqrt((s2 / n) * (1 + (mx * mx) / vx)) };
          averages[g] = 12 * mx;
          g++;
        }
      }
    }
    return { fits, market: averages };
  },
  panels: ({ fits, market }) => [
    chart({
      id: "dots",
      label: "Measured beta and measured average return of 24 funds without skill",
      height: 330,
      span: 5,
      x: { min: -0.5, max: 3, ticks: [0, 1, 2, 3], label: "Measured beta" },
      y: { min: -15, max: 25, label: "Average above cash", format: (v) => `${num(v, 0)}%` },
      draw: (p, t, ink) => {
        const g = Math.round(t * GRID);
        p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
        p.line([0, 3], [0, 3 * market[g]], { color: ink.theory, width: 2.5 });
      },
      over: (p, t, ink) => fits[Math.round(t * GRID)].forEach((f) => p.dot(f.beta, f.mean, ink.random, 4)),
    }),
    chart({
      id: "alphas",
      label: "Measured alpha of each fund with two standard errors up and down",
      height: 330,
      span: 7,
      x: { min: 0, max: FUND_COUNT + 1, ticks: [1, 6, 12, 18, 24], label: "Fund" },
      y: { min: -25, max: 25, label: "Measured alpha a year", format: (v) => `${num(v, 0)}%` },
      draw: (p, t, ink) => {
        p.rule("y", 0, { color: ink.ink3, dash: [], width: 1.25 });
        fits[Math.round(t * GRID)].forEach((f, i) => {
          const far = Math.abs(f.alpha) > 2 * f.se;
          p.line([i + 1, i + 1], [Math.max(-25, f.alpha - 2 * f.se), Math.min(25, f.alpha + 2 * f.se)], { color: far ? ink.random : ink.ink3, width: far ? 3.5 : 2 });
        });
      },
      over: (p, t, ink) => fits[Math.round(t * GRID)].forEach((f, i) => p.dot(i + 1, Math.max(-25, Math.min(25, f.alpha)), Math.abs(f.alpha) > 2 * f.se ? ink.random : ink.ink2, 3)),
    }),
  ],
  readouts: ({ fits }, { own, listed }, t) => {
    const now = fits[Math.round(t * GRID)];
    const typical = now.reduce((s, f) => s + f.se, 0) / FUND_COUNT;
    return [
      { label: "Beyond two standard errors", value: `${now.filter((f) => Math.abs(f.alpha) > 2 * f.se).length} of ${FUND_COUNT}`, ink: "random" },
      { label: "Average standard error", value: `${num(typical, 1)} points`, ...(listed ? {} : { theory: num(alphaError(own, yearsAt(t), MARKET_EXCESS / MARKET_VOL), 1) }) },
      { label: "True alpha of every fund", value: "0", ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Line through the measured market" },
    { mark: "dot", ink: "random", label: "Funds" },
    { mark: "bar", ink: "random", label: "Two errors do not reach zero" },
    { mark: "bar", ink: "ink3", label: "Two errors reach zero" },
  ],
});

export const scenes = { "barrels-and-vines": workshops, "prices-find-the-line": line, "alpha-and-its-error": measured };
