import { chart, phase, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { BESIDE, bestLevel, byLevel, expected, fly, landing, longer, SECONDS, STRIKE, TICKS, value, type Flight, type Longer, type Rule } from "./maths";

const TIMES = Float64Array.from({ length: TICKS + 1 }, (_, i) => (i * SECONDS) / TICKS);
const LEFT = TIMES.map((s) => SECONDS - s);
const tick = (t: number) => Math.round(t * TICKS);

/** The signature scene: steering under luck, and the total that only the best rule keeps level. */
const drones = scene<{ rule: string; gust: number; k: number; seed: number }, Flight>({
  title: "Aim beside the mark",
  description:
    "On the left thirty drones come down from the top of the picture to the ground, where a mark is painted. They start six metres to the right of it, and gusts push them about. A rule steers each of them back towards the mark, gently at first. They land around a point one metre beside the mark. On the right a curve shows the average bill of fifteen hundred drones: the battery used so far plus the smallest cost that is still possible from where each one is. For the best rule this curve stays level the whole time. For a fixed plan that ignores the gusts it climbs, and the drones land far apart.",
  initial: { rule: "look", gust: 1, k: 1, seed: 39 },
  seconds: 11,
  controls: [
    {
      choice: "rule",
      label: "How the drones are steered",
      options: [
        { value: "look", label: "best rule: look, then push" },
        { value: "plan", label: "best fixed plan" },
        { value: "hit", label: "never miss" },
      ],
    },
    { slider: "gust", label: "Strength of the gusts", min: 0.5, max: 3, step: 0.25, text: (v) => num(v, 2) },
    { slider: "k", label: "Price of the battery", min: 0.25, max: 3, step: 0.25, text: (v) => num(v, 2) },
    { seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "A drone hangs 6 metres beside its mark and lands in 5 seconds. Pushing it at a speed of u metres per second costs u² points of battery each second. Missing the mark by m metres costs m² points. You steer so that the average bill is as small as possible. How far from the mark does it land, on average?",
        min: 0,
        max: 6,
        step: 0.1,
        start: 0,
        truth: 1,
        format: (v) => `${num(v, 1)} m`,
        why: "The last metre costs more battery than it saves. The best rule pushes at the speed (distance)/(seconds left + 1), and so it never closes the gap completely.",
      },
      caption: "Right: battery used so far, plus the best that is still possible. For the best rule this average **stays level** from the first second to the last.",
    },
    {
      from: 0,
      to: 1,
      params: { gust: 3 },
      predict: {
        question: "The gusts become three times as strong. A drone hangs 4 metres beside the mark, with 3 seconds left. What does the best rule do now, compared with before?",
        options: ["It pushes harder", "It pushes just as hard", "It saves battery and pushes less"],
        answer: 1,
        reveal: "The next gust is as likely to help as to hurt. It makes the bill larger, whatever you do, and so it does not change what is best.",
      },
      caption: "The drones are thrown about, and the bill rises from 7.8 to 22. The rule is the same as before: distance divided by (seconds left + 1). This is so because both costs are *squares*.",
    },
    {
      from: 0,
      to: 1,
      params: { rule: "plan" },
      caption: "Weak gusts again, but the speed was fixed before the start. The drones land at 1 metre on average, as before, and far apart. The curve **climbs** from 7.8 to 11: the price of not looking.",
    },
  ],
  time: { name: "Seconds", text: (t) => `second ${num(t * SECONDS, 1)}` },
  world: ({ rule, gust, k, seed }) => fly(rule as Rule, gust, k, seed),
  panels: ({ x, total, battery }, { gust, k }) => {
    const best = value(BESIDE, SECONDS, gust, k);
    const top = 1.25 * Math.max(...total);
    return [
      chart({
        id: "air",
        label: "Thirty drones on their way down",
        height: 330,
        span: 6,
        x: { min: -7, max: 13, ticks: [-6, -3, 0, 3, 6, 9, 12], label: "Metres beside the mark" },
        y: { min: 0, max: 5.3, ticks: [0, 1, 2, 3, 4, 5], label: "Seconds left" },
        still: (plot, ink) => plot.line([0, 0], [0, 5.3], { color: ink.ink3, width: 1.5, dash: [5, 5] }),
        draw: (plot, t, ink) => {
          const now = tick(t);
          for (let i = 0; i < 30; i++) plot.line(x[i], LEFT, { color: ink.random, width: 1.2, alpha: 0.45, count: now + 1 });
          for (let i = 0; i < 30; i++) plot.dot(x[i][now], LEFT[now], ink.random, 4);
          plot.line([-0.35, 0.35], [0.04, 0.04], { color: ink.theory, width: 6 });
        },
      }),
      chart({
        id: "bill",
        label: "Average bill of all drones",
        height: 330,
        span: 6,
        x: { min: 0, max: SECONDS, ticks: [0, 1, 2, 3, 4, 5], label: "Seconds flown" },
        y: { min: 0, max: top, label: "Points, average of 1,500 drones" },
        still: (plot, ink) => plot.rule("y", best, { color: ink.theory, width: 2 }),
        draw: (plot, t, ink) => {
          const count = tick(t) + 1;
          plot.line(TIMES, battery, { color: ink.drift, width: 2.5, count });
          plot.line(TIMES, total, { color: ink.random, width: 3, count });
        },
      }),
    ];
  },
  readouts: ({ total, place }, { rule, gust, k }, t) => [
    { label: "Total bill, average", value: t === 1 ? num(total[TICKS], 2) : "not yet", theory: t === 1 && rule !== "hit" ? num(expected(rule as Rule, gust, k), 2) : undefined, ink: "random" },
    { label: "Average landing place", value: t === 1 ? `${num(place, 2)} m` : "not yet", theory: t === 1 && rule !== "hit" ? num(landing(k), 2) : undefined },
  ],
  legend: [
    { mark: "line", ink: "random", label: "A drone, and used + still possible" },
    { mark: "line", ink: "drift", label: "Battery used so far" },
    { mark: "dash", ink: "theory", label: "Smallest possible bill" },
  ],
});

const [HIGH, LOW] = [98, 28];
const levelAt = (t: number) => HIGH - (HIGH - LOW) * t;

/** A put without a last day: one curve for each level. */
const fits = scene<{ vol: number; r: number }, { best: number }>({
  title: "The level that fits",
  description:
    "The left chart shows what a put with strike 100 pays if it is used now, a straight line that falls to zero at a share price of 100. A second curve leaves this line at a chosen level and shows what the put is worth if one waits until the share falls to that level. The level slides down from 98. At first the curve leaves the line in a corner and runs above it. At 71 it leaves the line without any corner, and lies higher than all other curves. For lower levels the curve dips below the line, which means that one waits although acting would pay more. The right chart records the value at a share price of 100 for each level. It has one peak, at the same place.",
  initial: { vol: 0.2, r: 0.05 },
  seconds: 11,
  controls: [
    { slider: "vol", label: "Volatility", min: 0.15, max: 0.4, step: 0.05, text: (v) => `${int(100 * v)}%` },
    { slider: "r", label: "Interest rate", min: 0.02, max: 0.1, step: 0.01, text: (v) => `${int(100 * v)}%` },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question:
          "You own the right to sell a share for 100, whenever you like, with no last day. The share stands at 100, the volatility is 20%, and money in the bank earns 5%. At which share price should you use the right?",
        min: 30,
        max: 100,
        step: 1,
        start: 50,
        truth: 71.4,
        format: (v) => num(v, 0),
        why: "A lower level pays more, but it is reached later or never, and the 100 earn no interest until then. At 71.4 the two effects balance.",
      },
      caption: "Each level gives one curve on the left and one point on the right. The peak is at **71.4**, where the put is worth 12.32 today.",
    },
    {
      from: 0.15,
      to: 0.62,
      caption: "Watch the place where curve and line meet. Above 71 there is a corner, and the curve turns upward, away from the line. Below 71 it dips *under* the line. In between, once, it leaves **without a corner**.",
    },
    {
      from: 0,
      to: 1,
      params: { vol: 0.4 },
      predict: {
        question: "The share becomes twice as wild: a volatility of 40%. What happens to the best level?",
        options: ["It rises: act sooner", "It stays, since the strike has not changed", "It falls: wait for more"],
        answer: 2,
        reveal: "A wild share falls far more often, and falls soon. So it pays to ask for more. The best level is now 38.5.",
      },
      caption: "The put is worth 33.9 now. Turn the interest rate up in Explore, and the level goes the other way.",
    },
  ],
  time: { name: "Level", text: (t) => `act at ${num(levelAt(t), 0)}` },
  world: ({ vol, r }) => ({ best: bestLevel(r, vol) }),
  panels: ({ best }, { vol, r }) => [
    chart({
      id: "curve",
      label: "Value of the put if you act at the level",
      height: 330,
      span: 6,
      x: { min: 20, max: 150, ticks: [25, 50, 75, 100, 125, 150], label: "Share price" },
      y: { min: 0, max: 82, ticks: [0, 20, 40, 60, 80], label: "Value of the put" },
      still: (plot, ink) => {
        plot.line([20, 100], [80, 0], { color: ink.ink, width: 2 });
        plot.line([100, 150], [0, 0], { color: ink.ink, width: 2 });
      },
      draw: (plot, t, ink) => {
        const L = levelAt(t);
        plot.line([L, L], [0, STRIKE - L], { color: ink.random, width: 1.5, dash: [4, 4] });
        plot.curve((S) => byLevel(S, L, r, vol), { from: L, to: 150, color: ink.drift, width: 3 });
        plot.dot(L, STRIKE - L, ink.random, 6);
        plot.dot(100, byLevel(100, L, r, vol), ink.drift, 5);
      },
    }),
    chart({
      id: "peak",
      label: "Value at a share price of 100, for each level",
      height: 330,
      span: 6,
      x: { min: 20, max: 100, ticks: [25, 50, 75, 100], label: "Level at which you act" },
      y: { min: 0, max: 1.25 * byLevel(100, best, r, vol), label: "Value today, share at 100" },
      draw: (plot, t, ink) => {
        const L = levelAt(t);
        if (t > 0) plot.curve((l) => byLevel(100, l, r, vol), { from: L, to: HIGH, color: ink.drift, width: 3 });
        plot.dot(L, byLevel(100, L, r, vol), ink.random, 6);
        if (L < best) plot.rule("x", best, { color: ink.theory, width: 2 });
      },
    }),
  ],
  readouts: ({ best }, { vol, r }, t) => [
    { label: "Value with this level", value: num(byLevel(100, levelAt(t), r, vol), 2), ink: "drift" },
    { label: "Best level", value: levelAt(t) < best ? num(best, 1) : "not yet", ink: "theory" },
  ],
  legend: [
    { mark: "line", ink: "ink", label: "Payoff if used now" },
    { mark: "line", ink: "drift", label: "Value of waiting for the level" },
    { mark: "dot", ink: "random", label: "The level" },
    { mark: "dash", ink: "theory", label: "Best level" },
  ],
});

const [FRAMES, MOST] = [78, 36];

/** From the option of lesson 10.5 to the one without a last day. */
const years = scene<{ vol: number; r: number }, Longer & { best: number }>({
  title: "More years to wait",
  description:
    "The left chart shows the value of a put against the share price. With no time left it is the payoff, a line with a corner. As the last day moves away, the curve lifts off the line, quickly at first and then ever more slowly, until it comes to rest on the curve of a put that has no last day. The right chart shows the price at which one should act. It falls from the strike to about 81 when one year is left, and to 75 with five years. Then it creeps down towards 71.4, which it does not cross.",
  initial: { vol: 0.2, r: 0.05 },
  seconds: 11,
  controls: [
    { slider: "vol", label: "Volatility", min: 0.15, max: 0.3, step: 0.05, text: (v) => `${int(100 * v)}%` },
    { slider: "r", label: "Interest rate", min: 0.03, max: 0.1, step: 0.01, text: (v) => `${int(100 * v)}%` },
  ],
  steps: [
    {
      from: 0,
      to: 1 / 6,
      caption: "One year left: this is the put of lesson 10.5. It is worth 6.1, and one acts below 81. Each point of the curve came from *the better of now and later*, step after step.",
    },
    {
      from: 1 / 6,
      to: 1,
      predict: {
        question: "The last day moves further and further away. What becomes of the price at which one should act?",
        options: ["It falls towards zero: there is always time for more", "It comes to rest at some level", "It turns and rises again"],
        answer: 1,
        reveal: "Interest puts a price on patience. With more than about twenty years left, the level hardly moves any more.",
      },
      caption: "The curve settles on the dashed one, and the level on 71.4. **Without a last day time drops out**, and an equation with one variable is left. That one can be solved by hand.",
    },
    {
      from: 0,
      to: 1,
      params: { r: 0.1 },
      caption: "Interest at 10%. Waiting costs more, so the level comes to rest higher, at 83.3, and it gets there sooner.",
    },
  ],
  time: { name: "Years left", text: (t) => `${num(MOST * (Math.round(t * FRAMES) / FRAMES) ** 2, 1)} years left` },
  world: ({ vol, r }) => ({ ...longer(r, vol, MOST, FRAMES), best: bestLevel(r, vol) }),
  panels: ({ S, V, years: T, level, best }, { vol, r }) => {
    const at = (t: number) => Math.round(t * FRAMES);
    return [
      chart({
        id: "value",
        label: "Value of the put for the time that is left",
        height: 330,
        span: 6,
        x: { min: 55, max: 150, ticks: [60, 80, 100, 120, 140], label: "Share price" },
        y: { min: 0, max: 46, ticks: [0, 10, 20, 30, 40], label: "Value of the put" },
        still: (plot, ink) => {
          plot.line([55, 100, 150], [45, 0, 0], { color: ink.ink, width: 1.8 });
        },
        draw: (plot, t, ink) => {
          const f = at(t);
          if (t > 0.75) plot.curve((s) => byLevel(s, best, r, vol), { color: ink.theory, width: 2, dash: [6, 5], alpha: phase(t, 0.75, 0.9) });
          plot.line(S, V[f], { color: ink.drift, width: 3 });
          if (f) plot.dot(level[f], STRIKE - level[f], ink.random, 6);
        },
      }),
      chart({
        id: "level",
        label: "The price at which to act, against the years left",
        height: 330,
        span: 6,
        x: { min: 0, max: MOST, ticks: [0, 10, 20, 30], label: "Years left" },
        y: { min: 50, max: 102, ticks: [50, 60, 70, 80, 90, 100], label: "Act at this price or below" },
        draw: (plot, t, ink) => {
          const f = at(t);
          if (t > 0.75) plot.rule("y", best, { color: ink.theory, width: 2, alpha: phase(t, 0.75, 0.9) });
          plot.line(T, level, { color: ink.random, width: 3, count: f + 1 });
          plot.dot(T[f], level[f], ink.random, 5);
        },
      }),
    ];
  },
  readouts: ({ S, V, level }, _, t) => {
    const f = Math.round(t * FRAMES);
    return [
      { label: "Value, share at 100", value: num(V[f][(S.length - 1) / 2], 2), ink: "drift" },
      { label: "Act at", value: num(level[f], 1), ink: "random" },
    ];
  },
  legend: [
    { mark: "line", ink: "ink", label: "Payoff" },
    { mark: "line", ink: "drift", label: "Value with this time left" },
    { mark: "dot", ink: "random", label: "Where to act" },
    { mark: "dash", ink: "theory", label: "No last day" },
  ],
});

export const scenes = { "aim-beside-the-mark": drones, "level-that-fits": fits, "more-years-to-wait": years };
