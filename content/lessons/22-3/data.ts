import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You hold the right to buy euros for dollars at 1.12. How does a person who counts in euros describe it?",
      options: [
        { text: "As a call on the euro", why: "For this person the euro is money and not a good. A call on your own money says nothing." },
        { text: "As a put on the dollar", correct: true, why: "The holder gives dollars at a fixed price of 1/1.12 = 0.893 euros each. The right to sell at a fixed price is a put." },
        { text: "As a forward on the dollar", why: "A forward must be kept. This is a right without a duty." },
      ],
    },
    {
      question: "The volatility of a currency pair doubles overnight. What happens to the strike of the quoted three-month 25-delta call?",
      options: [
        { text: "It stays, because the contract has the same name", why: "The name is a place in the distribution. The place moves when the distribution gets wider." },
        { text: "It moves to about twice the distance from the forward", correct: true, why: "The distance is about 0.67 typical moves, and the typical move has doubled." },
        { text: "It moves towards the forward", why: "More luck makes far strikes easier to reach, so the 25% place moves away." },
      ],
    },
    {
      question: "The middle is 9%, the risk reversal −1 point, the butterfly 0.3 points. What is the volatility of the 25-delta put?",
      options: [
        { text: "8.8%", why: "That is the call: 9 + 0.3 − 0.5." },
        { text: "9.3%", why: "The tilt is missing. Half of the risk reversal goes to each side." },
        { text: "9.8%", correct: true, why: "9 + 0.3 + 0.5. A negative risk reversal makes the put dearer." },
      ],
    },
    {
      question: "What do the three amounts in the vanna-volga method match?",
      options: [
        { text: "The payoff of the option at every end", why: "Three options cannot do that. The mix pays something else at the end." },
        { text: "The vega, the vanna and the volga of the option at one volatility", correct: true, why: "So for small changes of rate and volatility the mix gains and loses what the option does." },
        { text: "The implied volatilities of the three strikes", why: "These go into the cost of the three options. The amounts come from the slopes." },
      ],
    },
    {
      question: "The vanna-volga curve for a strong risk reversal gives a negative density beyond some strike. What does this tell you?",
      options: [
        { text: "That the market is wrong and there is money to earn", why: "The market quoted three options. The negative chance comes from the way the gap was filled." },
        { text: "That the method must not be used out there", correct: true, why: "The three quotes can be fine while the curve through them is not. Ask for a quote further out, or use a method that cannot go negative." },
        { text: "Nothing, a density may be negative for a short while", why: "It is a chance divided by a width. It can never be negative." },
      ],
    },
  ],
  cards: [
    { id: "22.3/sides", front: "A call on the euro against the dollar, seen by someone who counts in euros?", back: "A put on the dollar. Every currency option is a call on one money and a put on the other." },
    { id: "22.3/delta", front: "Which strike has a call with forward delta $\\Delta$?", back: "$K = F\\exp\\bigl(-N^{-1}(\\Delta)\\sigma\\sqrt T + \\tfrac12\\sigma^2T\\bigr)$. The distance grows with volatility and with the root of time." },
    { id: "22.3/quotes", front: "How do you turn middle, risk reversal and butterfly into the two outer volatilities?", back: "$\\sigma_0 + \\text{BF} \\pm \\tfrac12\\text{RR}$, plus for the call, minus for the put." },
    { id: "22.3/vv", front: "What is the idea of the vanna-volga method?", back: "Find three quoted options that match vega, vanna and volga. Add to the price at one volatility what these three cost above it." },
    { id: "22.3/lagrange", front: "Why do the three amounts follow a quadratic in $\\ln K$?", back: "Vanna and volga per unit of vega are $d_2$ and $d_1d_2$ times constants, and $d_1, d_2$ are straight lines in $\\ln K$." },
    { id: "22.3/unit", front: "Name three things to ask before you compare two deltas from the currency market.", back: "Spot or forward delta? Is the premium counted in it? Of which currency?" },
  ],
  model: {
    title: "Vanna-volga: a smile from three quotes",
    decision: "At which price to sell an option whose strike nobody quotes.",
    equation: "V(K) = V_0(K) + \\sum_i x_i\\,(V_i^{mkt} - V_0(K_i))",
    assumptions: "The three quoted options can be traded at their mid price (reasonable for large pairs). Rate and volatility move in small steps (doubtful). What the hedge costs today is a fair price for the risk (doubtful).",
    check: "For jumps of the rate by 1% and of the volatility by up to two points, the three options take away most of the result.",
    matters: "For a strike far out, the butterfly. A quarter of a point there moves the price by a quarter.",
    trust: "Strikes between the two outer quotes, and a little beyond.",
    doubt: "Far strikes and strong tilts, where the density can go below zero.",
  },
};
