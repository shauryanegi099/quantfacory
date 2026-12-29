import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Daily returns are independent, all follow one law, and have an excess kurtosis of 3. What is it for a month of 21 days?",
      options: [
        { text: "About 0.14", correct: true, why: "It falls like one over the time: 3/21." },
        { text: "About 0.65", why: "That is 3/√21. The skew falls like this, and the kurtosis falls faster." },
        { text: "Still 3", why: "Only if one single day decided about the month. Here 21 independent days are added." },
      ],
    },
    {
      question: "Why does a random clock give heavy tails, although the price on the clock is a Brownian motion?",
      options: [
        { text: "The clock adds jumps from outside", why: "Nothing is added. The same Brownian motion is read at uneven times." },
        { text: "The variance becomes infinite", why: "It is finite, and the average variance per day stays the same." },
        { text: "Some days are long and most are short", correct: true, why: "A mixture of narrow and wide normal curves has a high peak and heavy tails." },
      ],
    },
    {
      question: "A variance gamma path makes infinitely many jumps in ten days. How can a computer draw it?",
      options: [
        { text: "It cannot, and one needs another model", why: "The path is easy to draw, and in two ways: by its clock, or by its larger jumps." },
        { text: "It leaves out the tiny jumps, which carry almost no variance", correct: true, why: "In the lesson, all jumps below 0.1% together carry 0.9% of the variance." },
        { text: "It makes all jumps equally large", why: "Then the tails would be wrong. The large jumps make the tails." },
      ],
    },
    {
      question: "You fit a variance gamma model to daily returns. What will it say about options that run six months?",
      options: [
        { text: "Almost no smile, whatever the market shows", correct: true, why: "The excess kurtosis is divided by about 126. Real smiles at six months come from volatility with a memory and from demand." },
        { text: "The same smile as for one week", why: "Independent days forget their tails. The curve becomes flat with time." },
        { text: "A deeper smile than for one week", why: "More days bring the sum closer to the normal curve, and not further away." },
      ],
    },
    {
      question: "The one-day loss that is exceeded once in 1,000 days is 4.8%. You want the same number for a month. Which statement holds for a model with independent days?",
      options: [
        { text: "4.8% times 21, since each day can be bad", why: "It is very unlikely that all days are bad together." },
        { text: "4.8% times √21, by the rule for the spread", why: "The rule holds for the spread. The far tail grows more slowly, because the shape changes." },
        { text: "Less than 4.8% times √21", correct: true, why: "In the lesson it is 17.2% and not 21.8%. The month has lighter tails than the day." },
      ],
    },
  ],
  cards: [
    { id: "23.3/levy", front: "What is a Lévy process?", back: "A path with independent moves that follow the same law over equally long periods. Brownian motion plus a drift plus jumps." },
    { id: "23.3/fade", front: "How do skew and excess kurtosis change with the horizon if days are independent and alike?", back: "The skew falls like $1/\\sqrt t$, the excess kurtosis like $1/t$." },
    { id: "23.3/clock", front: "How do you simulate a variance gamma return over $t$?", back: "Draw $G$ from a gamma law with mean $t$ and variance $\\nu t$. The return is $\\theta G + \\sigma\\sqrt G\\,Z$." },
    { id: "23.3/density", front: "What does the Lévy density $k(x)$ say?", back: "$k(x)\\,dx$ is the expected number of jumps with a size near $x$ per unit of time." },
    { id: "23.3/activity", front: "Why has a variance gamma path infinitely many jumps, and why does this do no harm?", back: "$k(x)$ grows like $1/|x|$ near 0, so the number has no end. The variance uses $x^2k(x)$, which is small there." },
    { id: "23.3/limit", front: "What can a Lévy model not do?", back: "Fit the heavy tails of days and the smile of months with the same numbers. It has no memory of calm and wild times." },
  ],
  model: {
    title: "Variance gamma",
    decision: "How to price options and set loss limits for one horizon, when returns have heavy tails.",
    equation: "X_t = \\theta G_t + \\sigma B_{G_t}",
    assumptions: "The moves of separate days are independent (false: wild days come in groups). All days follow one law (doubtful). The clock follows a gamma law (reasonable, others fit about as well).",
    check: "With a clock variance of one day the tail is exactly Laplace's curve, and the characteristic function agrees with a simulation.",
    matters: "The variance ν of the clock against the horizon t. Only ν/t decides how heavy the tails are.",
    trust: "The shape at the one horizon to which it was fitted.",
    doubt: "Every other horizon. Fitted to days it makes months too tame.",
  },
};
