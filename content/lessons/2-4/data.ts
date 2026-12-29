import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "When is $\\mathbb E[X + Y] = \\mathbb E[X] + \\mathbb E[Y]$ true?",
      options: [
        { text: "Only if $X$ and $Y$ are independent", why: "Independence makes variances add. Averages do not need it. In the hat, the results depend on each other and the averages still add." },
        { text: "Whenever both averages exist", correct: true, why: "The proof adds up outcome by outcome and never uses how $X$ and $Y$ are linked." },
        { text: "Only if $X$ and $Y$ have the same distribution", why: "The two parts may be as different as you like, such as the number of cakes sold and the rain in millimetres." },
      ],
    },
    {
      question: "$A$ is an event with probability 0.3. What are the expected value and the variance of its indicator?",
      options: [
        { text: "0.3 and 0.21", correct: true, why: "The expected value is the probability, and the variance is $0.3 \\times 0.7$." },
        { text: "0.3 and 0.09", why: "0.09 is the square of the average. The variance is $\\mathbb E[\\mathbf 1^2] - 0.09 = 0.3 - 0.09$, because $1^2 = 1$." },
        { text: "0.5 and 0.25", why: "Those numbers belong to a fair coin. Here the event happens in 30% of cases." },
      ],
    },
    {
      question: "Demand is 55 on average. You work out the profit for a demand of exactly 55. What have you found?",
      options: [
        { text: "The average profit", why: "That would be right only if profit were a straight line in demand. Here extra customers find empty shelves." },
        { text: "The lowest possible profit", why: "On a day with fewer customers the profit is lower than this." },
        { text: "The profit on an average day, which is more than the average profit", correct: true, why: "Days with few customers cost you, and days with many cannot make up for it. In the lesson it was 110 against 96.5." },
      ],
    },
    {
      question: "You double a position. What happens to the variance and to the standard deviation of its result?",
      options: [
        { text: "Both double", why: "The variance is in squared units, so it grows with the square of the position." },
        { text: "The variance is 4 times as large, the standard deviation 2 times", correct: true, why: "$\\operatorname{Var}(2X) = 4\\operatorname{Var}(X)$, and the square root of 4 is 2." },
        { text: "The variance is 2 times as large, the standard deviation 4 times", why: "It is the other way round, and the factor for the standard deviation is the size of the position itself." },
      ],
    },
    {
      question: "Bad days come in clusters instead of evenly, with the same overall chance of 1%. What changes in the number of bad days per year?",
      options: [
        { text: "The spread, but not the average", correct: true, why: "The average count is 252 times 1% either way. Linked days make the count swing more from year to year." },
        { text: "The average, but not the spread", why: "The average only needs the chance of each day. It is the variance that depends on the links." },
        { text: "Both", why: "By linearity, the average cannot change as long as the chance of each day is 1% overall." },
      ],
    },
    {
      question: "A forecast must be one number $c$, and you pay the squared distance to the result. Which $c$ is best on average?",
      options: [
        { text: "The most likely value", why: "That gives the highest chance of being exactly right, but it can be far from the other values, and squares punish that." },
        { text: "The value in the middle of the range", why: "The middle of the range ignores the probabilities. Rare values far out would count as much as common ones." },
        { text: "The expected value", correct: true, why: "The average cost is $\\operatorname{Var}(X) + (\\mu - c)^2$, and only the second part depends on $c$." },
      ],
    },
  ],
  cards: [
    { id: "2.4/linearity", front: "What does linearity of expectation say, and what does it *not* require?", back: "$\\mathbb E[X+Y] = \\mathbb E[X] + \\mathbb E[Y]$. It does **not** require independence." },
    { id: "2.4/indicator", front: "What is the indicator trick for counting?", back: "Write the count as a sum of 0 or 1 variables, one for each event. The expected count is the **sum of the probabilities**." },
    { id: "2.4/hat", front: "$n$ people draw names from a hat. How many draw their own, on average, and why?", back: "**One.** Each has a chance of $1/n$, and there are $n$ of them." },
    { id: "2.4/function", front: "How do you find $\\mathbb E[g(X)]$, and what is the common mistake?", back: "Average $g(x)$ over the values of $X$. The mistake is to put the average into $g$: $g(\\mathbb E[X])$ is something else." },
    { id: "2.4/variance", front: "Give both formulas for the variance.", back: "$\\mathbb E[(X-\\mu)^2] = \\mathbb E[X^2] - \\mu^2$." },
    { id: "2.4/scale", front: "What is $\\operatorname{Var}(aX+b)$?", back: "$a^2\\operatorname{Var}(X)$. The shift $b$ does not matter." },
    { id: "2.4/sum", front: "When do variances add?", back: "When the parts are independent (or have no covariance). Links between them can make the variance of the sum much larger." },
    { id: "2.4/clusters", front: "A 99% limit is broken 7 times in a year. Is it wrong?", back: "Expected: 2.5. If days are independent, 7 or more happens in 1.4% of years. If bad days cluster, it can happen in 1 year out of 10. Check for clusters first." },
  ],
  model: {
    title: "Counting the breaches of a risk limit",
    decision: "Whether seven bad days in a year mean that the limit is wrong.",
    equation: "N = \\sum_{i=1}^{n} \\mathbf 1_{A_i}, \\qquad \\mathbb E[N] = np, \\qquad \\operatorname{sd}(N) = \\sqrt{np(1-p)}",
    assumptions: "The chance is 1% over the long run (the claim we test). Every day has the same chance (doubtful). Days are independent (false in most markets, and only the spread needs it).",
    check: "Simulated years agree with the average and the standard deviation. Years without a bad day come out at 7.9%, which is 0.99 to the power 252.",
    matters: "For the average, only the chance per day. For the spread, how strongly bad days cluster.",
    trust: "The expected count. It needs no assumption about links between days.",
    doubt: "Any probability computed as if days were independent. On clustered data it made a normal year look like an alarm.",
  },
};
