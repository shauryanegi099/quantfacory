import { chart, ease, phase, range, scene } from "@/lib/engine/scene";
import { int, num, pct } from "@/lib/format";
import { createRng } from "@/lib/quant/rng";
import { aheadOfHalf, CENTURY, extra, GAIN, gardens, growth, HISTORIES, JAR, luck, QUARTERS, RATIO, YEARS } from "./maths";

const FLOOR = 0.3;

/** The same share of the beans goes into the ground every spring. */
const jar = scene<{ share: number; seed: number }, ReturnType<typeof gardens>>({
  title: "The jar and the field",
  description:
    "On the left, a chart with a logarithmic scale over forty years. Thin lines show the bean stocks of many gardeners who all sow the same share of their beans each spring, each with weather of their own. A dashed line shows the average, a thick line the gardener in the middle. The average always climbs. The middle climbs for a small share, stands still for one half, and sinks for a large share. On the right, one gardener's year: the beans are split between jar and field, the field triples or is lost, and both parts go back into the jar.",
  initial: { share: 0.5, seed: 4 },
  seconds: 14,
  controls: [{ slider: "share", label: "Share sown each spring", min: 0, max: 0.95, step: 0.05, text: (v) => pct(v, 0) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 0.25,
      guess: {
        question: "Every gardener starts with 1,000 beans and sows half of the stock each spring. In a good summer a bean in the ground becomes three, in a dry one it is lost. Each has a chance of one half. The average stock grows by 25% a year, to 9,313 after ten years. How many beans does the gardener in the middle have then?",
        min: 0,
        max: 12000,
        step: 100,
        start: 9300,
        truth: 1000,
        format: int,
        why: "A good year doubles the stock and a dry one halves it. With five of each the gardener in the middle is back at 1,000. The average lives on a few gardeners with much sun.",
      },
      caption: "On the right, the years of one gardener, the strong orange line. In good years the stock doubles, in dry ones it halves. **The bet is good, and the share is too large.**",
    },
    {
      from: 0,
      to: 1,
      params: { share: 0.25 },
      caption: "Now a quarter goes into the ground. A good year brings only half as much on top, but a dry one costs only a quarter. The middle climbs to about ten times the start in forty years, although the *average* grows more slowly than before.",
    },
    {
      from: 0,
      to: 1,
      params: { share: 0.75 },
      predict: {
        question: "Three quarters of the beans are sown. The average now grows by 37.5% a year. Where is the middle after forty years?",
        options: ["Far above 1,000", "Near 1,000", "Below a single bean"],
        answer: 2,
        reveal: "One good and one dry year multiply the stock by 2.5 × 0.25 = 0.625. Twenty such pairs leave less than a tenth of a bean.",
      },
      caption: "The average has never grown faster. More than nine in ten gardeners have fewer beans than at the start, and more than half have less than one. **A larger share of a good bet is not a better bet.**",
    },
  ],
  time: { name: "Years", text: (t) => `year ${int(Math.floor(t * YEARS + 1e-9))}` },
  world: ({ share, seed }) => gardens(share, seed),
  panels: ({ stock, middle, good }, { share }) => {
    const years = range(0, YEARS, YEARS);
    const low = (v: ArrayLike<number>) => Float64Array.from(v, (x) => Math.max(x, FLOOR / 10));
    return [
      chart({
        id: "stocks",
        label: "Bean stocks of three hundred gardeners, logarithmic scale",
        height: 340,
        span: 7,
        scrub: true,
        x: { min: 0, max: YEARS, label: "Years" },
        y: { min: FLOOR, max: 1e8, log: true, ticks: [1, 100, 1e4, 1e6, 1e8], format: (v) => (v >= 1e6 ? `${v / 1e6}M` : int(v)), label: "Beans, log scale" },
        margin: { left: 52 },
        draw: (p, t, ink) => {
          const count = Math.floor(t * YEARS + 1e-9) + 1;
          for (let g = 1; g < 110; g++) p.line(years, low(stock[g]), { color: ink.random, width: 1, alpha: 0.18, count });
          p.rule("y", JAR, { color: ink.ink3, width: 1 });
          if (count > 1) p.line([0, count - 1], [JAR, JAR * (1 + share * (GAIN - 1) * 0.5) ** (count - 1)], { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(years, low(stock[0]), { color: ink.random, width: 2.5, count });
          p.line(years, low(middle), { color: ink.drift, width: 3.5, count });
        },
        over: (p, t, ink) => {
          const y = Math.floor(t * YEARS + 1e-9);
          p.dot(y, Math.max(middle[y], FLOOR), ink.drift, 5);
        },
      }),
      chart({
        id: "year",
        label: "One gardener, year by year: the stock in spring counts as one",
        height: 340,
        span: 5,
        x: { min: 0, max: 3, ticks: [0.5, 1.5, 2.5], format: (v) => ["jar", "field", "next spring"][Math.floor(v)], label: "Where the beans are" },
        y: { min: 0, max: 3, ticks: [0, 1, 2, 3], label: "Beans, stock in spring = 1", format: (v) => num(v, 0) },
        margin: { left: 30 },
        draw: (p, t, ink) => {
          const year = Math.min(YEARS - 1, Math.floor(t * YEARS + 1e-9));
          const inside = t >= 1 ? 1 : t * YEARS - year;
          const summer = ease(phase(inside, 0.1, 0.5));
          const autumn = ease(phase(inside, 0.55, 0.85));
          const field = share * (1 + summer * ((good[year] ? 1 + GAIN : 0) - 1));
          p.bars([0.14], 0.72, [1 - share], ink.drift, { alpha: 1 - 0.65 * autumn });
          p.bars([1.14], 0.72, [field], ink.random, { alpha: 1 - 0.65 * autumn });
          p.rule("y", 1, { color: ink.ink3, width: 1 });
          if (autumn > 0) {
            p.bars([2.14], 0.72, [(1 - share) * autumn], ink.drift);
            const { ctx } = p.p;
            ctx.save();
            ctx.fillStyle = ink.random;
            const [a, b] = [p.x(2.14) + 0.5, p.x(2.86) - 0.5];
            const base = p.y((1 - share) * autumn);
            const top = p.y((1 - share) * autumn + field * autumn);
            ctx.fillRect(a, top, b - a, base - top);
            ctx.restore();
          }
        },
        over: (p, t, ink) => {
          const year = Math.min(YEARS - 1, Math.floor(t * YEARS + 1e-9));
          const inside = t >= 1 ? 1 : t * YEARS - year;
          if (inside > 0.1) p.note(good[year] ? "good summer" : "dry summer", 1.5, 2.85, { align: "center", color: good[year] ? ink.random : ink.ink2 });
        },
      }),
    ];
  },
  readouts: ({ stock, middle }, { share }, t) => {
    const y = Math.floor(t * YEARS + 1e-9);
    const beans = (v: number) => (v < 0.5 ? "less than one bean" : int(v));
    return [
      { label: "The middle gardener", value: beans(middle[y]), ink: "drift" },
      { label: "Exact average", value: int(JAR * (1 + share * (GAIN - 1) * 0.5) ** y), ink: "theory" },
      { label: "Gardeners below 1,000", value: pct(stock.filter((s) => s[y] < JAR * (1 - 1e-9)).length / stock.length, 0), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Single gardeners (right: beans in the field)" },
    { mark: "line", ink: "drift", label: "The gardener in the middle (right: beans in the jar)" },
    { mark: "dash", ink: "theory", label: "Average stock, exact" },
  ],
});

const LONG = 1000;
const yearAt = (t: number) => Math.max(1, Math.round(LONG ** t));

/** One weather record, and the growth that every share would have had in it. */
const hill = scene<{ seed: number; chance: number }, { good: Float64Array; best: Float64Array }>({
  title: "The hill of growth",
  description:
    "On the left, a smooth hill shows the long-run growth rate for each share of the beans. It is highest at one quarter and crosses zero at one half. A second curve shows the growth that each share would have had in the one weather record so far. In the first years it is far from the hill, and after a thousand years it lies on it. On the right, the share that would have been best so far is drawn against the years. It wanders far around one quarter and comes to rest slowly.",
  initial: { seed: 8, chance: 0.5 },
  seconds: 11,
  controls: [{ slider: "chance", label: "Chance of a good summer", min: 0.35, max: 0.8, step: 0.05, text: (v) => pct(v, 0) }, { seed: true }],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "For the beans the best share is a quarter: 6.1% typical growth a year. A careful gardener sows only half as much, an eighth of the beans. Which part of the best growth rate does this gardener keep?",
        min: 0,
        max: 100,
        step: 1,
        start: 50,
        truth: 76,
        format: (v) => `${num(v, 0)}%`,
        why: "The top of the hill is flat. The first eighth brings three quarters of the growth, and the second eighth only the last quarter of it, for twice the swings.",
      },
      caption: "The orange curve is the growth that each share *would have had* in this one weather record. **It settles on the teal hill,** and it takes hundreds of years for that.",
    },
    {
      from: 0,
      to: 0.5,
      caption: "Look at the first thirty years. The orange curve has its top somewhere else, sometimes at the edge. On the right you see where. Anyone who picks the share that was best so far picks mostly luck.",
    },
    {
      from: 0,
      to: 1,
      params: { chance: 0.6 },
      predict: {
        question: "Good summers now come in 60% of the years. What happens to the best share?",
        options: ["It rises from 25% to 30%", "It rises from 25% to 40%", "It stays, because a bean still brings three"],
        answer: 1,
        reveal: "The best share is p − q/2 = 0.6 − 0.2 = 0.4. Ten points more chance make fifteen points more share.",
      },
      caption: "A small change in the chance moves the top a long way. Somebody who believes in 60% when it is 50% sows 40%, and the first hill says what that costs: a third of the growth, with 1.6 times as much at stake.",
    },
  ],
  time: { name: "Years of weather", text: (t) => (yearAt(t) === 1 ? "1 year" : `${int(yearAt(t))} years`) },
  world: ({ seed, chance }) => {
    const rng = createRng(seed);
    const good = new Float64Array(LONG + 1);
    const best = new Float64Array(LONG + 1);
    for (let y = 1; y <= LONG; y++) {
      good[y] = good[y - 1] + (rng.uniform() < chance ? 1 : 0);
      const p = good[y] / y;
      best[y] = Math.min(1, Math.max(0, p - (1 - p) / GAIN));
    }
    return { good, best };
  },
  panels: ({ good, best }, { chance }) => {
    const right = Math.max(0, chance - (1 - chance) / GAIN);
    const spread = 1.96 * (1 + 1 / GAIN) * Math.sqrt(chance * (1 - chance));
    const years = Array.from({ length: LONG }, (_, i) => i + 1);
    return [
      chart({
        id: "hill",
        label: "Growth rate for every share",
        height: 340,
        span: 6,
        x: { min: 0, max: 0.9, ticks: [0, 0.25, 0.5, 0.75], format: (v) => pct(v, 0), label: "Share sown each spring" },
        y: { min: -0.25, max: 0.3, format: (v) => pct(v, 0), label: "Log growth a year" },
        margin: { left: 50 },
        draw: (p, t, ink) => {
          const y = yearAt(t);
          p.rule("y", 0, { color: ink.ink3, dash: [], width: 1 });
          if (t > 0.01) {
            const seen = phase(t, 0.01, 0.12);
            p.curve((f) => growth(f, chance), { color: ink.theory, width: 3, to: undefined, from: 0, alpha: seen });
            p.rule("x", right, { color: ink.theory, width: 1.25, alpha: seen });
          }
          const share = good[y] / y;
          p.curve((f) => growth(f, share), { color: ink.random, width: 2.25 });
        },
        over: (p, t, ink) => {
          const y = yearAt(t);
          const top = growth(Math.min(best[y], 0.9), good[y] / y);
          if (top < 0.3 && best[y] <= 0.9) p.dot(best[y], top, ink.random, 5);
        },
      }),
      chart({
        id: "best",
        label: "The share that would have been best so far",
        height: 340,
        span: 6,
        scrub: true,
        x: { min: 1, max: LONG, log: true, label: "Years of weather, log scale", format: int },
        y: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], format: (v) => pct(v, 0), label: "Best share so far" },
        margin: { left: 48 },
        draw: (p, t, ink) => {
          const y = yearAt(t);
          if (t > 0.01) {
            p.band(years, years.map((n) => Math.max(0, right - spread / Math.sqrt(n))), years.map((n) => Math.min(1, right + spread / Math.sqrt(n))), ink.theory, 0.14);
            p.rule("y", right, { color: ink.theory, width: 1.75 });
          }
          p.line(years, best.subarray(1), { color: ink.random, width: 2.5, count: y });
        },
        over: (p, t, ink) => p.dot(yearAt(t), best[yearAt(t)], ink.random, 5),
      }),
    ];
  },
  readouts: ({ good, best }, { chance }, t) => {
    const y = yearAt(t);
    return [
      { label: "Good summers so far", value: pct(good[y] / y, 1), theory: pct(chance, 0), ink: "random" },
      { label: "Best share so far", value: pct(best[y], 0), theory: pct(Math.max(0, chance - (1 - chance) / GAIN), 0), ink: "random" },
      { label: "Half of the best share keeps", value: pct(growth(Math.max(0.001, chance - (1 - chance) / GAIN) / 2, chance) / growth(Math.max(0.001, chance - (1 - chance) / GAIN), chance), 0), ink: "theory" },
    ];
  },
  legend: [
    { mark: "line", ink: "theory", label: "Long-run growth, exact, and the best share" },
    { mark: "line", ink: "random", label: "Growth in the weather so far" },
    { mark: "band", ink: "theory", label: "Where 95% of the records should lie" },
  ],
});

/** The fastest rule against half of it, on the same luck. */
const race = scene<{ k: number; seed: number }, { paths: Float64Array[]; ahead: Float64Array }>({
  title: "How long is the long run?",
  description:
    "On the left, the wealth of two rules over a hundred years, on a logarithmic scale and measured against cash. Both see the same random market. One holds the share with the fastest growth, the other half of it. The first swings twice as widely. On the right, the share of four hundred histories in which the first rule is ahead of the second. It starts at one half and rises slowly, to about 69% after 25 years and 84% after a hundred.",
  initial: { k: 1, seed: 3 },
  seconds: 12,
  controls: [
    {
      slider: "k",
      label: "Orange rule, as a multiple of the Kelly share",
      min: 0.75,
      max: 2.5,
      step: 0.25,
      text: (v) => num(v, 2),
    },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 0.25,
      guess: {
        question: "A fund earns 6% a year above cash with 15% volatility. One rule holds the share with the fastest growth, the other half of that share. In how many of 100 histories is the fastest rule ahead after 25 years?",
        min: 50,
        max: 100,
        step: 1,
        start: 95,
        truth: 69,
        format: (v) => num(v, 0),
        why: "The fastest rule gains only 2% a year on the other, and the gap between them swings by 20% a year. After 25 years that is half a standard deviation.",
      },
      caption: "Both rules live through the same market. Orange swings twice as widely. After 25 years it is behind in almost one history of three.",
    },
    { from: 0.25, to: 1, caption: "A hundred years, and the fastest rule is ahead in 84% of the histories. For 95% it takes **271 years**. The theorem is true, and it does not say when." },
    {
      from: 0,
      to: 1,
      params: { k: 2 },
      predict: {
        question: "Now the orange rule holds twice the Kelly share. How fast does its typical wealth grow?",
        options: ["Twice as fast", "As fast as cash", "Half as fast"],
        answer: 1,
        reveal: "The average return doubles, the cost of the swings grows by a factor of four, and together they cancel.",
      },
      caption: "Twice the best share has the typical growth of cash and swings of 80% a year. After a hundred years it is ahead of half of Kelly in only 16% of the histories. **Beyond the top you take more risk and get less growth.**",
    },
  ],
  time: { name: "Years", text: (t) => `${int(t * CENTURY)} years` },
  world: ({ k, seed }) => {
    const paths = luck(seed);
    const slope = k - 0.5;
    const gap = extra(k) - extra(0.5);
    const ahead = Float64Array.from({ length: QUARTERS + 1 }, (_, i) => {
      if (!i) return 0.5;
      const time = (i * CENTURY) / QUARTERS;
      return paths.filter((b) => gap * time + slope * RATIO * b[i] > 0).length / HISTORIES;
    });
    return { paths, ahead };
  },
  panels: ({ paths, ahead }, { k }) => {
    const years = range(0, CENTURY, QUARTERS);
    const wealth = (path: Float64Array, m: number) => years.map((y, i) => Math.exp(extra(m) * y + m * RATIO * path[i]));
    const [fast, half] = [wealth(paths[0], k), wealth(paths[0], 0.5)];
    return [
      chart({
        id: "wealth",
        label: "Wealth of the two rules in one history, against cash",
        height: 340,
        span: 6,
        scrub: true,
        x: { min: 0, max: CENTURY, label: "Years" },
        y: { min: 0.01, max: 1e5, log: true, ticks: [0.01, 1, 100, 1e4], format: (v) => (v < 1 ? num(v, 2) : int(v)), label: "Wealth against cash, log scale" },
        margin: { left: 50 },
        reveal: true,
        still: (p, ink) => {
          p.rule("y", 1, { color: ink.ink3, width: 1.25 });
          p.curve((y) => Math.exp(extra(k) * y), { color: ink.random, width: 1.5, dash: [6, 4] });
          p.curve((y) => Math.exp(extra(0.5) * y), { color: ink.drift, width: 1.5, dash: [6, 4] });
          p.line(years, half, { color: ink.drift, width: 2.25 });
          p.line(years, fast, { color: ink.random, width: 2.25 });
        },
      }),
      chart({
        id: "ahead",
        label: "Share of 400 histories in which the orange rule is ahead",
        height: 340,
        span: 6,
        scrub: true,
        x: { min: 0, max: CENTURY, label: "Years" },
        y: { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], format: (v) => pct(v, 0), label: "Orange ahead of blue" },
        margin: { left: 48 },
        reveal: true,
        still: (p, ink) => {
          p.rule("y", 0.5, { color: ink.ink3, width: 1 });
          p.curve((y) => (y > 0 ? aheadOfHalf(k, y) : 0.5), { color: ink.theory, width: 2.25 });
          p.line(years.subarray(1), ahead.subarray(1), { color: ink.random, width: 1.75 });
        },
        over: (p, t, ink) => {
          const i = Math.max(1, Math.round(t * QUARTERS));
          p.dot(t * CENTURY, t > 0 ? ahead[i] : 0.5, ink.random, 5);
        },
      }),
    ];
  },
  readouts: ({ paths, ahead }, { k }, t) => {
    const i = Math.round(t * QUARTERS);
    const time = t * CENTURY;
    const worst = (m: number) => {
      let low = 1;
      for (let j = 1; j <= i; j++) low = Math.min(low, Math.exp((extra(m) * j * CENTURY) / QUARTERS + m * RATIO * paths[0][j]));
      return low;
    };
    return [
      { label: "Orange ahead of blue", value: pct(ahead[i], 0), theory: pct(time > 0 ? aheadOfHalf(k, time) : 0.5, 0), ink: "random" },
      { label: "Orange, lowest so far", value: num(worst(k), 2), ink: "random" },
      { label: "Blue, lowest so far", value: num(worst(0.5), 2), ink: "drift" },
    ];
  },
  legend: [
    { mark: "line", ink: "random", label: "Orange rule (dashed: its middle)" },
    { mark: "line", ink: "drift", label: "Half of the Kelly share (dashed: its middle)" },
    { mark: "line", ink: "theory", label: "Exact chance to be ahead" },
  ],
});

export const scenes = { "jar-and-field": jar, "hill-of-growth": hill, "how-long-is-the-long-run": race };
