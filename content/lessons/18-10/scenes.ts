import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { alarmFrom, counts, DAILY, DAYS, limit, power, rareWorld, shortfall, tailLoss, twoDesks, worstDays, type Kind } from "./maths";

const [NEAR, FAR] = [50, 200];
const farAt = (t: number) => NEAR + (FAR - NEAR) * ease(t);

/** A rare loss slides away. The limit does not see it, the shortfall does. */
const slide = scene<{ chance: number; seed: number }, { place: Float64Array; order: Float64Array }>({
  title: "The loss behind the limit",
  description:
    "On the left, a thousand days of losses as dots, with a line for the 99% limit. Five of the days carry a rare large loss. These five dots slide up from 50,000 to 200,000, and the line does not move. On the right, the ten worst days stand as bars. The limit is the height at their left edge, the expected shortfall is their average height. While the five rare bars grow, the average climbs from about 39,000 to about 114,000.",
  initial: { chance: 0.005, seed: 52 },
  seconds: 8,
  controls: [{ slider: "chance", label: "Chance of the rare loss, per day", min: 0, max: 0.015, step: 0.001, text: (v) => pct(v, 1) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A desk loses a little or gains a little on most days. On one day in 200 it has a rare loss of 50,000. Its 99% limit is 25,700. Now the rare loss grows to 200,000, with the same chance. How large is the 99% limit now?",
        min: 0,
        max: 200000,
        step: 100,
        start: 100000,
        truth: 25700,
        format: int,
        why: "The limit asks where the worst 1% of the days begin. Half of these days are everyday losses, and the edge stands among them. What lies behind the edge can grow as it likes.",
      },
      caption: "Five orange dots climb, and the limit stands still. On the right you see why: **the limit is the left edge of the worst ten days, the expected shortfall is their average height.**",
    },
    {
      from: 0.3,
      to: 0.6,
      caption: "Read the right side slowly. Every bar is one tenth of the worst 1%. Five of them are everyday losses and stay. Five are the rare loss. Each step of 10,000 there lifts the average by 5,000.",
    },
    {
      from: 0,
      to: 1,
      params: { chance: 0.011 },
      predict: {
        question: "The rare loss now comes on 11 days in 1,000, and not on 5. What does the limit do while the loss grows from 50,000 to 200,000?",
        options: ["It stays near 25,700", "It grows with the rare loss, all the way to 200,000", "It grows about half as fast"],
        answer: 1,
        reveal: "All of the worst ten days are rare losses now, so the edge is one of them.",
      },
      caption: "A chance of 0.9% was invisible, and one of 1.1% is everything. **The limit is blind up to its level and then jumps.** The shortfall has no such step: it moves a little when the chance moves a little.",
    },
  ],
  time: { name: "Rare loss", text: (t) => int(1000 * farAt(t)) },
  world: ({ seed }) => {
    const rng = createRng(seed);
    const order = Float64Array.from(
      Array.from({ length: 1000 }, (_, i) => [rng.uniform(), i])
        .sort((a, b) => a[0] - b[0])
        .map(([, i]) => i),
    );
    return { place: Float64Array.from({ length: 1000 }, (_, i) => (i + 0.5) / 1000), order };
  },
  panels: ({ place, order }, { chance }) => [
    chart({
      id: "days",
      label: "A thousand days, and the 99% limit",
      height: 340,
      span: 6,
      x: { min: 0, max: 1000, ticks: [0, 250, 500, 750, 1000], format: int, label: "Day" },
      y: { min: -40, max: 215, ticks: [0, 50, 100, 150, 200], format: (v) => `${v}K`, label: "Loss" },
      margin: { left: 46 },
      still: (p, ink) => {
        for (let d = 0; d < 1000; d++) if (place[order[d]] <= 1 - chance) p.dot(d, tailLoss(place[order[d]], 0, chance), ink.ink3, 1.6);
      },
      draw: (p, t, ink) => {
        const far = farAt(t);
        const world = rareWorld(far, chance);
        for (let d = 0; d < 1000; d++) if (place[order[d]] > 1 - chance) p.dot(d, far, ink.random, 5);
        p.rule("y", world.limit, { color: ink.drift, width: 2.5, dash: [] });
      },
    }),
    chart({
      id: "worst",
      label: "The ten worst days: edge and average height",
      height: 340,
      span: 6,
      x: { min: 0, max: 10, ticks: [0, 5, 10], format: (v) => (v === 0 ? "99%" : v === 10 ? "100%" : "99.5%"), label: "The worst 1% of all days, sorted" },
      y: { min: 0, max: 215, ticks: [0, 50, 100, 150, 200], format: (v) => `${v}K`, label: "Loss" },
      margin: { left: 46 },
      draw: (p, t, ink) => {
        const far = farAt(t);
        const world = rareWorld(far, chance);
        for (let i = 0; i < 10; i++) {
          const u = 0.99 + (i + 0.5) / 1000;
          p.bars([i], 1, [tailLoss(u, far, chance)], u > 1 - chance ? ink.random : ink.ink3, { alpha: 0.65, gap: 2 });
        }
        p.rule("y", world.limit, { color: ink.drift, width: 2.5, dash: [] });
        p.rule("y", world.shortfall, { color: ink.theory, width: 2.5, dash: [8, 4] });
      },
    }),
  ],
  readouts: (_, { chance }, t) => {
    const world = rareWorld(farAt(t), chance);
    return [
      { label: "99% limit (Value at Risk)", value: int(1000 * world.limit), ink: "drift" },
      { label: "99% expected shortfall", value: int(1000 * world.shortfall), ink: "theory" },
      { label: "Everyday losses, spread", value: int(1000 * DAILY) },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "Limit" },
    { mark: "dash", ink: "theory", label: "Expected shortfall" },
    { mark: "dot", ink: "random", label: "Rare loss" },
  ],
});

/** Each desk may choose its own worst days. Together they must agree on them. */
const agree = scene<{ kind: string; link: number; seed: number }, { a: number[]; b: number[]; both: number[]; days: Set<number>[] }>({
  title: "Together they must choose the same days",
  description:
    "Three rows of a hundred days each: the losses of desk A, of desk B and of both together. In every row the five worst days are coloured. Desk A has four large losses, desk B has four on other days, and together there are eight. But the third row may colour only five of them. So the average of its five worst days is smaller than the two averages added. A bar chart beside them compares the sums for the limit and for the expected shortfall.",
  initial: { kind: "rare", link: 0.5, seed: 11 },
  seconds: 9,
  controls: [
    {
      choice: "kind",
      label: "The two desks",
      options: [
        { value: "rare", label: "rare large losses" },
        { value: "shares", label: "shares" },
      ],
    },
    { slider: "link", label: "Correlation of the shares", min: 0, max: 1, step: 0.1, text: (v) => num(v, 1) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "In 100 days desk A loses 100 on four days, and desk B loses 100 on four other days. The expected shortfall at 95%, the average of the five worst days, is 80 for each. What is it for both desks together?",
        min: 0,
        max: 200,
        step: 1,
        start: 160,
        truth: 100,
        format: int,
        why: "Together there are eight days with a loss of 100, and the five worst days are five of them. The average is 100, and not 80 + 80.",
      },
      caption: "In the first two rows each desk picks the days that are worst *for it*. In the third row both must agree on **the same five days**. That can never make the average larger than the two added.",
    },
    {
      from: 0.62,
      to: 1,
      predict: {
        question: "And the 95% limit? For each desk alone it is 0, because 96 of the 100 days are free of losses. What is it for both together?",
        options: ["0", "5", "100"],
        answer: 2,
        reveal: "Together only 92 days are free of losses. The 95th day in the sorted list has a loss of 100.",
      },
      caption: "Limits 0 and 0, together 100. **Adding the limits gives a number that is too small.** Adding the shortfalls gives a number that is large enough, always.",
    },
    {
      from: 0,
      to: 1,
      params: { kind: "shares" },
      caption: "Two shares with a correlation of 0.5. Bad days often fall together, but not always. Both measures are now smaller for the pair than for the parts added.",
    },
    {
      from: 0,
      to: 1,
      params: { kind: "shares", link: 1 },
      predict: {
        question: "Now the correlation is 1: both desks hold the same share. How does the shortfall of the pair compare with the two added?",
        options: ["It is equal", "It is still smaller", "It is larger"],
        answer: 0,
        reveal: "The worst days of one desk are the worst days of the other. Nobody has to give in.",
      },
      caption: "The worst five days are the same in all three rows. This is the worst that can happen to the shortfall: the parts added.",
    },
  ],
  time: { name: "Days", text: (t) => `${int(Math.round(DAYS * phase(t, 0, 0.55)))} days` },
  world: ({ kind, link, seed }) => {
    const w = twoDesks(kind as Kind, link, seed);
    return { ...w, days: [w.a, w.b, w.both].map((x) => worstDays(x)) };
  },
  panels: ({ a, b, both, days }) => {
    const rows = [
      { label: "Desk A", x: a, top: 125 },
      { label: "Desk B", x: b, top: 125 },
      { label: "Both desks", x: both, top: 230 },
    ];
    return [
      chart({
        id: "days",
        label: "Losses on a hundred days, the five worst of each row in colour",
        height: 340,
        span: 7,
        x: { min: 0, max: DAYS, ticks: [0, 25, 50, 75, 100], label: "Day" },
        y: { min: 0, max: 3, ticks: [], label: "Loss" },
        margin: { left: 14 },
        draw: (p, t, ink) => {
          const shown = Math.round(DAYS * phase(t, 0, 0.55));
          for (const [r, row] of rows.entries()) {
            const base = 2 - r + 0.06;
            const tall = (v: number) => (0.72 * Math.max(0, Math.min(row.top, v))) / row.top;
            const lit = phase(t, 0.6 + 0.05 * r, 0.7 + 0.05 * r);
            p.rule("y", base, { color: ink.ink3, width: 1, dash: [] });
            for (let d = 0; d < shown; d++) {
              const chosen = lit > 0 && days[r].has(d);
              if (row.x[d] > 0) p.bars([d], 1, [base + tall(row.x[d])], chosen ? ink.random : ink.ink3, { alpha: chosen ? 1 : 0.55, base });
              if (chosen && row.x[d] < 6) p.dot(d + 0.5, base, ink.random, 3.5);
            }
            if (lit > 0) p.line([0, DAYS], [base + tall(shortfall(row.x, 0.95)), base + tall(shortfall(row.x, 0.95))], { color: ink.theory, width: 2, alpha: lit, dash: [8, 4] });
            p.note(lit > 0.99 ? `${row.label}: average of the five ${int(shortfall(row.x, 0.95))}` : row.label, 1, 3 - r, { dy: 16 });
          }
        },
      }),
      chart({
        id: "sums",
        label: "The two measures: parts added, and both desks together",
        height: 340,
        span: 5,
        x: { min: 0, max: 5, ticks: [1, 4], format: (v) => (v === 1 ? "95% limit" : "95% shortfall"), label: "Left: parts added. Right: together" },
        y: { min: 0, max: 200, ticks: [0, 50, 100, 150, 200], label: "Loss" },
        margin: { left: 40 },
        draw: (p, t, ink) => {
          const grown = ease(phase(t, 0.78, 1));
          if (grown === 0) return;
          for (const [k, measure] of [limit, shortfall].entries()) {
            const at = 0.3 + 3 * k;
            const sum = (measure(a, 0.95) + measure(b, 0.95)) * grown;
            const pair = measure(both, 0.95) * grown;
            p.bars([at], 0.65, [Math.min(200, sum)], ink.drift, { alpha: 0.75 });
            p.bars([at + 0.75], 0.65, [Math.min(200, pair)], ink.random, { alpha: 0.9 });
            p.note(int(sum), at + 0.325, Math.min(188, sum), { dy: -5, align: "center" });
            p.note(int(pair), at + 1.075, Math.min(188, pair), { dy: -5, align: "center" });
          }
        },
      }),
    ];
  },
  readouts: ({ a, b, both }, _, t) => {
    const ready = t > 0.9;
    const show = (v: number) => (ready ? int(v) : "?");
    return [
      { label: "Shortfall A + shortfall B", value: show(shortfall(a, 0.95) + shortfall(b, 0.95)), ink: "drift" },
      { label: "Shortfall of both", value: show(shortfall(both, 0.95)), ink: "random" },
      { label: "Limit A + limit B", value: show(limit(a, 0.95) + limit(b, 0.95)), ink: "drift" },
      { label: "Limit of both", value: show(limit(both, 0.95)), ink: "random" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "The five worst days, and both desks together" },
    { mark: "bar", ink: "drift", label: "Parts added" },
    { mark: "dash", ink: "theory", label: "Expected shortfall: average of the five" },
  ],
});

const daysAt = (t: number) => Math.round((125 + 1875 * t) / 25) * 25;

/** Two binomial shapes drift apart, slowly. */
const patience = scene<{ level: string; times: number }, { grid: number[]; found: number[] }>({
  title: "How long until a wrong limit is found out?",
  description:
    "On the left, two hills show how many breaks to expect: one if the 99% limit is right, one if a break is really twice as likely. After a year they overlap almost completely. A line marks the count from which a test at 5% gives an alarm. As the days go by the hills drift apart. On the right, the chance to find the wrong limit climbs in small steps. It reaches 90% only after about five years.",
  initial: { level: "99", times: 2 },
  seconds: 11,
  controls: [
    {
      choice: "level",
      label: "The limit that is tested",
      options: [
        { value: "99", label: "99%" },
        { value: "97.5", label: "97.5%" },
        { value: "95", label: "95%" },
      ],
    },
    { slider: "times", label: "True chance of a break, times the promised one", min: 1.25, max: 4, step: 0.25, text: (v) => num(v, 2) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A 99% limit is wrong: a break comes on 2% of the days, twice as often as promised. You count breaks, and give an alarm when a right limit would show so many in only 5% of the cases. After how many years do you find this error with a chance of 90%?",
        min: 0,
        max: 8,
        step: 0.1,
        start: 1,
        truth: 5.2,
        format: (v) => `${num(v, 1)} years`,
        why: "A year brings 2.5 breaks if the limit is right and 5 if it is wrong. Luck moves both numbers by about 2. Only many years pull them apart.",
      },
      caption: "Teal: the counts of a right limit. Orange: those of the wrong one. The part of the orange hill beyond the line is the chance to find the error. **One year finds it in 38% of the cases, about five years in 90%.**",
    },
    {
      from: 0,
      to: 1,
      params: { level: "97.5" },
      predict: {
        question: "Now a 97.5% limit is tested, and again a break is twice as likely as promised. Does the test need more days or fewer?",
        options: ["The same number", "More", "Fewer"],
        answer: 2,
        reveal: "There are more breaks to count: 6 against 12 in a year. About two years are enough.",
      },
      caption: "Breaks are the only thing that a counting test can see. A limit with more breaks is easier to test, and it says less about the far tail.",
    },
    {
      from: 0,
      to: 1,
      params: { times: 1.5 },
      caption: "Back to 99%, with a smaller error: 1.5% in place of 1%. Even after eight years the chance to find it is only about 60%. **Passing a test is weak evidence, and no proof.**",
    },
  ],
  time: { name: "Days of results", text: (t) => `${int(daysAt(t))} days, ${num(daysAt(t) / 250, 1)} years` },
  world: ({ level, times }) => {
    const p = 1 - Number(level) / 100;
    const grid = Array.from({ length: 76 }, (_, i) => 125 + 25 * i);
    return { grid, found: grid.map((n) => power(n, p, Math.min(0.9, p * times))) };
  },
  panels: ({ grid, found }, { level, times }) => {
    const p0 = 1 - Number(level) / 100;
    const top = Math.ceil(2000 * p0 * Math.max(2, times) + 4 * Math.sqrt(2000 * p0 * times)) + 2;
    return [
      chart({
        id: "hills",
        label: "How many breaks to expect",
        height: 330,
        span: 7,
        x: { min: 0, max: top, label: "Breaks so far" },
        y: { min: 0, max: 0.3, ticks: [], label: "How likely" },
        draw: (p, t, ink) => {
          const n = daysAt(t);
          const line = alarmFrom(n, p0);
          const [right, wrong] = [counts(n, p0, top), counts(n, p0 * times, top)];
          const left = range(0, top, top).map((k) => k - 0.5);
          p.bars(left, 1, right, ink.theory, { alpha: 0.6 });
          p.bars(left, 1, wrong, ink.random, { alpha: 0.28 });
          p.bars(left.subarray(line), 1, wrong.subarray(line), ink.random, { alpha: 0.6 });
          p.rule("x", line - 0.5, { color: ink.ink, width: 1.75 });
          p.note(`alarm from ${line}`, line - 0.5, 0.285, { dx: 6 });
        },
      }),
      chart({
        id: "found",
        label: "Chance to find the error",
        height: 330,
        span: 5,
        x: { min: 0, max: 8, ticks: [0, 2, 4, 6, 8], label: "Years of daily results" },
        y: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], format: (v) => pct(v, 0), label: "Chance of an alarm" },
        margin: { left: 48 },
        draw: (p, t, ink) => {
          const shown = grid.filter((n) => n <= daysAt(t)).length;
          p.rule("y", 0.9, { color: ink.ink3, width: 1.25 });
          p.line(grid.map((n) => n / 250), found, { color: ink.random, width: 2.5, count: shown });
          p.dot(grid[shown - 1] / 250, found[shown - 1], ink.random, 5.5);
        },
      }),
    ];
  },
  readouts: ({ grid, found }, { level }, t) => {
    const n = daysAt(t);
    const p = 1 - Number(level) / 100;
    return [
      { label: "Alarm from", value: `${alarmFrom(n, p)} breaks` },
      { label: "Breaks promised", value: num(n * p, 1), ink: "theory" },
      { label: "Chance to find the error", value: pct(found[grid.indexOf(n)], 0), ink: "random" },
    ];
  },
  legend: [
    { mark: "bar", ink: "theory", label: "If the limit is right" },
    { mark: "bar", ink: "random", label: "If breaks are more likely than promised" },
  ],
});

export const scenes = { "behind-the-limit": slide, "same-days": agree, "wrong-limit-found-out": patience };
