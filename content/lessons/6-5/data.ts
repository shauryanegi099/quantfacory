import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A Brownian path has fallen on each of the last ten days and stands at $-4$. What is your forecast for five days from now?",
      options: [
        { text: "Below $-4$, because it is falling", why: "The next moves are independent of the last ones. The fall is contained in today's value and nowhere else." },
        { text: "$-4$, with a spread of $\\sqrt5$", correct: true, why: "Only the present value and the time ahead enter the forecast." },
        { text: "Above $-4$, because it must come back", why: "Nothing pulls a Brownian path back to 0. A process with such a pull comes in lesson 8.3." },
      ],
    },
    {
      question: "$B_9 = 5$. What is the average of $B_{16}^2$, given this?",
      options: [
        { text: "25", why: "The square is not a fair game. It grows by 1 for each unit of time, on average." },
        { text: "41", why: "You added the whole time 16. Only the time still to come counts." },
        { text: "32", correct: true, why: "$5^2 + (16 - 9) = 32$. Because $B_t^2 - t$ is a martingale, the square gains exactly the time that passes." },
      ],
    },
    {
      question: "A simulator for a price without growth uses $S_T = S_0\\,e^{\\sigma B_T}$. What is wrong?",
      options: [
        { text: "The average price is too high, by the factor $e^{\\sigma^2T/2}$", correct: true, why: "The exponential bends upwards, so ups add more than downs take away. The correction $-\\sigma^2T/2$ in the exponent removes this." },
        { text: "Prices can become negative", why: "An exponential is always positive." },
        { text: "Nothing. $B_T$ has mean 0, so the price stays level on average", why: "The average of an exponential is not the exponential of the average." },
      ],
    },
    {
      question: "Which process is a martingale but does *not* have the Markov property?",
      options: [
        { text: "$B_t + t$", why: "It is the other way round. Its present value is enough for a forecast, but it grows on average." },
        { text: "The running gain from fair bets whose stake is 1 after a win and 2 after a loss", correct: true, why: "Every bet is fair, so the gain is a martingale. But the size of the next move depends on the last result, not only on the gain so far." },
        { text: "$B_t$", why: "Brownian motion has both properties." },
      ],
    },
    {
      question: "The average of $M_t = e^{B_t - t/2}$ is 1 at every time. What does a typical path do?",
      options: [
        { text: "It sinks towards 0", correct: true, why: "$B_t$ moves by about $\\sqrt t$ and the correction by $t/2$. In the long run the correction wins on almost every path. A few huge values hold up the average." },
        { text: "It stays near 1", why: "The average does. The middle path is at $e^{-t/2}$." },
        { text: "It grows, but slowly", why: "Very few paths do. At time 9 only 6.7% are above 1." },
      ],
    },
    {
      question: "You price an option on the *average* price of a month. Is it enough to know today's price?",
      options: [
        { text: "Yes, prices have the Markov property", why: "The price has it. But the payoff also depends on the prices of the days that have passed." },
        { text: "No, you need every past price", why: "All past prices enter through one number, the average so far." },
        { text: "No. You also need the average so far, and then nothing else", correct: true, why: "Price and running average together form a state: with both numbers known, the rest of the past adds nothing." },
      ],
    },
  ],
  cards: [
    { id: "6.5/markov", front: "Say the Markov property of Brownian motion in one sentence. Why does it hold?", back: "Given the present value, the past adds nothing to a forecast of the future. It holds because the next increment is independent of the past." },
    { id: "6.5/density", front: "$B_s = x$. What is the distribution of $B_t$ for $t > s$?", back: "Normal with mean $x$ and variance $t - s$." },
    { id: "6.5/three", front: "Name the three key martingales of Brownian motion.", back: "$B_t$, $\\;B_t^2 - t$ and $\\;e^{\\sigma B_t - \\sigma^2 t/2}$ for every $\\sigma$." },
    { id: "6.5/recipe", front: "What is the recipe for proving that a function of $B$ is a martingale?", back: "Write $B_t = B_s + \\Delta$. Treat $B_s$ as known. Average over $\\Delta \\sim N(0, t-s)$, which is independent of the past. See if today's value comes out." },
    { id: "6.5/not-same", front: "Markov and martingale: what does each one say?", back: "Markov: the forecast needs only the present. Martingale: the forecast *is* the present. Neither implies the other." },
    { id: "6.5/exponential", front: "Why does $e^{\\sigma B_t}$ need the correction $-\\sigma^2t/2$?", back: "$\\mathbb E[e^{\\sigma\\Delta}] = e^{\\sigma^2(t-s)/2}$, which is more than 1. The correction cancels this growth exactly." },
    { id: "6.5/state", front: "A price alone does not have the Markov property. What can you do?", back: "Add what is missing to the state, for example the volatility of today or the average so far. The right list of numbers makes the past superfluous." },
  ],
  model: {
    title: "The three martingales as a test",
    decision: "Whether a simulator can be trusted, and whether to correct a wandering gap by the calendar or by its size.",
    equation: "\\mathbb E[M_t \\mid \\mathcal F_s] = M_s \\quad\\text{for}\\quad M_t = B_t,\\; B_t^2 - t,\\; e^{\\sigma B_t - \\sigma^2t/2}",
    assumptions: "Moves independent of the past (doubtful, test it). Known and constant variance per day (doubtful). Only the path itself is known, no other information (reasonable for a gap in a book).",
    check: "Fifteen averages from five frozen points all lie within 2.4 standard errors of today's value. Without its correction the exponential misses by more than 100.",
    matters: "Memory in the moves. A memory of 0.3 makes the squared gap grow about 1.7 times as fast over ten days.",
    trust: "The test of a simulator over short times, with the standard error beside the average.",
    doubt: "Averages of an exponential with a large total variance: a few paths carry them, and a sample can miss those.",
  },
};
