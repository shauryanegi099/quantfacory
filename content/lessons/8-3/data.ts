import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The half-life of a gap is 10 days, and the gap is 6 today. What is it after 20 days, on average?",
      options: [
        { text: "0, because two half-lives have passed", why: "Each half-life takes half of what is *left*. The average gap never reaches zero." },
        { text: "1.5", correct: true, why: "Half of it is left after 10 days, 3, and half of that after 20 days." },
        { text: "3", why: "That is the average after one half-life. There were two." },
      ],
    },
    {
      question: "Two gaps have the same luck $\\sigma$. The first has four times the speed of return of the second. How do their long-run standard deviations compare?",
      options: [
        { text: "They are equal, since the luck is equal", why: "The pull matters too. It takes luck back before it can pile up." },
        { text: "The first is a quarter of the second", why: "That is true of the variances, $\\sigma^2/(2\\kappa)$. The standard deviation takes a square root." },
        { text: "The first is half of the second", correct: true, why: "The variance is $\\sigma^2/(2\\kappa)$, so it is a quarter, and the standard deviation is half." },
      ],
    },
    {
      question: "You want a better estimate of the speed of return $\\kappa$. What helps most?",
      options: [
        { text: "A record over more years", correct: true, why: "The error is about $\\sqrt{2\\kappa/T}$, with $T$ in years. A longer time contains more returns to the level." },
        { text: "Prices every minute in place of every day", why: "That gives a sharp value for $\\sigma$. The number of returns to the level in the record stays the same." },
        { text: "A better regression program", why: "The program does its job. The record does not contain enough completed returns." },
      ],
    },
    {
      question: "A regression on one year of daily data gives a half-life of 40 days for a price gap. What do you conclude?",
      options: [
        { text: "The gap closes with a half-life of about 40 days", why: "A gap without any pull shows about the same number in one year of data. So the number is no evidence of a pull." },
        { text: "Not much. A gap that never closes would typically show the same", correct: true, why: "The middle fit for a pure random walk of one year is about 40 days. You need a longer record, or a reason why the gap should close." },
        { text: "The gap does not close", why: "It may well close. The data cannot tell the two cases apart." },
      ],
    },
    {
      question: "You simulate the process in steps of length $\\Delta$. Which factor should multiply the gap in each step?",
      options: [
        { text: "$1 - \\kappa\\Delta$", why: "This is the first-order approximation of the right factor. For $\\kappa\\Delta = 2$ it is $-1$, and the simulated gap never settles." },
        { text: "$e^{-\\Delta/\\kappa}$", why: "The speed must multiply the time. Check the units: $\\kappa$ is per year." },
        { text: "$e^{-\\kappa\\Delta}$", correct: true, why: "It is exact for a step of any length, together with the matching size of the shock." },
      ],
    },
    {
      question: "Six hundred paths have run for a very long time under the same pull and the same luck. What does \"stationary\" mean for them?",
      options: [
        { text: "Every path has come to rest at its usual level", why: "Every single path keeps moving. The luck never stops." },
        { text: "The share of paths in each range no longer changes", correct: true, why: "Paths change places, and the cloud as a whole stays the same." },
        { text: "The average is still moving towards the level, only slowly", why: "That is the time before. In the stationary state the average is at the level." },
      ],
    },
  ],
  cards: [
    { id: "8.3/equation", front: "Write the equation of a quantity that is pulled back to $\\theta$.", back: "$dX = \\kappa(\\theta - X)\\,dt + \\sigma\\,dB$ with $\\kappa > 0$. The push is proportional to the gap, the luck has constant size." },
    { id: "8.3/solution", front: "Mean and variance of $X_t$ from a fixed start $x_0$?", back: "Mean $\\theta + (x_0 - \\theta)e^{-\\kappa t}$. Variance $\\frac{\\sigma^2}{2\\kappa}(1 - e^{-2\\kappa t})$. The distribution is normal." },
    { id: "8.3/stationary", front: "What is the stationary distribution, and what does it need?", back: "Normal with mean $\\theta$ and variance $\\sigma^2/(2\\kappa)$. It needs $\\kappa > 0$. Without a pull there is none." },
    { id: "8.3/half-life", front: "Half-life, and what it does not say?", back: "$\\ln 2/\\kappa$: half of the gap is gone *on average*. From two standard deviations, only a quarter of the paths have touched the level by then." },
    { id: "8.3/exact-step", front: "How does the process look when it is read every $\\Delta$ years?", back: "It is an AR(1) with $\\varphi = e^{-\\kappa\\Delta}$ and shocks of variance $\\frac{\\sigma^2}{2\\kappa}(1 - \\varphi^2)$. This is exact." },
    { id: "8.3/estimate", front: "How well does a record of $T$ years show the speed $\\kappa$?", back: "Badly. The standard error is about $\\sqrt{2\\kappa/T}$, and the estimate is too high by about $4/T$ on average, if the level is estimated too. This holds for records of many half-lives. More data within the same years do not help." },
    { id: "8.3/random-walk", front: "What half-life does one year of daily data show for a gap that is never pulled back?", back: "About 40 trading days in the middle case. So test against \"no pull\" before you believe a half-life." },
  ],
  model: {
    title: "A gap that is pulled back",
    decision: "Which of two equally wide price gaps to trade, and how long to hold it.",
    equation: "dX = -\\kappa X\\,dt + \\sigma\\,dB, \\qquad X_t \\to N\\Bigl(0, \\frac{\\sigma^2}{2\\kappa}\\Bigr)",
    assumptions: "The pull is proportional to the gap (doubtful for very wide gaps). The level stays where it is (false when the business behind it changes). The luck has constant size (doubtful).",
    check: "Mean and spread after 5, 22, 63 and 126 days within three standard errors, and the same long-run spread with steps of a quarter.",
    matters: "The speed of return against the cost of holding. The size of the luck changes the risk and not the average gain.",
    trust: "That a quick gap beats a slow one of the same width.",
    doubt: "The measured speed. In a short record it is too high on average, and a moved level looks like a slow return.",
  },
};
