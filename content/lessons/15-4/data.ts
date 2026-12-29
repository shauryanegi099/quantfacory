import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You compute delta from two prices, each with its own random numbers. You make the bump ten times smaller. What happens to the noise of delta?",
      options: [
        { text: "It gets ten times smaller", why: "The *bias* gets smaller, even a hundred times. The noise of the two prices stays, and it is now divided by a smaller number." },
        { text: "It stays the same", why: "That is true with common random numbers and a payoff without a jump. With fresh numbers the luck of the two prices does not cancel." },
        { text: "It gets ten times larger", correct: true, why: "The noise of the difference does not depend on the bump. You divide it by $2h$." },
      ],
    },
    {
      question: "For which payoff is the average of the slopes on the paths not the delta?",
      options: [
        { text: "$\\max(S_T - K, 0)$, because of the kink", why: "A path ends exactly at the kink with probability 0, and near it the payoff changes little. A kink does no harm." },
        { text: "10 if $S_T > K$, else 0", correct: true, why: "The payoff jumps. Each path says 0, and the paths that would cross the strike are never counted." },
        { text: "$\\max(A - K, 0)$ with the average $A$ of twelve prices", why: "This is continuous in every price, and each price is $S$ times a factor. The method works well here." },
      ],
    },
    {
      question: "The program prints a delta of 0.0000 ± 0.0000 from 100,000 paths. What does the range tell you?",
      options: [
        { text: "Only that all paths said the same number", correct: true, why: "The range measures how much the paths differ. It cannot see a part of delta that no path reports." },
        { text: "Delta is zero, with very high certainty", why: "This would be right if the average of the slopes were the delta. With a jump in the payoff it is not." },
        { text: "You need more paths", why: "More paths repeat the same answer. The mistake is in the method, not in the number of paths." },
      ],
    },
    {
      question: "Why may the payoff jump if you use the likelihood ratio method?",
      options: [
        { text: "Because the weights are zero near the jump", why: "The weights know nothing about the payoff. They depend on the random numbers only." },
        { text: "Because it uses a small bump in the background", why: "There is no bump. The slope is taken by hand, before the program runs." },
        { text: "Because the variance is smaller", why: "For a call it is larger. Freedom for the payoff has a price." },
        { text: "Because only the density is differentiated, and it is smooth", correct: true, why: "Today's price stands in the density. The payoff is only multiplied by the result." },
      ],
    },
    {
      question: "A contract on twelve dates has its first date tomorrow. Which delta gets a very wide range?",
      options: [
        { text: "The slope along the path", why: "It is $e^{-rT}\\,\\mathbf 1\\{A > K\\}\\,A/S$ and contains no time to the first date. In our test its spread did not change." },
        { text: "The one with weights", correct: true, why: "The score is $Z_1/(S\\sigma\\sqrt{t_1})$. A short $t_1$ makes it large, with both signs." },
        { text: "A bump of 1 with common random numbers", why: "It is close to the slope along the path, so it stays precise too." },
      ],
    },
    {
      question: "A payoff has a sloping part and a jump. What is the best repair?",
      options: [
        { text: "Cut it in two: slopes for the continuous part, weights for the jump", correct: true, why: "Each part gets the method that is right for it, and the sum is the delta of the whole contract." },
        { text: "Use the slope along the path and double the number of paths", why: "The part of the jump is still missing. The range gets narrower around a wrong number." },
        { text: "Bump by 0.0001 with common random numbers", why: "The answer is right on average. But the few paths that cross the jump count so much that the noise is very large." },
      ],
    },
  ],
  cards: [
    { id: "15.4/fresh", front: "Delta from two simulated prices with fresh random numbers: how does the best bump depend on the number of paths $n$?", back: "It is of the size $n^{-1/6}$, so it shrinks very slowly. For our call and 100,000 paths it is 6.5. The reason: the noise is divided by $2h$." },
    { id: "15.4/common", front: "What do common random numbers change, and for which payoff is that not enough?", back: "The noise of the two prices nearly cancels. For a payoff without a jump the bump may be tiny. With a **jump** the variance still grows like $1/h$." },
    { id: "15.4/pathwise", front: "When is the average of the slopes on the paths equal to the slope of the price?", back: "When the slope exists with probability 1 and the change of the payoff is at most $L\\,\\lvert h\\rvert$ with $\\mathbb E[L] < \\infty$. In practice: the payoff is **continuous** in the input. A kink is fine." },
    { id: "15.4/call", front: "What does one path say about the delta of a call?", back: "$e^{-rT}\\,\\mathbf 1\\{S_T > K\\}\\,S_T/S$, if the last price is $S$ times a factor." },
    { id: "15.4/weights", front: "How does the likelihood ratio method find a delta, and what must the payoff not contain?", back: "Average of payoff times score. For the lognormal price the score is $Z/(S\\sigma\\sqrt T)$. The payoff $g(S_T)$ must not contain today's price $S$ itself." },
    { id: "15.4/gamma", front: "Why does a second slope along the path fail for the gamma of a call, and what works?", back: "The first slope jumps at the strike. Take **one weight and one slope**: $e^{-rT}\\,\\mathbf 1\\{S_T > K\\}\\,\\frac{K Z}{S^2\\sigma\\sqrt T}$." },
    { id: "15.4/check", front: "How do you find out that a Greek misses a jump?", back: "Compute it again with a bump and common random numbers, at two bump sizes. The range of the first method does not show the mistake." },
  ],
  model: {
    title: "Greeks from simulated paths",
    decision: "How many shares to hold against an option that is priced by simulation, and which method to trust for that number.",
    equation: "\\hat\\Delta = \\frac1n\\sum_{i=1}^n e^{-rT}\\,\\mathbf 1\\{S_T^{(i)} > K\\}\\,\\frac{S_T^{(i)}}{S} \\quad\\text{or}\\quad \\frac1n\\sum_{i=1}^n X_i\\,\\frac{Z_i}{S\\sigma\\sqrt T}",
    assumptions: "The last price is S times a factor (reasonable). The payoff has no jump, for the first formula (look at the contract). Volatility stays when the share moves (false).",
    check: "In 2,000 small runs about 95% of the ranges hold the known delta. For the contract with a jump, the slope along the path holds it in none.",
    matters: "Whether the payoff jumps. After that, for the weights, the time to the first date.",
    trust: "Slopes along the path for continuous payoffs. Weights for bets.",
    doubt: "A single method with a tight range, for a contract whose text says \"pays only if\".",
  },
};
