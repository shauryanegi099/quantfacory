import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You hold 3 units of a Brownian motion for 4 units of time. What is the standard deviation of your gain?",
      options: [
        { text: "12", why: "That is position times time. Risk grows with the root of the time." },
        { text: "6", correct: true, why: "$\\sqrt{3^2 \\times 4} = \\sqrt{36} = 6$." },
        { text: "36", why: "That is the variance. The standard deviation is its root." },
      ],
    },
    {
      question: "A desk holds 0 or 2,000 shares, each for half of the time. Another always holds 1,000. The price has no direction. What do the two have in common?",
      options: [
        { text: "The average gain", correct: true, why: "It is 0 for both, as for every position that is known in time and not too large." },
        { text: "The variance of the gain", why: "The average squared position is 2 million for the first and 1 million for the second. The first has twice the variance." },
        { text: "The shape of the distribution of the gain", why: "The second desk's gain is normal. The first one's need not be, if the times of holding depend on the price." },
      ],
    },
    {
      question: "In the proof of the isometry, why do the products of two *different* terms average to 0?",
      options: [
        { text: "Because the two terms are independent", why: "They need not be. The size of the second position may depend on the first move." },
        { text: "Because positive and negative products are equally common", why: "Being equally common is not enough: their sizes could differ. The reason is an independent factor with mean 0." },
        { text: "Because the later move is independent of all the other factors and has mean 0", correct: true, why: "Both positions and the earlier move are known when the later move begins. So its mean of 0 can be split off." },
      ],
    },
    {
      question: "What is the distribution of $\\int_0^1 t\\,dB_t$?",
      options: [
        { text: "Normal with mean 0 and variance $\\frac13$", correct: true, why: "The plan $h(t) = t$ is fixed in advance, so the gain is normal, and $\\int_0^1 t^2dt = \\frac13$." },
        { text: "Normal with mean 0 and variance $\\frac12$", why: "$\\frac12 = \\int_0^1 t\\,dt$. The position must be squared before it is added up." },
        { text: "Mean 0 and variance $\\frac13$, but not normal", why: "That happens when the position is random. Here it is a fixed function of time." },
      ],
    },
    {
      question: "A rule wins 95 times out of 100 on a price without direction. The conditions of the theorem hold. What must be true?",
      options: [
        { text: "The rule uses the future somewhere", why: "Not necessarily. A high share of wins is possible with an average of 0." },
        { text: "The rare losses are on average 19 times as large as the wins", correct: true, why: "$0.95 \\times 1 - 0.05 \\times 19 = 0$. The average is fixed, the share of wins is not." },
        { text: "The average gain is positive", why: "The martingale property says it is 0, whatever the share of wins." },
      ],
    },
    {
      question: "Under which condition does $\\mathbb E\\int_0^T H\\,dB = 0$ follow from this lesson?",
      options: [
        { text: "$H$ is known at the time, and has finite values", why: "Not enough. The rule $1/\\sqrt{1-t}$, stopped at a gain of 1, has finite values before the end and gains 1 for sure." },
        { text: "$H$ is known at the time, and $\\mathbb E\\int_0^T H_t^2\\,dt$ is finite", correct: true, why: "These are the two conditions under which lesson 7.2 built the integral." },
        { text: "$H$ is independent of $B$", why: "Not needed, because positions may react to every past move of the price. And not enough, because the position can still be too large." },
      ],
    },
  ],
  cards: [
    { id: "7.3/martingale", front: "What does the martingale property say about $\\int_0^t H\\,dB$?", back: "Given everything up to time $s$, the best forecast of the later gain is the gain so far. In particular the average is 0. Conditions: $H$ is known at the time and $\\mathbb E\\int_0^T H^2dt < \\infty$." },
    { id: "7.3/isometry", front: "State the Itô isometry in words and as a formula.", back: "The average squared gain is the average squared position, added up over time: $\\mathbb E[(\\int_0^T H\\,dB)^2] = \\mathbb E\\int_0^T H_t^2dt$." },
    { id: "7.3/cross", front: "Why do the cross terms vanish in the proof of the isometry?", back: "In $\\xi_i\\Delta B_i\\,\\xi_j\\Delta B_j$ with $i < j$, the last move $\\Delta B_j$ is independent of the other three factors and has mean 0." },
    { id: "7.3/plan", front: "When is $\\int_0^T h\\,dB$ normally distributed for sure, and with which variance?", back: "When $h$ is a fixed function of time. The variance is $\\int_0^T h(t)^2dt$. For $h(t) = t$ and $T = 1$ it is $\\frac13$." },
    { id: "7.3/average-position", front: "Two desks hold 1,000 shares on average. When do they carry different risk?", back: "When their average *squared* positions differ. Holding 2,000 half of the time has twice the variance of always holding 1,000." },
    { id: "7.3/covariance", front: "What is the covariance of $\\int_0^T G\\,dB$ and $\\int_0^T H\\,dB$?", back: "$\\mathbb E\\int_0^T G_tH_t\\,dt$. It is 0 if they never hold positions at the same time." },
    { id: "7.3/failure", front: "Name a rule on a price without direction that wins for sure, and say which condition it breaks.", back: "Hold $1/\\sqrt{1-t}$ until the gain is 1. Its average squared position, added up over time, is infinite." },
  ],
  model: {
    title: "The risk of a trading rule",
    decision: "How much risk a desk carries whose position changes, and how to compare it with one that holds still.",
    equation: "\\operatorname{sd}(\\text{gain}) = \\nu\\,\\sqrt{\\mathbb E\\int_0^T H_t^2\\,dt}",
    assumptions: "Each position is known before the move it earns (reasonable, if you check it). The price has no trend (doubtful). Its moves have one typical size at all times (doubtful). That size has nothing to do with the position (false for most desks).",
    check: "For three rules, the average gain is 0 and the average squared gain matches the formula, each within about 1.5 standard errors. With a position read after the move, both fail.",
    matters: "How the position is spread over time. With the same average position, holding it a tenth of the time gives more than three times the risk.",
    trust: "The rule that squared positions add up over time, with $H_t\\nu_t$ in place of $H_t\\nu$ when the size of the moves changes.",
    doubt: "Any conclusion about large losses. The formula gives the standard deviation, not the shape.",
  },
};
