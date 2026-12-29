import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What makes an arrow $v$ an eigenvector of a matrix $A$?",
      options: [
        { text: "$Av$ has the same length as $v$", why: "Length may change freely. An arrow that keeps its length can still be turned, and then it is not an eigenvector." },
        { text: "$Av$ lies on the same line as $v$", correct: true, why: "$Av = \\lambda v$ says that the new arrow is a multiple of the old one. It may be longer, shorter or turned round." },
        { text: "$Av$ is at a right angle to $v$", why: "This mixes up two facts. The eigenvectors of a symmetric matrix are at right angles to **each other**. Each one lies on the same line as its own image." },
      ],
    },
    {
      question: "A table of correlations has the eigenvalues 1.9, 1.2 and −0.1. What do you conclude?",
      options: [
        { text: "One of the three quantities is negatively correlated with the others", why: "Negative correlations are allowed and do not cause a negative eigenvalue on their own. An eigenvalue here is the variance of a mix." },
        { text: "There is a mix that lowers the risk below zero, so buy it", why: "No portfolio has a negative variance. The number shows that the table is wrong, not that the mix is good." },
        { text: "No real quantities can have these correlations", correct: true, why: "The mix along that direction would have a variance of −0.1. A variance is an average of squares, so the table is impossible." },
      ],
    },
    {
      question: "You want two draws with a correlation of 0.6 and a spread of 1 each. The first is $Z_1$. What is the second?",
      options: [
        { text: "$0.6 Z_1 + 0.8 Z_2$", correct: true, why: "The variances add up to $0.36 + 0.64 = 1$, and the shared part gives a correlation of 0.6." },
        { text: "$0.6 Z_1 + 0.4 Z_2$", why: "Here the weights add up to 1, but variances add with squared weights: $0.36 + 0.16 = 0.52$. The spread is too small and the correlation comes out as 0.83." },
        { text: "$0.6 Z_1 + Z_2$", why: "The variance is $0.36 + 1 = 1.36$, so the second draw swings too much, and the correlation comes out as 0.51." },
      ],
    },
    {
      question: "Two shops have sales with a variance of 400 each and a covariance of 200. What is the variance of their total?",
      options: [
        { text: "800", why: "That is the answer for unrelated shops. Here they share good and bad days, and the covariance counts twice." },
        { text: "1,000", why: "The covariance appears twice in the table, once for each order of the pair. Only one of them was added here." },
        { text: "1,200", correct: true, why: "With weights $(1,1)$, $w^\\top\\Sigma w$ adds up all four entries: $400 + 200 + 200 + 400$." },
      ],
    },
    {
      question: "You estimate the covariance matrix of 10 shares from 60 days and let a computer pick the mix with the lowest variance. What should you expect?",
      options: [
        { text: "The mix will be about as calm as the estimate says", why: "It would be for a mix chosen beforehand. This one was chosen because the data made it look calm, and part of that was luck." },
        { text: "The mix will be riskier than the estimate says", correct: true, why: "The smallest eigenvalue of an estimated table is too small on average. In the lesson 12.1% was promised and 19.5% was real." },
        { text: "The mix will be calmer than the estimate says", why: "The error goes the other way. A search for the smallest number picks up errors that make it smaller." },
      ],
    },
    {
      question: "Every pair in a group of 50 shares has the same correlation. Can it be −0.2?",
      options: [
        { text: "No", correct: true, why: "The direction (1, 1, …, 1) has the eigenvalue $1 + 49 \\times (-0.2) = -8.8$. The lowest possible value is $-1/49$, about −0.02." },
        { text: "Yes, any number between −1 and 1 is allowed", why: "That holds for a single pair. In a table, the numbers limit each other, and the limit gets tighter with every share." },
        { text: "Yes, but only if the volatilities are small", why: "Volatilities scale rows and columns. They never turn an impossible table of correlations into a possible one." },
      ],
    },
  ],
  cards: [
    { id: "0.7/definition", front: "What are an eigenvector and an eigenvalue of a matrix $A$?", back: "A direction $v \\ne 0$ that the matrix does not turn, and the factor $\\lambda$ by which it is stretched: $Av = \\lambda v$." },
    { id: "0.7/spectral", front: "What does the spectral theorem promise, and for which matrices?", back: "For **symmetric** real matrices: $n$ eigenvectors at right angles to each other, with real eigenvalues." },
    { id: "0.7/variance", front: "How do you get the variance of a mix $w$ from a covariance matrix, and what does it become in the own directions?", back: "$w^\\top\\Sigma\\,w = \\sum_i \\lambda_i c_i^2$ with $c_i = v_i^\\top w$. Each direction adds its own part." },
    { id: "0.7/psd", front: "When is a symmetric table a possible covariance matrix, and how do you test it?", back: "When it is **positive semi-definite**: no mix has a negative variance. Test: the smallest eigenvalue is zero or more." },
    { id: "0.7/cholesky", front: "What is the Cholesky factor, and what is it used for?", back: "A triangular $L$ with $LL^\\top = \\Sigma$. Then $X = LZ$ turns independent standard draws into draws with covariance matrix $\\Sigma$." },
    { id: "0.7/pair", front: "Give the recipe for two standard draws with correlation $\\rho$.", back: "$X_1 = Z_1$ and $X_2 = \\rho Z_1 + \\sqrt{1-\\rho^2}\\,Z_2$." },
    { id: "0.7/estimated", front: "Why is the \"safest\" portfolio from a short history riskier than it looks?", back: "The search picks the mix with the smallest variance **in the data**. Part of that calm was luck, so the smallest eigenvalue is too small on average." },
  ],
  model: {
    title: "Risk of a portfolio from a covariance matrix",
    decision: "How much money may go into a mix of shares without breaking a risk limit, and whether the table behind the answer can be right.",
    equation: "\\sigma_w = \\sqrt{w^\\top\\Sigma\\,w}, \\qquad \\Sigma = LL^\\top, \\qquad X = LZ",
    assumptions: "The table is symmetric and positive definite (checked). Volatilities and correlations stay the same (doubtful). We know them (doubtful). Bell curves with one link for each pair (false).",
    check: "$LL^\\top$ gives back the table, the eigenvalues add up to the variances, and 100,000 simulated years have the volatility the formula gives.",
    matters: "The correlation. It takes the risk of the example from 11.5% to 23.2%, and it is the input that is known least.",
    trust: "The arithmetic for a mix that was chosen before looking at the data.",
    doubt: "The risk of a mix that was chosen because the data made it look safe, and any statement about joint crashes.",
  },
};
