import type { Painter } from "@/lib/engine/draw";
import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { badDays, DAYS, MONTHS, ownNames, parcels, type Law } from "./maths";

/** The title of a panel that has no axes, in the same place as the title of a chart. */
function heading({ ctx, ink }: Painter, text: string) {
  ctx.globalAlpha = 1;
  ctx.font = `500 12px ${ink.font}`;
  ctx.fillStyle = ink.ink2;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, 2, 13);
}
const count = (n: number, one: string, many = `${one}s`) => `${int(n)} ${n === 1 ? one : many}`;

const ROUNDS = 1000;
const roundAt = (t: number) => Math.min(Math.floor(1 + (ROUNDS - 1) * t ** 3), ROUNDS);

/** Everybody draws a name from the hat, round after round. */
const ownName = scene<{ people: number; seed: number }, { drew: Uint8Array; matches: Uint8Array; average: Float64Array; exact: number[] }>({
  title: "Who draws their own name?",
  description: "People stand in a circle. In each round everybody draws one name from a hat, and a line runs from each person to the name they drew. Whoever draws their own name lights up in orange. Beside it, bars count how many people did so in each round, and a line shows the average over all rounds so far. The average settles at 1 for 100 people, for 10 people and for 2 people.",
  initial: { people: 100, seed: 3 },
  seconds: 12,
  controls: [{ slider: "people", label: "People", min: 2, max: 100 }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "100 colleagues put their names in a hat, and each draws one. How many of them draw their own name, on average?",
        min: 0,
        max: 20,
        start: 5,
        truth: 1,
        format: int,
        why: "Each person has a chance of 1 in 100, and there are 100 of them. 100 times 1/100 is 1.",
      },
      caption: "Whoever draws their own name lights up. In some rounds that is nobody, in others two or three. The average settles at 1.",
    },
    {
      from: 0,
      to: 1,
      params: { people: 10 },
      predict: { question: "Now only 10 people. What happens to the average?", options: ["It is smaller, because fewer people draw", "It is larger, because each has a better chance", "It is still 1"], answer: 2, reveal: "Ten people with a chance of 1/10 each. The two effects cancel." },
      caption: "The average is the number of people times the chance of each. **Nothing else about the hat is needed.**",
    },
    {
      from: 0,
      to: 1,
      params: { people: 2 },
      caption: "With two people, either both draw their own name or neither does. Nobody ever sees exactly one match, and the average is still 1. The two results depend on each other completely, and **the average does not care**.",
    },
  ],
  time: { name: "Rounds played", text: (t) => count(roundAt(t), "round") },
  world: ({ people, seed }) => {
    const rng = createRng(seed);
    const drew = new Uint8Array(ROUNDS * people);
    const matches = new Uint8Array(ROUNDS);
    const average = new Float64Array(ROUNDS);
    let total = 0;
    for (let r = 0; r < ROUNDS; r++) {
      const hat = drew.subarray(r * people, (r + 1) * people);
      for (let i = 0; i < people; i++) hat[i] = i;
      for (let i = people - 1; i > 0; i--) {
        const j = Math.floor((i + 1) * rng.uniform());
        [hat[i], hat[j]] = [hat[j], hat[i]];
      }
      for (let i = 0; i < people; i++) if (hat[i] === i) matches[r]++;
      average[r] = (total += matches[r]) / (r + 1);
    }
    return { drew, matches, average, exact: Array.from({ length: 6 }, (_, k) => ownNames(people, k)) };
  },
  panels: ({ drew, matches, average, exact }, { people }) => [
    {
      id: "circle",
      label: "People in a circle, each joined to the name they drew. Those who drew their own name are orange",
      height: 300,
      span: 5,
      draw(p, t) {
        heading(p, "One round: who drew whom");
        const { ctx, ink } = p;
        const r = roundAt(t) - 1;
        const [cx, cy] = [p.w / 2, 22 + (p.h - 22) / 2];
        const R = Math.min(p.w / 2, (p.h - 22) / 2) - 14;
        const at = (i: number) => {
          const a = (2 * Math.PI * i) / people - Math.PI / 2;
          return [cx + R * Math.cos(a), cy + R * Math.sin(a)] as const;
        };
        const dot = Math.max(3, Math.min(9, (2.2 * R) / people));
        ctx.lineWidth = people > 40 ? 0.8 : 1.4;
        ctx.strokeStyle = ink.ink3;
        ctx.globalAlpha = people > 40 ? 0.35 : 0.7;
        for (let i = 0; i < people; i++) {
          const to = drew[r * people + i];
          if (to === i) continue;
          const [x, y] = at(i);
          const [u, v] = at(to);
          ctx.beginPath();
          ctx.moveTo(x, y);
          // Bent towards the middle, so that a swap of two names shows as two lines.
          ctx.quadraticCurveTo(cx + (y - v) * 0.12, cy + (u - x) * 0.12, u, v);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        for (let i = 0; i < people; i++) {
          const own = drew[r * people + i] === i;
          const [x, y] = at(i);
          ctx.beginPath();
          ctx.arc(x, y, own ? dot + 4 : dot, 0, 2 * Math.PI);
          ctx.fillStyle = own ? ink.random : ink.ink2;
          ctx.fill();
        }
        ctx.textAlign = "center";
        ctx.font = `600 13px ${ink.font}`;
        const text = `${matches[r]} drew their own`;
        const half = ctx.measureText(text).width / 2 + 7;
        ctx.fillStyle = ink.sheet;
        ctx.globalAlpha = 0.85;
        ctx.fillRect(cx - half, cy - 12, 2 * half, 23);
        ctx.globalAlpha = 1;
        ctx.fillStyle = matches[r] ? ink.random : ink.ink2;
        ctx.fillText(text, cx, cy + 5);
        ctx.textAlign = "left";
      },
    },
    chart({
      id: "matches",
      label: "Share of rounds with 0, 1, 2 and more people who drew their own name",
      height: 300,
      span: 3,
      x: { min: -0.6, max: 5.6, ticks: [0, 1, 2, 3, 4, 5], label: "Own names in a round" },
      y: { min: 0, max: 0.6, label: "Share of rounds", format: (v) => pct(v, 0) },
      margin: { left: 40 },
      draw: (p, t, ink) => {
        const n = roundAt(t);
        const share = new Float64Array(6);
        for (let i = 0; i < n; i++) if (matches[i] < 6) share[matches[i]] += 1 / n;
        p.bars(share.map((_, k) => k - 0.4), 0.8, share, ink.random, { alpha: 0.6 });
        exact.forEach((v, k) => p.line([k - 0.4, k + 0.4], [v, v], { color: ink.theory, width: 2.5 }));
      },
    }),
    chart({
      id: "average",
      label: "Average number of people who drew their own name, over the rounds so far",
      height: 300,
      span: 4,
      x: { min: 0, max: ROUNDS, ticks: [0, 500, 1000], format: int, label: "Rounds" },
      y: { min: 0, max: 2.5, label: "Average so far", format: (v) => num(v, 1) },
      margin: { left: 40, right: 20 },
      draw: (p, t, ink) => {
        p.rule("y", 1, { color: ink.theory, width: 2 });
        const n = roundAt(t);
        if (n > 1) p.line(range(1, n, n - 1), average.subarray(0, n), { color: ink.random, width: 2.25 });
      },
      over: (p, t, ink) => p.dot(roundAt(t), Math.min(average[roundAt(t) - 1], 2.5), ink.random),
    }),
  ],
  readouts: ({ matches, average }, { people }, t) => {
    const n = roundAt(t);
    return [
      { label: "In this round", value: count(matches[n - 1], "own name"), ink: "random" },
      { label: "Average so far", value: num(average[n - 1], 2), theory: "1.00", ink: "random" },
      { label: "Chance for one person", value: `1 in ${people}`, ink: "theory" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Drew their own name" },
    { mark: "line", ink: "theory", label: "Exact" },
  ],
});

/** The support starts too far to the right and swings in to the balance point. */
const support = ({ mean }: Law, t: number) => mean + 5 * (1 - t) * Math.exp(-3 * t) * Math.cos(3 * Math.PI * t);

/** A beam with weights on it, and the average squared distance from the support. */
const balance = scene<{ far: number; share: number }, { law: Law; hi: number }>({
  title: "The point where it balances",
  description: "A beam with four blocks on it. Each block stands at a possible number of days a parcel is late, and its height is the probability. A support moves under the beam, which tips until the support stands at the average. In the second chart a dot follows a curve: the average squared distance between the blocks and the support. The curve is lowest at the same point, and its height there is the variance.",
  initial: { far: 12, share: 10 },
  seconds: 7,
  controls: [
    { slider: "far", label: "Days late for the far parcels", min: 3, max: 20 },
    { slider: "share", label: "Share of far parcels", min: 0, max: 30, text: (v) => `${v}%` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Half of all parcels arrive on time. 20% are 1 day late, 20% are 2 days late, and 10% are 12 days late. How many days late is a parcel on average?",
        min: 0,
        max: 12,
        step: 0.1,
        start: 4,
        truth: 1.8,
        format: (v) => num(v, 1),
        why: "0.2 × 1 + 0.2 × 2 + 0.1 × 12 = 1.8. The beam balances there, and the curve on the right is lowest there.",
      },
      caption: "The support moves until the beam is level. That point is the average.",
    },
    {
      from: 0,
      to: 1,
      params: { far: 20 },
      predict: { question: "The far parcels now take 20 days instead of 12. How far does the balance point move?", options: ["By 8 days", "By 0.8 days", "Not at all"], answer: 1, reveal: "8 more days, for one parcel in ten." },
      caption: "The average moved from 1.8 to 2.6. The lowest point of the curve went from 12 to 34. **Distances are squared, so the variance reacts to far values much more strongly than the average does.**",
    },
    { from: 0, to: 1, params: { share: 0 }, caption: "Without the far parcels the average is 0.7 days, and the lowest point of the curve is 0.7 as well, down from 34. One parcel in ten was behind most of the average and nearly all of the variance." },
  ],
  time: { name: "Position of the support", text: (t, { law }) => `support at ${num(support(law, t), 1)}` },
  world: ({ far, share }) => ({ law: parcels(far, share / 100), hi: Math.max(far, 8) + 1 }),
  panels: ({ law, hi }) => [
    {
      id: "beam",
      label: "A beam with blocks at 0, 1, 2 and the far number of days, resting on a moving support",
      height: 310,
      span: 6,
      draw(p, t) {
        heading(p, "Blocks as high as their probability, on a beam");
        const { ctx, ink } = p;
        const c = support(law, t);
        const x = (v: number) => 24 + ((v + 0.5) / (hi + 0.5)) * (p.w - 40);
        const y = 0.66 * p.h;
        const reach = Math.max(x(c) - x(-0.5), x(hi) - x(c));
        const most = Math.asin(Math.min((0.22 * p.h) / reach, 0.4));
        const block = Math.min(26, x(1) - x(0) - 2);
        ctx.fillStyle = ink.ink3;
        ctx.textAlign = "center";
        for (let v = 0; v <= hi; v += hi > 14 ? 4 : 2) ctx.fillText(int(v), x(v), p.h - 8);
        ctx.fillText("days late", x(hi) - 28, p.h - 24);
        ctx.fillStyle = ink.random;
        ctx.beginPath();
        ctx.moveTo(x(c), y + 3);
        ctx.lineTo(x(c) - 15, y + 32);
        ctx.lineTo(x(c) + 15, y + 32);
        ctx.fill();
        ctx.save();
        ctx.translate(x(c), y);
        ctx.rotate(most * Math.tanh(0.9 * (law.mean - c)));
        ctx.fillStyle = ink.ink2;
        ctx.fillRect(x(-0.5) - x(c), -2.5, x(hi) - x(-0.5), 5);
        law.values.forEach((v, i) => {
          if (law.chance[i] <= 0) return;
          const h = 0.8 * p.h * law.chance[i];
          ctx.fillStyle = ink.drift;
          ctx.fillRect(x(v) - x(c) - block / 2, -3 - h, block, h);
          ctx.fillStyle = ink.ink2;
          ctx.fillText(pct(law.chance[i], 0), x(v) - x(c), -9 - h);
        });
        ctx.restore();
        ctx.textAlign = "left";
      },
    },
    chart({
      id: "squares",
      label: "Average squared distance from the support, against the position of the support",
      height: 310,
      span: 6,
      x: { min: -0.5, max: hi, label: "Position of the support, days" },
      y: { min: 0, max: law.variance + 30, label: "Average squared distance", format: int },
      draw: (p, t, ink) => {
        const distance = (c: number) => law.variance + (law.mean - c) ** 2;
        const c = support(law, t);
        p.curve(distance, { color: ink.theory, width: 2.5 });
        p.rule("y", law.variance, { color: ink.theory, width: 1.5 });
        p.line([c, c], [0, distance(c)], { color: ink.random, width: 2 });
      },
      over: (p, t, ink) => {
        const c = support(law, t);
        p.dot(c, law.variance + (law.mean - c) ** 2, ink.random, 6);
        p.note(`variance ${num(law.variance, 1)}`, hi, law.variance, { dx: -4, dy: law.variance < 4 ? -7 : 16, align: "right", color: ink.theory });
      },
    }),
  ],
  readouts: ({ law }, _, t) => {
    const c = support(law, t);
    return [
      { label: "The support stands at", value: num(c, 1), theory: `${num(law.mean, 1)} is the average`, ink: "random" },
      { label: "Average squared distance", value: num(law.variance + (law.mean - c) ** 2, 1), theory: `${num(law.variance, 1)} at the lowest`, ink: "random" },
      { label: "Standard deviation", value: `${num(Math.sqrt(law.variance), 1)} days`, ink: "theory" },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Probability of each number of days" },
    { mark: "line", ink: "random", label: "Support" },
    { mark: "line", ink: "theory", label: "Average squared distance" },
  ],
});

const YEARS = 2000;
const TOP = 14;
const yearAt = (t: number) => Math.min(Math.floor(1 + (YEARS - 1) * t ** 3), YEARS);

/** Bad days of a risk limit, spread evenly or in clusters. */
const goodLimit = scene<{ wild: number; seed: number }, { bad: Uint8Array; storm: Uint8Array; counts: Uint8Array; exact: ReturnType<typeof badDays> }>({
  title: "Same average, very different years",
  description: "A year is drawn as 12 rows of 21 days. A day on which the loss passes the limit lights up in orange. Beside it, bars collect the number of bad days in 2,000 such years. When days are independent the counts stay near 2.5. When bad days come together in a few wild months, shaded in the picture, the average is still 2.5, but many years have none and some have ten or more.",
  initial: { wild: 1, seed: 1 },
  seconds: 12,
  controls: [{ slider: "wild", label: "Chance of a bad day in a wild month", min: 1, max: 20, text: (v) => `${v}%` }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A bank sets a limit that the daily loss should pass with a chance of 1%, and the limit is right. In how many years out of 100 do you still count 5 or more bad days?",
        min: 0,
        max: 50,
        start: 2,
        truth: 11,
        format: int,
        why: "252 days times 1% is 2.5 bad days in an average year, and the standard deviation is 1.6. Five is not rare.",
      },
      caption: "Each lit square is a day on which the loss passed the limit. Every day has the same chance of 1%. The counts spread around 2.5.",
    },
    {
      from: 0,
      to: 1,
      params: { wild: 15 },
      predict: { question: "Now one month in 20 is wild, with a chance of 15% a day. Calm days are safer, so that it is still 1% overall. What happens to the average count?", options: ["It goes up", "It stays at 2.5", "It goes down"], answer: 1, reveal: "The average of a sum does not ask whether the days are linked." },
      caption: "The average stayed and the spread grew from 1.6 to 2.8. Years with 7 or more bad days went **from 1 in 70 to 1 in 10**.",
    },
    { from: 0, to: 1, params: { wild: 20 }, caption: "Now all bad days fall in wild months. In 54% of years there is no such month and no bad day at all, and the limit looks far too careful. The average is still 2.5." },
  ],
  time: { name: "Years seen", text: (t) => count(yearAt(t), "year") },
  world: ({ wild, seed }) => {
    const rng = createRng(seed);
    const exact = badDays(wild / 100);
    const bad = new Uint8Array(YEARS * MONTHS * DAYS);
    const storm = new Uint8Array(YEARS * MONTHS);
    const counts = new Uint8Array(YEARS);
    for (let y = 0, d = 0; y < YEARS; y++)
      for (let m = 0; m < MONTHS; m++) {
        const s = rng.uniform() < exact.wild;
        if (s && wild > 1) storm[y * MONTHS + m] = 1;
        const chance = s ? wild / 100 : exact.calm;
        for (let k = 0; k < DAYS; k++, d++) if (rng.uniform() < chance) counts[y] += bad[d] = 1;
      }
    return { bad, storm, counts, exact };
  },
  panels: ({ bad, storm, counts, exact }) => [
    {
      id: "year",
      label: "One year as 12 rows of 21 days. Bad days are orange and wild months are shaded",
      height: 310,
      span: 6,
      draw(p, t) {
        heading(p, "One year: a row is a month, a square is a day");
        const { ctx, ink } = p;
        const y = yearAt(t) - 1;
        const top = 24;
        const [cw, ch] = [p.w / DAYS, (p.h - top) / MONTHS];
        for (let m = 0; m < MONTHS; m++) {
          if (storm[y * MONTHS + m]) {
            ctx.globalAlpha = 0.22;
            ctx.fillStyle = ink.random;
            ctx.fillRect(0, top + m * ch, p.w, ch);
            ctx.globalAlpha = 1;
          }
          for (let d = 0; d < DAYS; d++) {
            const hit = bad[(y * MONTHS + m) * DAYS + d];
            ctx.fillStyle = hit ? ink.random : ink.line;
            const grow = hit ? 1 : 0;
            ctx.fillRect(d * cw + 2 - grow, top + m * ch + 3 - grow, cw - 4 + 2 * grow, ch - 6 + 2 * grow);
          }
        }
      },
    },
    chart({
      id: "counts",
      label: "Share of years with each number of bad days",
      height: 310,
      span: 6,
      x: { min: -0.6, max: TOP + 0.6, ticks: [0, 2, 4, 6, 8, 10, 12, 14], label: "Bad days in a year" },
      y: { min: 0, max: Math.max(0.3, 1.1 * exact.pmf[0]), label: "Share of years", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        const n = yearAt(t);
        const share = new Float64Array(TOP + 1);
        for (let i = 0; i < n; i++) if (counts[i] <= TOP) share[counts[i]] += 1 / n;
        p.bars(share.map((_, k) => k - 0.4), 0.8, share, ink.random, { alpha: 0.6 });
        for (let k = 0; k <= TOP; k++) p.line([k - 0.4, k + 0.4], [exact.pmf[k], exact.pmf[k]], { color: ink.theory, width: 2.5 });
        p.rule("x", exact.mean, { color: ink.drift, width: 2 });
      },
      over: (p, _, ink) => p.note("average 2.52", exact.mean, p.ys.max, { dx: 7, dy: 14, color: ink.drift }),
    }),
  ],
  readouts: ({ counts, exact }, _, t) => {
    const n = yearAt(t);
    let [sum, square, many] = [0, 0, 0];
    for (let i = 0; i < n; i++) {
      sum += counts[i];
      square += counts[i] ** 2;
      if (counts[i] >= 5) many++;
    }
    return [
      { label: "Average count", value: num(sum / n, 2), theory: num(exact.mean, 2), ink: "drift" },
      { label: "Standard deviation", value: num(Math.sqrt(square / n - (sum / n) ** 2), 2), theory: num(exact.sd, 2), ink: "random" },
      { label: "Years with 5 or more", value: pct(many / n, 0), theory: pct(exact.atLeast(5), 0), ink: "random" },
    ];
  },
  legend: [
    { mark: "bar", ink: "random", label: "Bad days" },
    { mark: "line", ink: "theory", label: "Exact share of years" },
    { mark: "dash", ink: "drift", label: "Average" },
  ],
});

export const scenes = { "own-name": ownName, "balance-point": balance, "good-limit": goodLimit };
