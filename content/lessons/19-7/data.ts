import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Two orders to buy wait at the same price. One came first and wants 100 shares, the other came later and wants 5,000. A seller of 100 shares arrives. Who trades, under price-time priority?",
      options: [
        { text: "The first one", correct: true, why: "At equal prices only the time counts. Size gives no advantage under this rule." },
        { text: "The larger one", why: "Size counts under pro rata, a different rule that some contracts use." },
        { text: "Both, in proportion to their size", why: "That is pro rata. Under price-time priority the first order is served completely before the next." },
      ],
    },
    {
      question: "Your order has 20 others ahead of it. Why does it take less than twice as long as with 10 ahead?",
      options: [
        { text: "Sellers prefer long queues", why: "In the model they arrive at the same rate for every queue." },
        { text: "In a long queue more orders are withdrawn per second", correct: true, why: "Each waiting order leaves at its own rate, so with $k$ ahead the queue moves at $\\mu + k\\theta$." },
        { text: "Because new orders jump ahead of the others", why: "New orders at the same price stand behind you." },
      ],
    },
    {
      question: "Trade prices show a correlation of −0.45 between two changes in a row. Middle prices show none. What do you conclude?",
      options: [
        { text: "The share returns to its value, so buy after every fall", why: "To earn the bounce you would have to buy at the bid. A buyer in a hurry pays the ask." },
        { text: "The jumps come from trades at the bid and at the ask", correct: true, why: "If the value itself returned, the middle prices would show it too." },
        { text: "The data must be wrong", why: "A correlation near −0.5 is what a pure bounce gives." },
      ],
    },
    {
      question: "News grows while the spread stays the same. What happens to the covariance of two trade price changes in a row, under Roll's conditions?",
      options: [
        { text: "It moves towards zero", why: "The correlation does, because the variance grows. The covariance does not contain the news." },
        { text: "It stays at $-s^2/4$", correct: true, why: "News steps are independent, so they add to the variance only. The estimate becomes noisier, not smaller." },
        { text: "It becomes more negative", why: "Only a larger spread would do that." },
      ],
    },
    {
      question: "Each order calls 0.8 further orders on average. One order comes from outside. How many orders does it bring in all, itself included?",
      options: [
        { text: "1.8", why: "That counts the children and forgets their children." },
        { text: "4", why: "That is the number without the first order: $0.8/(1-0.8)$." },
        { text: "5", correct: true, why: "One, its children, their children and so on: $1/(1-0.8) = 5$." },
      ],
    },
    {
      question: "A stream of orders has the same average as a Poisson stream and much more variance in ten-minute counts. Which explanation is still possible?",
      options: [
        { text: "Only that orders call each other", why: "Another cause is possible: a rate from outside that changes during the day." },
        { text: "Calling, or a rate from outside that changes during the day", correct: true, why: "Both make some windows fuller than others. Compare windows of the same hour to tell them apart." },
        { text: "A Poisson process with a constant rate", why: "Its variance equals its average. The number does rule this out." },
      ],
    },
  ],
  cards: [
    { id: "19.7/priority", front: "What does price-time priority say?", back: "The best price trades first. Among equal prices the earliest order trades first. Size does not count." },
    { id: "19.7/queue", front: "Average time until your order is filled, with $a$ orders ahead?", back: "$\\sum_{k=0}^{a} 1/(\\mu + k\\theta)$: market orders at rate $\\mu$, each waiting order leaves at rate $\\theta$, and the price stays the best." },
    { id: "19.7/roll", front: "Roll's spread and its conditions?", back: "$s = 2\\sqrt{-\\operatorname{Cov}}$ of two trade price changes in a row. Constant spread, value a random walk, and buy or sell a fair coin each time, independent of the news." },
    { id: "19.7/bounce", front: "Why can nobody earn the negative correlation of trade prices by hurrying?", back: "It is the jump between bid and ask. Who hurries buys at the ask and sells at the bid. The middle price does not jump back." },
    { id: "19.7/follow", front: "Buyers follow buyers with correlation $\\varphi$. What does Roll's formula report?", back: "$s(1-\\varphi)$, too small. More data do not help." },
    { id: "19.7/family", front: "In a self-exciting process each event calls $n$ others. How many events does one from outside bring?", back: "$1/(1-n)$, itself included. For $n \\ge 1$ there is no steady state." },
    { id: "19.7/variance", front: "Variance divided by average, for long counts of a self-exciting process?", back: "$1/(1-n)^2$. For $n = 0.6$ it is 6.25, against 1 for Poisson." },
  ],
  model: {
    title: "A board of waiting orders",
    decision: "Whether to wait in the queue or to pay the spread, and what a list of trade prices may be used for.",
    equation: "p_t = v_t + \\tfrac s2 q_t, \\quad s = 2\\sqrt{-\\operatorname{Cov}(\\Delta p_t, \\Delta p_{t+1})}",
    assumptions: "Best price first, then time (true where the exchange says so). Rates that do not depend on the book (doubtful). A fair coin for the side of each trade (false). A constant rate from outside (doubtful).",
    check: "Under 20,000 random orders the book never crossed and lost no share. Simulated waits, Roll's covariance and the variance of counts agree with the formulas.",
    matters: "Who comes next. Followers make Roll's spread too small, and orders that call orders make counts far wilder than Poisson.",
    trust: "The rule of the book, and middle prices.",
    doubt: "Any short-term effect that was measured on trade prices, and any alarm that assumes Poisson counts.",
  },
};
