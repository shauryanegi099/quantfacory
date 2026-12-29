import { chart, ease, phase, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { agreement, call, copyOf, discount, MARKET, priceRange, put, type Claim } from "./maths";

const { S0, up, down } = MARKET;
const D = discount();
const signed = (v: number, digits = 2) => (Number(v.toFixed(digits)) > 0 ? `+${num(v, digits)}` : num(v, digits));

const CLAIMS: Record<string, { label: string; claim: Claim }> = {
  call: { label: "Call with strike 100", claim: call },
  put: { label: "Put with strike 100", claim: put },
  bonus: { label: "Pays 10 if the share rises", claim: (S) => (S > 100 ? 10 : 0) },
  agreement: { label: "Agreement to buy at 100", claim: agreement },
};

/** The copy at moment t. It starts as money in the bank only, 5 too much. Then the slope is found, then the height. */
function building(claim: Claim, t: number) {
  const target = copyOf(claim);
  const shares = target.shares * ease(phase(t, 0.05, 0.45));
  const tooMuch = 5 * (1 - ease(phase(t, 0.55, 0.95)));
  return { shares, cash: D * (claim(down) + tooMuch - shares * down) };
}

/** Find the number of shares, then the cash, that hit both outcomes. */
const buildTheCopy = scene<{ claim: string; mode: string }, null>({
  title: "Two outcomes, one line",
  description:
    "On the left, the final share price runs across and the money you receive runs upwards. The claim is two dots: one at a share price of 90, one at 120. A blue line shows what a number of shares and an amount of money in the bank are worth. It starts flat, with a little money and no shares. First the line tilts until it is as steep as the connection of the two dots. That sets the number of shares. Then it slides down until it passes through both dots. That sets the money in the bank. On the right, three bars show the cost: the shares, the loan and the sum. In a last case the chance of a rise changes from 10 to 90 per cent. The average payoff climbs, and the cost of the copy stands still.",
  initial: { claim: "call", mode: "build" },
  seconds: 8,
  controls: [
    { choice: "claim", label: "What you want to copy", options: Object.entries(CLAIMS).map(([value, { label }]) => ({ value, label })) },
    { choice: "mode", label: "What changes", options: [{ value: "build", label: "Build the copy" }, { value: "chance", label: "The chance of a rise" }] },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A share costs 100. In a year it stands at 120 or at 90, and you are sure that the chance of 120 is **90%**. The bank pays 5% interest. What is a fair price today for the right to buy the share for 100 in a year?",
        min: 0,
        max: 20,
        step: 0.01,
        start: 17,
        truth: 9.59,
        format: (v) => num(v, 2),
        why: "Two thirds of a share and a loan of 57.07 pay exactly the same: 20 at the top, nothing at the bottom. Together they cost 9.59. Your 90% does not appear.",
      },
      caption: "First the slope: **two thirds of a share** gain 20 between the two outcomes. Then the height: a larger loan pulls the line down until it meets both dots.",
    },
    { from: 0, to: 1, params: { claim: "put" }, caption: "The put falls when the share rises, so the copy holds **minus one third** of a share. You sell shares short and put the money in the bank. The copy costs 4.72." },
    {
      from: 0,
      to: 1,
      params: { mode: "chance" },
      predict: { question: "The call again. The chance of a rise goes from 10% to 90%. What happens to the cost of the copy?", options: ["It rises", "It falls", "Nothing"], answer: 2, reveal: "The line goes through two points. How likely each point is does not move it." },
      caption: "The average payoff, orange, climbs from 1.90 to 17.12. The cost of the copy does not move. Whoever pays 17.12 can be sold a copy that cost 9.59.",
    },
  ],
  time: { name: "Progress", text: (t, _, { mode }) => (mode === "chance" ? `chance of a rise ${pct(0.1 + 0.8 * t, 0)}` : t < 0.5 ? "the slope" : "the height") },
  world: () => null,
  panels: (_, { claim: name, mode }) => {
    const { claim } = CLAIMS[name];
    const target = copyOf(claim);
    const build = mode === "build";
    const now = (t: number) => (build ? building(claim, t) : target);
    const costs = [target.shares * S0, target.cash, target.price];
    const top = Math.max(...costs, 20) * 1.25;
    const low = Math.min(...costs, 0) * 1.25;
    return [
      chart({
        id: "line",
        label: "The claim at the two outcomes, and the copy",
        height: 350,
        span: 7,
        x: { min: 84, max: 126, ticks: [90, 100, 110, 120], label: "Share price in a year" },
        y: { min: -14, max: 26, label: "Worth in a year" },
        draw: (p, t, ink) => {
          const { shares, cash } = now(t);
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          p.rule("x", down, { color: ink.ink3, width: 1 });
          p.rule("x", up, { color: ink.ink3, width: 1 });
          p.line([84, 126], [84, 126].map((S) => shares * S + cash / D), { color: ink.drift, width: 3 });
        },
        over: (p, t, ink) => {
          const { shares, cash } = now(t);
          for (const S of [down, up]) {
            p.dot(S, shares * S + cash / D, ink.drift, 4);
            p.dot(S, claim(S), ink.theory, 7);
            p.note(num(claim(S), 0), S, claim(S), { dy: claim(S) > 0 ? -14 : 22, align: "center", color: ink.theory });
          }
        },
      }),
      chart({
        id: "cost",
        label: "What the copy costs today",
        height: 350,
        span: 5,
        x: { min: 0, max: 3, ticks: [] },
        y: { min: low, max: top, label: "Cost today" },
        margin: { bottom: 30 },
        draw: (p, t, ink) => {
          const { shares, cash } = now(t);
          p.bars([0.14], 0.72, [shares * S0], ink.drift, { gap: 0, alpha: 0.85 });
          p.bars([1.14], 0.72, [cash], ink.drift, { gap: 0, alpha: 0.5 });
          p.bars([2.14], 0.72, [shares * S0 + cash], ink.theory, { gap: 0 });
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          if (!build) {
            const chance = 0.1 + 0.8 * t;
            p.rule("y", D * (chance * claim(up) + (1 - chance) * claim(down)), { color: ink.random, width: 2.5 });
          }
        },
        over: (p, t, ink) => {
          const { shares, cash } = now(t);
          const values = [shares * S0, cash, shares * S0 + cash];
          ["shares", cash >= 0 ? "in the bank" : "loan", "together"].forEach((name, i) => {
            p.text(name, p.x(i + 0.5), p.box.bottom + 20, { align: "center", color: ink.ink2, weight: 500 });
            p.note(num(values[i], 2), i + 0.5, values[i], { align: "center", dy: values[i] >= 0 ? -8 : 18 });
          });
        },
      }),
    ];
  },
  readouts: (_, { claim: name, mode }, t) => {
    const { claim } = CLAIMS[name];
    const target = copyOf(claim);
    if (mode === "chance") {
      const chance = 0.1 + 0.8 * t;
      return [
        { label: "Chance of a rise", value: pct(chance, 0), ink: "random" },
        { label: "Average payoff, discounted", value: num(D * (chance * claim(up) + (1 - chance) * claim(down)), 2), ink: "random" },
        { label: "Cost of the copy", value: num(target.price, 2), ink: "theory" },
      ];
    }
    const { shares, cash } = building(claim, t);
    return [
      { label: "Shares in the copy", value: num(shares, 3), theory: num(target.shares, 3), ink: "drift" },
      { label: "Misses the lower dot by", value: num(shares * down + cash / D - claim(down), 2) },
      { label: "Misses the upper dot by", value: num(shares * up + cash / D - claim(up), 2) },
    ];
  },
  legend: ({ mode }) => [
    { mark: "dot", ink: "theory", label: "What the claim pays" },
    { mark: "line", ink: "drift", label: "Shares and bank" },
    ...(mode === "chance" ? [{ mark: "dash" as const, ink: "random" as const, label: "Discounted average payoff" }] : []),
  ],
});

const YEARS = 100;
const QUOTE = 10;
/** Profit at the end of the year from one call sold at 10, without and with the copy. */
const bare = (S: number) => QUOTE / D - call(S);
const covered = (QUOTE - copyOf(call).price) / D;

const seller = scene<{ chance: number; seed: number }, { rises: boolean[]; bareSum: Float64Array }>({
  title: "One hundred calls, sold with and without the copy",
  description:
    "Each year a seller sells one call for 10. In the left chart, one dot for each year shows the profit. Without the copy, it is 10.51 in years when the share falls and a loss of 9.49 in years when it rises. With the copy, it is 0.43 in every year. In the right chart the profits add up. The seller without the copy climbs if the share rarely rises and sinks if it often does. The seller with the copy moves along the same straight line in all cases.",
  initial: { chance: 35, seed: 5 },
  seconds: 9,
  controls: [{ slider: "chance", label: "Real chance of a rise", min: 5, max: 95, step: 5, text: (v) => `${v}%` }, { seed: true }],
  steps: [
    { from: 0, to: 1, caption: "Here the chance of a rise is 35% in each year. Whoever sells the call and waits does very well. Is that skill, or a guess about the share that happened to be right?" },
    {
      from: 0,
      to: 1,
      params: { chance: 65 },
      predict: { question: "Now the chance of a rise is 65% in each year. The seller **with** the copy earned 0.43 a year before. And now?", options: ["More, because the shares in the copy gain", "The same", "Less, because the calls cost more"], answer: 1, reveal: "What the shares gain is what the call costs, in every single year." },
      caption: "The one without the copy is ruined by the same price that made them rich. The line of the other has not moved. They earn **the difference between the price and the cost of the copy**, and nothing else.",
    },
    { from: 0, to: 1, params: { chance: 50, seed: 8 }, caption: "At one chance in two, selling without the copy earns about half a unit a year on average too. But each single year swings by 10 around that, and luck decides what you see. With the copy there is no swing at all." },
  ],
  time: { name: "Years", text: (t) => `year ${Math.max(1, Math.round(t * YEARS))}` },
  world: ({ chance, seed }) => {
    const rng = createRng(seed);
    const rises = Array.from({ length: YEARS }, () => rng.uniform() < chance / 100);
    const bareSum = new Float64Array(YEARS + 1);
    rises.forEach((rise, i) => (bareSum[i + 1] = bareSum[i] + bare(rise ? up : down)));
    return { rises, bareSum };
  },
  panels: ({ rises, bareSum }) => {
    const years = Float64Array.from({ length: YEARS + 1 }, (_, i) => i);
    const seen = (t: number) => Math.max(1, Math.round(t * YEARS));
    return [
      chart({
        id: "each",
        label: "Profit of each year",
        height: 340,
        span: 6,
        x: { min: 0, max: YEARS, label: "Year" },
        y: { min: -13, max: 13, label: "Profit from one call" },
        draw: (p, _, ink) => p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 }),
        over: (p, t, ink) => {
          const n = seen(t);
          for (let i = 0; i < n; i++) {
            p.dot(i + 1, bare(rises[i] ? up : down), ink.random, i === n - 1 ? 5.5 : 3);
            p.dot(i + 1, covered, ink.theory, i === n - 1 ? 5.5 : 2.5);
          }
        },
      }),
      chart({
        id: "sum",
        label: "Profits added up",
        height: 340,
        span: 6,
        x: { min: 0, max: YEARS, label: "Year" },
        y: { min: -500, max: 500, label: "All profits so far" },
        draw: (p, t, ink) => {
          const n = seen(t);
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          p.line(years, bareSum, { color: ink.random, width: 2.5, count: n + 1 });
          p.line([0, n], [0, n * covered], { color: ink.theory, width: 2.5 });
        },
        over: (p, t, ink) => {
          const n = seen(t);
          p.dot(n, bareSum[n], ink.random, 5);
          p.dot(n, n * covered, ink.theory, 5);
        },
      }),
    ];
  },
  readouts: ({ rises, bareSum }, _, t) => {
    const n = Math.max(1, Math.round(t * YEARS));
    return [
      { label: "Years with a rise", value: `${rises.slice(0, n).filter(Boolean).length} of ${n}` },
      { label: "Sum without the copy", value: signed(bareSum[n], 0), ink: "random" },
      { label: "Sum with the copy", value: signed(n * covered, 1), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Call sold, nothing else" },
    { mark: "line", ink: "theory", label: "Call sold, copy held" },
  ],
});

const thirdOutcome = scene<{ claim: string }, null>({
  title: "A third outcome",
  description:
    "The share can now end at 90, at 120, or at a third price in between, which slides from 90 to 120 during the animation. On the left, three dots show what the call pays. A line of shares and money cannot pass through three dots that are not in line. One line lies above all dots and one below. On the right, the prices of these two lines today leave a range. The range opens while the third outcome moves towards 100, is widest between 100 and 105, from 4.88 to 9.59, and closes again at the end. For an agreement without a corner the dots are always in line, and there is one price.",
  initial: { claim: "call" },
  seconds: 9,
  controls: [{ choice: "claim", label: "What you want to copy", options: [{ value: "call", label: "Call with strike 100" }, { value: "agreement", label: "Agreement to buy at 100" }] }],
  steps: [
    {
      from: 0,
      to: 0.4,
      caption: "A third outcome grows out of the lower one. Straight lines cannot meet three dots with a corner between them. The blue line **covers** the call, the orange one stays **below** it. The price must lie between the two.",
    },
    { from: 0.4, to: 1, caption: "The range is widest, from 4.88 to 9.59, when the third outcome lies between 100 and 105. Then it closes. At 120 there are only two outcomes again, and the price is back." },
    {
      from: 0,
      to: 1,
      params: { claim: "agreement" },
      predict: { question: "Now copy an agreement to buy the share for 100, whatever happens. Does the third outcome leave a range for its price too?", options: ["Yes, the same one", "Yes, a smaller one", "No"], answer: 2, reveal: "Its payoff has no corner. One share and one loan hit every outcome." },
      caption: "The three dots are always in line, so one price is left: 4.88. That is the forward of lesson 9.4. **A payoff on a straight line needs no model.**",
    },
  ],
  time: { name: "Third outcome", text: (t) => num(down + t * (up - down), 0) },
  world: () => null,
  panels: (_, { claim: name }) => {
    const { claim } = CLAIMS[name];
    const middle = (t: number) => down + t * (up - down);
    const grid = Float64Array.from({ length: 121 }, (_, i) => down + (i / 120) * (up - down));
    const range = Array.from(grid, (m) => priceRange(m, claim));
    return [
      chart({
        id: "lines",
        label: "Three outcomes and the two lines around them",
        height: 350,
        span: 6,
        x: { min: 84, max: 126, ticks: [90, 100, 110, 120], label: "Share price in a year" },
        y: { min: -14, max: 26, label: "Worth in a year" },
        draw: (p, t, ink) => {
          const { lower, upper } = priceRange(middle(t), claim);
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          const at = (l: typeof lower, S: number) => claim(l.a) + l.slope * (S - l.a);
          p.line([84, 126], [84, 126].map((S) => at(lower, S)), { color: ink.random, width: 2.5 });
          p.line([84, 126], [84, 126].map((S) => at(upper, S)), { color: ink.drift, width: 2.5 });
        },
        over: (p, t, ink) => {
          for (const S of [down, up]) p.dot(S, claim(S), ink.theory, 6);
          p.dot(middle(t), claim(middle(t)), ink.theory, 8);
        },
      }),
      chart({
        id: "range",
        label: "Prices without arbitrage, by third outcome",
        height: 350,
        span: 6,
        x: { min: down, max: up, ticks: [90, 100, 110, 120], label: "Third outcome" },
        y: { min: 0, max: 12, label: "Price today" },
        reveal: true,
        still: (p, ink) => {
          p.band(grid, range.map((r) => r.low), range.map((r) => r.high), ink.theory, 0.22);
          p.line(grid, range.map((r) => r.high), { color: ink.drift, width: 2.5 });
          p.line(grid, range.map((r) => r.low), { color: ink.random, width: 2.5 });
        },
        over: (p, t, ink) => {
          const r = priceRange(middle(t), claim);
          p.dot(middle(t), r.high, ink.drift, 5);
          p.dot(middle(t), r.low, ink.random, 5);
        },
      }),
    ];
  },
  readouts: (_, { claim: name }, t) => {
    const m = down + t * (up - down);
    const r = priceRange(m, CLAIMS[name].claim);
    return [
      { label: "Lowest price", value: num(r.low, 2), ink: "random" },
      { label: "Highest price", value: num(r.high, 2), ink: "drift" },
      { label: "Width of the range", value: num(r.high - r.low, 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Cheapest line that covers all outcomes" },
    { mark: "line", ink: "random", label: "Dearest line that stays below" },
    { mark: "dot", ink: "theory", label: "What the claim pays" },
  ],
});

export const scenes = { "build-the-copy": buildTheCopy, "sold-and-covered": seller, "third-outcome": thirdOutcome };
