import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You double the size of a sample that was collected in a biased way. What happens to the error?",
      options: [
        { text: "Both the bias and the standard error get smaller", why: "Only the standard error shrinks. The bias comes from how the data were collected, and the new data were collected in the same way." },
        { text: "The standard error shrinks and the bias stays", correct: true, why: "You become more certain of the wrong number. That is why bias is the more dangerous of the two." },
        { text: "Nothing changes", why: "The spread of the estimates does fall, by a factor of about 1.4." },
      ],
    },
    {
      question: "Rule A is unbiased with a standard error of 4. Rule B has a bias of 2 and a standard error of 3. Which has the smaller typical error for a single estimate?",
      options: [
        { text: "Rule B, with 3.6", correct: true, why: "$\\sqrt{2^2 + 3^2} = 3.6$, which is less than 4." },
        { text: "Rule A, because it is unbiased", why: "Unbiased means right on average. For a single estimate the spread counts as well, and here it counts more." },
        { text: "Rule A, because B has 2 + 3 = 5", why: "Bias and standard error add in squares, not directly." },
      ],
    },
    {
      question: "You have five years of returns. You switch from monthly to daily prices. What gets more precise?",
      options: [
        { text: "The average yearly return", why: "It depends only on the first and the last price. Its standard error is $\\sigma/\\sqrt T$ and counts years." },
        { text: "Both, there are 21 times more data", why: "More rows do not always mean more information. For the average return, the prices in between cancel." },
        { text: "The volatility", correct: true, why: "Its standard error is $\\sigma/\\sqrt{2n}$, and $n$ grows from 60 to 1,260. The error falls by a factor of 4.6." },
      ],
    },
    {
      question: "$s^2$ is unbiased for $\\sigma^2$. Is $s$ unbiased for $\\sigma$?",
      options: [
        { text: "Yes, a square root does not change that", why: "It does. The average of square roots is not the square root of the average." },
        { text: "No, $s$ is too small on average", correct: true, why: "The square root is concave, so by Jensen $\\mathbb E[s] \\le \\sqrt{\\mathbb E[s^2]} = \\sigma$. For 20 normal returns the gap is 1.3%." },
        { text: "No, $s$ is too large on average", why: "The direction is the other way round. A concave function pulls the average down." },
      ],
    },
    {
      question: "The volatility over the last 60 days is 25%. What is a fair 95% range, for normal returns?",
      options: [
        { text: "About 24.5% to 25.5%", why: "That is far too narrow. The standard error is $25/\\sqrt{120} = 2.3$ points." },
        { text: "About 18.7% to 31.3%", why: "That uses $\\sqrt{n}$ and not $\\sqrt{2n}$. It is the right error for an average, not for a volatility." },
        { text: "About 20.5% to 29.5%", correct: true, why: "$25 \\pm 1.96 \\times 25/\\sqrt{120}$. With fat tails it would be wider still." },
      ],
    },
  ],
  cards: [
    { id: "3.1/mse", front: "How do bias and variance combine into the error of an estimator?", back: "$\\mathbb E[(\\hat\\theta-\\theta)^2]=\\text{bias}^2+\\text{variance}$." },
    { id: "3.1/n-1", front: "Why is the sample variance divided by $n-1$?", back: "The sample lies too close to its own mean. The sum of squared distances averages $(n-1)\\sigma^2$, for any shape with a finite variance." },
    { id: "3.1/vol", front: "Standard error of a volatility from $n$ daily returns?", back: "About $\\sigma/\\sqrt{2n}$ for normal returns: 16% of the volatility for 20 days, 9% for 60, 4.5% for 250. Larger with fat tails." },
    { id: "3.1/mean-return", front: "A stock has a volatility of 20%. How well do five years of daily prices show its average yearly return?", back: "Standard error $20/\\sqrt5=8.9$ points. Only the number of years counts, not the number of prices." },
    { id: "3.1/shrink", front: "Why can a biased rule beat an unbiased one?", back: "Pulling an estimate towards a fixed value adds a little squared bias and removes more variance. The gain is large when the noise is large compared with the truth." },
    { id: "3.1/delta", front: "Standard error of $g(\\hat\\theta)$?", back: "About $|g'(\\theta)|\\,\\text{SE}(\\hat\\theta)$, for a smooth $g$ and a small error. This is the delta method." },
    { id: "3.1/taxi", front: "You see $n$ taxi numbers, the largest is $M$. An unbiased estimate of the number of taxis?", back: "$M(1+\\frac1n)-1$: add one more average gap after the largest number." },
  ],
  model: {
    title: "The error of a volatility estimate",
    decision: "How many days of returns to use, and whether a difference in volatility is a reason to trade.",
    equation: "\\hat\\sigma=\\sqrt{252}\\;s_n,\\qquad \\operatorname{SE}(\\hat\\sigma)\\approx\\frac{\\hat\\sigma}{\\sqrt{2n}}",
    assumptions: "Independent days (reasonable for returns, apart from their size). Normal returns (doubtful). Constant volatility (false).",
    check: "Against the exact mean and spread for normal data at 5, 20, 60 and 250 days. The variance is right on average to 0.3%.",
    matters: "Whether the volatility moves. Then the error has a lowest point, near 20 days in the made-up example, and longer windows are worse.",
    trust: "The formula as the smallest possible error.",
    doubt: "The formula as the real error. In the made-up model with fat tails (Student's t with 5 degrees of freedom), the 20-day error rises from 3.2 to 5.0 points, and moving volatility adds a bias.",
  },
};
