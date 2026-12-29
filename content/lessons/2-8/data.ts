import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You know the distribution of $X$ and the distribution of $Y$. What can you say about the variance of $X + Y$?",
      options: [
        { text: "It is the sum of the two variances", why: "Only if the covariance is 0. Nothing here says so." },
        { text: "Nothing exact. The link between the two is missing", correct: true, why: "The stall had the same two products three times, and the total swung by 178, 316 or 389. Only the joint table decides." },
        { text: "It is the square of the sum of the standard deviations", why: "That is the largest it can be, reached when the correlation is 1." },
      ],
    },
    {
      question: "$X$ is a return in percent. You now write it as a fraction, so 5 becomes 0.05. What happens to its covariance and its correlation with $Y$?",
      options: [
        { text: "Both are divided by 100", why: "The correlation is divided by the standard deviation of $X$, which also shrinks by 100. The two effects cancel." },
        { text: "Neither changes", why: "The covariance is an average of products with $X$ in them, so it shrinks with $X$." },
        { text: "The covariance is divided by 100, the correlation stays", correct: true, why: "Covariance carries the units of both quantities. Correlation has none, which is why it can be compared." },
      ],
    },
    {
      question: "The correlation of $X$ and $Y$ is exactly 0. Which statement is always true?",
      options: [
        { text: "$\\operatorname{Var}(X+Y) = \\operatorname{Var}(X) + \\operatorname{Var}(Y)$", correct: true, why: "The extra term is twice the covariance, and that is 0. Nothing more is needed." },
        { text: "$X$ and $Y$ are independent", why: "The curve in the animation has correlation 0, and $Y$ is computed from $X$. Zero correlation only rules out a straight-line link." },
        { text: "Knowing $X$ does not help to predict $Y$", why: "It does not help a straight line. A curve may predict $Y$ perfectly." },
      ],
    },
    {
      question: "A has a volatility of 20%, B of 25%. When does moving a little money from A to B lower the total risk?",
      options: [
        { text: "Never, because B is riskier", why: "What counts is how much of B's movement is already in A." },
        { text: "Only if the correlation is negative", why: "Zero or even a moderate positive correlation is enough here." },
        { text: "Whenever the correlation is below 0.8", correct: true, why: "The turning point is $\\sigma_A/\\sigma_B = 20/25 = 0.8$. Below it the first bit of B lowers the risk." },
      ],
    },
    {
      question: "You are long one asset and short another, each with a volatility of 30%. The correlation falls from 0.9 to 0.5. What happens to your risk?",
      options: [
        { text: "It falls, because low correlation diversifies", why: "That holds for two assets you *own*. When one is sold short, the sign of the covariance term turns around." },
        { text: "It more than doubles", correct: true, why: "The volatility of the difference is $0.3\\sqrt{2-2\\rho}$: 13.4% at 0.9 and 30% at 0.5." },
        { text: "It does not change, because the two volatilities are the same", why: "The risk of a difference depends on how closely the two move together. That has just changed." },
      ],
    },
    {
      question: "Two series show a correlation of 0.35 over 400 days. What do you look at first?",
      options: [
        { text: "The scatter plot", correct: true, why: "One wild day or a few of them can make the whole number, and a curve can hide behind it. The picture shows both." },
        { text: "Nothing more, 400 days are enough", why: "They are enough only if no single day carries much weight. The number alone cannot tell you." },
        { text: "Which of the two causes the other", why: "First find out if there is a link at all. And both may follow a third thing, like the weather at the beach." },
      ],
    },
  ],
  cards: [
    { id: "2.8/covariance", front: "What is the covariance of $X$ and $Y$, in words and as a formula you can compute with?", back: "The average product of the distances from the mean: $\\mathbb E[XY] - \\mathbb E[X]\\,\\mathbb E[Y]$." },
    { id: "2.8/sum", front: "$\\operatorname{Var}(aX+bY) = {}$?", back: "$a^2\\sigma_X^2 + b^2\\sigma_Y^2 + 2ab\\,\\rho\\,\\sigma_X\\sigma_Y$. For a long-short trade $b$ is negative, and so is the last term." },
    { id: "2.8/bound", front: "Why is a correlation always between −1 and 1?", back: "$\\operatorname{Var}(X/\\sigma_X \\pm Y/\\sigma_Y) = 2 \\pm 2\\rho$, and a variance is never negative." },
    { id: "2.8/zero", front: "Does zero correlation mean independence?", back: "No. Independence gives zero correlation, but not the other way round: $Y = X^2$ with a symmetric $X$ has correlation 0." },
    { id: "2.8/dip", front: "When does a little of a riskier asset B lower the risk of a portfolio in A?", back: "When $\\rho < \\sigma_A/\\sigma_B$." },
    { id: "2.8/floor", front: "You hold $n$ equal assets with pairwise correlation $\\rho > 0$. What is left of the volatility $\\sigma$ when $n$ is large?", back: "$\\sigma\\sqrt{\\rho}$. The shared part cannot be diversified away." },
  ],
  model: {
    title: "Risk of a two-asset portfolio",
    decision: "Whether to move money from a calm asset into a riskier one, and how much.",
    equation: "\\sigma^2 = (1-w)^2\\sigma_A^2 + w^2\\sigma_B^2 + 2w(1-w)\\,\\rho\\,\\sigma_A\\sigma_B",
    assumptions: "Volatilities are finite (reasonable). They are known (doubtful). One correlation holds for calm and wild days (false). Standard deviation is a full description of risk (doubtful).",
    check: "200,000 simulated years agree within three standard errors. At correlation 1 the risks add up, at −1 they can cancel completely.",
    matters: "The correlation most, then the volatility of B, then the share.",
    trust: "It for ordinary days, and for the direction: a low correlation lowers risk.",
    doubt: "It on the worst days. Falls come together more often than one correlation says.",
  },
};
