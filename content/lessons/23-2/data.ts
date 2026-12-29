import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You measure the correlations of 100 unrelated assets on 250 days. What do the eigenvalues look like?",
      options: [
        { text: "They are all close to 1, as in truth", why: "Each correlation is only a little wrong, but there are 4,950 of them, and the errors add up." },
        { text: "They spread from about 0.14 to 2.66", correct: true, why: "These are the edges (1 ± √0.4)². The pattern depends only on N/T." },
        { text: "They spread without any limit", why: "For normal days the band is sharp. Hardly any eigenvalue leaves it." },
      ],
    },
    {
      question: "What does the portfolio with the least risk, built on a measured matrix, bet on?",
      options: [
        { text: "On the errors of the matrix that make risk look small", correct: true, why: "The computer cannot tell a true hedge from a lucky one. It takes the best-looking ones." },
        { text: "On the assets with the lowest volatility only", why: "It uses correlations as well, and that is where most of the errors are." },
        { text: "On nothing, that is why its risk is small", why: "Its small risk is a promise. The true risk is much larger." },
      ],
    },
    {
      question: "A common movement has the true eigenvalue 1.5 among 100 assets. You have 250 days. What can you do to see it?",
      options: [
        { text: "Look at the largest eigenvector more closely", why: "Below the limit this vector has nothing to do with the true direction." },
        { text: "Use twice as many assets of the same kind", why: "This can help, because the eigenvalue of a common movement grows with the number of assets. But so does N/T, and here you were not told that the movement reaches them." },
        { text: "Collect 1,000 days", correct: true, why: "Then the limit is 1 + √0.1 = 1.32, and 1.5 lies above it." },
      ],
    },
    {
      question: "An eigenvalue of 2.9 stands a little above the edge of 2.66. What is the first doubt?",
      options: [
        { text: "It must be a real factor, since it lies outside", why: "The edge is made for calm, independent days. Markets are neither." },
        { text: "Days that are wild for all assets push noise over the edge", correct: true, why: "In the lesson, noise with a tail index of 10 reaches 3.3 on average." },
        { text: "The computer made a rounding error", why: "Rounding errors are about 10⁻¹⁵ here." },
      ],
    },
    {
      question: "With 2,000 days and 100 assets, the cleaned matrix gives a slightly worse portfolio than the measured one. Why?",
      options: [
        { text: "Cleaning needs few days to work", why: "It is the other way round: with many days there is less to clean." },
        { text: "It is chance", why: "It happens for a reason, and in every run." },
        { text: "Cleaning also removes true small differences", correct: true, why: "Inside the band it replaces everything by one average. With many days some of what was there had been learned correctly." },
      ],
    },
  ],
  cards: [
    { id: "23.2/edges", front: "Between which edges do the eigenvalues of pure noise lie?", back: "$(1 \\pm \\sqrt q)^2$ with $q = N/T$. For 100 assets and 250 days: 0.14 to 2.66." },
    { id: "23.2/spread", front: "Average and variance of the eigenvalues of pure noise?", back: "Average 1, variance about $q = N/T$. The truth is 1 with variance 0." },
    { id: "23.2/promise", front: "How much too good is the promise of the least-risk portfolio?", back: "The true variance is about $1/(1-q)^2$ times the promised one. With $q = 0.4$ the risk is 1.67 times as large." },
    { id: "23.2/visible", front: "From which strength on can a common movement be seen?", back: "When its true eigenvalue is above $1 + \\sqrt{N/T}$. Below that, it is hidden in the noise." },
    { id: "23.2/clean", front: "How do you clean a correlation matrix?", back: "Keep eigenvalues above $(1+\\sqrt q)^2$. Replace all others by their average. Put ones back on the diagonal." },
    { id: "23.2/wild", front: "Why do real eigenvalues cross the edge without a real factor?", back: "Wild days carry most of the weight, so there are fewer effective days than you think." },
  ],
  model: {
    title: "Noise band for correlations",
    decision: "Which part of a measured correlation matrix to use when building a portfolio.",
    equation: "\\lambda_\\pm = (1 \\pm \\sqrt{N/T})^2",
    assumptions: "The days are independent and alike (false: wild days push noise over the edge). The noise is the same for all assets once each is scaled (doubtful). N and T are large, with a fixed ratio (reasonable).",
    check: "The average square of the eigenvalues is 1 + (N+1)/T, and promise and truth of the least-risk portfolio match their theorems.",
    matters: "The ratio N/T. At 0.8 the measured portfolio has more than twice the least possible risk, and at 0.05 nearly none is lost.",
    trust: "The size of the noise, and that the promise is too good.",
    doubt: "Single eigenvalues close to the edge, and all numbers when weeks are calm and wild by turns.",
  },
};
