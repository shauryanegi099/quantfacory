import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A seller hedges a call every week, at the right volatility and without fees. At the end 0.70 is missing. What does this tell you?",
      options: [
        { text: "Hedging every week costs about 0.70", why: "One result is not an average. The average is zero, and 0.70 is less than one typical error." },
        { text: "Nearly nothing. An error of this size is normal, in both directions", correct: true, why: "With 52 dates the standard deviation is about 0.92 for this call." },
        { text: "The volatility was wrong", why: "It may have been, but one error of ordinary size is no evidence for that." },
      ],
    },
    {
      question: "You want to halve the hedging error of a call. How many more dates do you need, and what happens to the fees?",
      options: [
        { text: "Twice as many dates, twice the fees", why: "Twice as many dates divide the error only by 1.41." },
        { text: "Four times as many dates, twice the fees", correct: true, why: "The error goes with $1/\\sqrt n$. The fees go with $\\sqrt n$, because each trade gets smaller." },
        { text: "Four times as many dates, four times the fees", why: "There are four times as many trades, but each one is only half as large." },
      ],
    },
    {
      question: "A share moves with 25%. A seller priced and hedged with 20%, and changes from weekly to hourly trading. What happens to the average loss of 1.90?",
      options: [
        { text: "It nearly disappears", why: "Only the spread around the average gets smaller. In each step the squares are still larger than the rent." },
        { text: "It stays the same", correct: true, why: "This error has a direction. It comes from the price that was too low, and not from the gaps between the dates." },
        { text: "It gets larger, because more trades lose more often", why: "Without fees the number of trades does not change the average." },
      ],
    },
    {
      question: "Why do the variances of the single steps add up, without any term between them?",
      options: [
        { text: "Because all steps have the same variance", why: "They do not. The gamma changes with the price and the time." },
        { text: "Because, given the past, each new error has the average zero", correct: true, why: "Then the average of a product of an earlier and a later error is zero. Independence is not even needed." },
        { text: "Because the errors are normal", why: "They are not. One step contains $1 - Z^2$, which is far from a bell curve." },
      ],
    },
    {
      question: "Your fee doubles. What do you do with the best number of trades?",
      options: [
        { text: "Divide it by 2", correct: true, why: "$n^* \\approx 1.11\\,k\\,\\sigma\\sqrt T/c$ goes with one over the fee." },
        { text: "Divide it by 4", why: "The fees go with the root of $n$, and the error with one over the root. Their crossing point moves in proportion to $1/c$." },
        { text: "Leave it, because the fee is the same for every rhythm", why: "Only the first purchase is. All later trades cost more in total if there are more of them." },
      ],
    },
  ],
  cards: [
    { id: "12.5/mean", front: "What is the average error of a hedge at separate dates, if the volatility is right and there are no fees?", back: "Zero under $\\mathbb Q$, for every number of dates. With another growth rate it vanishes like $1/n$. It is a width, not a cost." },
    { id: "12.5/sd", front: "How large is the hedging error with $n$ dates, for a strike near the forward price?", back: "$\\operatorname{SD} \\approx \\sqrt{\\pi/4}\\;\\sigma\\mathcal V/\\sqrt n$, for many dates, a constant volatility that is known, and no fees. For a one-year call at 100 and 20% that is about 0.42 with daily trading." },
    { id: "12.5/step", front: "What is the main term of the seller's error in one step?", back: "$\\frac12\\Gamma S^2\\sigma^2\\Delta t\\,(1 - Z^2)$, with $Z$ the move in units of its standard deviation." },
    { id: "12.5/fees", front: "How do the average fees of a hedge depend on the number of dates?", back: "They grow with $\\sqrt n$: $c\\sqrt{2/\\pi}\\;\\mathcal V\\sqrt{n/T}$. More trades, but smaller ones." },
    { id: "12.5/best", front: "Where is the best number of trades, and how exactly must you hit it?", back: "Where the average fees equal the $k$ typical errors you want to cover: $n^* \\approx 1.11\\,k\\sigma\\sqrt T/c$ at the strike. A factor of 2 off costs only 6%." },
    { id: "12.5/direction", front: "Which part of a hedging loss does not shrink with more dates?", back: "The one with a direction: a wrong volatility. Jumps do not shrink either." },
  ],
  model: {
    title: "The error of a hedge at separate dates",
    decision: "How often to trade, and how much money to ask for and to set aside.",
    equation: "\\operatorname{SD}(\\varepsilon_n) \\approx \\sqrt{\\tfrac\\pi4}\\,\\frac{\\sigma\\mathcal V}{\\sqrt n}",
    assumptions: "Trades at the closing price in any size (reasonable). Fees are a fixed part of the amount (doubtful). Normal daily moves (doubtful). The volatility is known and constant (false).",
    check: "Five thousand simulated sellers for each growth rate have an average of zero within their error. The error of a single day follows the rule with a correlation of nearly 1.",
    matters: "The volatility first. Then the fee, which sets the best rhythm. The exact rhythm hardly matters.",
    trust: "The root of n for calls and puts, and that the error is not a cost.",
    doubt: "The constant in front, when moves have fat tails, when there are few dates, for a strike far away, and close to expiry.",
  },
};
