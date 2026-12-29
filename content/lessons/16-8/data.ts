import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "In which unit does the forward rate for the period from $T_4$ to $T_5$ have no drift?",
      options: [
        { text: "The bond that ends at $T_4$", why: "In that unit the rate drifts up, because futures with a high rate weigh more." },
        { text: "The bond that ends at $T_5$", correct: true, why: "The rate is one bond less another, counted in the bond that ends with its period." },
        { text: "The bank account", why: "Counted in the bank account, prices have no drift. A forward rate is not a price." },
      ],
    },
    {
      question: "You count in the last of ten bonds. Which rate has the largest drift, if all rates and volatilities are alike?",
      options: [
        { text: "The first", correct: true, why: "Nine periods lie between its own bond and the unit, and each adds one term." },
        { text: "The ninth", why: "Only one period lies between its bond and the unit." },
        { text: "The last", why: "It is at home and has no drift at all." },
      ],
    },
    {
      question: "The shocks of $F_1$ and $F_2$ are independent. What is the drift of $F_1$, counted in the bond that ends with $F_2$?",
      options: [
        { text: "Negative, as always for an earlier rate", why: "The sign is right in general, but the size contains the correlation." },
        { text: "Zero", correct: true, why: "With $\\rho = 0$ the weight has nothing to do with $F_1$. It is the lift whose price ignores the crowd." },
        { text: "Positive", why: "Without a link between the two there is no drift in either direction." },
      ],
    },
    {
      question: "Why does the market model not explode, although its rates are lognormal?",
      options: [
        { text: "Because its volatilities are small", why: "They only need to be bounded. The size does not matter." },
        { text: "Because its rates have no drift", why: "In a common unit all but one of them have a drift." },
        { text: "Because the fraction $\\tau F/(1+\\tau F)$ stays below 1", correct: true, why: "So the drift relative to the rate is bounded. For rates over an instant it grew with the rate itself." },
      ],
    },
    {
      question: "An option on the compounded overnight rate of a quarter, and one on a rate fixed on the first day of the quarter. The quarter begins in one month. What is true?",
      options: [
        { text: "The spread of the compounded rate is larger", correct: true, why: "It moves for one month and then, more and more slowly, for the quarter: $1 + \\frac13 \\times 3 = 2$ months in total against 1." },
        { text: "Both have the same spread, because they have the same forward rate", why: "They agree until the quarter begins. Then one of them stops." },
        { text: "The compounded rate is calmer, because it is an average", why: "It is calmer than the overnight rate on the last day. But the other rate is fixed before the quarter even begins." },
      ],
    },
    {
      question: "Your model gives the quoted price of every option on a single rate. What can still be wrong for an option on ten rates together?",
      options: [
        { text: "Nothing", why: "Models with equal volatilities and different correlations agree on all these options and differ by almost half on the ten." },
        { text: "The volatility of the last rate", why: "It is fixed by the option on this rate." },
        { text: "The correlations", correct: true, why: "An option on a single rate says nothing about how two rates move together." },
      ],
    },
  ],
  cards: [
    { id: "16.8/home", front: "Why is $F_i$ a martingale under $\\mathbb Q^{T_i}$?", back: "$\\tau_iF_iP(t,T_i) = P(t,T_{i-1}) - P(t,T_i)$ is the price of one bond less another. Counted in the unit $P(t,T_i)$ it has no drift." },
    { id: "16.8/drift", front: "Drift of $F_1$ counted in the later bond $T_2$, in the market model?", back: "$-\\rho\\,\\sigma_1\\sigma_2\\,\\frac{\\tau_2F_2}{1+\\tau_2F_2}$ per year, relative to $F_1$." },
    { id: "16.8/sign", front: "Which rates drift down and which up, counted in the bond of $T_k$?", back: "Rates that end earlier drift down, later ones up (for positive correlations). Rate $k$ has no drift." },
    { id: "16.8/model", front: "What does the market model of forward rates assume?", back: "Each simple forward rate is lognormal, with a known volatility, in the unit of the bond that ends with its period." },
    { id: "16.8/late", front: "How much variance has a compounded rate, compared with a rate fixed at the start?", back: "Time $T_{i-1} + \\frac13\\tau_i$ in place of $T_{i-1}$. Its volatility falls to zero during the period." },
    { id: "16.8/correlation", front: "What do options on single forward rates not tell you?", back: "How the rates move together. The price of an option on several rates depends on these correlations." },
  ],
  model: {
    title: "Market model of forward rates",
    decision: "What to charge for a contract on several forward rates when only options on single rates are quoted.",
    equation: "\\frac{dF_i}{F_i} = \\mu_i\\,dt + \\sigma_i\\,dW_i, \\qquad \\mu_i = \\pm\\sum_j\\rho_{ij}\\sigma_i\\sigma_j\\frac{\\tau_jF_j}{1+\\tau_jF_j}",
    assumptions: "One curve, simple forward rates as building blocks (reasonable). Correlations that fall with the distance by one rule (doubtful). Lognormal rates with known volatility (false).",
    check: "Options on single rates have the same price in their own world and in two foreign worlds.",
    matters: "The correlation, for contracts on several rates. The drift, as soon as more than one rate is simulated.",
    trust: "The drift, and prices of contracts on one rate.",
    doubt: "Prices of contracts on many rates, if nobody can say where the correlation comes from. And any use near or below a rate of zero.",
  },
};
