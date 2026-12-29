import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You choose the volatility of every forward rate. What is still open under $Q$?",
      options: [
        { text: "The drift of each rate", why: "The drift follows from the volatilities, or some bond would not be a fair game." },
        { text: "Nothing, if today's curve is known", correct: true, why: "Today's curve is the start, the volatility is chosen, and the drift is their consequence." },
        { text: "The price of risk", why: "It is needed for the drift under P. Under $Q$ it does not appear." },
      ],
    },
    {
      question: "One source of chance, and $\\sigma = 1\\%$ for every date. Which drift has the forward rate 30 years ahead, under $Q$?",
      options: [
        { text: "0.3 points a year", correct: true, why: "$\\sigma S = 0.01 \\times 0.01 \\times 30 = 0.003$." },
        { text: "Zero", why: "Then the 30-year bond would gain $\\frac12 \\times 0.3^2 = 4.5\\%$ a year on the bank." },
        { text: "4.5 points a year", why: "That is $\\frac12S^2$, the growth of the bond without a drift, and not the drift of the rate." },
      ],
    },
    {
      question: "Why do forward rates without a drift make bonds too dear on average?",
      options: [
        { text: "Rates can become negative", why: "The effect is there for small moves, too, when no rate comes near zero." },
        { text: "The simulation has too few paths", why: "The error is in the averages themselves. More paths only show it with less noise." },
        { text: "The price is a convex function of the rates", correct: true, why: "A fall of the rates adds more than an equal rise takes away. This is the full tank." },
      ],
    },
    {
      question: "Which volatility structure gives the Hull-White model?",
      options: [
        { text: "$\\sigma e^{-\\kappa(T-t)}$", correct: true, why: "A shock fades with the distance to the date. The short rate is then the shift of lesson 16.6 plus $x_t$." },
        { text: "$\\sigma f(t,T)$", why: "This makes the luck proportional to the rate, and the model explodes." },
        { text: "$\\sigma$ for all dates", why: "This is the limit of a pull that goes to zero. All rates move in parallel." },
      ],
    },
    {
      question: "Two models give each forward rate the same volatility, one with one source and one with two. Which contract has a different price?",
      options: [
        { text: "An option on a single forward rate", why: "It depends only on the volatility of this rate, and that is the same." },
        { text: "A zero-coupon bond today", why: "Both models start from the same curve." },
        { text: "An option on the gap between two rates", correct: true, why: "The gap depends on how the two rates move together. With one source of equal strength it does not move at all." },
      ],
    },
    {
      question: "Ten years of data show that a forward rate has risen by 0.3 points a year. Does this number belong into the drift for pricing?",
      options: [
        { text: "Yes, prices should agree with the data", why: "The trend in the data belongs to P. Prices are averages under $Q$." },
        { text: "No, the drift under $Q$ is computed from the volatility", correct: true, why: "Data can tell the volatility, which is the same under both measures. The average trend is not." },
        { text: "Only if the period is long enough", why: "A longer period gives a better number for P. It is still the wrong number for $Q$." },
      ],
    },
  ],
  cards: [
    { id: "16.7/idea", front: "What does the HJM framework model, and where does it start?", back: "All forward rates $f(t,T)$ at once, driven by a few Brownian motions. It starts from today's curve, so nothing has to be fitted to bonds." },
    { id: "16.7/drift", front: "State the HJM drift condition.", back: "Under $Q$: $\\alpha(t,T) = \\sum_i\\sigma_i(t,T)\\int_t^T\\sigma_i(t,u)\\,du$ for all $T$. Volatility of the rate times volatility of the bond." },
    { id: "16.7/bond", front: "What is the volatility of a bond in HJM?", back: "$S(t,T) = \\int_t^T\\sigma(t,u)\\,du$, and $dP/P = r\\,dt - S\\,dB$ under $Q$." },
    { id: "16.7/why", front: "Why is a drift of zero not neutral for forward rates?", back: "Bond prices are convex in the rates. Without a drift each discounted bond grows by $\\frac12S^2$ a year on average. That is free money." },
    { id: "16.7/hull-white", front: "How does Hull-White fit into HJM?", back: "$\\sigma(t,T) = \\sigma e^{-\\kappa(T-t)}$. The luck is then $e^{-\\kappa(T-t)}x_t$, so one number describes the whole curve." },
    { id: "16.7/forward-measure", front: "Under which measure has $f(t,T)$ no drift?", back: "Under the forward measure for its own date $T$. There $f(0,T)$ is the average of the later short rate $r_T$." },
  ],
  model: {
    title: "HJM with two sources",
    decision: "What to charge for an option on one forward rate, and for one on the gap between two.",
    equation: "df(t,T) = \\sum_i\\sigma_i S_i\\,dt + \\sum_i\\sigma_i\\,dB_i, \\qquad S_i = \\int_t^T\\!\\sigma_i(t,u)\\,du",
    assumptions: "One curve without defaults (reasonable). Volatility depends only on the distance to the date (doubtful). Two sources, normal moves at every level (false).",
    check: "All discounted bonds keep their average, and the fading volatility gives back the Hull-White numbers of lesson 16.6.",
    matters: "The volatility structure, and for contracts on several rates the number of sources.",
    trust: "The drift, once the volatility is chosen. It is a theorem, and a bond test confirms the program.",
    doubt: "Prices of contracts on several rates, if only the volatilities of single rates have been checked. And any volatility in proportion to the rate, because it explodes.",
  },
};
