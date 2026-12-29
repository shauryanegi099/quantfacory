import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "An explicit grid works with 500 time steps. You halve the distance between the nodes. How many time steps should you take?",
      options: [
        { text: "500, since the time has not changed", why: "Then $\\lambda$ is four times as large. The grid may break at once." },
        { text: "1,000", why: "Twice as many steps halve $\\Delta\\tau$. But $\\lambda$ has $\\Delta x^2$ below the line, so it still doubles." },
        { text: "About 2,000", correct: true, why: "$\\lambda = \\sigma^2\\Delta\\tau/(2\\Delta x^2)$ stays the same if $\\Delta\\tau$ falls to a quarter. The error falls to a quarter as well." },
      ],
    },
    {
      question: "Which part of the numbers on the grid grows first when the time step is too long?",
      options: [
        { text: "The zigzag in which neighbours alternate", correct: true, why: "Its factor $1 - 4\\lambda$ is the first one to fall below $-1$. All longer waves have factors closer to 1." },
        { text: "The large values far from the strike", why: "Size is not what counts. A straight stretch has no bend, and nothing happens to it." },
        { text: "The long waves, because they carry most of the value", why: "Their factors stay close to 1. They are computed well even on a grid that is about to break." },
      ],
    },
    {
      question: "A grid of share prices from 0 to 200 gives the right price at 100. What do you know about the values at the other nodes?",
      options: [
        { text: "They are right too, since all come from the same run", why: "In this lesson a grid gave 5.57 at 100 and held a number with 32 digits at the top." },
        { text: "Nothing yet. The limit on the time step is strictest at the highest price, so look there", correct: true, why: "On a grid of prices $\\lambda$ grows with the square of the price. The top breaks first, and the damage needs time to travel." },
        { text: "Those below 100 are right, those above are not", why: "That can happen for a while, but it is not a rule. One look at the largest number on the grid settles it." },
      ],
    },
    {
      question: "The scheme makes a small error in every step. Why does the sum of all these errors stay small when no weight is negative?",
      options: [
        { text: "The errors have different signs and cancel", why: "They may, but nothing guarantees it. The proof does not need it." },
        { text: "The computer rounds them away", why: "Rounding adds errors. It does not remove any." },
        { text: "Each step averages the old errors, and an average is never larger than its largest part", correct: true, why: "So old errors do not grow, and each step adds at most its own. That makes $T$ times the largest error rate." },
      ],
    },
    {
      question: "Where should the strike of a put lie on the grid?",
      options: [
        { text: "On a node", correct: true, why: "With a distance of 0.02 the error is $-0.002$. With the strike halfway between two nodes it is $+0.0075$." },
        { text: "Halfway between two nodes", why: "For a put the error is then four times as large, with the other sign." },
        { text: "It does not matter if the grid is fine", why: "It still matters by the same factor: both errors fall to a quarter with half the distance." },
      ],
    },
  ],
  cards: [
    { id: "15.6/errors", front: "What are the errors of an explicit scheme, by order?", back: "First order in the time step, second order in the distance: about $c_1\\Delta\\tau + c_2\\Delta x^2$, where the solution is smooth." },
    { id: "15.6/weights", front: "When is the explicit scheme in the log price free of negative weights?", back: "If $\\Delta\\tau\\,(\\sigma^2/\\Delta x^2 + r) \\le 1$ and $\\Delta x \\le \\sigma^2/\\lvert r - \\sigma^2/2\\rvert$. If $\\sigma$ depends on the price, both must hold at every node." },
    { id: "15.6/wave", front: "What does one explicit step do to the shortest wave of the grid?", back: "It multiplies it by $1 - 4\\lambda$ (heat equation). For $\\lambda > \\frac12$ this is below $-1$, and the wave grows." },
    { id: "15.6/quarter", front: "Why does half the distance need a quarter of the time step?", back: "$\\lambda = \\sigma^2\\Delta\\tau/(2\\Delta x^2)$ has to stay below about one half. The work per price grows eight times, and the error falls to a quarter." },
    { id: "15.6/top", front: "Where does an explicit grid of share prices break first?", back: "At the highest price: there one unit of price is the smallest part of the daily move, and the limit $\\Delta\\tau \\le 1/(\\sigma^2M^2 + r)$ is strictest." },
    { id: "15.6/strike", front: "Where do the strike and the edges of the grid belong?", back: "The strike of a call or put on a node. The edges at least three or four spreads away, with the value that the option has there if no more luck comes." },
  ],
  model: {
    title: "The explicit grid in the log price",
    decision: "The value of a claim on one share at all prices, also when the volatility depends on the price, and whether the grid can be trusted.",
    equation: "V_j^{\\text{new}} = (\\lambda - \\mu)V_{j-1} + (1 - 2\\lambda - r\\Delta\\tau)V_j + (\\lambda + \\mu)V_{j+1}",
    assumptions: "The volatility is a known function of the price (doubtful). No jumps (false in bad weeks). The edges are far enough away (reasonable, and tested).",
    check: "The put misses the reference 5.5735 by 0.0019 on 241 nodes, and half the distance leaves a quarter of the error. No weight is negative.",
    matters: "The time step, suddenly, at the limit. Then the place of the strike, by a factor of four. The edges hardly, beyond three spreads.",
    trust: "The grid if no weight is negative and the error falls by four when the distance is halved.",
    doubt: "A price at the money as the only test. The top of the grid may already be broken.",
  },
};
