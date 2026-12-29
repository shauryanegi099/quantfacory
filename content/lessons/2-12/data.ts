import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Households in a town have an average income of 30,000. At most what share can earn 150,000 or more?",
      options: [
        { text: "20%", correct: true, why: "$30{,}000/150{,}000 = 1/5$. If more than a fifth earned that much, their income alone would push the average above 30,000." },
        { text: "It cannot be said without the standard deviation", why: "With the spread you could say more, but the average already gives a cap, because incomes are never negative." },
        { text: "Almost nobody, it is five times the average", why: "Five times the average sounds extreme, but the average alone cannot rule out one household in five. That is a cap, not a forecast." },
      ],
    },
    {
      question: "A trader's daily profit averages 0. Why can you not use Markov's inequality to cap the chance of a profit above 50,000?",
      options: [
        { text: "Because profits are not normally distributed", why: "Markov never asks for a shape. That is its strength." },
        { text: "Because the variance is unknown", why: "Markov does not use the variance. Chebyshev does." },
        { text: "Because profits can be negative", correct: true, why: "Losses can pay for any number of gains while the average stays at 0. The proof needs $X \\ge 0$ in its first step." },
      ],
    },
    {
      question: "Two return series have the same mean and the same standard deviation. What do you know about how often each falls by more than four standard deviations?",
      options: [
        { text: "It is the same for both", why: "The spread fixes a cap, not the chance itself. The bell curve and the fat-tailed shape in the animation differ about a hundredfold at that distance." },
        { text: "Only that it is at most 1 in 17 for each", correct: true, why: "That is Cantelli with $k=4$. Anything sharper needs knowledge of the shape." },
        { text: "Nothing at all", why: "You know the cap. More than 1 day in 17 would need a larger standard deviation." },
      ],
    },
    {
      question: "For which of these is the average outcome **smaller** than the outcome of the average?",
      options: [
        { text: "The payoff of a put, $\\max(K - S, 0)$", why: "It slopes, has a corner, and is flat. That bends upwards, so spread raises its average." },
        { text: "The logarithm of your wealth", correct: true, why: "The logarithm bends downwards. Win or lose 50% with equal chances and the average log falls to $-0.144$." },
        { text: "The time needed for 60 km, as a function of speed", why: "$1/x$ bends upwards. Mixed speeds take longer on average than the average speed." },
      ],
    },
    {
      question: "The forward price is 105.13 and the strike is 100. What does Jensen's inequality say about a call, before any model is chosen?",
      options: [
        { text: "Its payoff at expiry averages exactly 5.13 under Q", why: "That is the payoff at the average price. It would be the average payoff only if the stock always ended above the strike, or did not move." },
        { text: "Its payoff averages at least 5.13 under Q", correct: true, why: "The payoff is convex, so its average is at least the payoff of the average price, whatever the distribution." },
        { text: "Its payoff averages at most 5.13 under Q", why: "The sign is the wrong way round. That would hold for a concave payoff, such as the one of somebody who sold the call." },
      ],
    },
  ],
  cards: [
    { id: "2.12/markov", front: "State Markov's inequality with its conditions, and give the idea in one sentence.", back: "If $X\\ge0$ and $a>0$, then $\\mathbb P(X\\ge a)\\le\\mathbb E[X]/a$. The average is a **budget**, and every value beyond $a$ uses at least $a$ of it." },
    { id: "2.12/chebyshev", front: "How does Chebyshev's inequality follow from Markov's?", back: "Use Markov on $(X-\\mu)^2$, which is never negative and averages $\\sigma^2$. That gives at most $1/k^2$ beyond $k$ standard deviations." },
    { id: "2.12/one-sided", front: "Only losses hurt. What is the cap on a loss of $k$ standard deviations or more, for any shape?", back: "$\\dfrac{1}{1+k^2}$, Cantelli's inequality. For $k=4$ that is 1 in 17." },
    { id: "2.12/jensen", front: "State Jensen's inequality. When are the two sides equal?", back: "For convex $f$, $f(\\mathbb E[X])\\le\\mathbb E[f(X)]$. Equal only if $f$ is a straight line over the whole range of $X$, or if $X$ is not random." },
    { id: "2.12/gap", front: "About how large is the gap in Jensen's inequality, for a smooth $f$ and a small spread?", back: "$\\frac12 f''(\\mu)\\,\\sigma^2$: half the curvature times the variance." },
    { id: "2.12/option", front: "Why is an option worth more than its payoff at the forward price?", back: "Its payoff is convex, so under Q its average is above the payoff of the average. The difference is the **time value**." },
    { id: "2.12/shape", front: "A bell curve says a four-standard-deviation loss comes once in 125 years. Which part of that is measured?", back: "Only the standard deviation. The 125 years come from the assumed shape. The spread alone allows up to 1 day in 17." },
  ],
  model: {
    title: "A loss limit without a shape",
    decision: "How much money to set aside for one day's loss, when only the spread is known.",
    equation: "\\mathbb P(L\\ge k\\sigma)\\le\\frac{1}{1+k^2}=p \\quad\\Rightarrow\\quad \\text{buffer}=\\sigma\\sqrt{\\frac1p-1}",
    assumptions: "The average is 0 over a day (reasonable). The variance is finite (doubtful for the heaviest tails). The spread is known and stays the same (false).",
    check: "A two-value distribution reaches the cap exactly. Five ordinary shapes stay far below it.",
    matters: "For rare losses, the assumed shape. At 1 in 1,000, not knowing it costs a factor of 10. At 1 in 20, a factor of 2.7.",
    trust: "The cap, for any shape with the true mean and spread.",
    doubt: "The spread you put in. From 500 fat-tailed days, its estimate ranged from 0.76% to 2.22% around a truth of 1%.",
  },
};
