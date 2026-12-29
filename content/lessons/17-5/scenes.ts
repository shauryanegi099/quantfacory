import type { Painter } from "@/lib/engine/draw";
import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import {
  averageOwed,
  cvaOf,
  DAILY,
  DATES,
  DAYS,
  exposureThen,
  exposureToday,
  exposureWithCollateral,
  failsIn,
  futures,
  HAZARD,
  linked,
  lucks,
  owedAfter,
  RECOVERY,
  STEP,
  tabs,
  VOL,
  YEARS,
  type Futures,
  type Linked,
} from "./maths";

function drawFriends(p: Painter, open: number) {
  const { ctx, ink } = p;
  ctx.save();
  const s = Math.min(p.w / 7, p.h / 7);
  const mid = p.w / 2;
  const table = p.h * 0.62;
  const person = (x: number, color: string, name: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, table - s * 1.75, s * 0.48, 0, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, table - s * 0.1, s * 1, Math.PI, 0);
    ctx.fill();
    ctx.textAlign = "center";
    ctx.font = `500 12px ${ink.font}`;
    ctx.fillText(name, x, table + 24);
  };
  person(mid - s * 2.3, ink.drift, "you");
  person(mid + s * 2.3, ink.random, "your friend");
  ctx.fillStyle = ink.ink3;
  ctx.fillRect(mid - s * 3.4, table - 1, s * 6.8, 3);
  // bills on the table, on the side of the one who has to pay
  const coins = Math.round(Math.abs(open) / DAILY);
  ctx.fillStyle = ink.ink2;
  const x = mid + Math.sign(open) * s * 0.75;
  for (let i = 0; i < coins; i++) ctx.fillRect(x - s * 0.42, table - 6 - i * 7, s * 0.84, 5);
  ctx.textAlign = "center";
  ctx.font = `600 13px ${ink.font}`;
  ctx.fillStyle = open > 0 ? ink.random : ink.ink2;
  ctx.fillText(open > 0 ? `Your friend owes you ${open}` : open < 0 ? `You owe ${-open}` : "Nothing is open", mid, table + 52);
  ctx.restore();
}

const SHOWN = 60;

const tab = scene<{ every: string; seed: number }, { all: Float64Array[]; owed: Float64Array; exact: Float64Array; net: Float64Array }>({
  title: "Two friends and a running tab",
  description:
    "Two friends travel for thirty days, and each day one of them pays for both. The first panel shows them at a table with the open bills on the side of the one who owes. The second panel shows the tabs of sixty such pairs, which spread out above and below zero. The third shows how much is owed to you on average, counting tabs against you as zero. It climbs to 43 without settling, and stays below 22 when the friends settle every week.",
  initial: { every: "30", seed: 1 },
  seconds: 10,
  controls: [
    {
      choice: "every",
      label: "Settle the tab",
      options: [
        { value: "30", label: "at the end" },
        { value: "7", label: "every week" },
        { value: "1", label: "every evening" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You and a friend travel for 30 days. Each day one of you, chosen by a coin, pays the whole bill, and the other then owes 20 more. On average the tab is zero. How much is your friend's debt to you on day 30, on average, if a tab against you counts as zero?",
        min: 0,
        max: 100,
        step: 0.1,
        start: 0,
        truth: 43.3,
        format: (v) => num(v, 1),
        why: "Zero is the average of tabs that are far above and far below. Leave out the ones below, and 43.3 remains. That is what you stand to lose if your friend disappears.",
      },
      caption: "If your friend disappears while you are owed money, it is gone. If *you* owe money, you still have to pay it back. **Only one half of the picture is a danger, and that half does not average out.**",
    },
    { from: 0, to: 1, params: { every: "7" }, caption: "Now you settle every seven days. The tabs still wander, but each week they start at zero again. On average no more than 22 is owed to you." },
    {
      from: 0,
      to: 1,
      params: { every: "1" },
      predict: {
        question: "You settle every evening. What is owed to you on average, just before you settle?",
        options: ["Nothing", "10", "About 20"],
        answer: 1,
        reveal: "The bill of the present day is still open. Half of the time it is 20 in your favour.",
      },
      caption: "Settling often makes the danger small and never zero. **What can happen between two settlements stays open.**",
    },
  ],
  time: { name: "Day", text: (t) => `day ${int(Math.round(t * DAYS))}` },
  world: ({ every, seed }) => {
    const n = Number(every);
    const all = tabs(n, seed);
    const mean = (f: (x: number) => number) => Float64Array.from({ length: DAYS + 1 }, (_, d) => all.reduce((s, x) => s + f(x[d]), 0) / all.length);
    return { all, owed: mean((x) => Math.max(x, 0)), net: mean((x) => x), exact: Float64Array.from({ length: DAYS + 1 }, (_, d) => (d === 0 ? 0 : owedAfter(((d - 1) % n) + 1))) };
  },
  panels: ({ all, owed, exact }) => {
    const days = range(0, DAYS, DAYS);
    const x = { min: 0, max: DAYS, label: "Day" };
    const upTo = (t: number) => Math.round(t * DAYS) + 1;
    return [
      { id: "friends", label: "One pair of friends today", height: 310, span: 3, draw: (p, t) => drawFriends(p, all[0][upTo(t) - 1]) },
      chart({
        id: "tabs",
        label: "Tabs of sixty pairs, above zero in your favour",
        height: 310,
        span: 5,
        scrub: true,
        x,
        y: { min: -260, max: 260, label: "Tab, 60 pairs" },
        draw: (p, t, ink) => {
          const n = upTo(t);
          p.area([0, DAYS], [260, 260], ink.random, 0.07);
          all.slice(1, SHOWN).forEach((v) => p.line(days.slice(0, n), v.slice(0, n), { color: ink.random, width: 1, alpha: 0.3 }));
          p.line(days.slice(0, n), all[0].slice(0, n), { color: ink.drift, width: 2.5 });
          p.rule("y", 0, { color: ink.ink3 });
        },
        over: (p, _, ink) => {
          p.note("owed to you", 0.5, 212, { color: ink.random });
          p.note("owed by you", 0.5, -240, { color: ink.ink2 });
        },
      }),
      chart({
        id: "owed",
        label: "Average that is owed to you",
        height: 310,
        span: 4,
        x,
        y: { min: 0, max: 50, label: "Owed to you, average of 400" },
        draw: (p, t, ink) => {
          const n = upTo(t);
          p.line(days.slice(0, n), exact.slice(0, n), { color: ink.theory, dash: [6, 4], width: 2.25 });
          p.line(days.slice(0, n), owed.slice(0, n), { color: ink.random, width: 2.25 });
        },
      }),
    ];
  },
  readouts: ({ net, owed, exact }, _, t) => {
    const d = Math.round(t * DAYS);
    return [
      { label: "Tab, average", value: num(net[d] + 0, 1), theory: "0.0", ink: "drift" },
      { label: "Owed to you, average", value: num(owed[d], 1), theory: num(exact[d], 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "The pair at the table" },
    { mark: "line", ink: "random", label: "Other pairs, and the average owed to you" },
    { mark: "dash", ink: "theory", label: "Exact average" },
  ],
});

const years = range(0, YEARS, DATES);
const between = (ys: ArrayLike<number>, t: number) => {
  const i = Math.min(Math.floor(t * DATES), DATES - 1);
  return ys[i] + (t * DATES - i) * (ys[i + 1] - ys[i]);
};

const profile = scene<{ losses: boolean; vol: number; hazard: number; collateral: string; seed: number }, { f: Futures; seen: Float64Array; exact: Float64Array; used: Float64Array }>({
  title: "From exposure to CVA",
  description:
    "A ten-year interest rate swap that is worth nothing on day one. The first panel shows its value in fifty simulated futures, which spread out and come back to zero at the end. The second shows the average amount owed to you, in the money of today. It rises to 2.4 percent of the notional around year three and falls to zero. The third shows a bar for each half-year, the chance of a failure in it times the loss. All bars together are the credit valuation adjustment.",
  initial: { losses: false, vol: VOL, hazard: HAZARD, collateral: "none", seed: 62 },
  seconds: 11,
  controls: [
    { toggle: "losses", label: "Show the expected losses" },
    { slider: "vol", label: "Volatility of the short rate", min: 0.005, max: 0.02, step: 0.0005, text: (v) => pct(v, 2) },
    { slider: "hazard", label: "Hazard rate of the other side", min: 0, max: 0.06, step: 0.0025, text: (v) => pct(v, 2) },
    {
      choice: "collateral",
      label: "Collateral",
      options: [
        { value: "none", label: "none" },
        { value: "late", label: "covers all, but 10 days late" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      predict: {
        question: "A swap exchanges a fixed for a floating rate over ten years. On day one it is worth nothing to either side. When is the most owed to you, on average?",
        options: ["Around year 3", "In year 10, when rates have moved the furthest", "It is the same all the time"],
        answer: 0,
        reveal: "Rates spread out over time, but fewer and fewer payments are left on which they matter. After the last one nothing is owed.",
      },
      caption: "Two forces make the hump. **The uncertainty grows, and the rest of the contract gets shorter.** On average the swap is worth about nothing on each date, and still 2.4 is owed to you around year three.",
    },
    {
      from: 0,
      to: 1,
      params: { losses: true },
      predict: {
        question: "The notional is 100. The other side fails within ten years with a chance of 18%, and then you lose 60% of what is owed to you. What is this danger worth today?",
        options: ["Nothing, the swap is worth zero on average", "About 0.2", "About 11"],
        answer: 1,
        reveal: "11 would be 18% times 60% of the notional. But nobody owes you the 100. About 2 is owed, and 18% times 60% of 2 is 0.2.",
      },
      caption: "Each bar on the right is one half-year: the chance of a failure in it, times 60% of the average exposure. The sum of all bars is 0.18, the **CVA** of this swap.",
    },
    { from: 0, to: 1, params: { losses: true, collateral: "late" }, caption: "Now each side deposits what it owes, but the deposit is always 10 trading days old. The exposure falls from 2.4 to 0.4 and the CVA from 0.18 to 0.026. **What the value does within those ten days is left.**" },
  ],
  time: { name: "Year", text: (t) => `year ${num(t * YEARS, 1)}` },
  world: ({ vol, collateral, seed }) => {
    const f = futures(1500, vol, seed);
    const exact = exposureToday(vol);
    return { f, seen: averageOwed(f, true), exact, used: collateral === "late" ? exposureWithCollateral(10 / 250, vol) : exact };
  },
  panels: ({ f, seen, exact, used }, { hazard, collateral, vol, losses }) => {
    const late = collateral === "late";
    const x = { min: 0, max: YEARS, label: "Year", ticks: [0, 2, 4, 6, 8, 10] };
    const reach = vol > 0.012 ? 34 : 17;
    const top = vol > 0.012 ? 6 : 3;
    const bars = Array.from({ length: DATES }, (_, i) => (1 - RECOVERY) * failsIn(i + 1, hazard) * used[i + 1]);
    return [
      chart({
        id: "values",
        label: "Value of the swap in fifty futures",
        height: 310,
        span: losses ? 5 : 7,
        scrub: true,
        x,
        y: { min: -reach, max: reach, label: "Value to you, notional 100" },
        draw: (p, t, ink) => {
          p.area([0, YEARS], [reach, reach], ink.random, 0.07);
          p.clip(() => {
            for (let j = 0; j < 50; j++) p.line(years, f.value.map((v) => v[j]), { color: ink.random, width: 1, alpha: 0.4 });
          }, p.x(t * YEARS));
          p.rule("y", 0, { color: ink.ink3 });
        },
        over: (p, _, ink) => p.note("owed to you", 9.9, reach * 0.9, { align: "right", color: ink.random }),
      }),
      chart({
        id: "exposure",
        label: "Average owed to you, in today's money",
        height: 310,
        span: losses ? 4 : 5,
        x,
        y: { min: 0, max: top, label: "Average owed to you" },
        draw: (p, t, ink) => {
          p.clip(() => {
            if (!late) p.line(years, seen, { color: ink.random, width: 1.75, alpha: 0.8 });
            p.line(years, exact, { color: ink.theory, width: late ? 1.5 : 2.25, dash: [6, 4], alpha: late ? 0.6 : 1 });
            if (late) p.line(years, used, { color: ink.drift, width: 2.75 });
          }, p.x(t * YEARS));
        },
        over: (p, t, ink) => t > 0 && p.dot(t * YEARS, between(used, t), late ? ink.drift : ink.theory, 5),
      }),
      ...(losses
        ? [
            chart({
              id: "bars",
              label: "Expected loss in each half-year",
              height: 310,
              span: 3,
              x,
              y: { min: 0, max: Math.max(0.018, ...bars) * 1.08, label: "Loss per half-year", format: (v) => num(v, 3) },
              draw: (p, t, ink) => {
                const n = Math.floor(t * DATES + 1e-9);
                p.bars(years.slice(0, n), STEP, bars.slice(0, n), late ? ink.drift : ink.theory, { gap: 1.5, alpha: 0.85 });
              },
            }),
          ]
        : []),
    ];
  },
  readouts: ({ used, seen }, { hazard, collateral, losses }, t) => {
    const n = Math.floor(t * DATES + 1e-9);
    const part = used.map((v, k) => (k <= n ? v : 0));
    const highest = (ys: Float64Array) => Math.max(...ys.slice(0, n + 1));
    return [
      collateral === "late"
        ? { label: "Highest average owed so far", value: num(highest(used), 2), ink: "drift" as const }
        : { label: "Highest average owed so far", value: num(highest(seen), 2), theory: num(highest(used), 2), ink: "random" as const },
      ...(losses ? [{ label: "CVA of the years so far", value: num(cvaOf(part, hazard), 3), ink: collateral === "late" ? ("drift" as const) : ("theory" as const) }] : []),
    ];
  },
  legend: ({ collateral }) => [
    { mark: "line", ink: "random", label: "Simulated futures" },
    { mark: "dash", ink: "theory", label: "Exact average" },
    ...(collateral === "late" ? [{ mark: "line" as const, ink: "drift" as const, label: "With collateral" }] : []),
  ],
});

const LINES = 300;

const wrongWay = scene<{ link: number; seed: number }, { f: Futures; free: Linked; now: Linked; exact: Float64Array }>({
  title: "When trouble comes at the worst time",
  description:
    "Three hundred futures of the same swap as thin lines, with a dot where the other side fails. Without a link the dots are spread like the lines, above and below zero. With a positive link most dots lie high up, where much is owed to you, although their number is about the same. The other panels show the average exposure at a failure, and the CVA adding up over the years, with and without the link.",
  initial: { link: 0, seed: 62 },
  seconds: 11,
  controls: [{ slider: "link", label: "Link between failure and rates", min: -1, max: 1, step: 0.1, text: (v) => num(v, 1) }, { seed: true }],
  steps: [
    { from: 0, to: 1, caption: "Each dot is a future in which the other side fails. Here a failure has nothing to do with interest rates. **About as many dots lie below zero as above**, and those below cost you nothing." },
    {
      from: 0,
      to: 1,
      params: { link: 1 },
      predict: {
        question: "Now the other side fails more easily when rates are high. That is also when it owes you the most. On average the number of failures stays the same. What happens to the CVA?",
        options: ["It stays, because as many fail", "It grows by a quarter", "It more than doubles"],
        answer: 2,
        reveal: "About the same number of dots, but most of them have moved up, to where the swap is worth a lot to you.",
      },
      caption: "This is **wrong-way risk**, with a link that we made up. The average exposure is what it was before. But the average exposure *when it matters* is 2.4 times as high, and so is the CVA.",
    },
    { from: 0, to: 1, params: { link: -0.5 }, caption: "The other way round it is good for you. If the other side is in trouble mostly when rates are low, it seldom owes you much then. The CVA is about half." },
  ],
  time: { name: "Year", text: (t) => `year ${num(t * YEARS, 1)}` },
  world: ({ link, seed }) => {
    const f = futures(1500, VOL, seed);
    const luck = lucks(1500, seed);
    const free = linked(f, 0, luck);
    return { f, free, now: link === 0 ? free : linked(f, link, luck), exact: exposureThen() };
  },
  panels: ({ f, free, now, exact }, { link }) => {
    const x = { min: 0, max: YEARS, label: "Year", ticks: [0, 2, 4, 6, 8, 10] };
    return [
      chart({
        id: "dots",
        label: "Value of the swap, with a dot at each failure",
        height: 320,
        span: 6,
        scrub: true,
        x,
        y: { min: -17, max: 17, label: "Value to you, notional 100" },
        draw: (p, t, ink) => {
          p.area([0, YEARS], [17, 17], ink.random, 0.07);
          p.clip(() => {
            for (let j = 0; j < LINES; j++) {
              const end = now.fails[j] || DATES;
              p.line(
                years.slice(0, end + 1),
                f.value.slice(0, end + 1).map((v) => v[j]),
                { color: ink.drift, width: 1, alpha: 0.16 },
              );
            }
          }, p.x(t * YEARS));
          p.rule("y", 0, { color: ink.ink3 });
        },
        over: (p, t, ink) => {
          for (let j = 0; j < LINES; j++) if (now.fails[j] && now.fails[j] <= t * DATES + 1e-9) p.dot(now.fails[j] * STEP, f.value[now.fails[j]][j], ink.random, 3.5);
          p.note("owed to you", 9.9, 15.3, { align: "right", color: ink.random });
        },
      }),
      chart({
        id: "then",
        label: "Average owed to you at a failure",
        height: 320,
        span: 3,
        x,
        y: { min: 0, max: 8, label: "Owed at a failure" },
        draw: (p, t, ink) =>
          p.clip(() => {
            p.line(years, exact, { color: ink.theory, dash: [6, 4], width: 2 });
            p.line(years, now.then, { color: ink.random, width: 2.5 });
          }, p.x(t * YEARS)),
      }),
      chart({
        id: "sum",
        label: "CVA of the years so far",
        height: 320,
        span: 3,
        x,
        y: { min: 0, max: 0.5, label: "CVA so far" },
        draw: (p, t, ink) =>
          p.clip(() => {
            if (link !== 0) p.line(years, free.upTo, { color: ink.theory, dash: [6, 4], width: 2 });
            p.line(years, now.upTo, { color: ink.random, width: 2.5 });
          }, p.x(t * YEARS)),
      }),
    ];
  },
  readouts: ({ free, now }, _, t) => {
    const n = Math.floor(t * DATES + 1e-9);
    const count = now.fails.reduce((s, k) => s + +(k > 0 && k <= n), 0);
    return [
      { label: "Failures so far, of 1,500", value: int(count), theory: num(1500 * (1 - Math.exp(-HAZARD * n * STEP)), 0), ink: "random" },
      { label: "CVA so far", value: num(now.upTo[n], 2), ink: "random" },
      { label: "Without a link", value: num(free.upTo[n], 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "One future" },
    { mark: "dot", ink: "random", label: "The other side fails" },
    { mark: "dash", ink: "theory", label: "Without a link" },
  ],
});

export const scenes = { "running-tab": tab, "exposure-profile": profile, "wrong-way-risk": wrongWay };
