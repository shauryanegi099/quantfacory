import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A digital call pays 1 above the strike. One day is left and the share stands at the strike. How does its hedge compare with the hedge a month earlier at the same price?",
      options: [
        { text: "It needs fewer shares, because little can still happen", why: "This is true far away from the strike. At the strike, everything is still open, and it is decided within a small range of prices." },
        { text: "It needs about the same number", why: "The value at the strike hardly changes, about one half. But the slope does, because the change from 0 to 1 happens in a narrower range." },
        { text: "It needs more than four times as many shares", correct: true, why: "The delta grows like $1/\\sqrt\\tau$. A month has 21 trading days, and $\\sqrt{21} = 4.6$." },
      ],
    },
    {
      question: "You sold a digital call with strike 100 and want a cover that pays at least what you owe. Which one?",
      options: [
        { text: "Buy 95 calls, sell as many 100 calls, a fifth of the amount each", correct: true, why: "This climbs from 95 and has reached the full amount at 100, where the claim begins to pay." },
        { text: "Buy 100 calls, sell as many 105 calls, a fifth of the amount each", why: "At a final price of 101 you owe everything and receive a fifth. This is the ramp for somebody who *bought* the digital." },
        { text: "Buy one 100 call for each 1 that the claim pays", why: "At a final price of 100.10 it pays 0.10 and you owe 1. Far above the strike it pays much more than you need." },
      ],
    },
    {
      question: "Volatilities fall as the strike rises. You price a digital call with $e^{-rT}N(d_2)$ and the volatility of its strike. What happens?",
      options: [
        { text: "The price is right, since you used the volatility of the right strike", why: "The price is a slope in the strike. When the strike moves, the volatility moves too, and the formula with one volatility leaves this out." },
        { text: "The price is too low", correct: true, why: "The missing piece is $-\\mathcal V\\,\\sigma'(K)$. With a falling volatility $\\sigma'(K) < 0$, so it is positive." },
        { text: "The price is too high", why: "The sign is the other way round. This would happen if the volatility rose with the strike." },
      ],
    },
    {
      question: "A cover with a ramp of width 5 costs 46,851 more than the claim. What is this money?",
      options: [
        { text: "A sure loss of the desk, the price of safety", why: "In some futures the cover pays and the claim does not. Then the desk keeps the money." },
        { text: "A sure gain of the desk, since the cover pays more than the claim", why: "The desk had to pay for this. And in 90 of 100 futures the cover pays exactly what is owed." },
        { text: "The fair price of what the desk keeps when the share ends on the ramp", correct: true, why: "Under $\\mathbb Q$ about 9.8 of 100 futures end between 95 and 100, and then the cover pays half of the amount on average." },
      ],
    },
    {
      question: "The night before expiry a share jumps from 98 to 102, over the strike 100 of a digital that you sold. Which hedge held?",
      options: [
        { text: "The right number of shares at 98, renewed all year", why: "It copies small moves around 98. The claim gained 887,452 and the shares 362,694." },
        { text: "Call spreads from 95 to 100, bought when the claim was sold", correct: true, why: "They pay at least as much as the claim for every final price. How the price got there does not matter." },
        { text: "Neither, because no model with a continuous path knows jumps", why: "The cover does not use a model of the path. It only compares two payoffs." },
      ],
    },
  ],
  cards: [
    { id: "13.1/slope", front: "How do you get the price of a digital call from the prices of ordinary calls?", back: "$D = -\\partial C/\\partial K$: minus the slope of the call price in the strike. It needs $\\mathbb Q(S_T = K) = 0$." },
    { id: "13.1/bounds", front: "Which two packages of calls hold a digital call between them?", back: "Above it: $1/h$ call spreads from $K-h$ to $K$. Below it: $1/h$ call spreads from $K$ to $K+h$." },
    { id: "13.1/delta", front: "How does the delta of a digital behave at the strike as expiry comes closer?", back: "It grows like $0.4/(K\\sigma\\sqrt\\tau)$, without a limit. The gamma grows like $1/\\tau$ and changes its sign near the strike." },
    { id: "13.1/ramp", front: "What do you pay for a ramp of width $h$, and what do you get?", back: "About $\\frac h2 e^{-rT}f(K)$ more for 1 paid, half the chance to end on the ramp. You never need more than $1/h$ shares." },
    { id: "13.1/side", front: "On which side of the strike does the ramp go?", back: "On the side where your cover pays too much and not too little. Sold digital call: below the strike. Bought digital call: above it." },
    { id: "13.1/smile", front: "How does a smile enter the price of a digital call?", back: "$D = e^{-rT}N(d_2) - \\mathcal V\\,\\sigma'(K)$. If the volatility falls with the strike, the digital call is dearer." },
    { id: "13.1/jump", front: "Why do call spreads survive a jump over the strike, and a share hedge does not?", back: "The spreads pay at least what is owed for every final price. The shares only copy small moves around the price at which they were bought." },
  ],
  model: {
    title: "A cover for a sold digital",
    decision: "How wide the ramp of the cover should be, and the lowest price at which to sell the claim.",
    equation: "P_h = e^{-rT}\\,\\mathbb E^{\\mathbb Q}[\\text{ramp}_h(S_T)] \\approx D + \\tfrac h2 e^{-rT}f(K)",
    assumptions: "One volatility for all strikes (false). Calls at the right strikes, without a bid-ask spread (doubtful). The calls and the claim use the same final price (reasonable, if the contract says so).",
    check: "The value agrees with the reference 0.532325 and with minus the slope of the call prices. On 100,000 last days with jumps the cover never fell short.",
    matters: "The slope of the smile. A fall of 0.1 points per unit of the strike raises the price by 7%.",
    trust: "The cover itself. It pays at least what is owed for every final price, whatever the model.",
    doubt: "A digital price from a single volatility, and any delta near the strike in the last days.",
  },
};
