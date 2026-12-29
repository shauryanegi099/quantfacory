import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What does the partial derivative of an option price with respect to the stock price tell you?",
      options: [
        { text: "How the price usually changes on a day when the stock rises by 1", why: "On a usual day volatility moves too. That is the total derivative, and it can be quite different." },
        { text: "How the price changes if the stock moves a little and everything else stays the same", correct: true, why: "All other inputs are held still. That is the whole meaning of the round ∂." },
        { text: "How much of the price comes from the stock", why: "A slope says nothing about shares of a level. It is about small changes." },
      ],
    },
    {
      question: "Going east the ground climbs 6 metres per 100, going north 8. What is the steepest slope?",
      options: [
        { text: "10 metres per 100", correct: true, why: "$\\sqrt{6^2+8^2} = 10$. The steepest path lies between the two, closer to north." },
        { text: "8 metres per 100", why: "North is the steeper of the two measured directions. The steepest of *all* directions lies between them and is steeper than both." },
        { text: "14 metres per 100", why: "You only get 14 metres after walking 100 metres east *and* 100 metres north. That walk is longer than 100 metres." },
      ],
    },
    {
      question: "At the best plan within a budget, what is true?",
      options: [
        { text: "All partial derivatives are zero", why: "That holds at a peak without a constraint. With a budget you would still like more of everything." },
        { text: "The same amount is spent on every input", why: "That happens in the harbour because of its square root. With other functions the best amounts differ." },
        { text: "The last unit of money brings the same amount wherever it is spent", correct: true, why: "Otherwise you could move a little money from the worse use to the better one and gain." },
      ],
    },
    {
      question: "An option has a delta of 0.6 and a vega of 40. On average volatility falls by 0.005 when the stock rises by 1. What is the slope of the option's price in the stock on such days?",
      options: [
        { text: "0.6, because delta is the slope in the stock", why: "Delta holds volatility still. Here volatility moves along with the stock." },
        { text: "0.4", correct: true, why: "$0.6 + 40\\times(-0.005) = 0.4$: the direct effect plus the effect through volatility." },
        { text: "0.8", why: "The sign is the wrong way round. Volatility *falls* when the stock rises, and that takes value away from the option." },
      ],
    },
    {
      question: "The sum of the parts misses the true result by 30 on one day. On a day with moves twice as large, what gap do you expect?",
      options: [
        { text: "About 120", correct: true, why: "What the slopes leave out is second order. Twice the move gives about four times the gap." },
        { text: "About 60", why: "The *parts* double. The gap comes from squares and products of the moves, so it grows about four times." },
        { text: "About 30, because the model is the same", why: "The gap is not a fixed cost of the model. It depends on how far the inputs moved." },
      ],
    },
  ],
  cards: [
    { id: "0.5/partial", front: "What is held fixed in a partial derivative?", back: "Every input except the one you differentiate by." },
    { id: "0.5/linear", front: "How do you estimate the change of $f(x,y)$ when both inputs move a little?", back: "$f_x\\,a + f_y\\,b$: each move times its own slope, added." },
    { id: "0.5/gradient", front: "What do the direction and the length of the gradient tell you?", back: "The direction in which the function grows fastest, and how steep it is there." },
    { id: "0.5/contour", front: "How does the gradient lie to the contour line, and why?", back: "At a right angle. Along the contour the value does not change, so the slope in that direction is zero." },
    { id: "0.5/total", front: "What is the difference between a partial and a total derivative?", back: "The partial holds the other inputs still. The total lets them move along: $\\frac{dV}{dS} = V_S + V_\\sigma\\frac{d\\sigma}{dS}$." },
    { id: "0.5/lagrange", front: "State the Lagrange condition for the best $f$ on $g=c$, and what it needs.", back: "$\\nabla f = \\lambda\\nabla g$ at the best point. $f$ and $g$ need continuous partial derivatives, and $\\nabla g \\neq 0$ there." },
    { id: "0.5/lambda", front: "What does the Lagrange multiplier $\\lambda$ measure?", back: "About how much the best value of $f$ grows when the constraint $c$ is raised by one unit." },
  ],
  model: {
    title: "One day of an options book, split by input",
    decision: "Whether to keep, cut or hedge the exposure to volatility.",
    equation: "dV \\approx \\frac{\\partial V}{\\partial S}\\,dS + \\frac{\\partial V}{\\partial\\sigma}\\,d\\sigma + \\frac{\\partial V}{\\partial t}\\,dt",
    assumptions: "The price is smooth in every input (reasonable a year before expiry). The moves are small (doubtful on the days that matter). One volatility describes the option (doubtful). The inputs move independently of each other (false).",
    check: "The slopes match known values, and half the move leaves about a quarter of the gap.",
    matters: "The stock and the volatility. One day of time and the interest rate are small beside them.",
    trust: "The split on ordinary days. It explains −514 of a true −486.",
    doubt: "Days with large moves, and any hedge that uses the partial derivative while volatility moves along with the stock.",
  },
};
