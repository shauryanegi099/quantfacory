import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You cut the time from 0 to 3 into 3,000 equal pieces, square the move of a Brownian path over each piece, and add. What do you get?",
      options: [
        { text: "Close to 0, since each square is tiny", why: "Each square is about 0.001, but there are 3,000 of them. That is how a smooth curve would behave, whose squares are far smaller still." },
        { text: "Close to 3, whichever path was drawn", correct: true, why: "The total settles on the elapsed time. The typical error is $3\\sqrt{2/3000}$, about 0.08." },
        { text: "Something random with mean 3 and a spread of about 3", why: "The mean is right. The spread shrinks with the number of pieces: thousands of independent squares average out." },
      ],
    },
    {
      question: "You want to halve the typical error of the sum of squares. How many times more pieces do you need, over the same time?",
      options: [
        { text: "Twice as many", why: "The error falls with the *root* of the number. Twice as many pieces divide it by 1.4." },
        { text: "Four times as many", correct: true, why: "The error is $t\\sqrt{2/n}$. Four times the pieces, half the error." },
        { text: "No number helps, only a longer period does", why: "That is true for measuring a drift. The sum of squares gets exact by cutting finer." },
      ],
    },
    {
      question: "$X_t = 5t + 2B_t$. What is the quadratic variation of $X$ over $[0,1]$?",
      options: [
        { text: "29", why: "That is $25 + 4$. The drift part $5t$ is smooth, and its squares vanish in the limit." },
        { text: "2", why: "The volatility enters squared, because the moves are squared." },
        { text: "4", correct: true, why: "Only the random part counts: $\\sigma^2 t = 2^2 \\times 1$." },
      ],
    },
    {
      question: "Is $(\\Delta B)^2 = \\Delta t$ for a single small step?",
      options: [
        { text: "Yes, if the step is small enough", why: "A single square is $\\Delta t \\cdot Z^2$. Its relative spread is 141%, however small the step is." },
        { text: "No. It is true on average, and for sums over many steps", correct: true, why: "$(dB)^2 = dt$ is short for a statement about sums. In a sum of many steps the randomness averages out." },
        { text: "No, not even on average", why: "On average it is exact: the average of $(\\Delta B)^2$ is the variance of the move, $\\Delta t$." },
      ],
    },
    {
      question: "The same stock and the same days: one price per second gives a volatility of 60%, one price every five minutes gives 22%. What is the most likely reason?",
      options: [
        { text: "Trades bounce between a higher and a lower price around the fair one", correct: true, why: "The bounce has the same size at every scale, so it adds the same amount to each square. With 21,600 squares a day it takes over." },
        { text: "Five minutes miss most of the movement, so 60% is the better number", why: "For a Brownian path both would agree. The sum of squares misses nothing on average when it uses fewer points." },
        { text: "Chance", why: "With thousands of squares the error by chance is far below one point." },
      ],
    },
    {
      question: "Why does the sum of the *plain* moves without a sign grow without limit?",
      options: [
        { text: "Because the path moves away from its start", why: "The total distance is infinite even over a short time in which the path ends where it began." },
        { text: "Because rounding errors add up", why: "It has nothing to do with rounding. $n$ moves of typical size $\\sqrt{t/n}$ add up to about $\\sqrt{nt}$." },
        { text: "Because the largest move goes to 0 while the squares keep a fixed sum", correct: true, why: "The sum of squares is at most the largest move times the sum of the moves. If the first stays at $t$ and the largest move vanishes, the sum of the moves must explode." },
      ],
    },
  ],
  cards: [
    { id: "6.4/statement", front: "What does the sum of squared moves of a Brownian path over $[0,t]$ tend to, and in which sense?", back: "To $t$, in mean square, when the cuts are chosen in advance and the longest piece shrinks to 0. The limit is not random." },
    { id: "6.4/error", front: "How large is the typical error with $n$ equal pieces?", back: "$t\\sqrt{2/n}$. It comes from $\\operatorname{Var}\\bigl((\\Delta B)^2\\bigr) = 2(\\Delta t)^2$." },
    { id: "6.4/smooth", front: "What is the quadratic variation of a smooth curve, and why?", back: "0. Each move is at most a constant times $\\Delta t$, so the $n$ squares add up to at most a constant divided by $n$." },
    { id: "6.4/length", front: "Why is a Brownian path infinitely long?", back: "Sum of squares $\\le$ largest move $\\times$ sum of sizes. The left side stays near $t$ and the largest move goes to 0, so the sum of sizes must grow without limit." },
    { id: "6.4/rules", front: "Give the three rules for products of small moves.", back: "$(dB)^2 = dt$, $dB\\,dt = 0$, $(dt)^2 = 0$. They are statements about sums over fine cuts." },
    { id: "6.4/drift", front: "One path of $X_t = \\mu t + \\sigma B_t$, watched very closely for a year. What can you find out?", back: "$\\sigma$ as exactly as you like. $\\mu$ only with an error of $\\sigma/\\sqrt{\\text{years}}$, however closely you watch." },
    { id: "6.4/bounce", front: "Why not measure volatility from every single trade?", back: "Trades bounce around the fair price by $\\pm\\eta$. Each square gains $2\\eta^2$, so $n$ squares gain $2n\\eta^2$, which grows without limit as you look more often." },
  ],
  model: {
    title: "Realised volatility from squared returns",
    decision: "How often to look at a price, so that the measured volatility of a month can be trusted.",
    equation: "\\hat\\sigma^2 = \\frac1T\\sum_{i=1}^{n} r_i^2, \\qquad \\mathbb E[\\hat\\sigma^2] = \\sigma^2 + \\frac{2n\\eta^2}{T}",
    assumptions: "Continuous movement (doubtful, news makes jumps). Volatility constant within the month (doubtful, but the method then gives the average variance). Trades at the fair price (false, they bounce).",
    check: "On 4,000 simulated months the average total and its spread agree with T and T√(2/n). The largest of eight deviations, 2.6 standard errors, goes away with other seeds.",
    matters: "The size of the bounce against the movement between two prices. It decides the best time between two prices.",
    trust: "Measured variance over a month from prices a few minutes apart.",
    doubt: "Anything from single trades, and the reading of a day with a jump as if it were ordinary movement.",
  },
};
