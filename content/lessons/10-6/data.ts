import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A tree with 50 steps a year uses moves of 3%. You want 200 steps and the same volatility. How large should the moves be?",
      options: [
        { text: "0.75%", why: "Then the variance of the year would be $200 \\times 0.75^2$ and not $50 \\times 3^2$, only a quarter as large." },
        { text: "1.5%", correct: true, why: "$200 \\times 1.5^2 = 50 \\times 3^2$. Four times the steps, half the move." },
        { text: "3%", why: "Four times as many moves of the same size give four times the variance, and twice the volatility." },
      ],
    },
    {
      question: "Two trees have different $u$, $d$ and $q$. For both, the moves go to zero, and the variance of the log return over the year goes to $\\sigma^2T$. What about their prices for a call?",
      options: [
        { text: "They have the same limit", correct: true, why: "The two conditions are all that the limit depends on. The average growth follows from the weight $q$." },
        { text: "Only the tree with $d = 1/u$ gives the right limit", why: "That tree is one choice among infinitely many. The table shows two others." },
        { text: "The tree with the larger $q$ gives the higher price", why: "A larger $q$ goes with smaller up moves. Both effects cancel in the limit." },
      ],
    },
    {
      question: "In the tree of this lesson, share and strike are both at 100. Why is the price too low for even and too high for odd numbers of steps?",
      options: [
        { text: "An odd number of steps has one up move more than down moves", why: "A tree with an odd number of steps contains all paths, with more ups and with more downs." },
        { text: "Rounding errors change their sign", why: "Rounding errors are many million times smaller than this zigzag." },
        { text: "With an odd number the strike lies between two nodes, and the tree cuts off the corner of the payoff", correct: true, why: "The straight line between the two nodes runs above the corner. In this example the triangle adds $3.75/n$ to the price." },
      ],
    },
    {
      question: "A pricing program is off by 0.040 with 50 steps, by 0.020 with 100 and by 0.010 with 200. What do you expect with 1,000 steps, if this goes on?",
      options: [
        { text: "About 0.002", correct: true, why: "The error times the number of steps stays at 2.0, so it is $2.0/1000$." },
        { text: "About 0.0004", why: "That would be an error that falls like $1/n^2$. Here twice the steps give half the error." },
        { text: "About 0.0045", why: "That would be an error that falls like $1/\\sqrt n$, as for payoffs with a jump." },
      ],
    },
    {
      question: "Smoothed trees with 40 and 80 steps give 8.062 and 8.041. The error has the form $c/n$. What is your best answer?",
      options: [
        { text: "8.0515, the average", why: "Both errors have the same sign, so the truth does not lie between the two prices." },
        { text: "8.041, the finer tree", why: "It is the better one of the two, but it still has the error $c/80$, and you can compute that error." },
        { text: "8.020", correct: true, why: "$2 \\times 8.041 - 8.062 = 8.020$. The error halves from the first tree to the second, so the second one still has as much to go as it has gained." },
      ],
    },
    {
      question: "A share makes a few large jumps a year and hardly moves in between. Its yearly variance is $\\sigma^2T$. Is the lognormal price the limit of a fine tree for this share?",
      options: [
        { text: "Yes, because the variance is right", why: "That is only one of the two conditions." },
        { text: "No, because the single moves do not become small", correct: true, why: "In the lesson such a tree has a volatility of exactly 20% and a call price of 11.07 in place of 10.45." },
        { text: "Yes, if we take enough steps", why: "More steps do not make the jumps smaller. The tree settles, but on another price." },
      ],
    },
  ],
  cards: [
    { id: "10.6/conditions", front: "Which two conditions give a binomial tree the lognormal limit?", back: "1. Every move becomes small: $\\log u, \\log d \\to 0$. 2. The variance is right: $n\\,q(1-q)(\\log\\frac ud)^2 \\to \\sigma^2T$. Here $q$ is the weight that makes the share grow like the bank." },
    { id: "10.6/root", front: "Why do the moves shrink like $\\sqrt{\\Delta t}$ and not like $\\Delta t$?", back: "Variances add up. With $n$ moves of size $\\sigma\\sqrt{T/n}$ the variance is $\\sigma^2T$ for every $n$. With moves like $\\Delta t$ the risk disappears." },
    { id: "10.6/zigzag", front: "Why does the tree price of a call zigzag?", back: "The tree sees the payoff only at its nodes. The error depends on where the strike lies between two nodes, and this changes with $n$." },
    { id: "10.6/cure", front: "How do you cure the zigzag of a tree price?", back: "Let each last node pay the average payoff over the gap around it. The error is then almost exactly $c/n$, and $2P_{2n} - P_n$ removes it." },
    { id: "10.6/order", front: "How do you test a pricing program for which the limit is known?", back: "Multiply the error by the number of steps. If the product stays about constant, the error falls like $1/n$. If it keeps growing, look for a mistake or a jump in the payoff." },
    { id: "10.6/drift", front: "Where does the $-\\frac12\\sigma^2$ in the limit of the tree come from?", back: "From $\\mathbb E[e^R] = e^{r\\Delta t}$ and $e^R \\approx 1 + R + \\frac12R^2$. The average log return must be lower by half the variance." },
  ],
  model: {
    title: "A binomial tree with many small steps",
    decision: "How many steps, and which kind of tree, are good enough for a quote on a European option.",
    equation: "P_n = e^{-rT}\\sum_j \\binom nj q^j(1-q)^{n-j}\\,g(S_0u^jd^{\\,n-j}) \\;\\to\\; e^{-rT}\\,\\mathbb E[g(S_T)]",
    assumptions: "Constant rate (reasonable). Constant volatility and independent steps (doubtful). Every move is small, and trading is free at every step (both false).",
    check: "Three different trees with 5,000 steps agree with the known prices 10.4506 and 5.5735 to within 0.01.",
    matters: "Where the strike lies between two last nodes. It moves the price by up to 3.75/n in this example, with share and strike at 100.",
    trust: "The limit, for shares with many small moves, and two smoothed trees combined for the number.",
    doubt: "A single tree to better than about 2/n in this example, and the whole model for shares that jump.",
  },
};
