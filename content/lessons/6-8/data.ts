import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A share has a drift of 8% a year and a volatility of 16% a year. What are they per trading day, with 252 days in a year?",
      options: [
        { text: "0.03% and 0.06%", why: "You divided both by 252. The volatility is a standard deviation, and it shrinks with the root of the time: $16/\\sqrt{252}$." },
        { text: "0.50% and 1.01%", why: "You divided both by $\\sqrt{252}$. An average adds up day by day, so the drift is divided by 252." },
        { text: "0.03% and 1.01%", correct: true, why: "The drift is $8/252$ and the volatility is $16/\\sqrt{252}$. On a single day the swing is about 30 times the drift." },
      ],
    },
    {
      question: "You want to know the drift of a price more exactly. The volatility is known. What helps?",
      options: [
        { text: "A longer record", correct: true, why: "The error is $\\sigma/\\sqrt T$. Four times the years give half the error." },
        { text: "Looking every second instead of every day", why: "The moves in between add up to last price minus first price, however finely you cut. Nothing is gained for the drift." },
        { text: "Both, in the same measure", why: "Looking more often helps to measure the *volatility* (lesson 6.4). For the drift only the length counts." },
      ],
    },
    {
      question: "$B_1$ and $Z$ are independent Brownian motions. Which path is a Brownian motion with correlation 0.6 to $B_1$?",
      options: [
        { text: "$0.6\\,B_1 + 0.4\\,Z$", why: "Its variance after a time $t$ is $(0.36 + 0.16)\\,t = 0.52\\,t$. Weights of variances must add up to 1, and not the weights themselves." },
        { text: "$0.6\\,B_1 + 0.8\\,Z$", correct: true, why: "$0.6^2 + 0.8^2 = 1$, so the variance is $t$. And the covariance with $B_1$ is $0.6\\,t$." },
        { text: "$0.6\\,B_1 + Z$", why: "The correlation is $0.6/\\sqrt{1.36} = 0.51$, and the path swings too much." },
      ],
    },
    {
      question: "Two shares follow correlated Brownian motions with the same volatility, no drift and a correlation of 0.95. Their gap is wide today. What does the model say about tomorrow's gap?",
      options: [
        { text: "It will probably be narrower, because they are strongly linked", why: "The link is between tomorrow's *moves*. The gap of today plays no part in them." },
        { text: "It will be narrower or wider with equal chances", correct: true, why: "The gap is a Brownian motion itself, with a small volatility. It has no memory of where it began." },
        { text: "It stays the same, because they move together", why: "With a correlation of 0.95 the gap still has 32% of the swing of one share: $\\sqrt{2 \\times 0.05} = 0.316$." },
      ],
    },
    {
      question: "$B_1$ and $B_2$ have correlation $\\rho$. You add up $\\Delta B_1\\,\\Delta B_2$ over ever finer steps up to time $T$, along a single path. What do you get?",
      options: [
        { text: "$\\rho\\,T$", correct: true, why: "The mean is $\\rho T$ at every step size, and the variance $(1+\\rho^2)T^2/n$ goes to 0. One path is enough." },
        { text: "0, because each product is tiny", why: "Each product has a size of about $T/n$, and there are $n$ of them. They do not cancel, because their average is not 0 unless $\\rho = 0$." },
        { text: "$B_1(T)\\,B_2(T)$", why: "That is the product of the two sums, and not the sum of the products. It stays random, with the same mean $\\rho T$." },
      ],
    },
    {
      question: "You hold a mix of five shares that follow correlated Brownian motions with drift. What kind of process is the value of the mix, if its amounts never change and gains are simply added?",
      options: [
        { text: "Five separate Brownian motions that cannot be put together", why: "They are jointly normal. Every fixed weighted sum of them is normal again, step by step." },
        { text: "Something that depends on the order in which you add them", why: "Sums do not care about order, and neither does $w^\\top\\Sigma\\,w$." },
        { text: "One Brownian motion with drift", correct: true, why: "Its drift is $w^\\top\\mu$ and its volatility $\\sqrt{w^\\top\\Sigma\\,w}$, with $\\Sigma$ the covariance matrix per year." },
      ],
    },
  ],
  cards: [
    { id: "6.8/drift", front: "Brownian motion with drift $\\mu$ and volatility $\\sigma$: formula and distribution at time $t$?", back: "$X_t = X_0 + \\mu t + \\sigma B_t$, normal with mean $X_0 + \\mu t$ and variance $\\sigma^2t$." },
    { id: "6.8/units", front: "How do drift and volatility change when the unit of time changes by a factor $c$?", back: "The drift is multiplied by $c$ and the volatility by $\\sqrt c$. Years to trading days: $c = 1/252$." },
    { id: "6.8/measure", front: "How exactly can you measure the drift from a record of length $T$?", back: "With a standard deviation of $\\sigma/\\sqrt T$, no matter how often you look. For the volatility it is the other way round: looking often helps." },
    { id: "6.8/pair", front: "Build a Brownian motion that has correlation $\\rho$ with a given one.", back: "$B_2 = \\rho\\,B_1 + \\sqrt{1-\\rho^2}\\,Z$, with $Z$ a Brownian motion independent of $B_1$." },
    { id: "6.8/products", front: "$B_1$ and $B_2$ have correlation $\\rho$. What are $\\mathbb E[\\Delta B_1 \\Delta B_2]$ over a step $h$, and the limit of $\\sum \\Delta B_1 \\Delta B_2$ up to $T$?", back: "$\\rho h$ and $\\rho T$. The limit is in mean square, when the steps become ever finer." },
    { id: "6.8/leash", front: "Two Brownian motions have correlation 0.99. Do their paths stay close?", back: "No. Their gap is a Brownian motion with variance $2(1-\\rho)\\,t$. It grows slowly and without a limit. **A correlation of moves is not a leash.**" },
  ],
  model: {
    title: "The gap between two linked prices",
    decision: "How large a position in a pair of shares may be, and for how long.",
    equation: "D_t = (\\mu_A - \\mu_B)\\,t + \\sigma_A B_1(t) - \\sigma_B B_2(t)",
    assumptions: "Gains are added and not compounded (reasonable for months). Constant volatilities and correlation (doubtful). Moves that are jointly normal, with no days wilder than others (false).",
    check: "Each path has variance t, separate stretches are independent, and the products of small moves along one path add up to 0.8 per year.",
    matters: "The correlation, the volatility of the more volatile share, and the time you hold on. The drift can hardly be measured.",
    trust: "The size of the swings over days and weeks.",
    doubt: "Any belief that a wide gap must close. The model says no, and a correlation is no evidence for it.",
  },
};
