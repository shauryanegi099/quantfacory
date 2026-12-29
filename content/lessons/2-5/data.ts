import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A factory makes 500 bulbs a day, and each is faulty with a chance of 0.4%, independently. Which distribution is a good short description of the number of faulty bulbs?",
      options: [
        { text: "Geometric with $p = 0.004$", why: "That would count the bulbs until the first faulty one. Here the number of bulbs is fixed and we count the faulty ones." },
        { text: "Poisson with $\\lambda = 2$", correct: true, why: "Many tries with a small chance: binomial with $np = 500 \\times 0.004 = 2$, which is close to Poisson." },
        { text: "Poisson with $\\lambda = 0.004$", why: "$\\lambda$ is the expected number for the whole day, and not the chance of one bulb." },
      ],
    },
    {
      question: "A trade wins with a chance of 40%, independently of the past. You just lost five in a row. What is the chance that the next one wins?",
      options: [
        { text: "More than 40%, a win is due", why: "Nothing is used up by losing. Independent tries keep no list of what happened." },
        { text: "Less than 40%, a bad run goes on", why: "That would need the trades to be linked. If you believe that, the assumption of independence is wrong, and it is worth testing." },
        { text: "40%", correct: true, why: "Independent tries have no memory. The five losses may still make you doubt that the 40% was right in the first place." },
      ],
    },
    {
      question: "Orders come at a steady rate of 4 a minute. What are the average and the standard deviation of the number in 9 minutes?",
      options: [
        { text: "36 and 6", correct: true, why: "The expected number is $4 \\times 9 = 36$. For a Poisson count the variance is also 36, so the standard deviation is 6." },
        { text: "36 and 36", why: "36 is the variance. The standard deviation is its square root." },
        { text: "36 and 18", why: "Standard deviations do not grow in proportion to time. Variances of independent minutes add up: 9 times 4." },
      ],
    },
    {
      question: "The number of trades per minute has an average of 20 and a variance of 90. What follows?",
      options: [
        { text: "The rate is 90 a minute", why: "The rate is the average count, 20. The variance says how the counts spread around it." },
        { text: "The counts are Poisson with a rate of 20", why: "Then the variance would be about 20 too. It is more than four times as large." },
        { text: "The trades do not come independently at one steady rate", correct: true, why: "For Poisson counts, average and variance agree. A changing rate or trades that trigger other trades make the variance larger." },
      ],
    },
    {
      question: "Why does the Poisson formula contain $e^{-\\lambda}$?",
      options: [
        { text: "It is the limit of $(1 - \\lambda/n)^n$, the chance that every slice is empty", correct: true, why: "With thinner and thinner slices, the chance of nothing at all settles at $e^{-\\lambda}$." },
        { text: "It makes large counts less likely", why: "It is the same factor for every $k$. Large counts are rare because of the $k!$ below the line." },
        { text: "It is the chance of exactly one event", why: "The chance of exactly one is $\\lambda e^{-\\lambda}$. The factor alone is the chance of none." },
      ],
    },
    {
      question: "A strategy had no crash in its 5 years. What is a fair statement about its crash rate?",
      options: [
        { text: "It is zero", why: "A strategy with one crash every five years gets through five years unharmed with a chance of 37%." },
        { text: "It could still be up to about 0.6 a year", correct: true, why: "At a rate of 0.6 a year, five quiet years have a chance of $e^{-3} = 5\\%$. Anything lower fits even better." },
        { text: "Nothing can be said", why: "Rates far above 0.6 a year are hard to believe after five quiet years. That is something." },
      ],
    },
  ],
  cards: [
    { id: "2.5/which", front: "Which distribution counts: (a) successes in $n$ tries, (b) tries until the first success, (c) events in a stretch of time?", back: "(a) Binomial. (b) Geometric. (c) Poisson. All three need independence and a constant chance or rate." },
    { id: "2.5/binomial", front: "Give the binomial probability, average and variance.", back: "$\\binom nk p^k(1-p)^{n-k}$, average $np$, variance $np(1-p)$." },
    { id: "2.5/geometric", front: "Each try works with chance $p$. How many tries until the first success, on average?", back: "$1/p$. With 10%, ten tries." },
    { id: "2.5/memory", front: "What does memoryless mean for the geometric distribution?", back: "$\\mathbb P(X > m+k \\mid X > m) = \\mathbb P(X > k)$. After $m$ failures the wait starts anew." },
    { id: "2.5/poisson", front: "Give the Poisson probability. What are its average and variance?", back: "$e^{-\\lambda}\\lambda^k/k!$. Average and variance are **both** $\\lambda$." },
    { id: "2.5/limit", front: "How does the Poisson distribution come out of the binomial?", back: "Cut time into $n$ slices with chance $\\lambda/n$ each and let $n$ grow." },
    { id: "2.5/ratio", front: "What is the quickest test of whether counts are Poisson?", back: "Variance divided by average. It should be **about 1**. Much more means that the rate changes or that events come in clusters." },
    { id: "2.5/three", front: "Nothing happened in $T$ years. How high could the yearly rate still be?", back: "About $3/T$. At that rate, a quiet record has a chance of $e^{-3} = 5\\%$." },
  ],
  model: {
    title: "Overload of an order system",
    decision: "How many orders a minute the system must be able to take.",
    equation: "\\mathbb P(N = k) = e^{-\\lambda}\\frac{\\lambda^k}{k!}, \\qquad \\text{overload} = 1 - \\sum_{k=0}^{c} \\mathbb P(N = k)",
    assumptions: "Many possible senders, each with a tiny chance in any second (reasonable). The rate is the same all day (false). Orders do not trigger other orders (false in fast markets).",
    check: "Slices of a minute with a small chance each give the same answer as the slices get thin. A simulation agrees, and its average and variance are both close to 3.",
    matters: "The rate in the busiest minutes, not the average of the day.",
    trust: "Counts within a period in which the rate is steady. There the variance is close to the average.",
    doubt: "One rate for a whole day. On data with a busy open and close, the model saw less than a third of the overloaded minutes.",
  },
};
