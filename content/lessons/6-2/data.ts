import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What is $\\operatorname{Var}(B_5 - B_3)$?",
      options: [
        { text: "8", why: "That is $5 + 3$, right for two independent quantities. $B_5$ and $B_3$ share their first three units of time." },
        { text: "2", correct: true, why: "The move from time 3 to time 5 lasts two units of time. Its variance is the length of the span." },
        { text: "4", why: "Variance grows with the time and not with its square. $5-3 = 2$ is the variance itself." },
      ],
    },
    {
      question: "$B_1 = 3$ was high. What do you expect of the move from time 1 to time 2?",
      options: [
        { text: "Mean 0, variance 1, as always", correct: true, why: "The next move is independent of the past, whatever the level is." },
        { text: "More likely down, since the path must come back", why: "Nothing pulls the path back to 0. From 3 it starts again as if 3 were its zero." },
        { text: "More likely up, since the path is rising", why: "A path that rose has no push left over. That would need moves that are linked." },
      ],
    },
    {
      question: "The covariance of $B_2$ and $B_8$ is 2. What is their correlation?",
      options: [
        { text: "2", why: "A correlation lies between $-1$ and 1. Divide the covariance by the two standard deviations." },
        { text: "0.25", why: "That is $2/8$, the ratio of the times. The correlation is its square root." },
        { text: "0.5", correct: true, why: "$2/(\\sqrt2\\,\\sqrt8) = 2/4$. In general it is $\\sqrt{s/t}$." },
      ],
    },
    {
      question: "A process has $X_0 = 0$, continuous paths, and $X_t \\sim N(0,t)$ for every $t$. Is it a Brownian motion?",
      options: [
        { text: "Yes, that is the definition", why: "The definition speaks about the *moves*. $\\sqrt t\\,Z$ with one random $Z$ passes this test, and its paths are smooth curves." },
        { text: "Not necessarily. The link between different times is missing", correct: true, why: "One moment at a time does not tell you how the moments hang together. You also need the covariances, and joint normality." },
        { text: "Yes, if it is also symmetric around 0", why: "$\\sqrt t\\,Z$ is symmetric too. Symmetry at each time says nothing about the moves." },
      ],
    },
    {
      question: "A cost depends on the average of 12 monthly exchange rates, which follow one Brownian path. Why does the average not have $\\frac1{12}$ of the variance of a single rate?",
      options: [
        { text: "Because 12 is too small a number for averaging", why: "With 250 dates it is hardly better. The number is not the problem." },
        { text: "Because the rates have different variances", why: "They do, but that alone would still give a small variance if they were independent." },
        { text: "Because the rates share their history, so they err together", correct: true, why: "An early move is part of every later rate. Averaging does not remove an error that all have in common." },
      ],
    },
    {
      question: "Which of these is *not* a standard Brownian motion, if $B$ is one?",
      options: [
        { text: "$-B_t$", why: "It is one. The normal distribution is symmetric, and turning a path upside down changes no covariance." },
        { text: "$B_{t+3} - B_3$", why: "It is one. From any fixed time, the path starts afresh." },
        { text: "$2 B_t$", correct: true, why: "Its variance at time $t$ is $4t$ and not $t$. It is $B$ with a volatility of 2." },
      ],
    },
  ],
  cards: [
    { id: "6.2/definition", front: "Name the four properties that define Brownian motion.", back: "$B_0 = 0$. Moves over separate time spans are independent. $B_t - B_s \\sim N(0, t-s)$. The paths are continuous." },
    { id: "6.2/covariance", front: "What is $\\operatorname{Cov}(B_s, B_t)$, and why?", back: "$\\min(s,t)$. The later value is the earlier one plus an independent move. Only the shared part counts, and its variance is the earlier time." },
    { id: "6.2/correlation", front: "How strongly are $B_1$ and $B_4$ correlated?", back: "$\\sqrt{1/4} = 0.5$. In general $\\sqrt{s/t}$ for $s \\le t$." },
    { id: "6.2/gaussian", front: "Describe Brownian motion as a Gaussian process.", back: "Continuous paths from 0, every weighted sum of values is normal, mean 0, and covariance $\\min(s,t)$. This says as much as the four properties." },
    { id: "6.2/not-enough", front: "Give a process with $X_t \\sim N(0,t)$ at every time that is not a Brownian motion.", back: "$X_t = \\sqrt t\\,Z$ with a single random $Z$. All its randomness is decided at the start." },
    { id: "6.2/restart", front: "You know the path up to time $s$. How do you describe what comes next?", back: "$B_{s+t} - B_s$ is a new Brownian motion, independent of everything up to $s$. Start again from the last known point." },
    { id: "6.2/average", front: "Why does averaging 12 monthly prices remove so little risk?", back: "The prices share their early moves. The variance of the average is $w^\\top K w$ with $K_{ij} = \\min(t_i,t_j)$, about a third of the variance of the last price and not a twelfth." },
  ],
  model: {
    title: "Reserve for payments at several dates",
    decision: "How much an importer must set aside against a rise of the exchange rate, when a bill is paid in 12 monthly parts.",
    equation: "\\text{reserve} = 1.96\\,\\sigma\\sqrt{w^\\top K w}\\times\\text{bill}, \\qquad K_{ij} = \\min(t_i, t_j)",
    assumptions: "Moves in different months are independent (reasonable). One volatility for the whole year (doubtful). Normal moves (false on some days). Dates and amounts are fixed (doubtful).",
    check: "All 78 covariances of 100,000 simulated paths lie within 1.4 standard errors of min(s, t). The reserve holds in 97.4% of the years.",
    matters: "Volatility, in full proportion. Then how late the money is paid. More than a dozen payments change little.",
    trust: "The rule for adding up linked values: weights times the covariance matrix times weights.",
    doubt: "The promise of 97.5% in a year when volatility is twice its average.",
  },
};
