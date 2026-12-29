import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You are short calls with a strike far above the share price and hedged. The volatility doubles overnight, and the share does not move. What do you do in the morning?",
      options: [
        { text: "Buy shares", correct: true, why: "The far calls have become more share-like. Their vanna is positive, so their delta has grown." },
        { text: "Sell shares", why: "That would be right for strikes far *below* the share price, whose deltas fall when the doubt grows." },
        { text: "Nothing, because a delta hedge only needs trades when the share moves", why: "The delta depends on the volatility too. The hedge of yesterday was right for yesterday's volatility." },
      ],
    },
    {
      question: "One point more volatility raises the delta of your book by 30 shares. The share rises by 2. What happens to the vega per point?",
      options: [
        { text: "It cannot be said without the gamma", why: "Gamma says how the *delta* moves with the share. For the vega you need vanna, and you have it." },
        { text: "It rises by 60", correct: true, why: "The order of the two derivatives does not matter. 30 shares per point are also 30 of vega per point for each unit of the share." },
        { text: "It rises by 30", why: "That is the change for a move of 1. The share moved by 2." },
        { text: "It falls by 60", why: "The size is right. The sign is the same in both readings." },
      ],
    },
    {
      question: "A position has delta, gamma and vega of zero and a vanna of −5,000 per 1.00. Which day does it like?",
      options: [
        { text: "Share down 2, volatility down 2 points", why: "The product of the moves is positive, and vanna is negative: it loses about 200." },
        { text: "Share down 2, volatility unchanged", why: "Without a move of the volatility there is no cross part. Only third-order pieces are left." },
        { text: "Share down 2, volatility up 2 points", correct: true, why: "$-5{,}000 \\times (-2) \\times 0.02 = +200$. It is paid when the two move against each other." },
      ],
    },
    {
      question: "One week is left and the share is at 100. Nothing moves for three days. Which hedge changes most?",
      options: [
        { text: "The one of the call with strike 100", why: "At the share price the delta stays near one half until the end." },
        { text: "The one of the call with strike 102", correct: true, why: "It falls from 0.25 to 0.18. Two points away is close enough to be in doubt now and far enough to lose the doubt." },
        { text: "The one of the call with strike 120", why: "Its delta is zero today and zero in three days. There is no doubt left to lose." },
      ],
    },
    {
      question: "The volatility tends to fall when the share rises. Compared with the plain delta, how many shares hold somebody who is short a call?",
      options: [
        { text: "More, because the volatility is an extra risk", why: "The sign decides. When the share rises, the falling volatility makes the call cheaper, which helps them already." },
        { text: "Fewer", correct: true, why: "$h = \\Delta + b\\mathcal V$ with $b < 0$. A rise of the share is partly paid for by the fall of the volatility." },
        { text: "The same number, and options for the rest", why: "Options can remove the volatility's own luck. The part that follows the share can be hedged with shares." },
      ],
    },
    {
      question: "An option whose strike is far from the share price is valued with a volatility that is 20 points higher. The vega rule gives 6.66 and the true price is 8.29. What was left out?",
      options: [
        { text: "Mostly volga: the vega itself grows with the volatility there", correct: true, why: "With its strike far away the option has little vega at first and gains more on the way." },
        { text: "Vanna", why: "Vanna needs a move of the share, and it stood still." },
        { text: "Theta", why: "No time has passed. Two prices for the same moment were compared." },
      ],
    },
  ],
  cards: [
    { id: "12.4/vanna", front: "What is vanna, in its two readings?", back: "How the delta changes with the volatility, and how the vega changes with the share price. Both are $\\partial^2V/\\partial S\\,\\partial\\sigma$." },
    { id: "12.4/signs", front: "Which sign has the vanna of a call far below and far above the share price?", back: "Below: negative, a safe delta becomes less safe. Above: positive. A put has the same vanna as the call with its strike." },
    { id: "12.4/charm", front: "What is charm, and what does it resemble?", back: "The change of the delta with time alone. Less time works like less volatility: deltas run to 0 and to 1." },
    { id: "12.4/volga", front: "Where is volga large, and what does it correct?", back: "On both sides of the strike, near zero in the middle. It corrects the vega rule after a large change of the volatility." },
    { id: "12.4/hole", front: "How can a book with zero delta, gamma and vega lose on every active day?", back: "Through vanna: it is paid $\\text{Vanna}\\cdot dS\\,d\\sigma$, and that product has the same sign on up days and down days if the two move against each other." },
    { id: "12.4/minvar", front: "How many shares make the hedged result vary least if $d\\sigma = b\\,dS + e$?", back: "$\\Delta + b\\mathcal V$. The part $\\mathcal V e$ remains and needs another option." },
  ],
  model: {
    title: "Second-order Greeks",
    decision: "How many shares to hold when volatility and time move the delta, and which flat positions still need a limit.",
    equation: "\\begin{aligned} dV \\approx{}& \\Delta\\,dS + \\mathcal V\\,d\\sigma + \\Theta\\,dt + \\tfrac12\\Gamma\\,dS^2 \\\\ &+ \\text{Vanna}\\,dS\\,d\\sigma + \\tfrac12\\text{Volga}\\,d\\sigma^2 \\end{aligned}",
    assumptions: "Black-Scholes as a translation of quotes, the same change of volatility for all strikes, small moves.",
    check: "Vanna from deltas and from vegas, and a day that is priced again and explained part by part.",
    matters: "The product of the two moves: whether volatility and share go against each other, and how far.",
    trust: "The explanation of a normal day, and the direction in which a hedge drifts.",
    doubt: "Large moves, the last days before expiry, and a tendency $b$ that was measured in other times.",
  },
};
