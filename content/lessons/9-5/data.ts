import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You paid 6 for a call with strike 100. On the last day the share stands at 104. What do you do, and how did you end up?",
      options: [
        { text: "Let it go, because 4 is less than the 6 you paid", why: "The 6 are gone in either case. Not using the option gives up another 4." },
        { text: "Use it, and end with a gain of 4", why: "4 is the payoff. The price you paid still has to come off." },
        { text: "Use it, and end with a loss of 2", correct: true, why: "The payoff is 4 and the profit is $4 - 6 = -2$. Using it is right, and buying it turned out badly." },
      ],
    },
    {
      question: "The forward price stays the same, but volatility rises, so the final price becomes more uncertain. What happens to a call and to a put with the same strike?",
      options: [
        { text: "Both are worth more", correct: true, why: "Each keeps the good outcomes and drops the bad ones. More spread makes the good ones better, and the bad ones still cost nothing." },
        { text: "The call is worth more and the put less", why: "That is what happens when the forward price rises. Here only the spread changes." },
        { text: "Both are worth less, because risk is bad", why: "For somebody who has to take every outcome, risk may be bad. The owner of an option takes only one side." },
      ],
    },
    {
      question: "An index option is settled in cash. You own a call with strike 2,000 and the final level is 2,034.6. What happens?",
      options: [
        { text: "You receive the shares of the index and pay 2,000", why: "Nothing is delivered. An index cannot be handed over." },
        { text: "You receive 34.6 points in money, times the size of the contract", correct: true, why: "Only the difference is paid, against the official final level." },
        { text: "Nothing, unless you find a buyer in time", why: "The payment comes through the clearing house once the final level is known. No sale is needed." },
      ],
    },
    {
      question: "A strike lies 10% above the forward price. The time to expiry shrinks from one year to one month. How does its distance in typical moves change?",
      options: [
        { text: "It grows by a factor of about 3.5", correct: true, why: "The typical move shrinks with the square root of time, and $\\sqrt{12} \\approx 3.5$." },
        { text: "It grows by a factor of 12", why: "That would be true if moves grew in proportion to time. They grow with its square root." },
        { text: "It stays the same, because 10% is 10%", why: "In percent it does stay the same. But a move of 10% is far more unusual in a month than in a year." },
      ],
    },
    {
      question: "Can an option be worth less than it would pay if you could use it today?",
      options: [
        { text: "No, that would be free money", why: "It would be, if you could use it today. A European option can only be used at the end." },
        { text: "Yes, any option can", why: "An American option cannot. If it were cheaper, everybody would buy it, use it at once and keep the difference." },
        { text: "Yes, a European put on a very cheap share", correct: true, why: "You are almost sure to get about $K - S$, but only on the last day. With a positive interest rate, that money is worth less today." },
      ],
    },
  ],
  cards: [
    { id: "9.5/payoffs", front: "What do a call and a put pay at expiry?", back: "$\\max(S_T - K, 0)$ and $\\max(K - S_T, 0)$. The profit is this less the premium." },
    { id: "9.5/right", front: "Why is a right worth more than the same duty?", back: "It pays the same in the good outcomes and nothing instead of a loss in the bad ones: $\\mathbb{E}[\\max(X-K,0)] \\ge \\max(\\mathbb{E}[X]-K,0)$." },
    { id: "9.5/identity", front: "Call bought, put sold, same strike and expiry. What is it?", back: "The duty to buy at $K$: $\\max(S_T-K,0) - \\max(K-S_T,0) = S_T - K$." },
    { id: "9.5/moneyness", front: "How do you measure how far a strike is away?", back: "In typical moves from the **forward price**: $k = \\log(K/F)/(\\sigma\\sqrt T)$." },
    { id: "9.5/styles", front: "European or American: what is the difference?", back: "European: only on the last day. American: on any day. The American one is never worth less, and never less than its payoff now." },
    { id: "9.5/below", front: "When is a European put worth less than $K - S$?", back: "When the share is very cheap and interest is positive. The payment is almost certain but lies in the future, so interest is lost." },
    { id: "9.5/cash", front: "How does an index option usually end?", back: "In cash: number × size × payoff, worked out from the official final settlement price. No shares change hands." },
  ],
  model: {
    title: "The value of a right",
    decision: "What to pay for the right to buy or sell at a fixed price, and what a strike far away is worth.",
    equation: "\\text{value} = e^{-rT}\\,\\mathbb{E}^{\\mathbb{Q}}[\\max(S_T-K,0)]",
    assumptions: "The owner uses the option exactly when it pays (reasonable for index options, which settle by themselves). Volatility is known and stays the same (doubtful). Moves follow the bell curve (false for large moves).",
    check: "The averages give the known values 10.4506 and 5.5735. With the strike at the forward price, call and put cost the same. Without uncertainty the right is worth what the duty is worth.",
    matters: "How uncertain the final price is, and how many typical moves the strike lies away from the forward price.",
    trust: "The payoffs, which are written in the contract, and the values of strikes within one or two typical moves.",
    doubt: "Values far out. In the synthetic data a strike three typical moves away paid 13 times what the bell curve said.",
  },
};
