import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The at-the-money volatility is the same for all expiries. A strike lies 4% below the forward. For which expiry is it the most typical moves away?",
      options: [
        { text: "The longest one", why: "The longer the time, the larger a typical move, and the fewer of them fit into 4%." },
        { text: "The shortest one", correct: true, why: "A typical move is $\\sigma\\sqrt T$. It is smallest for the shortest expiry, so 4% is farthest there." },
        { text: "The same for all, since 4% is 4%", why: "In percent, yes. In typical moves the distance is divided by $\\sigma\\sqrt T$." },
      ],
    },
    {
      question: "Ten days are at 20%, forty days at 15%. What is the volatility for the days in between that fits both?",
      options: [
        { text: "12.9%, below both", correct: true, why: "$0.15^2 \\times 40 - 0.20^2 \\times 10 = 0.9 - 0.4 = 0.5$. Spread over 30 days that is $\\sqrt{0.5/30} = 12.9\\%$." },
        { text: "17.5%, the average", why: "The forty days contain the ten expensive ones. What is left must be cheaper than 15%." },
        { text: "15%, as for the forty days", why: "Then the first ten days would have 15% too. They have 20%." },
      ],
    },
    {
      question: "You need the volatility at 30 days and have expiries at 14 and 42 days. What do you put on a straight line?",
      options: [
        { text: "The volatilities", why: "They do not add up over time. With 16% and 14% this misses by 0.44 points in the exact case." },
        { text: "The option prices at the same strike", why: "Prices grow roughly with the root of the time at the forward, so a straight line is wrong even with one constant volatility." },
        { text: "The total variances $\\sigma^2 T$, at the same $\\log(K/F)$", correct: true, why: "Variance adds up over time. The line is exact if it arrives evenly between the two dates." },
      ],
    },
    {
      question: "A chart shows the skew of the nearest expiry over two typical moves. Every month it falls and then jumps up. What is the first explanation to check?",
      options: [
        { text: "The market calms down each month and is frightened at each expiry", why: "Possible in principle, but a market in which nothing changes gives the same chart." },
        { text: "The expiry gets older every day and is then replaced by a longer one", correct: true, why: "At a fixed number of typical moves, skew shrinks with the time that is left. A fixed maturity removes this." },
        { text: "The quotes are wrong near expiry", why: "They may be noisier, but the regular saw teeth come from right quotes too." },
      ],
    },
    {
      question: "In a model with random volatility and *no* jumps, such as Heston's, a strike stays 6% below the forward while $T \\to 0$. What does its implied volatility do?",
      options: [
        { text: "It tends to a finite value", correct: true, why: "Without jumps the price must walk there. Its chance falls as fast as with some fixed volatility." },
        { text: "It grows without limit", why: "That is the case with jumps that can pass the strike. There the price falls only in proportion to $T$." },
        { text: "It falls to 0", why: "The *price* falls to 0. The volatility that produces it does not." },
      ],
    },
    {
      question: "Which market has a smile that is symmetric in $k = \\log(K/F)$?",
      options: [
        { text: "Any market with random volatility", why: "If the volatility tends to rise when the price falls, the low side is higher." },
        { text: "A market with jumps, up and down equally often", why: "Not in general. The symmetry in $k$ needs more than equal numbers of jumps." },
        { text: "One without jumps, with random volatility that is independent of the price's own moves", correct: true, why: "This is a theorem. For each path of the volatility the prices at $k$ and $-k$ are linked by the same factor $e^k$." },
      ],
    },
  ],
  cards: [
    { id: "14.3/rulers", front: "Name four rulers for the horizontal axis of a smile.", back: "Strike $K$, log-moneyness $k = \\log(K/F)$, typical moves $d = k/(\\sigma_{\\text{ATM}}\\sqrt T)$, and delta. The same prices look steep on one and flat on another." },
    { id: "14.3/slope", front: "How are the slopes of a smile in $d$ and in $k$ related?", back: "$\\partial\\sigma/\\partial d = \\sigma_{\\text{ATM}}\\sqrt T\\;\\partial\\sigma/\\partial k$. A constant slope per percent means a slope per typical move that shrinks like $\\sqrt T$." },
    { id: "14.3/three", front: "Define level, skew and curvature at one typical move.", back: "$\\sigma(0)$, then $\\sigma(-1) - \\sigma(+1)$, then $\\frac12(\\sigma(-1)+\\sigma(+1)) - \\sigma(0)$, with the smile as a function of $d$. One common choice." },
    { id: "14.3/fixed", front: "How do you make the volatility for a fixed maturity from two expiries, and when is it exact?", back: "Straight line in total variance $\\sigma^2T$ at the same $\\log(K/F)$. Exact for a volatility known in advance whose variance arrives evenly between the dates." },
    { id: "14.3/condition", front: "When must you not interpolate between two expiries?", back: "If total variance at the same $k$ falls from the shorter to the longer one. Then the quotes do not fit together. Also be careful if a known event lies between them." },
    { id: "14.3/short", front: "Strike at a fixed percentage from the forward, $T \\to 0$. What does implied volatility do with random volatility, and with jumps?", back: "Random volatility without jumps (Heston): it tends to a finite value. Jumps that can pass the strike: it grows without limit, like $\\lvert k\\rvert/\\sqrt{2T\\log(1/T)}$ to leading order." },
    { id: "14.3/age", front: "Why does the skew of the nearest expiry move in a market where nothing changes?", back: "The expiry has one day less every day. At a fixed number of typical moves its skew shrinks, and it jumps back when the next expiry takes over." },
  ],
  model: {
    title: "Level, skew and curvature at a fixed maturity",
    decision: "Whether the smile changed, or only the days that are left.",
    equation: "d = \\frac{\\log(K/F)}{\\sigma_{\\text{ATM}}\\sqrt T}, \\qquad \\text{skew} = \\sigma(-1) - \\sigma(+1), \\qquad w = \\sigma^2T",
    assumptions: "Smooth smile between strikes (reasonable). Variance arrives evenly between two expiries (doubtful near announcements). The forward is known (doubtful, its error moves the level). Three numbers describe the smile (false, they stop at one typical move).",
    check: "With volatility known in advance the 30-day value is exact, 14.42%. In two made-up markets with a smile the error is at most 0.1 points for the line in total variance.",
    matters: "The ruler and the days that are left. Both change the skew without any change in the market.",
    trust: "Changes at a fixed maturity, on a ruler that is stated.",
    doubt: "Any series of the nearest expiry, and slopes compared between expiries without the ruler.",
  },
};
