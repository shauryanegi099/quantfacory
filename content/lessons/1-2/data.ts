import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "R has the shape (250, 3), one row per day. v has the shape (3,). What is R @ v?",
      options: [
        { text: "A table of 250 by 3 products", why: "That is R * v, which multiplies and stops. The sign @ also adds up along each row." },
        { text: "250 numbers, one profit per day", correct: true, why: "Each row of three returns meets the three holdings and becomes one sum. The inner numbers, 3 and 3, must agree, and the 250 is left." },
        { text: "3 numbers, one profit per share", why: "This would add down the days. For that you take (R * v).sum(axis=0)." },
      ],
    },
    {
      question: "You own shares for 500,000 and are short 500,000 of others. All shares rise by 3%. What is your profit?",
      options: [
        { text: "0", correct: true, why: "$0.03 \\times 500{,}000 - 0.03 \\times 500{,}000 = 0$. A move that all shares have in common cancels. What is left is the risk that they move differently." },
        { text: "15,000", why: "That is the gain on the shares you own. The short position loses the same amount." },
        { text: "30,000", why: "This counts both positions as gains. A short sale loses when prices rise." },
      ],
    },
    {
      question: "A table has the shape (5, 3), and you multiply it by an array of shape (5,). What does NumPy do?",
      options: [
        { text: "It multiplies row by row, since there are five rows", why: "That may be what you mean. But shapes are compared from the right, and there 3 stands over 5." },
        { text: "It uses the first three of the five numbers", why: "NumPy never drops numbers to make things fit. It only copies sides of length 1." },
        { text: "It stops with an error", correct: true, why: "3 and 5 differ and neither is 1. Turn the five numbers into a column of shape (5, 1), and each row gets its own." },
      ],
    },
    {
      question: "Desk A's worst day was −50 and desk B's was −40, in the same week. What can you say about the worst day of the two together?",
      options: [
        { text: "It was −90", why: "Only if both bad days were the same day. Usually one desk's bad day is an ordinary day for the other." },
        { text: "It was −90 or better", correct: true, why: "On every day the sum is at least $-50 - 40$. It reaches −90 only if both worst days fall together." },
        { text: "It was worse than −90", why: "No day can be worse than both worst days at once. Add the two rows day by day and look." },
      ],
    },
    {
      question: "The formula $\\sqrt{v^{\\mathsf T}Cv}$ gives the same typical day as the profits themselves. What does that need?",
      options: [
        { text: "Returns that follow a bell curve", why: "The proof only squares sums and takes averages. The shape of the distribution never appears." },
        { text: "Days that are independent of each other", why: "It is a statement about one table of numbers. The order of the rows does not matter, and neither does any link between them." },
        { text: "The same holdings on every day of the table", correct: true, why: "$v$ is taken out of the average over days. If the holdings change from day to day, this step is not allowed." },
      ],
    },
    {
      question: "A bank sold an option and bought delta shares as a hedge. Its linear P&L is zero for every move. What does that tell you?",
      options: [
        { text: "It has no risk", why: "It has no risk that a straight line can see. The option bends, and large moves in either direction cost money." },
        { text: "Small moves hurt little, and large moves are not described", correct: true, why: "The line touches the curve at today's price. The gap grows with the square of the move at first." },
        { text: "The hedge is wrong and should be larger", why: "The size is right for small moves. A larger hedge would lose on small moves in one direction." },
      ],
    },
  ],
  cards: [
    { id: "1.2/at", front: "What is the difference between A * b and A @ b in NumPy?", back: "**A * b** multiplies cell by cell. **A @ b** multiplies and then **adds up** along each row of A." },
    { id: "1.2/shape", front: "R has shape (days, shares). What shape must v have for R @ v, and what comes out?", back: "(shares,). The inner numbers must agree and disappear. Out come **days** numbers, one per row." },
    { id: "1.2/axis", front: "In a table with one row per day, what does sum(axis=0) give?", back: "One sum per **column**. It adds down the rows. axis=1 adds along each row." },
    { id: "1.2/broadcast", front: "State the broadcasting rule.", back: "Compare the shapes **from the right**. Each pair must be equal, or one of them 1 or missing. That side is copied." },
    { id: "1.2/pnl", front: "Write the linear P&L model. For what is it exact?", back: "$P = Rv$: returns times money held, added up. **Exact for shares** with simple returns. For options it is only the first-order term." },
    { id: "1.2/risk", front: "How do you get the typical day of a portfolio without its profits?", back: "$\\sqrt{v^{\\mathsf T}Cv}$, with $C$ the covariance matrix of the returns and holdings $v$ that stay the same." },
    { id: "1.2/hedge", front: "What is the best amount of H to sell short against a portfolio with profit $P_L$?", back: "$h^* = \\operatorname{Cov}(P_L, R_H)/\\operatorname{Var}(R_H)$. It leaves the share $\\sqrt{1-\\rho^2}$ of the risk." },
  ],
  model: {
    title: "Linear P&L of a portfolio",
    decision: "How much to sell short as a hedge, and how much money to hold against losses.",
    equation: "P = R\\,v, \\qquad \\operatorname{sd}(P) = \\sqrt{v^{\\mathsf T} C\\, v}",
    assumptions: "Profit is return times money (reasonable for shares). The money in each share is the same every morning (doubtful). Correlations stay as they were (doubtful). Everything held moves in a straight line with the share (false with options).",
    check: "A day on which everything falls 2% gives −2,000. Two loops give the same 250 numbers as one line. The covariance matrix gives the same typical day to about 14 digits.",
    matters: "The correlation. It sets the best size of the hedge and how much risk is left.",
    trust: "The P&L of shares, and the comparison of hedges while correlations hold.",
    doubt: "Anything that bends. The synthetic fund with a hidden option looked harmless on average days, and came out about 8,000 below the line on the 25 wildest ones.",
  },
};
