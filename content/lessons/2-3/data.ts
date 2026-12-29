import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A density has the value 3 at some point. What does that tell you?",
      options: [
        { text: "There is a mistake, because probabilities are at most 1", why: "A density is not a probability. It is probability per unit, and only the area under it is limited to 1." },
        { text: "Near that point, a stretch of width 0.01 has probability of about 0.03", correct: true, why: "Height times width, for a small width. That is the only way to turn a density into a probability." },
        { text: "That value comes up three times as often as others", why: "A single value has probability zero under a density. Only comparisons with the density elsewhere mean something." },
      ],
    },
    {
      question: "$F$ is a distribution function with $F(10) = 0.7$ and $F(4) = 0.2$. What is $\\mathbb P(4 < X \\le 10)$?",
      options: [
        { text: "0.5", correct: true, why: "\"At most 10\" minus \"at most 4\" leaves \"above 4 and at most 10\". $0.7 - 0.2 = 0.5$." },
        { text: "0.9", why: "The two events overlap completely: at most 4 is part of at most 10. Adding them counts that part twice." },
        { text: "0.14", why: "Multiplying would be for two independent events. Here one is inside the other." },
      ],
    },
    {
      question: "The payout of an option is zero with probability 0.72 and spread out above zero. What does its distribution function look like at zero?",
      options: [
        { text: "It rises smoothly from 0", why: "Smooth growth means that no single value has probability. Here one value has 72% of it." },
        { text: "It is flat at 0.28", why: "0.28 is the chance of a payout above zero. At zero, everything at or below zero is counted, which is 0.72." },
        { text: "It jumps from 0 to 0.72", correct: true, why: "The jump is the probability of exactly zero. After it, the curve rises smoothly to 1." },
      ],
    },
    {
      question: "Daily returns are changed from decimals (0.01) to percent (1). What happens to their density?",
      options: [
        { text: "It becomes 100 times higher", why: "The axis got 100 times longer. If the curve grew too, the area would be 10,000 and not 1." },
        { text: "It becomes 100 times lower", correct: true, why: "The same probability is spread over an axis that is 100 times longer. The area must stay 1." },
        { text: "Nothing, a density does not depend on units", why: "Probabilities do not depend on units. A density is probability per unit, so it does." },
      ],
    },
    {
      question: "The 99% quantile of a monthly loss is 12. Which statement is right?",
      options: [
        { text: "The loss is at most 12 in 99 months out of 100, on average", correct: true, why: "That is what $F(12) = 0.99$ says. It is a statement about how often, and not about how much in the other month." },
        { text: "The worst possible loss is 12", why: "In one month out of 100 the loss is larger, and the quantile does not say by how much." },
        { text: "The average loss is 12", why: "The average can be far lower. In the lesson it was 1.41 while the 99% quantile was 12.17." },
      ],
    },
    {
      question: "You need draws from a strange distribution, and your computer only gives evenly spread random numbers between 0 and 1. What do you do with each one?",
      options: [
        { text: "Put it into the density", why: "The density turns a value into a height. You need a function that turns a probability into a value." },
        { text: "Put it into the distribution function", why: "That is the wrong direction. It turns values into numbers between 0 and 1, which you have already." },
        { text: "Put it into the quantile function", correct: true, why: "The quantile function is $F$ read backwards. $q(U)$ is at most $x$ exactly when $U \\le F(x)$, and that has probability $F(x)$." },
      ],
    },
  ],
  cards: [
    { id: "2.3/cdf", front: "Define the distribution function. Which random variables have one?", back: "$F(x) = \\mathbb P(X \\le x)$. **All of them.**" },
    { id: "2.3/density", front: "What does the height of a density mean?", back: "Probability **per unit** of the axis. A short stretch of width $h$ near $x$ has probability of about $f(x)\\,h$. The height may exceed 1." },
    { id: "2.3/point", front: "Why is $\\mathbb P(X = x) = 0$ for a continuous $X$?", back: "The point lies in every stretch around it, and the area over a stretch shrinks to 0 with its width." },
    { id: "2.3/slope", front: "How do you get the density from $F$, and $F$ from the density?", back: "The density is the slope of $F$. $F$ is the area under the density up to $x$." },
    { id: "2.3/quantile", front: "What is the 99% quantile of a loss, and what does it leave out?", back: "The smallest amount that covers 99 cases in 100. It says nothing about **how bad** the other case is." },
    { id: "2.3/inverse", front: "How do you simulate from any distribution with evenly spread random numbers?", back: "Feed $U$ into the quantile function. $q(U)$ has distribution function $F$." },
    { id: "2.3/mixed", front: "Name a quantity that has both a lump and a density.", back: "The payout of an option: exactly zero with positive probability, spread out above it. Daily rain is another." },
  ],
  model: {
    title: "Cash for a sold option",
    decision: "How much cash covers the payout in 99 months out of 100.",
    equation: "c = \\max\\bigl(q(0.99) - K,\\,0\\bigr), \\qquad q(u) = \\min\\{s : F(s) \\ge u\\}",
    assumptions: "The price is continuous (reasonable). Next month is like past months (doubtful). The middle is today's price (doubtful). The price stays between 80 and 120 (false).",
    check: "The grid gives the exact answer from the area of a triangle, 12.17, to within 0.001. Simulated months stay below it 99% of the time.",
    matters: "The width of the distribution. The strike matters too, but it is written in the contract.",
    trust: "The route from density to area to quantile. It works for any distribution.",
    doubt: "The ends. On data with fatter ends the fitted tent failed more than twice as often as it promised.",
  },
};
