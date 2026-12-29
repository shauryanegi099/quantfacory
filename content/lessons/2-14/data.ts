import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Waiting times are exponential, a very lopsided shape. You draw 10,000 of them. What becomes close to normal?",
      options: [
        { text: "The histogram of the 10,000 waiting times", why: "More draws show the exponential shape more sharply. The single values never change their distribution." },
        { text: "The average, if you repeated the whole experiment many times", correct: true, why: "The theorem is about the sum or the average of the draws. One experiment gives one average, and its distribution is close to a bell." },
        { text: "Both of them", why: "Only the average does. A single waiting time is as lopsided as before, however many others you collect." },
      ],
    },
    {
      question: "In the proof, why does the shape of the single draws drop out?",
      options: [
        { text: "Because each draw is small", why: "The draws can be large. What gets small is the frequency $t/\\sqrt n$ at which their characteristic function is read." },
        { text: "Because we assume that the draws are symmetric", why: "No symmetry is needed. Lopsided draws are only slower." },
        { text: "Because close to zero every characteristic function looks like $1-u^2/2$", correct: true, why: "After standardising, the mean and variance fix the first terms. Everything else shrinks faster than $1/n$." },
      ],
    },
    {
      question: "A strategy makes 400 independent trades a year. Each has an average of 0.05 and a standard deviation of 1. How often does it lose money over a year?",
      options: [
        { text: "About 16% of years", correct: true, why: "The year has mean 20 and standard deviation 20, so a loss is one standard deviation below the mean. That is 16%." },
        { text: "About 48% of years", why: "That is roughly the share of losing trades. Over 400 trades the average part grows to 20, while the spread grows only to 20." },
        { text: "About 2.5% of years", why: "That needs two standard deviations. Here the mean of 20 is only one standard deviation of 20." },
      ],
    },
    {
      question: "A strategy loses heavily one month in 50 and wins a little otherwise. You have 36 months of results without a loss. What is the 95% range worth?",
      options: [
        { text: "It is fine, 36 is more than 30", why: "There is no magic number of draws. With a chance of 1 in 50 you expected less than one loss." },
        { text: "It is a bit too wide", why: "It is far too narrow. The sample contains no trace of the loss, so its standard deviation is much too small." },
        { text: "Nothing: the rare event that decides the result is not in the sample", correct: true, why: "You expect 0.7 losses in 36 months. The range describes the good months only." },
      ],
    },
    {
      question: "The pieces are lopsided. For a sum of 25 of them, the largest error of the normal curve is 4%. About how large is it for 100 pieces?",
      options: [
        { text: "1%", why: "That would be an error that shrinks like $1/n$. For lopsided pieces it shrinks like $1/\\sqrt n$." },
        { text: "2%", correct: true, why: "Four times the pieces, half the error. The same square root as in the standard error." },
        { text: "Still 4%", why: "The error does shrink as pieces are added. That is the content of the theorem." },
      ],
    },
  ],
  cards: [
    { id: "2.14/theorem", front: "State the central limit theorem with its conditions.", back: "For independent, identically distributed draws with mean $\\mu$ and a finite variance $\\sigma^2>0$, $\\dfrac{\\bar X_n-\\mu}{\\sigma/\\sqrt n}$ converges in distribution to a standard normal." },
    { id: "2.14/proof", front: "What is the key step in the proof of the central limit theorem?", back: "$\\bigl[\\varphi_Y(t/\\sqrt n)\\bigr]^n \\approx \\bigl(1-\\tfrac{t^2}{2n}\\bigr)^n \\to e^{-t^2/2}$. Only the mean and the variance survive." },
    { id: "2.14/196", front: "Where does the 1.96 in a 95% range come from?", back: "A standard normal lies between $-1.96$ and $1.96$ with chance 95%, and the standardised average is close to a standard normal." },
    { id: "2.14/speed", front: "How fast does the error of the normal curve shrink, and when is it slow?", back: "At least as fast as $1/\\sqrt n$, if the third moment is finite (Berry-Esseen). The error is large for lopsided or rare-event draws, and does most harm in the tails." },
    { id: "2.14/desk", front: "A trade earns 0.04 on average with a standard deviation of 1. What does a day with 2,500 independent trades look like?", back: "Mean 100, standard deviation 50, close to normal. It loses money on about 2% of days." },
    { id: "2.14/rare", front: "A fund shows 24 winning months and a standard error of 0. What do you ask?", back: "Which rare loss pays for these wins, and how many of them I should have seen by now. If the answer is about one, the error bar means nothing." },
    { id: "2.14/fails", front: "Name three situations in which the central limit theorem gives a wrong error bar.", back: "The draws depend on each other, their variance is infinite, or one piece (or one rare event) carries most of the variance." },
  ],
  model: {
    title: "A 95% range for an average result",
    decision: "Whether a track record is good enough to invest in.",
    equation: "\\bar X_n \\pm 1.96\\,\\frac{\\hat\\sigma}{\\sqrt n}",
    assumptions: "Independent months (doubtful, crashes come in groups). Finite variance (reasonable if the loss is limited). A constant chance of a loss (doubtful). Enough months for the bell curve (false for rare losses).",
    check: "Exact coverage from the binomial distribution: 70.7% for 24 months with a loss 1 month in 20, 93.6% with even odds.",
    matters: "The number of rare losses you expect in the sample, far more than the number of months.",
    trust: "Averages of many independent pieces of similar size.",
    doubt: "Any short record of a strategy that wins often and loses rarely. In 29% of cases such a record shows no loss at all.",
  },
};
