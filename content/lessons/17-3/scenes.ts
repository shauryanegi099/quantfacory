import type { Painter } from "@/lib/engine/draw";
import { chart, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { BOAT, BOATS, boatPrices, boatSplit, DAYS, DEBT, density, FIRM, firmPath, perYear, split, touched, VOL, YEARS } from "./maths";

/** A boat on the water. The hull is filled up to the loan in one colour and above it in the other. */
function drawBoat(p: Painter, value: number, loan: number) {
  const { ctx, ink, w, h } = p;
  const size = Math.sqrt(value / BOAT);
  const s = Math.min(w * 0.4, h * 0.42) * Math.min(size, 1.45);
  const cx = w / 2;
  const deck = h * 0.5;
  const hull = s * 0.55;
  const share = Math.min(loan / value, 1);
  ctx.save();
  ctx.font = `500 12px ${ink.font}`;
  ctx.fillStyle = ink.ink2;
  ctx.fillText("One boat after a year", 2, 13);
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(cx - s, deck);
    ctx.lineTo(cx + s, deck);
    ctx.quadraticCurveTo(cx + s * 0.72, deck + hull, cx + s * 0.45, deck + hull);
    ctx.lineTo(cx - s * 0.6, deck + hull);
    ctx.quadraticCurveTo(cx - s * 0.9, deck + hull * 0.6, cx - s, deck);
    ctx.closePath();
  };
  ctx.save();
  path();
  ctx.clip();
  ctx.fillStyle = ink.drift;
  ctx.fillRect(cx - s, deck + hull * (1 - share), 2 * s, hull * share);
  ctx.fillStyle = ink.random;
  ctx.fillRect(cx - s, deck, 2 * s, hull * (1 - share));
  ctx.restore();
  ctx.strokeStyle = ink.ink2;
  ctx.lineWidth = 2;
  path();
  ctx.stroke();
  // cabin and mast
  ctx.strokeRect(cx - s * 0.35, deck - s * 0.34, s * 0.55, s * 0.34);
  ctx.beginPath();
  ctx.moveTo(cx + s * 0.38, deck);
  ctx.lineTo(cx + s * 0.38, deck - s * 0.85);
  ctx.stroke();
  // water
  ctx.strokeStyle = ink.theory;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  const sea = h * 0.5 + Math.min(w * 0.4, h * 0.42) * 0.36;
  for (let x = 4; x <= w - 4; x += 4) ctx.lineTo(x, sea + 3 * Math.sin(x / 11));
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.textAlign = "center";
  ctx.font = `600 13px ${ink.font}`;
  ctx.fillStyle = ink.ink;
  ctx.fillText(`worth ${num(value, 1)}`, cx, h - 24);
  ctx.fillStyle = ink.random;
  ctx.fillText(value > loan ? `yours: ${num(value - loan, 1)}` : "you hand over the keys", cx, h - 6);
  ctx.restore();
}

const boat = scene<{ loan: number; vol: number; seed: number }, { prices: Float64Array; own: Float64Array; lent: Float64Array }>({
  title: "Who gets the boat?",
  description:
    "A boat is bought for 50 thousand with a loan of 40 thousand. On the left, one boat after a year, its hull divided between lender and owner. On the right, each of three hundred possible boats as two dots: what the lender gets and what the owner keeps, against the value of the boat. The lender's line rises and then stays flat at the loan. The owner's line is flat at zero and then rises. More uncertain prices move the average from the lender to the owner.",
  initial: { loan: 40, vol: 0.2, seed: 300 },
  seconds: 10,
  controls: [
    { slider: "loan", label: "Loan, thousands", min: 10, max: 60, step: 1, text: (v) => num(v, 0) },
    { slider: "vol", label: "Uncertainty of the price", min: 0.05, max: 0.6, step: 0.01, text: (v) => pct(v, 0) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.5,
      guess: {
        question: "You buy a boat for 50,000, with 10,000 of your own and a loan of 40,000. A year later the boat has lost 10% of its value. How much of your own money is gone?",
        min: 0,
        max: 100,
        step: 1,
        start: 10,
        truth: 50,
        format: (v) => `${num(v, 0)}%`,
        why: "The boat is worth 45,000 and the loan is still 40,000. You have 5,000 left of your 10,000. The debt makes your share move five times as much as the boat.",
      },
      caption: "If the boat is worth less than the loan, you hand over the keys and owe nothing more. So the lender gets the **smaller** of loan and boat. You get the rest, and never less than zero.",
    },
    { from: 0.5, to: 1, caption: "Your line on the right has a corner at 40. It is the payoff of a **call** on the boat, with the loan as the strike. The lender holds the boat and has given this call to you." },
    {
      from: 0,
      to: 1,
      params: { vol: 0.4 },
      predict: {
        question: "Now boat prices become twice as uncertain. On average a boat is worth as much as before. Who gains?",
        options: ["The owner", "The lender", "Nobody, the average is the same"],
        answer: 0,
        reveal: "Good boats bring the owner more, and bad ones cannot cost more than everything. The lender carries the bad ones.",
      },
      caption: "The average of both together stays at 50. But the owner's part grows from 10.6 to 13.2, and the lender's shrinks from 39.4 to 36.8. **Uncertainty moves value from lenders to owners.**",
    },
  ],
  time: { name: "Boats", text: (t) => (t * BOATS < 1.5 ? "1 boat" : `${int(Math.round(t * BOATS))} boats`) },
  world: ({ loan, vol, seed }) => {
    const prices = boatPrices(vol, seed);
    const own = new Float64Array(BOATS + 1);
    const lent = new Float64Array(BOATS + 1);
    for (let i = 0; i < BOATS; i++) {
      own[i + 1] = own[i] + Math.max(prices[i] - loan, 0);
      lent[i + 1] = lent[i] + Math.min(prices[i], loan);
    }
    return { prices, own, lent };
  },
  panels: ({ prices }, { loan }) => {
    const count = (t: number) => Math.max(1, Math.round(t * BOATS));
    return [
      { id: "boat", label: "One boat, divided between lender and owner", height: 330, span: 4, draw: (p, t) => drawBoat(p, prices[count(t) - 1], loan) },
      chart({
        id: "payoffs",
        label: "What lender and owner get, against the value of the boat",
        height: 330,
        span: 8,
        x: { min: 0, max: 120, label: "Value of the boat after a year, thousands" },
        y: { min: -3, max: 80, ticks: [0, 20, 40, 60, 80], label: "Who gets how much, thousands" },
        draw: (p, t, ink) => {
          p.line([0, loan, 120], [0, loan, loan], { color: ink.drift, width: 1.5, alpha: 0.6 });
          p.line([0, loan, 120], [0, 0, 120 - loan], { color: ink.random, width: 1.5, alpha: 0.6 });
          p.rule("x", loan, { color: ink.ink3, width: 1 });
          const { ctx } = p.p;
          ctx.save();
          ctx.globalAlpha = 0.45;
          const n = count(t);
          for (let i = 0; i < n; i++) {
            const v = prices[i];
            for (const [y, c] of [[Math.min(v, loan), ink.drift], [Math.max(v - loan, 0), ink.random]] as const) {
              ctx.fillStyle = c;
              ctx.beginPath();
              ctx.arc(p.x(v), p.y(y), 3, 0, 7);
              ctx.fill();
            }
          }
          ctx.restore();
        },
        over: (p, t, ink) => {
          const v = prices[count(t) - 1];
          if (v < 120) {
            p.dot(v, Math.min(v, loan), ink.drift, 6);
            p.dot(v, Math.max(v - loan, 0), ink.random, 6);
          }
          p.note("loan", loan, 77, { dx: 5, color: ink.ink2 });
        },
      }),
    ];
  },
  readouts: ({ own, lent }, { loan, vol }, t) => {
    const n = Math.max(1, Math.round(t * BOATS));
    const { equity, debt } = boatSplit(loan, vol);
    return [
      { label: "Owner, average", value: num(own[n] / n, 1), theory: num(equity, 1), ink: "random" },
      { label: "Lender, average", value: num(lent[n] / n, 1), theory: num(debt, 1), ink: "drift" },
      { label: "Both together", value: num((own[n] + lent[n]) / n, 1), theory: num(BOAT, 1) },
    ];
  },
  legend: [
    { mark: "dot", ink: "random", label: "What the owner keeps" },
    { mark: "dot", ink: "drift", label: "What the lender gets" },
  ],
});

/** The firm and its shares, both starting at 100, and the volatility of the shares. */
const shares = scene<{ debt: number; seed: number }, { V: Float64Array; E: Float64Array; vols: Float64Array }>({
  title: "The shares feel it more",
  description:
    "On the left, the value of a firm over three years and the value of its shares, both starting at 100. The shares swing much more widely. On the right, the volatility of the shares against the value of the firm. The curve falls: when the firm loses value, its shares become more restless, although the firm itself does not. A dot moves along the curve as the firm's value changes.",
  initial: { debt: DEBT, seed: 591 },
  seconds: 11,
  controls: [{ slider: "debt", label: "Debt of the firm, due in 5 years", min: 0, max: 90, step: 5, text: (v) => num(v, 0) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.5,
      predict: {
        question: "A firm worth 100 owes 70, due in five years. Its value moves with a volatility of 25% a year. How restless are its shares?",
        options: ["About 25% a year", "About 35% a year", "About 50% a year"],
        answer: 2,
        reveal: "The shares are worth 44. If the firm gains or loses 1, the shares take 0.88 of it. $\\frac{100}{44} \\times 0.88 \\times 25\\% = 50\\%$.",
      },
      caption: "Both lines start at 100. The shares follow the firm, with about twice the swings, because the owners stand behind the lenders in the queue.",
    },
    { from: 0.5, to: 1, caption: "Watch the dot on the right. **When the firm loses value, the volatility of the shares goes up.** Nothing about the business has changed. The debt has become larger compared with the firm." },
    { from: 0, to: 1, params: { debt: 10 }, caption: "With little debt the two lines are nearly the same, and the curve on the right is nearly flat. A volatility that rises when the share price falls can come from debt alone." },
  ],
  time: { name: "Year", text: (t) => `year ${num((t * DAYS) / 252, 1)}` },
  world: ({ debt, seed }) => {
    const V = firmPath(seed);
    const at = (v: number) => (debt ? split(v, debt) : { equity: v, equityVol: VOL });
    const E = V.map((v) => at(v).equity);
    return { V, E: E.map((e) => (100 * e) / E[0]), vols: V.map((v) => at(v).equityVol) };
  },
  panels: ({ V, E, vols }, { debt }) => {
    const years = range(0, DAYS / 252, DAYS);
    let top = 0;
    for (const e of E) top = Math.max(top, e);
    const count = (t: number) => Math.round(t * DAYS) + 1;
    return [
      chart({
        id: "paths",
        label: "The firm and its shares, both starting at 100",
        height: 340,
        span: 7,
        scrub: true,
        x: { min: 0, max: DAYS / 252, label: "Year" },
        y: { min: 0, max: Math.max(200, top * 1.05), label: "Value, start = 100" },
        draw: (p, t, ink) => {
          p.rule("y", 100, { color: ink.ink3, width: 1 });
          p.line(years, E, { color: ink.random, count: count(t) });
          p.line(years, V, { color: ink.drift, count: count(t), width: 2.25 });
        },
      }),
      chart({
        id: "vol",
        label: "Volatility of the shares against the value of the firm",
        height: 340,
        span: 5,
        x: { min: 40, max: 200, label: "Value of the firm" },
        y: { min: 0, max: 1, label: "Volatility a year", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          if (t > 0) p.curve((v) => (debt ? split(v, debt).equityVol : VOL), { color: ink.theory, width: 2.25 });
          p.rule("y", VOL, { color: ink.drift });
        },
        over: (p, t, ink) => {
          const i = count(t) - 1;
          if (t > 0 && V[i] > 40 && V[i] < 200) p.dot(V[i], vols[i], ink.random, 6);
          p.note("the firm", 200, VOL, { dy: 16, align: "right", color: ink.drift });
        },
      }),
    ];
  },
  readouts: ({ V, E, vols }, _, t) => {
    const i = Math.round(t * DAYS);
    return [
      { label: "The firm", value: num(V[i], 0), ink: "drift" },
      { label: "Its shares, start = 100", value: num(E[i], 0), ink: "random" },
      { label: "Volatility of the shares", value: pct(vols[i], 0), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "drift", label: "The firm" },
    { mark: "line", ink: "random", label: "Its shares" },
    { mark: "line", ink: "theory", label: "Volatility of the shares" },
  ],
});

const SHORTEST = 1 / 52;
/** the time to the due date at t. It shrinks slowly near the end */
const left = (t: number) => SHORTEST + (YEARS - SHORTEST) * (1 - t) ** 2;
const due = (T: number) => (T > 1.95 / 12 ? `${num(T, 1)} years` : `${int(Math.round(T * 52))} ${Math.round(T * 52) === 1 ? "week" : "weeks"}`);

/** The chance to fail per year of the loan, as the loan gets shorter. */
const shortLoans = scene<{ touch: boolean; blow: number; vol: number }, { ends: Float64Array; atEnd: Float64Array; onWay: Float64Array }>({
  title: "Shorter and shorter loans",
  description:
    "On the left, the possible values of a firm on the day a loan is due, with the part below the debt shaded. As the loan gets shorter the hill becomes narrow and the shaded part disappears. On the right, the chance of default per year of the loan, against its length. The curve rises to a peak at about one and a half years and then falls to zero for the shortest loans. Checking the firm on every day doubles it, but it still ends at zero. Only sudden blows keep it above zero.",
  initial: { touch: false, blow: 0, vol: VOL },
  seconds: 10,
  controls: [
    { toggle: "touch", label: "Default as soon as the firm touches its debt" },
    { slider: "blow", label: "Sudden end, chance per year", min: 0, max: 0.03, step: 0.005, text: (v) => pct(v, 1) },
    { slider: "vol", label: "Volatility of the firm", min: 0.1, max: 0.4, step: 0.01, text: (v) => pct(v, 0) },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      predict: {
        question: "A firm worth 100 owes 70. If the debt is due in five years, its default chance is about 6% per year of the loan. What is it if the same debt is due in one month?",
        options: ["About 6% a year", "About 1% a year", "Practically zero"],
        answer: 2,
        reveal: "In one month the firm would have to lose 30%. With a volatility of 25% a year that is a move of nearly five standard deviations.",
      },
      caption: "The hill on the left gets narrower, and the debt stays where it is. The shaded part disappears faster than the time does. **In this model a sound firm is never in danger next week.**",
    },
    { from: 0, to: 1, params: { touch: true }, caption: "Now the lenders step in as soon as the firm is worth no more than its debt, on any day. That doubles the chance. But near zero the curve still ends at zero, because a continuous path cannot get to 70 in no time." },
    { from: 0, to: 1, params: { blow: 0.01 }, caption: "Now add a sudden end that comes at a rate of 1% a year, such as a fraud that is found overnight. The curve ends at 1% and no longer at zero. As long as everybody can see what the firm is worth, **only something sudden makes the next week dangerous.**" },
  ],
  time: { name: "Due in", text: (t) => `due in ${due(left(t))}` },
  world: ({ vol, blow }) => {
    const ends = Float64Array.from({ length: 241 }, (_, i) => left(i / 240));
    const alive = (T: number) => Math.exp(-blow * T);
    return {
      ends,
      atEnd: ends.map((T) => perYear(1 - (1 - split(FIRM, DEBT, T, vol).fails) * alive(T), T)),
      onWay: ends.map((T) => perYear(1 - (1 - touched(FIRM, DEBT, T, vol)) * alive(T), T)),
    };
  },
  panels: ({ ends, atEnd, onWay }, { touch, vol }) => {
    let top = 0.1;
    for (const y of touch ? onWay : atEnd) top = Math.max(top, y * 1.1);
    return [
      chart({
        id: "hill",
        label: "Values of the firm on the day the loan is due",
        height: 340,
        span: 6,
        x: { min: 0, max: 220, label: "Value of the firm when the debt is due" },
        y: { min: 0, max: 1.12, ticks: [], label: "How likely, highest point = 1" },
        draw: (p, t, ink) => {
          const T = left(t);
          const peak = FIRM * Math.exp((0.03 - 1.5 * vol * vol) * T);
          const high = density(peak, FIRM, T, vol);
          const bad = range(0.5, DEBT, 200);
          p.area(bad, bad.map((v) => density(v, FIRM, T, vol) / high), ink.random, 0.55);
          p.curve((v) => density(v, FIRM, T, vol) / high, { from: 0.5, color: ink.drift, width: 2.25, points: 600 });
          p.rule("x", DEBT, { color: ink.random });
        },
        over: (p, _, ink) => p.note("debt", DEBT, 1.05, { dx: -5, align: "right", color: ink.random }),
      }),
      chart({
        id: "rate",
        label: "Default chance per year of the loan, against its length",
        height: 340,
        span: 6,
        x: { min: 0, max: YEARS, label: "Years until the debt is due" },
        y: { min: 0, max: top, ticks: (top > 0.15 ? [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3] : [0, 0.02, 0.04, 0.06, 0.08, 0.1, 0.12, 0.14]).filter((v) => v <= top), label: "Default chance per year of the loan", format: (v) => pct(v, 0) },
        draw: (p, t, ink) => {
          const n = Math.floor(t * 240 + 1e-9) + 1;
          p.line(ends, atEnd, { color: ink.theory, count: n, width: touch ? 1.75 : 2.5, dash: touch ? [6, 4] : [] });
          if (touch) p.line(ends, onWay, { color: ink.random, count: n, width: 2.5 });
        },
        over: (p, t, ink) => {
          const i = Math.floor(t * 240 + 1e-9);
          p.dot(ends[i], (touch ? onWay : atEnd)[i], touch ? ink.random : ink.theory, 5.5);
        },
      }),
    ];
  },
  readouts: ({ ends, atEnd, onWay }, { touch }, t) => {
    const i = Math.floor(t * 240 + 1e-9);
    const rate = (touch ? onWay : atEnd)[i];
    return [
      { label: "Debt due in", value: due(ends[i]) },
      { label: "Fails by then", value: pct(1 - Math.exp(-rate * ends[i]), 2), ink: "random" },
      { label: "Per year of the loan", value: pct(rate, 2), ink: touch ? "random" : "theory" },
    ];
  },
  legend: ({ touch }) => [
    { mark: "line", ink: "drift", label: "Values of the firm" },
    { mark: touch ? "dash" : "line", ink: "theory", label: "Default only on the due date" },
    ...(touch ? [{ mark: "line" as const, ink: "random" as const, label: "Default on the way" }] : []),
  ],
});

export const scenes = { "who-gets-the-boat": boat, "shares-feel-it-more": shares, "shorter-loans": shortLoans };
