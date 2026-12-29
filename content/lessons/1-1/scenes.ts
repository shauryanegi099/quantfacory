import type { Painter } from "@/lib/engine/draw";
import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { formula, run } from "./maths";

const DEPOSIT = 200;
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

interface Program {
  lines: string[];
  /** first and last line of the block that is repeated */
  block: [number, number];
  /** the lines a pass runs through, for a month with and one without a deposit */
  pass: number[];
}

function program(rate: number, months: number, stop: number): Program {
  const stops = stop < months;
  const lines = ["balance = 0", `for month in range(1, ${months + 1}):`, `    interest = balance * ${num(rate, 3).replace(/0$/, "")} / 12`, "    balance = balance + interest"];
  if (stops) lines.push(`    if month <= ${stop}:`);
  lines.push(`    ${stops ? "    " : ""}balance = balance + ${DEPOSIT}`, "print(balance)");
  return { lines, block: [1, lines.length - 2], pass: range(1, lines.length - 2, lines.length - 3).reduce<number[]>((all, v) => [...all, Math.round(v)], []) };
}

interface Moment {
  /** the line being run, or -1 for the whole block when the months fly past */
  line: number;
  month: number;
  interest: number;
  balance: number;
  /** months that are finished */
  done: number;
}

const loopScene = scene<{ rate: number; years: number; stop: number }, ReturnType<typeof run> & Program & { months: number; end: number; overtakes: number; at: (t: number) => Moment }>({
  title: "What a loop does",
  description: "On the left stands a short program. The line that the computer is running is lit up. Three boxes below show what the names month, interest and balance hold at that moment. The lit line runs through the indented block again and again. On the right a bar is added for each month or year, split into the money paid in and the interest earned.",
  initial: { rate: 0.05, years: 1, stop: 40 },
  seconds: 13,
  controls: [
    { slider: "years", label: "Years", min: 1, max: 40, step: 1, text: int },
    { slider: "stop", label: "Pay in for the first … years", min: 1, max: 40, step: 1, text: int },
    { slider: "rate", label: "Interest rate per year", min: 0, max: 0.08, step: 0.005, text: (v) => pct(v, 1) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You pay 200 into an account at the end of every month. It earns 5% a year. How much interest do you have after the first year?",
        min: 0,
        max: 200,
        step: 1,
        start: 120,
        truth: 56,
        format: (v) => num(v, 0),
        why: "5% of 2,400 would be 120. But only the first deposit was there for eleven months, and the last one earned nothing. On average the money was there for less than half a year.",
      },
      caption: "Follow the lit line. The computer runs the indented lines from top to bottom, jumps back up, and does it again with the next month. Each time the old balance is used to make the new one.",
    },
    {
      from: 0,
      to: 1,
      params: { years: 30 },
      predict: { question: "The same program for 30 years. When does the account start to add more in a month than you do?", options: ["In year 6", "In year 14", "Never, at 5%"], answer: 1, reveal: "In month 168, at the end of year 14, the interest is 200.50. From then on it adds more than you do." },
      caption: "Only one number in the program has changed. You pay in 72,000 over 30 years, and the account adds 94,452. Most of that comes in the last ten years.",
    },
    { from: 0, to: 1, params: { years: 40, stop: 10 }, caption: "One new line: **if month <= 120**. The deposits stop after ten years, and the money is left alone for thirty. 24,000 paid in become 138,752." },
  ],
  time: { name: "Month", text: (t, w) => `month ${int(w.at(t).month)}` },
  world: ({ rate, years, stop }) => {
    const months = years * 12;
    const last = Math.min(stop * 12, months);
    const account = run(DEPOSIT, rate, months, last);
    const p = program(rate, months, last);
    const ticks = months * p.pass.length + 2;
    const at = (t: number): Moment => {
      const tick = Math.min(Math.floor(t * ticks), ticks - 1);
      if (tick === 0) return { line: 0, month: 0, interest: 0, balance: 0, done: 0 };
      if (tick === ticks - 1) return { line: p.lines.length - 1, month: months, interest: account.interest[months], balance: account.balance[months], done: months };
      const month = Math.ceil(tick / p.pass.length);
      const part = (tick - 1) % p.pass.length;
      const before = account.balance[month - 1];
      const earned = account.interest[month];
      const over = month > last && part === p.pass.length - 1;
      return {
        line: months > 24 ? -1 : over ? p.pass[part - 1] : p.pass[part],
        month,
        interest: part >= 1 ? earned : account.interest[month - 1],
        balance: part < 2 ? before : part === p.pass.length - 1 ? account.balance[month] : before + earned,
        done: part === p.pass.length - 1 ? month : month - 1,
      };
    };
    const overtakes = account.interest.findIndex((v) => v > DEPOSIT);
    return { ...account, ...p, months, end: account.balance[months], overtakes, at };
  },
  panels: ({ balance, paid, lines, block, months, end, overtakes, at }) => {
    const monthly = months <= 24;
    const size = monthly ? 1 : 12;
    const count = months / size;
    return [
      {
        id: "program",
        label: "The program, the line being run, and what each name holds",
        height: 330,
        span: 6,
        draw: (p: Painter, t: number) => {
          const { ctx, ink } = p;
          const now = at(t);
          const longest = Math.max(...lines.map((l) => l.length));
          const font = Math.min(15, (p.w - 28) / (longest * 0.605));
          const row = Math.min(27, (p.h - 92) / lines.length);
          const top = 6;
          ctx.save();
          ctx.textBaseline = "middle";
          const light = (from: number, to: number, alpha: number) => {
            ctx.globalAlpha = alpha;
            ctx.fillStyle = ink.drift;
            ctx.fillRect(2, top + from * row, p.w - 4, (to - from + 1) * row);
            ctx.globalAlpha = 1;
          };
          light(block[0], block[1], now.line === -1 ? 0.28 : 0.08);
          if (now.line >= 0) light(now.line, now.line, 0.34);
          ctx.fillStyle = ink.drift;
          ctx.fillRect(2, top + (now.line >= 0 ? now.line : block[0]) * row, 3.5, (now.line >= 0 ? 1 : block[1] - block[0] + 1) * row);
          ctx.font = `500 ${font}px ${MONO}`;
          ctx.textAlign = "left";
          lines.forEach((line, k) => {
            ctx.fillStyle = now.line === k || (now.line === -1 && k >= block[0] && k <= block[1]) ? ink.ink : ink.ink2;
            ctx.fillText(line, 13, top + (k + 0.53) * row);
          });

          // The boxes behind the names
          const boxes: [string, string][] = [
            ["month", now.month ? int(now.month) : "–"],
            ["interest", now.month ? num(now.interest, 2) : "–"],
            ["balance", num(now.balance, 2)],
          ];
          const gap = 8;
          const wide = (p.w - 4 - 2 * gap) / 3;
          const y = p.h - 62;
          boxes.forEach(([name, value], k) => {
            const x = 2 + k * (wide + gap);
            ctx.strokeStyle = k === 2 ? ink.drift : ink.ink3;
            ctx.lineWidth = k === 2 ? 2 : 1.25;
            ctx.strokeRect(x, y + 20, wide, 36);
            ctx.font = `600 12px ${MONO}`;
            ctx.fillStyle = ink.ink2;
            ctx.textAlign = "left";
            ctx.fillText(name, x + 1, y + 9);
            ctx.font = `650 ${Math.min(17, wide / 6.4)}px ${ink.font}`;
            ctx.fillStyle = ink.ink;
            ctx.textAlign = "center";
            ctx.fillText(value, x + wide / 2, y + 39);
          });
          ctx.restore();
        },
      },
      chart({
        id: "bars",
        label: "Balance after each month or year, split into deposits and interest",
        height: 330,
        span: 6,
        margin: { left: 50 },
        x: { min: 0, max: count, label: monthly ? "Month" : "Year", ticks: monthly ? Array.from(range(0, count, count / 3)) : undefined },
        y: { min: 0, max: end * 1.1, label: "In the account" },
        draw: (p, t, ink) => {
          const done = Math.floor(at(t).done / size);
          const left = Array.from({ length: done }, (_, k) => k + 0.08);
          p.bars(left, 0.84, left.map((_, k) => balance[(k + 1) * size]), ink.ink2, { gap: 0 });
          p.bars(left, 0.84, left.map((_, k) => paid[(k + 1) * size]), ink.drift, { gap: 0 });
        },
        over: (p, t, ink) => {
          if (overtakes > 0 && !monthly && at(t).done >= overtakes) {
            p.rule("x", overtakes / size, { color: ink.theory });
            p.note("interest beats", overtakes / size, end * 1.02, { dx: -6, align: "right", color: ink.theory });
            p.note("the deposit", overtakes / size, end * 1.02, { dx: -6, dy: 15, align: "right", color: ink.theory });
          }
        },
      }),
    ];
  },
  readouts: ({ paid, balance, at }, { rate, stop }, t) => {
    const { done } = at(t);
    const paying = Math.min(done, stop * 12);
    const exact = formula(DEPOSIT, rate, paying) * (1 + rate / 12) ** (done - paying);
    return [
      { label: "In the account", value: num(balance[done], 2), theory: num(exact, 2), ink: "drift" },
      { label: "You paid in", value: num(paid[done], 0), ink: "drift" },
      { label: "Interest so far", value: num(balance[done] - paid[done], 2) },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Paid in" },
    { mark: "bar", ink: "ink", label: "Interest" },
  ],
});

const YEARS = 40;
const LUMP = 10_000;

/** A small yearly fee, compounded. */
const feeScene = scene<{ growth: number; fee: number }, { kept: (y: number) => number }>({
  title: "What a small fee eats",
  description: "Two curves show 10,000 growing for forty years, one without a fee and one with a yearly fee. They start together and draw apart, and the space between them fills. A second chart shows the share of the final money that the fee has taken. It rises by nearly the size of the fee in the first years, and a little more slowly after that.",
  initial: { growth: 0.05, fee: 0.01 },
  seconds: 8,
  controls: [
    { slider: "growth", label: "Growth before the fee", min: 0, max: 0.1, step: 0.005, text: (v) => pct(v, 1) },
    { slider: "fee", label: "Fee per year", min: 0, max: 0.03, step: 0.0025, text: (v) => pct(v, 2) },
  ],
  steps: [
    {
      from: 0,
      to: 0.75,
      guess: {
        question: "Two funds hold the same shares and grow by 5% a year. One keeps 1% a year as a fee, so you get 4%. After 30 years, what share of your money has the fee taken?",
        min: 0,
        max: 60,
        step: 1,
        start: 1,
        truth: 25,
        format: (v) => `${num(v, 0)}%`,
        why: "Each year you keep 1.04/1.05 = 99.05% of what you would have had. Thirty of those multiply to 75%.",
      },
      caption: "At first nobody can tell the two curves apart. The fee is taken every year, and it also takes the growth that this money would have earned later.",
    },
    { from: 0.75, to: 1, caption: "On the right is the share that is gone. It climbs by almost one point in the first year and still by two thirds of a point in the last. After 40 years it is 32%." },
    {
      from: 0,
      to: 0.75,
      params: { fee: 0.02 },
      predict: { question: "Now the fee is 2%. What share is gone after 30 years?", options: ["About 27%", "About 44%", "Exactly twice as much, 50%"], answer: 1, reveal: "You keep (1.03/1.05)³⁰ = 56%. A little less than twice the damage, because a part of the money was already gone." },
      caption: "Two percent a year, and 44% of the result. The number in the brochure was small because it was a number **per year**.",
    },
  ],
  time: { name: "Years", text: (t) => `${num(t * YEARS, 0)} years` },
  world: ({ growth, fee }) => ({ kept: (y) => ((1 + growth - fee) / (1 + growth)) ** y }),
  panels: ({ kept }, { growth, fee }) => {
    const top = LUMP * (1 + growth) ** YEARS * 1.08;
    const free = (y: number) => LUMP * (1 + growth) ** y;
    const x = { min: 0, max: YEARS, label: "Years" };
    return [
      chart({
        id: "wealth",
        label: "Value of 10,000 with and without the fee",
        height: 330,
        span: 7,
        scrub: true,
        x,
        y: { min: 0, max: Math.max(top, LUMP * 1.3), label: "Value of 10,000" },
        draw: (p, t, ink) => {
          const xs = range(0, Math.max(t * YEARS, 0.01), 120);
          p.band(xs, xs.map((y) => free(y) * kept(y)), xs.map(free), ink.ink2, 0.28);
          p.line(xs, xs.map(free), { color: ink.theory, width: 2.5 });
          p.line(xs, xs.map((y) => free(y) * kept(y)), { color: ink.drift, width: 2.5 });
        },
        over: (p, t, ink) => {
          const y = t * YEARS;
          p.dot(y, free(y), ink.theory);
          p.dot(y, free(y) * kept(y), ink.drift);
        },
      }),
      chart({
        id: "share",
        label: "Share of the result that the fee has taken",
        height: 330,
        span: 5,
        scrub: true,
        x,
        y: { min: 0, max: Math.max(0.1, (1 - kept(YEARS)) * 1.15), label: "Taken by the fee", format: (v) => pct(v, 0) },
        margin: { left: 40 },
        draw: (p, t, ink) => {
          p.curve((y) => Math.min(fee * y, 1), { color: ink.ink3, width: 1.5, dash: [4, 4] });
          p.curve((y) => 1 - kept(y), { color: ink.drift, width: 1.5, alpha: 0.35 });
          p.curve((y) => 1 - kept(y), { color: ink.drift, width: 3, to: t * YEARS });
        },
        over: (p, t, ink) => p.dot(t * YEARS, 1 - kept(t * YEARS), ink.drift),
      }),
    ];
  },
  readouts: ({ kept }, { growth }, t) => {
    const y = t * YEARS;
    const free = LUMP * (1 + growth) ** y;
    return [
      { label: "Without the fee", value: num(free, 0), ink: "theory" },
      { label: "With the fee", value: num(free * kept(y), 0), ink: "drift" },
      { label: "Taken by the fee", value: pct(1 - kept(y), 1), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "No fee" },
    { mark: "line", ink: "drift", label: "After the fee" },
    { mark: "band", ink: "ink", label: "The difference" },
    { mark: "dash", ink: "ink", label: "Fee times years" },
  ],
});

export const scenes = { "loop-at-work": loopScene, "small-fee": feeScene };
