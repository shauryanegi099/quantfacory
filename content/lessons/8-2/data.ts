import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A share follows $dS = \\mu S\\,dt + \\sigma S\\,dB$ with $\\mu = 10\\%$ and $\\sigma = 40\\%$. At what rate does the middle path grow?",
      options: [
        { text: "10% a year", why: "That is the growth of the average over all paths. The middle path pays half the squared volatility." },
        { text: "6% a year", why: "You subtracted $0.4^2/4$. The term from Itô's lemma is one half of $\\sigma^2$, not one quarter." },
        { text: "2% a year", correct: true, why: "$\\mu - \\frac12\\sigma^2 = 10\\% - \\frac12 \\times 16\\% = 2\\%$." },
      ],
    },
    {
      question: "Why does the average grow faster than the middle, although both come from the same paths?",
      options: [
        { text: "A few paths rise very far, while no path can lose more than everything", correct: true, why: "The distribution is lopsided. Its long right side pulls the average up and leaves the middle where it is." },
        { text: "The average uses simple returns and is therefore wrong", why: "The average is right. It answers a different question: how much all owners have together." },
        { text: "The luck has a positive mean", why: "Each $dB$ has mean 0. The difference comes from multiplying." },
      ],
    },
    {
      question: "You need the price of a share on one date in five years, under constant volatility. How many time steps does the exact recipe need?",
      options: [
        { text: "About 1,260, one for each trading day", why: "Small steps repair the error of a rough recipe. The exact one has none to repair." },
        { text: "One", correct: true, why: "The formula holds for every length of time. You need more dates only if you need the prices on more dates." },
        { text: "It depends on the volatility", why: "That is true of rough percentage steps. For the exact recipe, the volatility does not matter." },
      ],
    },
    {
      question: "The volatility of a share doubles and its average growth $\\mu$ stays the same. What happens to $\\mathbb E[S_T]$?",
      options: [
        { text: "It falls, because of volatility drag", why: "The drag is a cost for the middle path. It does not show up in the average." },
        { text: "It rises, because large gains get larger", why: "They do, but more paths sink as well, and the two cancel in the average." },
        { text: "It stays the same", correct: true, why: "$\\mathbb E[S_T] = S_0e^{\\mu T}$ contains no $\\sigma$. Only the spread around it changes." },
      ],
    },
    {
      question: "Ten independent shares, each with $\\mu = 8\\%$ and $\\sigma = 40\\%$, are traded back to equal weights all the time, without costs. How fast does the middle path of the portfolio grow?",
      options: [
        { text: "0%, like each of the shares", why: "Each share alone does that. The portfolio has a much smaller volatility, so it pays a much smaller drag." },
        { text: "7.2% a year", correct: true, why: "The portfolio has the variance $0.16/10$ a year. Half of that is 0.8%, and $8\\% - 0.8\\% = 7.2\\%$." },
        { text: "80% a year, ten times 8%", why: "The money is split over the shares. Averaging returns does not add them up." },
      ],
    },
    {
      question: "Which of these does geometric Brownian motion get right about most share prices?",
      options: [
        { text: "Calm and wild periods follow each other", why: "Its volatility is constant. Every day is drawn with the same size." },
        { text: "Prices sometimes jump over a level", why: "Its paths are continuous. Lesson 8.8 adds jumps." },
        { text: "Prices stay positive, and moves scale with the price", correct: true, why: "This is what multiplying gives. It is the reason to prefer it to a plain Brownian motion." },
      ],
    },
  ],
  cards: [
    { id: "8.2/solution", front: "Solve $dS = \\mu S\\,dt + \\sigma S\\,dB$.", back: "$S_T = S_0\\,e^{(\\mu - \\sigma^2/2)T + \\sigma B_T}$, for constant $\\mu$ and $\\sigma$. The logarithm is normal, so $S_T$ is lognormal." },
    { id: "8.2/mean-median", front: "Mean and median of $S_T$?", back: "Mean $S_0e^{\\mu T}$. Median $S_0e^{(\\mu - \\sigma^2/2)T}$. The gap in growth, $\\sigma^2/2$, is the volatility drag." },
    { id: "8.2/example", front: "Average growth 8%, volatility 40%, ten years. What do the average and the middle owner have, from 100?", back: "223 and 100. $\\frac12 \\times 0.4^2 = 8\\%$ eats the whole growth of the middle path." },
    { id: "8.2/exact", front: "How do you simulate the model without an error from the time step?", back: "Move the logarithm: $S_{t+h} = S_t\\,e^{(\\mu - \\sigma^2/2)h + \\sigma\\sqrt h Z}$. It is exact for every $h$, on the dates you simulate." },
    { id: "8.2/rebalance", front: "Why does trading back to equal weights raise the growth of the middle path?", back: "It lowers the volatility of the whole and so the drag. For $n$ independent, equal shares without costs: $\\mu - \\frac{\\sigma^2}{2n}$." },
    { id: "8.2/misses", front: "Name four facts of real returns that the model misses.", back: "Waves of calm and wild days, large moves that are too frequent for a normal, jumps, and a volatility that tends to rise when prices fall." },
  ],
  model: {
    title: "Geometric Brownian motion",
    decision: "Which of two funds to choose for a goal in ten years.",
    equation: "S_T = S_0\\,e^{(\\mu - \\frac12\\sigma^2)T + \\sigma\\sqrt T Z}",
    assumptions: "Moves scale with the price (reasonable). Growth and volatility are constant (false: volatility comes in waves). Moves over separate times are independent (doubtful: their sizes are linked). No jumps (false).",
    check: "Average, middle and variance of the logarithm within three standard errors of the formulas. One step and 120 steps give the same end points.",
    matters: "The volatility, because it enters the drag as a square. The average growth matters too, and it is far harder to know.",
    trust: "The gap between average and middle, and simulation in steps of any length.",
    doubt: "The chance of very large moves, and everything that depends on when the wild days come.",
  },
};
