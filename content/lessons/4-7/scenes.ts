import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { allLost, averageEvening, evening, GRID, HIGH, highFirst, LOW, START, stopAhead, type Lever } from "./maths";

const EVENINGS = 1000;
const CAREERS = 200;
const DRAWN = 30;

/** Signature scene: many small wins, then one collapse. */
const doubling = scene<{ limit: number; p: number; seed: number }, { x: Float64Array; money: Float64Array[]; won: Float64Array; lost: Float64Array; fine: Float64Array; first: number }>({
  title: "A thousand small wins, and one collapse",
  description:
    "Thirty players bet 1 on a fair game each evening and double the stake after each loss, until they win or have lost ten times in a row. On the left, the money of each player climbs by 1 per evening like a ladder. Sooner or later most of the ladders break and drop by 1,023 in one evening. On the right, two bars for 200 players together: all small wins, which grow steadily, and all collapses, which grow in jumps. The two bars stay about equally tall.",
  initial: { limit: 10, p: 0.5, seed: 21 },
  seconds: 12,
  controls: [
    { slider: "limit", label: "Stop after so many losses in a row", min: 5, max: 14, text: (v) => int(v) },
    { slider: "p", label: "Chance to win a round", min: 0.45, max: 0.52, step: 0.01, text: (v) => pct(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "You bet 1 on a fair game and double the stake after each loss. You go home at the first win, or after 10 losses in a row. On 1,023 of 1,024 evenings you are 1 richer. What does an evening bring on average?",
        min: -1,
        max: 1,
        step: 0.05,
        start: 0.9,
        truth: 0,
        format: (v) => num(v, 2),
        why: "One evening in 1,024 costs $1 + 2 + 4 + \\cdots + 512 = 1{,}023$. That is exactly what the other 1,023 evenings bring in.",
      },
      caption: "Every evening adds 1, until the one that takes 1,023.",
    },
    { from: 0, to: 1, caption: "Follow the thick line. For hundreds of evenings it is a perfect record: a gain of 1 every time. Then one evening takes 1,023. **Nothing in the record announced it.**" },
    { from: 0, to: 1, caption: "On the right are 200 players together. The small wins add up evenly. The collapses come in jumps, and they take back about as much. The gap between the bars is luck, and on average it is 0." },
    { from: 0, to: 1, params: { limit: 13 }, caption: "Give everyone credit for 13 losses in a row. Now about 89% of the players see no collapse in 1,000 evenings. For the others it costs 8,191. **More credit makes the record prettier, and the average is still 0.**" },
    { from: 0, to: 1, params: { limit: 10, p: 0.48 }, caption: "With a chance of 48% each evening loses 0.48 on average. Almost a quarter of the players still have a perfect record after 1,000 evenings." },
  ],
  time: { name: "Evening", text: (t) => `evening ${int(Math.max(1, t * EVENINGS))}` },
  world: ({ limit, p, seed }) => {
    const rng = createRng(seed);
    const chance = allLost(p, limit);
    const loss = 2 ** limit - 1;
    const money = Array.from({ length: CAREERS }, () => new Float64Array(EVENINGS + 1));
    const won = new Float64Array(EVENINGS + 1);
    const lost = new Float64Array(EVENINGS + 1);
    const broken = new Float64Array(EVENINGS + 1);
    let first = -1;
    money.forEach((path, c) => {
      let whole = true;
      for (let e = 1; e <= EVENINGS; e++) {
        const collapse = rng.uniform() < chance;
        path[e] = path[e - 1] + (collapse ? -loss : 1);
        if (collapse) lost[e] += loss / CAREERS;
        else won[e] += 1 / CAREERS;
        if (collapse && whole) {
          whole = false;
          broken[e]++;
          // The thick line belongs to the first drawn player whose record holds for long and then breaks.
          if (first < 0 && c < DRAWN && e > 500 && e < 900) first = c;
        }
      }
    });
    const fine = new Float64Array(EVENINGS + 1).fill(1);
    for (let e = 1; e <= EVENINGS; e++) {
      won[e] += won[e - 1];
      lost[e] += lost[e - 1];
      fine[e] = fine[e - 1] - broken[e] / CAREERS;
    }
    return { x: range(0, EVENINGS, EVENINGS), money, won, lost, fine, first: Math.max(first, 0) };
  },
  panels: ({ x, money, won, lost, first }, { limit }) => {
    const loss = 2 ** limit - 1;
    return [
      chart({
        id: "ladders",
        label: "Money of thirty players over a thousand evenings",
        height: 330,
        span: 7,
        margin: { left: 54 },
        x: { min: 0, max: EVENINGS, label: "Evenings", format: (v) => int(v) },
        y: { min: -1.6 * loss, max: 1150, label: "Money won or lost", format: (v) => int(v) },
        reveal: true,
        scrub: true,
        still: (p, ink) => {
          for (let c = 0; c < DRAWN; c++) if (c !== first) p.line(x, money[c], { color: ink.random, width: 1.2, alpha: 0.35 });
          p.rule("y", 0, { color: ink.theory, width: 2 });
          p.line(x, money[first], { color: ink.random, width: 3 });
        },
        over: (p, t, ink) => {
          const e = Math.round(t * EVENINGS);
          if (money[first][e] > -1.6 * loss) p.dot(e, money[first][e], ink.random, 5);
        },
      }),
      chart({
        id: "totals",
        label: "Small wins and collapses of 200 players, per player",
        height: 330,
        span: 5,
        x: { min: 0, max: 2, ticks: [0.5, 1.5], format: (v) => (v < 1 ? "small wins" : "collapses") },
        y: { min: 0, max: Math.max(won[EVENINGS], lost[EVENINGS]) * 1.12, label: "Added up, per player", format: (v) => int(v) },
        draw: (p, t, ink) => {
          const e = Math.round(t * EVENINGS);
          p.bars([0.2], 0.6, [won[e]], ink.drift, { alpha: 0.75 });
          p.bars([1.2], 0.6, [lost[e]], ink.random, { alpha: 0.75 });
        },
        over: (p, t, ink) => {
          const e = Math.round(t * EVENINGS);
          p.note(`+${int(won[e])}`, 0.5, won[e], { align: "center", dy: -7, color: ink.drift });
          p.note(num(-lost[e], 0), 1.5, lost[e], { align: "center", dy: -7, color: ink.random });
        },
      }),
    ];
  },
  readouts: ({ won, lost, fine }, { limit, p }, t) => {
    const e = Math.max(1, Math.round(t * EVENINGS));
    return [
      { label: "Players without a collapse", value: pct(fine[e], 0), theory: pct((1 - allLost(p, limit)) ** e, 0), ink: "random" },
      { label: "Average result per evening", value: num((won[e] - lost[e]) / e, 2), theory: num(averageEvening(p, limit), 2), ink: "random" },
      { label: "One collapse costs", value: int(2 ** limit - 1) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Players, one of them thick" },
    { mark: "dash", ink: "theory", label: "Average of a fair game" },
    { mark: "bar", ink: "drift", label: "Small wins of all" },
  ],
});

const ROUNDS = 400;
const PLAYED = 120;
/** Slow at first: a quarter of the rounds take half of the time. */
const roundOf = (t: number) => Math.max(1, Math.round(ROUNDS * t * t));

/** Stop when one ahead: the rest gets lighter and moves away, and the lever stays level. */
const oneMore = scene<{ floor: boolean; p: number; seed: number }, { paths: number[][]; exact: Lever }>({
  title: "One more round",
  description:
    "On the left, 120 evenings of a fair game that end as soon as the player is one round ahead. Most stop early. A few drift further and further down. On the right, a balance hangs from the point 0. All evenings that ended at plus 1 hang close to the centre as a heavy weight, and the others hang on the other arm at their average place. As the evening gets longer, the second weight gets lighter and moves outwards, and the balance stays level. If play also ends at 19 behind, both weights settle. If the game is unfair, the balance tips.",
  initial: { floor: false, p: 0.5, seed: 8 },
  seconds: 10,
  controls: [
    { toggle: "floor", label: "Also stop when 19 behind" },
    { slider: "p", label: "Chance to win a round", min: 0.46, max: 0.52, step: 0.01, text: (v) => pct(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.5,
      guess: {
        question: "Two equally good players. You go home as soon as you are one round ahead, and after 100 rounds at the latest. That works on 92 of 100 evenings. How far behind are you, on average, on the other 8?",
        min: 0,
        max: 20,
        step: 0.2,
        start: 3,
        truth: 11.6,
        format: (v) => num(v, 1),
        why: "The average over all evenings must be 0. So the few must carry what the many win: $0.9204 / 0.0796 = 11.6$ rounds.",
      },
      caption: "The balance on the right is level: many small wins on one side, few large losses on the other.",
    },
    { from: 0.5, to: 1, caption: "Play on to 400 rounds. The blue weight at $+1$ grows to 96%. The orange one gets lighter and **moves outwards**, to $-24$. The balance stays level. Let play go on for ever, and the orange weight disappears over the end of the arm." },
    { from: 0, to: 1, params: { floor: true }, caption: "Now you also stop when you are 19 behind. Nothing can slip away. The weights settle at 95% and 5%, because $0.95 \\times 1 = 0.05 \\times 19$. **That is the ruin formula, read off a balance.**" },
    { from: 0, to: 1, params: { floor: false, p: 0.48 }, caption: "With a chance of 48% the balance tips. Each round played costs 0.04 on average, and after 400 rounds at most, 48 have been played on average. That makes $-1.93$." },
  ],
  time: { name: "Rounds, at most", text: (t) => `at most ${roundOf(t)} ${roundOf(t) === 1 ? "round" : "rounds"}` },
  world: ({ floor, p, seed }) => {
    const rng = createRng(seed);
    const low = floor ? 19 : 0;
    return { paths: Array.from({ length: PLAYED }, () => evening(rng, p, low, ROUNDS)), exact: stopAhead(p, low, ROUNDS) };
  },
  panels: ({ paths, exact }, { floor }) => [
    chart({
      id: "evenings",
      label: "Rounds ahead or behind during 120 evenings",
      height: 330,
      span: 6,
      x: { min: 0, max: ROUNDS, label: "Rounds played", format: (v) => int(v) },
      y: { min: floor ? -23 : -45, max: 5, label: "Rounds ahead or behind", format: (v) => int(v) },
      draw: (p, t, ink) => {
        const now = roundOf(t);
        const x = range(0, ROUNDS, ROUNDS);
        for (const path of paths) {
          const done = path.length - 1 <= now && path[path.length - 1] === 1;
          p.line(x, path, { color: done ? ink.drift : ink.random, width: done ? 1.2 : 1.7, alpha: done ? 0.35 : 0.85, count: Math.min(path.length, now + 1) });
        }
        p.rule("y", 1, { color: ink.theory });
        if (floor) p.rule("y", -19, { color: ink.theory });
      },
    }),
    {
      id: "balance",
      label: "A balance with the evenings that ended one ahead on one arm and all others on the other",
      height: 330,
      span: 6,
      draw: (p, t) => {
        const { ctx, w, h, ink } = p;
        const now = roundOf(t);
        const share = exact.ahead[now];
        const far = exact.rest[now];
        const x = (v: number) => 16 + ((v + 36) / 43) * (w - 32);
        const beam = 0.24 * h;
        const lean = Math.max(-0.2, Math.min(0.2, 0.06 * exact.average[now]));
        const y = (v: number) => beam + Math.tan(lean) * (x(v) - x(0));
        const full = Math.min(0.15 * w, 0.17 * h);
        const write = (text: string, px: number, py: number, color: string, align: CanvasTextAlign = "center") => {
          ctx.textAlign = align;
          ctx.lineWidth = 4;
          ctx.lineJoin = "round";
          ctx.strokeStyle = ink.sheet;
          ctx.strokeText(text, px, py);
          ctx.fillStyle = color;
          ctx.fillText(text, px, py);
        };
        ctx.save();
        ctx.font = `600 12.5px ${ink.font}`;
        write("Rounds ahead or behind", 2, 13, ink.ink2, "left");
        ctx.lineCap = "round";
        ctx.strokeStyle = ink.ink2;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x(-36), y(-36));
        ctx.lineTo(x(7), y(7));
        ctx.stroke();
        ctx.font = `500 12px ${ink.font}`;
        for (const v of [-30, -20, -10]) write(int(v), x(v), y(v) - 9, ink.ink3);
        ctx.fillStyle = ink.theory;
        ctx.beginPath();
        ctx.moveTo(x(0), beam);
        ctx.lineTo(x(0) - 8, beam - 15);
        ctx.lineTo(x(0) + 8, beam - 15);
        ctx.fill();
        ctx.font = `600 12.5px ${ink.font}`;
        const hang = (v: number, weight: number, depth: number, color: string, text: string) => {
          const r = Math.max(full * Math.sqrt(weight), 2.5);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x(v), y(v));
          ctx.lineTo(x(v), depth);
          ctx.stroke();
          ctx.globalAlpha = 0.85;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x(v), depth + r, r, 0, 7);
          ctx.fill();
          ctx.globalAlpha = 1;
          const half = ctx.measureText(text).width / 2 + 3;
          write(text, Math.min(Math.max(x(v), half), w - half), depth + 2 * r + 17, color);
        };
        hang(1, share, 0.56 * h, ink.drift, `${pct(share, 0)} at +1`);
        hang(far, 1 - share, 0.36 * h, ink.random, `${pct(1 - share, 0)} at ${num(far, 1)}`);
        ctx.restore();
      },
    },
  ],
  readouts: ({ paths, exact }, _, t) => {
    const now = roundOf(t);
    const done = paths.filter((path) => path.length - 1 <= now && path[path.length - 1] === 1).length;
    return [
      { label: "Evenings that ended one ahead", value: pct(done / PLAYED, 0), theory: pct(exact.ahead[now], 0), ink: "drift" },
      { label: "Average of all the others, exact", value: num(exact.rest[now], 1), ink: "theory" },
      { label: "Average of all evenings, exact", value: num(exact.average[now], 2), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Ended one ahead" },
    { mark: "line", ink: "random", label: "All others" },
    { mark: "dash", ink: "theory", label: "Where play stops" },
  ],
});

const PRICES = 600;
const SHOWN = 40;
const YEARS = 4;
const TICKS = 200;

/** The same walks on a faster clock: the chance to touch 125 before 90 does not change. */
const clock = scene<{ vol: string; seed: number }, { shown: { time: number[]; price: number[]; high: boolean }[]; year: Float64Array; high: Float64Array; low: Float64Array }>({
  title: "A faster clock, the same chance",
  description:
    "Forty prices start at 100, have no trend, and end when they touch 125 or 90. Each moves half a point up or down with equal chances. The volatility only decides how fast these steps follow each other. On the right, the share of 600 prices that have touched 125 first and the share that touched 90 first settle near 28.6 and 71.4 percent. With twice the volatility the same prices run through the same points about four times as fast, and the shares end at the same place.",
  initial: { vol: "0.15", seed: 6 },
  seconds: 9,
  controls: [
    {
      choice: "vol",
      label: "Volatility",
      options: [
        { value: "0.15", label: "15% a year" },
        { value: "0.3", label: "30% a year" },
        { value: "moods", label: "10% or 40%, changing at random" },
      ],
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A price starts at 100. It has no trend and no jumps. In how many of 100 futures does it touch 125 before it touches 90?",
        min: 0,
        max: 60,
        step: 0.1,
        start: 40,
        truth: 28.6,
        format: (v) => num(v, 1),
        why: "The average at the end must still be 100, and $28.6\\% \\times 125 + 71.4\\% \\times 90 = 100$. No other share does that.",
      },
      caption: "Each price stops at the level it touches first.",
    },
    {
      from: 0,
      to: 1,
      params: { vol: "0.3" },
      predict: {
        question: "Now the volatility doubles, from 15% to 30%. What happens to the chance of touching 125 first?",
        options: ["It rises, because 125 is easier to reach", "It stays the same", "It falls, because 90 is closer"],
        answer: 1,
        reveal: "Both levels are reached sooner. The prices run through the same points, about four times as fast, and end in the same places.",
      },
      caption: "The same prices on a faster clock.",
    },
    { from: 0, to: 1, params: { vol: "moods" }, caption: "Now the volatility itself jumps between 10% and 40%, in a way nobody can foresee. The clock runs unevenly. The shares still end near 28.6% and 71.4%." },
  ],
  time: { name: "Time", text: (t) => `${num(t * YEARS, 1)} years` },
  world: ({ vol, seed }) => {
    const rng = createRng(seed);
    const mood = createRng(seed + 1000);
    const bottom = LOW / GRID;
    const top = HIGH / GRID;
    const highAt = new Float64Array(TICKS + 1);
    const lowAt = new Float64Array(TICKS + 1);
    const shown: { time: number[]; price: number[]; high: boolean }[] = [];
    for (let i = 0; i < PRICES; i++) {
      let place = START / GRID;
      let time = 0;
      let wild = mood.uniform() < 0.5;
      const kept = i < SHOWN ? { time: [0], price: [START], high: false } : null;
      for (let k = 1; place > bottom && place < top; k++) {
        const sigma = vol === "moods" ? (wild ? 0.4 : 0.1) : Number(vol);
        const dt = (1 / (sigma * place)) ** 2; // one grid step takes this long at this volatility
        time += dt;
        if (vol === "moods" && mood.uniform() < 4 * dt) wild = !wild;
        place += rng.uniform() < 0.5 ? 1 : -1;
        if (kept && (k % 8 === 0 || place === bottom || place === top)) {
          kept.time.push(time);
          kept.price.push(place * GRID);
        }
      }
      const tick = Math.ceil((time / YEARS) * TICKS);
      if (tick <= TICKS) (place === top ? highAt : lowAt)[tick] += 1 / PRICES;
      if (kept) shown.push({ ...kept, high: place === top });
    }
    for (let k = 1; k <= TICKS; k++) {
      highAt[k] += highAt[k - 1];
      lowAt[k] += lowAt[k - 1];
    }
    return { shown, year: range(0, YEARS, TICKS), high: highAt, low: lowAt };
  },
  panels: ({ shown, year, high, low }) => [
    chart({
      id: "prices",
      label: "Forty prices until they touch 125 or 90",
      height: 330,
      span: 7,
      x: { min: 0, max: YEARS, label: "Years", ticks: [0, 1, 2, 3, 4], format: (v) => int(v) },
      y: { min: 87, max: 128, ticks: [90, 100, 110, 125], label: "Price", format: (v) => int(v) },
      reveal: true,
      scrub: true,
      still: (p, ink) => {
        for (const s of shown) p.line(s.time, s.price, { color: s.high ? ink.random : ink.drift, width: 1.3, alpha: s.high ? 0.8 : 0.45 });
        p.rule("y", HIGH, { color: ink.theory });
        p.rule("y", LOW, { color: ink.theory });
      },
    }),
    chart({
      id: "shares",
      label: "Share of 600 prices that have touched each level first",
      height: 330,
      span: 5,
      x: { min: 0, max: YEARS, label: "Years", ticks: [0, 1, 2, 3, 4], format: (v) => int(v) },
      y: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], label: "Share of 600 prices", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        const count = Math.round(t * TICKS) + 1;
        // Not in the first picture, which stands beside the question.
        if (t > 0) p.rule("y", highFirst(), { color: ink.theory });
        if (t > 0) p.rule("y", 1 - highFirst(), { color: ink.theory });
        p.line(year, low, { color: ink.drift, width: 2.5, count });
        p.line(year, high, { color: ink.random, width: 2.5, count });
      },
      over: (p, t, ink) => {
        const k = Math.round(t * TICKS);
        p.dot(year[k], low[k], ink.drift);
        p.dot(year[k], high[k], ink.random);
        if (t > 0.35) p.note("90 first", YEARS, 1 - highFirst(), { align: "right", dy: -9, color: ink.drift });
        if (t > 0.35) p.note("125 first", YEARS, highFirst(), { align: "right", dy: -9, color: ink.random });
      },
    }),
  ],
  readouts: ({ high, low }, _, t) => {
    const k = Math.round(t * TICKS);
    return [
      { label: "Touched 125 first", value: pct(high[k]), theory: pct(highFirst()), ink: "random" },
      { label: "Touched 90 first", value: pct(low[k]), theory: pct(1 - highFirst()), ink: "drift" },
      { label: "Still in between", value: pct(Math.max(0, 1 - high[k] - low[k])) },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Touches 125 first" },
    { mark: "line", ink: "drift", label: "Touches 90 first" },
    { mark: "dash", ink: "theory", label: "The two levels, and the exact shares" },
  ],
});

export const scenes = { "doubling-trap": doubling, "one-more-round": oneMore, "faster-clock": clock };
