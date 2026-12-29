import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "$\\mathbb E[X]$ is a number. What is $\\mathbb E[X \\mid Y]$?",
      options: [
        { text: "Also a fixed number", why: "$\\mathbb E[X \\mid Y = 3]$ is a number. Without a value for $Y$, the answer depends on which value turns up." },
        { text: "A random quantity that is known as soon as $Y$ is known", correct: true, why: "It is $g(Y)$, the updated average. Before $Y$ is seen, you do not know what the update will say." },
        { text: "The value that $X$ will take", why: "It is an average over what is still possible. $X$ itself can still come out differently." },
      ],
    },
    {
      question: "An analyst says: \"My best estimate for the price in June is 100, and I expect to raise it next month.\" What is wrong?",
      options: [
        { text: "Nothing, estimates change", why: "They do change, but the average of the changes must be 0." },
        { text: "Estimates should never be revised", why: "New information should change them. The problem is expecting a rise and leaving it out of today's number." },
        { text: "100 is not the best estimate today", correct: true, why: "By the tower property, the average of next month's estimate is today's. If a rise is expected, it belongs in the number now." },
      ],
    },
    {
      question: "The average variance inside groups is 6 and the variance of the group averages is 3. What is the total variance?",
      options: [
        { text: "9", correct: true, why: "Still open plus already known. The two parts add up exactly." },
        { text: "4.5", why: "The parts are added and not averaged." },
        { text: "3", why: "This is no difference. Both parts add to the uncertainty you had at the start." },
      ],
    },
    {
      question: "A backtest buys at today's close whenever today's close is above the average of the last 20 closes, *and books today's move as its gain*. The result is excellent. What do you do?",
      options: [
        { text: "Test it on more years", why: "More years will confirm it. The mistake is in every single day." },
        { text: "Use the signal from yesterday, and test again", correct: true, why: "Today's close is known only after today's move. A rule may use only what was known before the move it earns." },
        { text: "Use fewer days in the average", why: "That makes today count for more, and the result would look even better." },
      ],
    },
    {
      question: "In a fair game, a rule doubles its stake after every loss. What is its average gain after ten rounds?",
      options: [
        { text: "Positive, since a win pays back all losses", why: "Most of the time it does. In the rare case without a win, the loss is so large that the average is 0." },
        { text: "Negative, since it takes more risk", why: "Risk changes the spread and not the average." },
        { text: "Zero, like every rule that uses only the past", correct: true, why: "Each stake is known before its round, so it comes out of the average, and the round itself averages 0." },
      ],
    },
    {
      question: "A claim cost 1.76 when you bought it. Its fair price is now 2.37. Somebody offers 2.10. What matters for the decision?",
      options: [
        { text: "2.37 and 2.10", correct: true, why: "The offer is below the average of what is still possible. What you paid is a fact about the past and changes none of the futures." },
        { text: "1.76 and 2.10, a gain of 19%", why: "The gain is real, but holding is worth 2.37 on average. Selling gives 0.27 away." },
        { text: "All three", why: "The first price does not appear in the average over the futures that are left." },
      ],
    },
  ],
  cards: [
    { id: "2.10/meaning", front: "What is $\\mathbb E[X \\mid Y]$ in words?", back: "The average of $X$ over everything that is still possible once $Y$ is known. It is itself random until $Y$ is seen." },
    { id: "2.10/tower", front: "What does the tower property say, and what does it forbid?", back: "$\\mathbb E[\\mathbb E[X \\mid Y]] = \\mathbb E[X]$. You cannot expect your own best guess to be revised in a known direction." },
    { id: "2.10/variance", front: "State the law of total variance.", back: "$\\operatorname{Var}(X) = \\mathbb E[\\operatorname{Var}(X \\mid Y)] + \\operatorname{Var}(\\mathbb E[X \\mid Y])$: still open plus already known." },
    { id: "2.10/rule", front: "Why can no rule earn money on average in a fair game?", back: "The stake $H$ is known before the move $R$, so $\\mathbb E[HR \\mid \\text{past}] = H\\,\\mathbb E[R \\mid \\text{past}] = 0$. The tower property makes the overall average 0." },
    { id: "2.10/price", front: "How do you find the fair price of a claim on a tree of possible prices?", back: "Start with what it pays at the end and go backwards. Each price is the average of the prices one step later." },
    { id: "2.10/look-ahead", front: "A backtest is a smooth climb. What do you check first?", back: "Look-ahead: for each trade, was every number in the signal known *before* the move it earns?" },
  ],
  model: {
    title: "Fair price of a claim on a tree",
    decision: "Whether to accept an offer for a claim that pays on a later day.",
    equation: "V_k(s) = \\tfrac12 V_{k+1}(s+1) + \\tfrac12 V_{k+1}(s-1), \\qquad V_{20}(s) = \\max(s - 100,\\,0)",
    assumptions: "Moves are up or down by the same amount (doubtful). Up and down are equally likely, whatever came before (reasonable for a few weeks). The size of a move is always the same (false). No interest (reasonable for twenty days).",
    check: "Over 200,000 paths the updated prices keep the same average on every day, and known plus open variance gives the total.",
    matters: "The size of a move and the chance of up, then the days left.",
    trust: "It for the logic: only the futures that are left count, and the price paid does not.",
    doubt: "Its numbers after wild days. The next move is then likely to be larger than the model says.",
  },
};
