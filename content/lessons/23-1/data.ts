import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Why does the walk not need the area under the curve?",
      options: [
        { text: "It uses only the ratio of two heights, and the area cancels", correct: true, why: "Both heights are divided by the same area. This is why the method works where the integral cannot be done." },
        { text: "The area is always 1", why: "For likelihood times prior it is not 1, and it is usually unknown." },
        { text: "It measures the area on the way", why: "It never does. Finding the area is a separate and harder problem." },
      ],
    },
    {
      question: "The walk refuses a move. What do you write down for this step?",
      options: [
        { text: "Nothing, the step did not happen", why: "Then high places would be counted too rarely, because refusals happen mostly there." },
        { text: "The place that was refused", why: "The walker never went there." },
        { text: "The old place once more", correct: true, why: "Staying is a step like any other. The time spent at a place is what we count." },
      ],
    },
    {
      question: "A walk accepts 97% of its proposals. What is the most likely reason?",
      options: [
        { text: "The model fits the data well", why: "The rate says nothing about the fit of the model." },
        { text: "The steps are far too small", correct: true, why: "A tiny move hardly changes the height, so the ratio is near 1. The walk creeps." },
        { text: "The walk has reached its stationary distribution", why: "A walk with good steps accepts a quarter to a half of them at that point." },
      ],
    },
    {
      question: "10,000 steps are worth 400 independent draws. What is the error of an average, if the draws have a standard deviation of 2?",
      options: [
        { text: "0.02", why: "This is 2/√10,000. Neighbouring places are nearly the same, so they do not count fully." },
        { text: "0.1", correct: true, why: "2/√400 = 0.1. The effective number goes under the root, not the number of steps." },
        { text: "0.005", why: "This is 2/400. The error goes with the root of the number." },
      ],
    },
    {
      question: "The walk is long, four starts agree, and the 95% range is narrow. What can still be wrong?",
      options: [
        { text: "Nothing, the answer is exact", why: "It is the exact answer to the question that the model asks. The model may be asking the wrong one." },
        { text: "The random numbers", why: "Good generators are the least of your worries." },
        { text: "The model: for example, days that are not independent", correct: true, why: "In the test of this lesson such a range held the truth in only half of the markets." },
      ],
    },
  ],
  cards: [
    { id: "23.1/rule", front: "What is the Metropolis rule?", back: "Propose a move from $x$ to $y$ at random. Accept with chance $\\min(1, \\pi(y)/\\pi(x))$. If refused, count $x$ once more." },
    { id: "23.1/why", front: "Why does the Metropolis walk have $\\pi$ as its stationary distribution?", back: "Traffic between $x$ and $y$ is $q\\min(\\pi(x), \\pi(y))$ in both directions. That is detailed balance." },
    { id: "23.1/constant", front: "Which hard part of Bayes' rule does the walk avoid?", back: "The integral in the denominator. It cancels in the ratio of two heights." },
    { id: "23.1/worth", front: "What are $n$ dependent draws worth?", back: "$n_{\\text{eff}} = n / (1 + 2\\sum_k \\rho_k)$ independent ones." },
    { id: "23.1/step", front: "Which acceptance rate do you aim at?", back: "About 44% with one parameter and near a quarter with many. Near 100% means tiny steps, near 0% means huge ones." },
    { id: "23.1/tests", front: "Name three tests of a walk.", back: "Several walks from far apart must agree. The picture has no trend and no pauses. A case with a known answer comes out right." },
  ],
  model: {
    title: "A belief about heavy tails",
    decision: "How much money to hold against the worst day in 1000.",
    equation: "\\pi(m, s, \\nu \\mid y) \\propto \\text{prior}\\cdot\\prod_i t_\\nu\\!\\left(\\tfrac{y_i - m}{s}\\right)\\tfrac1s",
    assumptions: "The days are independent and alike (false: calm and wild weeks take turns). Their shape is Student's t (doubtful). The starting belief about the tail index is centred at 8 (doubtful).",
    check: "A case with a known answer comes out right, and four walks from far apart agree.",
    matters: "The number of days, and whether they are independent. The belief about the tail moves the answer by about half a point.",
    trust: "The width of the range, if days are independent. It is honest about how little 500 days say on tails.",
    doubt: "The range itself when volatility has a memory. Then it holds the truth only half of the time.",
  },
};
