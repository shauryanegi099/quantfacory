import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You know the exposures of two shares and the covariances of the factors. Which condition lets you compute the covariance of the shares from them?",
      options: [
        { text: "The factors must be uncorrelated with each other", why: "Not needed. Their covariances stand in $F$, and the formula $BFB^\\top + D$ uses them." },
        { text: "The residuals must be normal", why: "Covariances do not depend on the shape of the distribution." },
        { text: "The residuals of the two shares must be uncorrelated", correct: true, why: "Then everything they share comes through the factors. If the residuals move together, a common part is missing in the model." },
      ],
    },
    {
      question: "An equal mix of 100 shares has an average own variance of 900 and a factor variance of 256. You double the number of shares. What happens to the variance?",
      options: [
        { text: "It falls from 265 to 260.5", correct: true, why: "The own part goes from $900/100 = 9$ to 4.5. The factor part of 256 does not care about the number of shares." },
        { text: "It halves", why: "Only the own part halves. It was a small part of the total already." },
        { text: "It stays the same", why: "The own part still falls a little. But there is not much left to gain." },
      ],
    },
    {
      question: "You compute principal components of 50 shares, and the second one looks like \"banks against the rest\". What have you shown?",
      options: [
        { text: "That a bank factor moves the market", why: "The component describes how shares moved together. A turned set of factors describes it just as well." },
        { text: "That this direction explains much common movement in these data", correct: true, why: "The name is your interpretation. To test it, compare the component with something you can observe, such as an index of banks." },
        { text: "That banks earn a premium", why: "Components are about movement. Whether a factor pays is another question." },
      ],
    },
    {
      question: "A risk report gives a position a part of −24% of the variance. What does it mean?",
      options: [
        { text: "An error, since variances cannot be negative", why: "The total cannot. A single part contains covariances, and those can be negative." },
        { text: "The position will lose money", why: "The report says nothing about gains. It is about how the position moves with the rest." },
        { text: "The position cancels risk of the others", correct: true, why: "It moves against them. A little more of it would lower the risk of the portfolio." },
      ],
    },
    {
      question: "A model with one factor beats the plain covariance matrix with 60 days of data and loses with 500. Why?",
      options: [
        { text: "The model has an error that does not shrink, and the plain matrix has noise that does", correct: true, why: "With few days the noise of many pairs is the larger evil. With many days it is gone, and the missing factors remain." },
        { text: "Factor models only work on short samples", why: "In the animation, the model with all three factors beats the plain matrix at every length shown. This one has too few." },
        { text: "The market changed after 60 days", why: "In the example nothing changes. All data come from the same made-up world." },
      ],
    },
  ],
  cards: [
    { id: "18.4/model", front: "What does a factor model claim beyond a regression on factors?", back: "That the residuals of different assets are uncorrelated. All common movement goes through the factors." },
    { id: "18.4/sigma", front: "Covariance matrix from a factor model?", back: "$\\Sigma = BFB^\\top + D$, with exposures $B$, factor covariances $F$ and own variances on the diagonal of $D$." },
    { id: "18.4/count", front: "Why does a factor model help with 500 shares?", back: "With 5 factors it needs 3,015 numbers instead of 125,250, and its matrix can be inverted." },
    { id: "18.4/ways", front: "Three ways to get factors?", back: "Observe the factors and regress over time. Give the exposures and regress over assets, day by day. Or take principal components of the returns." },
    { id: "18.4/split", front: "Risk of a portfolio with exposures $x = B^\\top w$?", back: "$x^\\top Fx + \\sum_i w_i^2\\sigma_i^2$: factor risk and own risk. Factor $k$ gets the part $x_k(Fx)_k$, which can be negative." },
    { id: "18.4/hidden", front: "How do you find a forgotten factor?", back: "Look at the correlations of the residuals. If a group of assets has residuals that move together, something common is missing." },
  ],
  model: {
    title: "Risk from exposures",
    decision: "Which exposure to cut when a portfolio has too much risk.",
    equation: "\\sigma_p^2 = x^\\top F x + \\sum_i w_i^2\\sigma_i^2, \\quad x = B^\\top w",
    assumptions: "Residuals are uncorrelated with each other (doubtful). Exposures are constant (doubtful). A few influences explain most common movement (reasonable). Volatilities do not change (false).",
    check: "Simulated returns have the volatilities of the formula, and turning the factors leaves the covariance matrix as it was.",
    matters: "The number of factors. Too few leave a lasting error, and too many describe noise.",
    trust: "The split between common and own risk of a broad portfolio.",
    doubt: "The own part of a portfolio in one corner of the market, where a forgotten factor can hide.",
  },
};
