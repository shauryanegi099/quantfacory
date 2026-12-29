import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "There is no interest. An option has a gamma of 0.02, the share is at 100, and the volatility in the price is 20%. What is its theta per year?",
      options: [
        { text: "−4", correct: true, why: "$-\\frac12 \\times 0.04 \\times 10{,}000 \\times 0.02 = -4$. Without interest, theta is the rent for the bend and nothing else." },
        { text: "+4", why: "The size is right. But the owner of a positive bend pays for it, so the theta is negative." },
        { text: "It cannot be found without the strike", why: "The strike and the expiry are already in the gamma. The Black-Scholes equation needs nothing else when the rate is 0." },
      ],
    },
    {
      question: "Two calls at the strike, on the same share, are priced with 20%. One expires in a week, the other in a year. For which one must the share move further today, so that a hedged owner breaks even?",
      options: [
        { text: "The one-week call, because its theta is larger", why: "Its gamma is larger by the same factor. The two cancel." },
        { text: "The one-year call, because it has less gamma", why: "It also pays less rent, by the same factor." },
        { text: "About the same for both", correct: true, why: "$\\sigma/\\sqrt{252} = 1.26\\%$. Neither the strike nor the expiry is in this rule." },
      ],
    },
    {
      question: "A hedged owner lost money on 68 of the last 100 days. What can you conclude?",
      options: [
        { text: "The options were too expensive", why: "Even with a perfectly fair price about 68 of 100 days lose, if the daily moves are normal." },
        { text: "Nothing yet. You need the sum of the squared moves", correct: true, why: "The number of losing days hardly tells you anything. The sum of the squares against the rent does." },
        { text: "The hedge was wrong", why: "Small losses on quiet days are what a right hedge leaves to the owner of a positive gamma." },
      ],
    },
    {
      question: "Which European option can gain value while the share stands still?",
      options: [
        { text: "A call at the strike", why: "It has the largest rent, and as a call it pays interest on the loan in its copy as well." },
        { text: "A put far in the money", correct: true, why: "It has almost no bend to pay for, and the strike it will receive comes closer. That is worth interest." },
        { text: "None", why: "The interest part of a put's theta is positive. If the bend is small, it wins." },
      ],
    },
    {
      question: "A trader sells options and hedges them. The theta of the book is +500 a day, interest already taken out. What will they earn on average, if the share moves with the volatility used in the prices?",
      options: [
        { text: "500 a day", why: "That is what the clock brings in. The squared moves have to be paid from it." },
        { text: "About 0 a day", correct: true, why: "The squares cost 500 on an average day. A gain needs a share that moves less than the prices assume." },
        { text: "A loss, since large moves have no limit", why: "Large moves are rare, and the rent pays for them on average. The sum is fair, although it is uneven." },
      ],
    },
  ],
  cards: [
    { id: "12.2/theta", front: "What is theta, and in which two parts does it split?", back: "$\\Theta = \\partial V/\\partial t = -\\frac12\\sigma^2S^2\\Gamma + r(V - S\\Delta)$: rent for the bend, and interest on the money in the copy." },
    { id: "12.2/day", front: "What does the owner of a delta-hedged option earn in a short time $\\Delta t$?", back: "$\\frac12\\Gamma S^2\\bigl[(\\Delta S/S)^2 - \\sigma^2\\Delta t\\bigr]$, with the interest on the cash counted. $\\sigma$ is the volatility in the price." },
    { id: "12.2/even", front: "How far must the share move in a day for a hedged owner to break even?", back: "$\\sigma/\\sqrt{252}$, about the volatility divided by 16. At 20% that is 1.26%, whatever the strike and the expiry, except in the last days." },
    { id: "12.2/days", front: "On how many days out of 100 does a hedged owner lose, at a fair price and with normal moves?", back: "68. Small losses often, larger gains rarely. On average zero." },
    { id: "12.2/root", front: "An option at the strike has a quarter of its time left and the share has not moved. How much of its value is left, without interest?", back: "About half, because the value goes with $\\sqrt\\tau$." },
    { id: "12.2/put", front: "When is the theta of a European put positive?", back: "When the interest $rKe^{-r\\tau}N(-d_2)$ is larger than the rent. That is so far in the money, where the bend is small." },
    { id: "12.2/short", front: "Short-dated options have much more theta. Why is selling them not better on average?", back: "They have more gamma in the same proportion. More rent comes in, and more squares go out." },
  ],
  model: {
    title: "One day of a delta-hedged option",
    decision: "Whether to go on owning (or selling) a hedged option, and what to expect from an ordinary day.",
    equation: "\\text{result} = \\tfrac12\\,\\Gamma S^2\\,\\bigl(R^2 - \\sigma^2\\Delta t\\bigr)",
    assumptions: "Slope, bend and clock describe one day (reasonable, not near expiry). One constant volatility in the price (doubtful). All days alike (doubtful). Normal moves without jumps (false).",
    check: "For 1,000 calls a full repricing with the bank account agrees within about 3 for moves up to 3%. Over 100,000 simulated days the average is zero within its error, and 68% of the days lose.",
    matters: "The move against the break-even move. The time left changes the size of the bet and not where it breaks even.",
    trust: "The split of theta into rent and interest, and the rule on ordinary days.",
    doubt: "It on the last days before expiry, on days with a jump, and when the quoted volatility changes.",
  },
};
