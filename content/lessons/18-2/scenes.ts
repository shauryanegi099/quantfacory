import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { mean as average, std } from "@/lib/quant/stats";
import { bestRatio, CASH, CROPS, cropMix, dot, frontierMix, frontierNoShort, FUNDS, links, MEAN, randomMixes, ratio, safest, safestNoShort, TABLE, tangency, toTable, VOL, volatility } from "./maths";

const SEASONS = 24;
const MANY = 1000;
const per = (v: number) => num(v, 1);

/** Two crops whose results pull against each other. Time is the share of the beds with tomatoes. */
const crops = scene<{ link: number; rent: boolean; seed: number }, { tomato: Float64Array; cabbage: Float64Array }>({
  title: "Two crops, one mix",
  description:
    "On the left, a chart with the spread of a mix across and its average result upwards. A point starts at cabbage alone, with a spread of 3 and an average of 6. As more beds get tomatoes, the point first moves to the left, to a spread below 2, although tomatoes are the wilder crop. Then it bends round and climbs to tomatoes alone, with a spread of 6 and an average of 9. On the right, twenty-four seasons of tomatoes and cabbage swing in opposite directions, and the line of the mix is almost flat when two beds in seven have tomatoes. In the last step a straight line from the sure rent passes through the point. It is steepest when a third of the beds has tomatoes.",
  initial: { link: -0.5, rent: false, seed: 11 },
  seconds: 9,
  controls: [
    { slider: "link", label: "Correlation of the two crops", min: -1, max: 1, step: 0.1, text: (v) => num(v, 1) },
    { toggle: "rent", label: "Beds can be let for a sure 3" },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 2 / 7,
      guess: {
        question: "A bed of tomatoes brings 9 on average, with a standard deviation of 6. A bed of cabbage brings 6, with 3. A sunny summer is good for tomatoes and bad for cabbage: the correlation is −0.5. A grower plants two beds in seven with tomatoes and the rest with cabbage. What is the standard deviation of the result per bed?",
        min: 0,
        max: 6,
        step: 0.1,
        start: 3.9,
        truth: 2,
        format: per,
        why: "The average of the two spreads would be 3.9. But a bad summer for one crop is often a good one for the other, so much of the swing cancels.",
      },
      caption: "The point moves to the **left**: the mix brings more than cabbage alone and swings less. On the right, the thick line gets flatter while the two crops go on swinging.",
    },
    { from: 2 / 7, to: 1, caption: "Beyond two beds in seven the tomatoes take over, and the point turns to the right. Every point on the lower part of the bend has a better one straight above it. Only the upper part is worth a thought." },
    {
      from: 0,
      to: 1,
      params: { link: 1 },
      predict: { question: "Now suppose that both crops like the same weather, with a correlation of 1. What does the path of the point look like?", options: ["The same bend", "A straight line between the two crops", "A bend to the right"], answer: 1, reveal: "With a correlation of 1 nothing cancels. The spread of the mix is then the average of the two spreads." },
      caption: "The bend is gone. All of the gain from mixing came from the fact that the two crops do not move together.",
    },
    { from: 0, to: 1, params: { rent: true }, caption: "A bed can also be let for a sure 3. The line joins the rent to the mix, and its slope is what the mix earns **above the rent for each unit of spread**. It is steepest at one bed in three. Beyond that it falls again." },
  ],
  time: { name: "Beds with tomatoes", text: (t) => pct(t, 0) },
  world: ({ link, seed }) => {
    const rng = createRng(seed);
    const tomato = new Float64Array(MANY);
    const cabbage = new Float64Array(MANY);
    for (let i = 0; i < MANY; i++) {
      const [z, y] = [rng.normal(), rng.normal()];
      tomato[i] = CROPS.mean[0] + CROPS.sd[0] * z;
      cabbage[i] = CROPS.mean[1] + CROPS.sd[1] * (link * z + Math.sqrt(1 - link * link) * y);
    }
    return { tomato, cabbage };
  },
  panels: ({ tomato, cabbage }, { link, rent }) => {
    const season = range(1, SEASONS, SEASONS - 1);
    const steep = (x: number) => (cropMix(x, link).mean - CROPS.rent) / Math.max(cropMix(x, link).sd, 0.05);
    return [
      chart({
        id: "plane",
        label: "Average result and spread of every mix so far",
        height: 340,
        span: 6,
        x: { min: 0, max: 7, label: "Standard deviation per bed" },
        y: { min: 0, max: 11, label: "Average result per bed" },
        draw: (p, t, ink) => {
          const shares = range(0, 1, 100);
          const points = Array.from(shares, (x) => cropMix(x, link));
          if (rent) {
            let best = 0;
            for (const x of shares) if (x <= t + 1e-9 && steep(x) > steep(best)) best = x;
            p.line([0, 7], [CROPS.rent, CROPS.rent + 7 * steep(best)], { color: ink.theory, width: 1.5, dash: [6, 4] });
            p.line([0, 7], [CROPS.rent, CROPS.rent + 7 * steep(t)], { color: ink.drift, width: 2.25 });
          }
          p.line(points.map((q) => q.sd), points.map((q) => q.mean), { color: ink.theory, width: 3, count: Math.round(t * 100) + 1 });
        },
        over: (p, t, ink) => {
          const q = cropMix(t, link);
          p.dot(CROPS.sd[0], CROPS.mean[0], ink.ink3, 5);
          p.dot(CROPS.sd[1], CROPS.mean[1], ink.ink3, 5);
          p.note("tomatoes", CROPS.sd[0], CROPS.mean[0], { dy: -11, align: "center", color: ink.ink2 });
          p.note("cabbage", CROPS.sd[1], CROPS.mean[1], { dx: 9, dy: 14, color: ink.ink2 });
          if (rent) {
            p.dot(0, CROPS.rent, ink.drift, 5);
            p.note("rent", 0, CROPS.rent, { dx: 9, dy: 14, color: ink.drift });
          }
          p.dot(q.sd, q.mean, ink.theory, 6.5);
        },
      }),
      chart({
        id: "seasons",
        label: "Results per bed in 24 made-up seasons",
        height: 340,
        span: 6,
        x: { min: 1, max: SEASONS, ticks: [1, 6, 12, 18, 24], label: "Season" },
        y: { min: -10, max: 26, label: "Result per bed" },
        draw: (p, t, ink) => {
          p.line(season, tomato, { color: ink.ink3, width: 1.25, count: SEASONS });
          p.line(season, cabbage, { color: ink.ink3, width: 1.25, dash: [4, 3], count: SEASONS });
          p.rule("y", cropMix(t, link).mean, { color: ink.drift });
          p.line(season, season.map((_, i) => t * tomato[i] + (1 - t) * cabbage[i]), { color: ink.random, width: 3 });
        },
      }),
    ];
  },
  readouts: ({ tomato, cabbage }, { link, rent }, t) => {
    const q = cropMix(t, link);
    const mix = tomato.map((v, i) => t * v + (1 - t) * cabbage[i]);
    return [
      { label: `Average, ${num(MANY, 0)} seasons`, value: num(average(mix), 2), theory: num(q.mean, 2), ink: "drift" },
      { label: "Spread, same seasons", value: num(std(mix), 2), theory: num(q.sd, 2), ink: "random" },
      ...(rent ? [{ label: "Above the rent, per unit of spread", value: num((q.mean - CROPS.rent) / Math.max(q.sd, 0.05), 2), ink: "theory" as const }] : []),
    ];
  },
  legend: ({ rent }) => [
    { mark: "line", ink: "theory", label: "All mixes, exact" },
    { mark: "line", ink: "random", label: "The mix, season by season" },
    { mark: "line", ink: "ink3", label: "Tomatoes" },
    { mark: "dash", ink: "ink3", label: "Cabbage" },
    { mark: rent ? "line" : "dash", ink: "drift", label: rent ? "Rent with this mix" : "Average of the mix" },
  ],
});

const DOTS = 500;
interface Frontier {
  dots: { sd: number; mean: number }[];
  edge: { sd: number; mean: number }[];
  /** the edge and its weights from the safest mix upwards, ending at the tangency portfolio if there is one */
  walk: { sd: number; mean: number; w: number[] }[];
  mean: number[];
  vol: number[];
}
const walking = (t: number) => ease(phase(t, 0.45, 1));

/** The frontier of four funds, and the line from cash. */
const frontier = scene<{ property: number; propertyVol: number; link: number; cash: number; noShort: boolean }, Frontier>({
  title: "The line that touches the frontier",
  description:
    "On the left, a chart with volatility across and average return upwards. Hundreds of random mixes of four made-up funds appear as dots and fill a shape with a curved edge on the left. The edge, a sideways bowl, is drawn. Then a point walks up the edge from the mix with the lowest risk, and a straight line from cash runs through it. The line turns upwards until it touches the edge at a single point. On the right, bars show the weights of the walking point. Sliders move the property fund, and the whole picture follows. A change of one point in its average return moves the edge only a little and the weights a lot.",
  initial: { property: 6.5, propertyVol: 14, link: 0.8, cash: CASH, noShort: false },
  seconds: 9,
  controls: [
    { slider: "property", label: "Property: average return", min: 3, max: 10, step: 0.5, text: (v) => `${num(v, 1)}%` },
    { slider: "propertyVol", label: "Property: volatility", min: 8, max: 22, step: 1, text: (v) => `${num(v, 0)}%` },
    { slider: "link", label: "Correlation of shares and property", min: -0.2, max: 0.9, step: 0.05, text: (v) => num(v, 2) },
    { slider: "cash", label: "Interest on cash", min: 0, max: 5, step: 0.5, text: (v) => `${num(v, 1)}%` },
    { toggle: "noShort", label: "No short positions" },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "Four made-up funds. Cash brings 2%. Alone, the best of the four earns 0.32 above cash for each unit of volatility. You may mix them in any way. How much can the best mix earn per unit of volatility?",
        min: 0.1,
        max: 1,
        step: 0.01,
        start: 0.32,
        truth: 0.4,
        format: (v) => num(v, 2),
        why: "Bonds, metals and shares hardly move together, so mixing removes risk and keeps the average. No mix can do better than 0.40.",
      },
      caption: "The dots are random mixes, and none lies beyond the curved edge. The line from cash turns until it **touches** the edge. That one mix has the best ratio of all, and more than half of it is bonds.",
    },
    {
      from: 0.45,
      to: 1,
      params: { property: 7.5 },
      predict: { question: "Property had 14% of the best mix. Now you believe that it earns 7.5% and not 6.5%. What does its weight become?", options: ["About 16%", "About 20%", "About 38%"], answer: 2, reveal: "Shares and property move almost together. The computer treats them as rivals for one place, and one point decides who gets it." },
      caption: "**One point of opinion** takes shares from 19% to 2% and property from 14% to 38%. The edge of the picture has hardly moved.",
    },
    { from: 0.45, to: 1, params: { property: 5.5 }, caption: "One point less than at the start, and the best mix is *short* property, −10%. If it were really 6.5%, this mix would still earn 0.384 per unit of volatility against 0.403. The weights jump, and the quality falls by only 5%." },
    { from: 0.45, to: 1, params: { property: 5.5, noShort: true }, caption: "The same opinion without short positions. Property stops at zero. The edge now ends at the fund with the highest average and lies a little further to the right, because the rule can only take mixes away." },
    { from: 0.45, to: 1, params: { cash: 4.5 }, caption: "Cash at 4.5%, more than the 3.8% that the safest mix earns. The line gets steeper for as long as the point climbs and **never touches**. There is no best mix without cash." },
  ],
  time: { name: "Construction", text: (t) => (t < 0.35 ? "random mixes" : t < 0.46 ? "their edge" : t < 0.995 ? "the line turns" : "the end of the walk") },
  world: ({ property, propertyVol, link, cash, noShort }) => {
    const mean = [MEAN[0], MEAN[1], property, MEAN[3]];
    const vol = [VOL[0], VOL[1], propertyVol, VOL[3]];
    const table = toTable(vol, links(link));
    const place = (w: number[]) => ({ sd: volatility(w, table), mean: dot(w, mean), w });
    const best = tangency(mean, table, cash, noShort);
    const low = place(noShort ? safestNoShort(table) : safest(table));
    const [bottom, top] = noShort ? [Math.min(...mean), Math.max(...mean)] : [-2, 14];
    const on = (m: number) => (noShort ? frontierNoShort(m, mean, table) : frontierMix(m, mean, table));
    const edge = Array.from(range(bottom, top, 70), (m) => on(m))
      .filter((w): w is number[] => w !== null)
      .map(place);
    const end = best ? dot(best, mean) : noShort ? top : low.mean + 3.5;
    const walk = Array.from(range(low.mean, Math.max(end, low.mean + 1e-6), 60), (m, i) => (i === 0 ? low : i === 60 && best ? place(best) : place(on(m) ?? low.w)));
    return { dots: randomMixes(DOTS, 4, noShort, 9).map(place), edge, walk, mean, vol };
  },
  panels: ({ dots, edge, walk, mean, vol }, { cash }) => [
    chart({
      id: "plane",
      label: "Volatility and average return of random mixes, with their edge and the line from cash",
      height: 350,
      span: 7,
      x: { min: 0, max: 24, label: "Volatility a year", format: (v) => `${num(v, 0)}%` },
      y: { min: 0, max: 11, label: "Average return a year", format: (v) => `${num(v, 0)}%` },
      draw: (p, t, ink) => {
        const shown = Math.round(phase(t, 0, 0.35) * dots.length);
        p.p.ctx.save();
        p.p.ctx.globalAlpha = 0.4;
        p.p.ctx.fillStyle = ink.random;
        for (let i = 0; i < shown; i++) {
          p.p.ctx.beginPath();
          p.p.ctx.arc(p.x(dots[i].sd), p.y(dots[i].mean), 2, 0, 7);
          p.p.ctx.fill();
        }
        p.p.ctx.restore();
        if (t > 0.35) p.line(edge.map((q) => q.sd), edge.map((q) => q.mean), { color: ink.theory, width: 3, count: Math.max(2, Math.round(phase(t, 0.35, 0.45) * edge.length)) });
        if (t > 0.45) {
          const q = walk[Math.round(walking(t) * 60)];
          const slope = (q.mean - cash) / q.sd;
          p.line([0, 24], [cash, cash + 24 * slope], { color: ink.drift, width: 2.5 });
        }
      },
      over: (p, t, ink) => {
        FUNDS.forEach((_, i) => p.dot(vol[i], mean[i], ink.ink3, 4.5));
        p.note("bonds", vol[1], mean[1], { dx: -4, dy: 17, color: ink.ink2 });
        p.note("metals", vol[3], mean[3], { dy: 17, align: "center", color: ink.ink2 });
        p.note("shares", vol[0], mean[0], { dx: 9, dy: mean[2] > mean[0] ? 13 : -6, color: ink.ink2 });
        p.note("property", vol[2], mean[2], { dx: mean[2] > mean[0] ? 0 : 9, dy: mean[2] > mean[0] ? -10 : 13, align: mean[2] > mean[0] ? "center" : "left", color: ink.ink2 });
        p.dot(0, cash, ink.drift, 5);
        p.note("cash", 0, cash, { dx: 9, dy: 15, color: ink.drift });
        if (t > 0.45) {
          const q = walk[Math.round(walking(t) * 60)];
          p.dot(q.sd, q.mean, ink.theory, 6.5);
        }
      },
    }),
    chart({
      id: "weights",
      label: "Weights of the mix at the walking point",
      height: 350,
      span: 5,
      x: { min: 0, max: 4, ticks: [0.5, 1.5, 2.5, 3.5], format: (v) => ["Shares", "Bonds", "Prop.", "Metals"][Math.floor(v)] },
      y: { min: -0.5, max: 1.1, label: "Weight in the mix", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
        if (t <= 0.45) return;
        const { w } = walk[Math.round(walking(t) * 60)];
        p.bars([0.15, 1.15, 2.15, 3.15], 0.7, w.map((v) => Math.max(-0.5, Math.min(1.1, v))), ink.theory, { alpha: 0.85 });
      },
      over: (p, t, ink) => {
        if (t <= 0.45) {
          p.note("no mix yet", 2, 0.5, { align: "center", color: ink.ink3 });
          return;
        }
        const { w } = walk[Math.round(walking(t) * 60)];
        w.forEach((v, i) => p.note(pct(v, 0), i + 0.5, Math.max(-0.5, Math.min(1.1, v)), { dy: v < 0 ? 15 : -7, align: "center" }));
      },
    }),
  ],
  readouts: ({ walk, mean, vol }, { cash, link }, t) => {
    const table = toTable(vol, links(link));
    const q = walk[Math.round(walking(t) * 60)];
    const alone = Math.max(...mean.map((m, i) => (m - cash) / vol[i]));
    return [
      { label: "Above cash per unit of volatility", value: t > 0.45 ? num((q.mean - cash) / q.sd, 3) : "not yet", ink: "drift" },
      { label: "Any mix with cash, at most", value: num(bestRatio(mean, table, cash), 3), ink: "theory" },
      { label: "Best single fund", value: num(alone, 3) },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "Random mixes" },
    { mark: "line", ink: "theory", label: "Lowest risk for each average" },
    { mark: "line", ink: "drift", label: "Cash with the mix" },
    { mark: "dot", ink: "ink3", label: "Single funds" },
  ],
});

const TANGENT = tangency(MEAN, TABLE, CASH) as number[];
const BEST = bestRatio(MEAN, TABLE, CASH);
const TANGENT_VOL = volatility(TANGENT, TABLE);
/** Volatility that a client with risk aversion g chooses, in percent. */
const chosen = (g: number) => (100 * BEST) / g;

/** Curves of equal worth rise until one touches the line from cash. */
const dose = scene<{ gamma: number }, { sd: number; risky: number; worth: number }>({
  title: "One mix, two clients",
  description:
    "On the left, a straight line shows what cash and the best mix can do together: more volatility, more average return. A curve that opens upwards joins all points that are equally good for one client. It rises until it touches the line at a single point. On the right, bars show what the client then holds: cash and four funds. For the careful client the point lies low and cash is 38% of the money. For the bold one it lies higher, and money is borrowed. The four funds keep the same proportions to each other.",
  initial: { gamma: 10 },
  seconds: 6,
  controls: [{ slider: "gamma", label: "Relative risk aversion", min: 3, max: 20, step: 0.5, text: (v) => num(v, 1) }],
  steps: [
    {
      from: 0,
      to: 1,
      params: { gamma: 4 },
      guess: {
        question: "The best mix of the four funds is 56% bonds. A careful client, with a risk aversion of 10, puts 62% of the money into this mix and keeps the rest in cash. Now a bold client, with a risk aversion of 4. Of what the bold client holds in the four funds, how much should be bonds?",
        min: 0,
        max: 100,
        start: 25,
        truth: 56,
        format: (v) => `${num(v, 0)}%`,
        why: "The same 56%. A client who wants more risk takes more of the best mix. Taking more shares in place of bonds would give less average return for the same risk.",
      },
      caption: "The curve joins points that are equally good for this client. It rises until only one point of the line is left. The bold client borrows 54% and holds **the same mix**, one and a half times.",
    },
    { from: 0, to: 1, params: { gamma: 10 }, caption: "The careful client. The curve is steeper, so it touches the line lower down. 62% of the money is in the mix and 38% in cash. The bars of the four funds have the same proportions as before." },
    {
      from: 0,
      to: 1,
      params: { gamma: 20 },
      predict: { question: "A client with a risk aversion of 20, twice as careful again. How does the amount in the mix change?", options: ["It halves, to 31%", "It falls to a quarter", "It falls to zero"], answer: 0, reveal: "The best amount is a constant divided by the risk aversion." },
      caption: "Half of 62%. Risk aversion decides **how much** of the mix, and never **which** mix.",
    },
  ],
  time: { name: "Worth above cash", text: (t, { worth }) => `${num(t * worth, 2)}%` },
  world: ({ gamma }) => ({ sd: chosen(gamma), risky: chosen(gamma) / TANGENT_VOL, worth: (50 * BEST * BEST) / gamma }),
  panels: ({ sd, risky, worth }, { gamma }) => [
    chart({
      id: "touch",
      label: "Cash and the best mix together, and the points that are equally good for the client",
      height: 340,
      span: 6,
      x: { min: 0, max: 20, label: "Volatility a year", format: (v) => `${num(v, 0)}%` },
      y: { min: 0, max: 11, label: "Average return a year", format: (v) => `${num(v, 0)}%` },
      draw: (p, t, ink) => {
        const equal = (x: number) => CASH + t * worth + (gamma * x * x) / 200;
        const xs = range(0, 20, 80);
        p.band(xs, xs.map((x) => Math.min(equal(x), 30)), xs.map(() => 30), ink.random, 0.12);
        p.line([0, 20], [CASH, CASH + 20 * BEST], { color: ink.theory, width: 2.75 });
        p.curve(equal, { color: ink.random, width: 2.25 });
      },
      over: (p, t, ink) => {
        p.dot(TANGENT_VOL, CASH + BEST * TANGENT_VOL, ink.ink3, 5);
        p.note("the mix alone", TANGENT_VOL, CASH + BEST * TANGENT_VOL, { dx: 8, dy: 16, color: ink.ink2 });
        if (t > 0.97) p.dot(sd, CASH + BEST * sd, ink.theory, 6.5);
      },
    }),
    chart({
      id: "money",
      label: "Where the client's money is",
      height: 340,
      span: 6,
      x: { min: 0, max: 5, ticks: [0.5, 1.5, 2.5, 3.5, 4.5], format: (v) => ["Cash", "Shares", "Bonds", "Prop.", "Metals"][Math.floor(v)] },
      y: { min: -1.2, max: 1.3, label: "Share of the money", format: (v) => pct(v, 0) },
      draw: (p, t, ink) => {
        const grow = ease(phase(t, 0.6, 1));
        p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
        p.bars([0.15], 0.7, [grow * (1 - risky)], ink.drift, { alpha: 0.8 });
        p.bars([1.15, 2.15, 3.15, 4.15], 0.7, TANGENT.map((w) => grow * risky * w), ink.theory, { alpha: 0.85 });
      },
      over: (p, t) => {
        if (t > 0.97) [1 - risky, ...TANGENT.map((w) => risky * w)].forEach((v, i) => p.note(pct(v, 0), i + 0.5, v, { dy: v < 0 ? 15 : -7, align: "center" }));
      },
    }),
  ],
  readouts: ({ sd, risky, worth }, _, t) => [
    { label: "In the best mix", value: t > 0.97 ? pct(risky, 0) : "not yet", ink: "theory" },
    { label: "Volatility chosen", value: t > 0.97 ? `${num(sd, 1)}%` : "not yet" },
    { label: "As good as cash plus", value: `${num(t * worth, 2)}%`, ink: "random" },
  ],
  legend: [
    { mark: "line", ink: "theory", label: "Cash with the best mix" },
    { mark: "line", ink: "random", label: "Equally good for this client" },
    { mark: "band", ink: "random", label: "Better than that" },
    { mark: "bar", ink: "drift", label: "Cash" },
  ],
});

export const scenes = { "two-crops-one-mix": crops, "frontier-and-tangent": frontier, "how-much-of-the-mix": dose };
/** For the facts: what a wrong opinion about property costs. */
export const wrongOpinion = (property: number) => ratio(tangency([MEAN[0], MEAN[1], property, MEAN[3]], TABLE, CASH) as number[], MEAN, TABLE, CASH);
