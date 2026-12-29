import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You have five years of weekly prices and measure the drift. A colleague sends you the daily prices of the same five years. What happens to the standard error of the drift?",
      options: [
        { text: "It falls by about $\\sqrt5$, because there are five times as many prices", why: "That is right for the volatility. The drift uses only the first and the last price, and those are the same." },
        { text: "It stays the same", correct: true, why: "It is $\\sigma/\\sqrt T$, and $T$ is still five years." },
        { text: "It rises, because daily prices are noisier", why: "The noise of the days adds up to the same noise over the five years. The measured drift is the same number as before." },
      ],
    },
    {
      question: "A share has a volatility of 30%. You measure its drift over nine years. How wide is the 95% range?",
      options: [
        { text: "About ±3 points", why: "$30/9$ is about 3. The error falls with the square root of the years, and 1.96 is missing." },
        { text: "About ±10 points", why: "That is one standard error, $30/\\sqrt9$. A 95% range is 1.96 times as wide." },
        { text: "About ±20 points", correct: true, why: "$1.96 \\times 30/\\sqrt 9 = 19.6$ points." },
      ],
    },
    {
      question: "You have six years of history and want to forecast 24 years ahead. What blurs the forecast most?",
      options: [
        { text: "The error of the measured drift", correct: true, why: "Its variance is $\\sigma^2 H^2/T = 96\\sigma^2$, against $24\\sigma^2$ from the luck to come. The ratio is $H/T = 4$." },
        { text: "The luck of the next 24 years", why: "It has the variance $24\\sigma^2$. The error of the drift is repeated each year and gives $24^2/6 = 96$ times $\\sigma^2$." },
        { text: "Both the same, as always in this model", why: "They are the same only when you look as far ahead as you can look back." },
      ],
    },
    {
      question: "The measured drift of a share is 5% ± 22 points. Which sentence is justified?",
      options: [
        { text: "The share does not grow", why: "Zero is in the range, but so are 20% and −15%. Not being able to rule out zero does not prove zero." },
        { text: "The data cannot tell whether the share grows or falls", correct: true, why: "The range holds large positive and large negative values. The history says next to nothing about the sign." },
        { text: "The share grows by 5% a year, because that is the best estimate", why: "It is the best single number from these prices. The range says how little it is worth." },
      ],
    },
    {
      question: "Why can a volatility be measured from a few months of daily prices, and a drift not?",
      options: [
        { text: "Because the volatility is a larger number than the drift", why: "Size is not the point. The error of the drift does not shrink when prices come more often, and that of the volatility does." },
        { text: "Because each daily return is a new measurement of the volatility, while the drift only shows in the sum of all returns", correct: true, why: "Each squared return, scaled by its length of time, says something about $\\sigma^2$. The returns together say one thing about the drift: where the price began and ended." },
        { text: "Because volatility is constant and drift is not", why: "In this model both are constant, and the difference is still there. In real markets the volatility changes a lot." },
      ],
    },
    {
      question: "A fund manager shows you the one of their 50 funds that did best over the last four years, with its drift and the range $\\pm 1.96\\,\\sigma/\\sqrt T$. The range is far above zero. What is wrong?",
      options: [
        { text: "Nothing. The range excludes zero", why: "The range is made for a fund chosen before looking at the results. This one was chosen because of them." },
        { text: "The fund was chosen for its luck, and the formula does not know that", correct: true, why: "The best of 50 shows an unusually high drift even if all 50 have the same one. Look at years that were not used for the choice." },
        { text: "Four years are too short for the formula", why: "The formula is made for any length and gives a wide range for a short one. The problem is the choice of the fund." },
      ],
    },
  ],
  cards: [
    { id: "1.9/drift", front: "How precisely does a history of $T$ years give the drift?", back: "$\\operatorname{SE} = \\sigma/\\sqrt T$, if the log price is a random walk with constant drift and volatility. The number of prices does not matter, because only the first and the last one enter." },
    { id: "1.9/volatility", front: "How precisely do $n$ returns give the volatility?", back: "$\\operatorname{SE} \\approx \\sigma/\\sqrt{2n}$ for independent normal returns and large $n$. Every price helps. Fat tails and a changing volatility make the error larger." },
    { id: "1.9/forecast", front: "Which two errors does a forecast $H$ years ahead have, after $T$ years of history?", back: "Luck to come, with variance $\\sigma^2 H$, and the error of the drift, with variance $\\sigma^2 H^2/T$. The second is larger if $H > T$." },
    { id: "1.9/short-steps", front: "Why is the drift invisible in short steps?", back: "In a step $\\Delta$ the drift gives $m\\Delta$ and the luck about $\\sigma\\sqrt\\Delta$. The ratio shrinks like $\\sqrt\\Delta$." },
    { id: "1.9/best-of", front: "Why does $\\sigma/\\sqrt T$ not apply to the best of many shares?", back: "The share was chosen because of its luck. The formula is for a share chosen before looking at the results." },
    { id: "1.9/eight-steps", front: "Name the eight steps of a model analysis.", back: "1. decision, 2. assumptions, 3. equations, 4. code, 5. check, 6. sensitivity, 7. fit to data, 8. verdict." },
  ],
  model: {
    title: "Random walk with drift for a share",
    decision: "Whether money that is needed in five years may go into one share.",
    equation: "X_i - X_{i-1} = m\\Delta + \\sigma\\sqrt\\Delta\\,Z_i, \\qquad Z_i \\ \\text{independent}\\ N(0,1)",
    assumptions: "Directions of returns are independent (reasonable). Constant drift (doubtful, and a few years cannot test it). Constant volatility and normal daily returns (both false).",
    check: "10,000 simulated histories: errors of 12.5 and 0.56 points as in the theorem, and forecast ranges that hold 95% of the outcomes only if the error of the drift is counted.",
    matters: "The drift. Its 95% range moves the chance of a loss from 81% to almost 0. The range of the volatility moves it from 8% to 10%.",
    trust: "The volatility, to a few points, and the usual swing over days and weeks.",
    doubt: "Any drift from a few years of one share, above all if the share was recommended because of it.",
  },
};
