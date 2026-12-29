import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A die is rolled behind a screen. You are told only whether the number is even. Which question can you settle?",
      options: [
        { text: "Is it a 4?", why: "If you hear \"even\", it could be 2, 4 or 6. The answer is a yes for one of them and a no for the others." },
        { text: "Is it at most 3?", why: "Behind \"even\" there is a 2 (yes) and a 4 (no). A question that cuts a block stays open." },
        { text: "Is it 1, 3 or 5?", correct: true, why: "The answer is the same for every number behind \"even\", and the same for every number behind \"odd\". That is what settling a question means." },
      ],
    },
    {
      question: "The information you have splits the outcomes into 5 blocks. How many events are in its sigma-algebra?",
      options: [
        { text: "10", why: "This counts two for each block. But the choices for different blocks can be combined in every way." },
        { text: "32", correct: true, why: "Each block is in the event or out of it: $2^5 = 32$. The empty event and the event of everything are among them." },
        { text: "25", why: "Squaring counts pairs of blocks. An event may hold any number of blocks, from none to all five." },
      ],
    },
    {
      question: "Why do we not let every set of points on a circle be an event?",
      options: [
        { text: "Some sets can be given no size that turning leaves alone and that adds up", correct: true, why: "The scattered piece needs infinitely many turned copies to fill the wheel. Size zero adds up to 0, and any other size adds up to more than 1." },
        { text: "There are too many sets to write down", why: "There are too many, but that alone does no harm. The trouble is a contradiction between the rules." },
        { text: "Single points have probability zero", why: "That is true and causes no trouble. Single points are allowed as events, with probability zero." },
      ],
    },
    {
      question: "All closes of a week were above 90. What is \"the price touched 90 during the week\"?",
      options: [
        { text: "Impossible", why: "The price can fall below 90 and come back between two closes. In the lesson's example it did so in 44% of such weeks." },
        { text: "Not an event, so it has no probability", why: "It is an event, and it has a probability. It only is not one of the events that the closes can settle." },
        { text: "An event that the closes cannot settle", correct: true, why: "Weeks with the same closes differ in the answer. Given the closes it has a chance strictly between 0 and 1." },
      ],
    },
    {
      question: "Which of these rules can a trader follow on the day itself?",
      options: [
        { text: "Sell on the day with the highest close of the week", why: "On Tuesday nobody knows whether Thursday will close higher. The question is settled only at the end of the week." },
        { text: "Sell on the first day that closes above 102", correct: true, why: "At each close you know whether this is the first one above 102. The question is in that day's list." },
        { text: "Buy on the day before the largest rise", why: "This needs tomorrow's price, and all later ones too." },
      ],
    },
    {
      question: "$A$ and $B$ belong to a sigma-algebra. Which set may be missing from it?",
      options: [
        { text: "A smaller set inside $A$", correct: true, why: "Being able to answer \"is it in $A$?\" does not tell you where inside $A$. \"In this country\" does not settle \"at customs\"." },
        { text: "$A$ without $B$", why: "This is \"$A$ and not $B$\". \"Not\" and \"and\" never lead out of a sigma-algebra." },
        { text: "Everything outside both", why: "This is \"not ($A$ or $B$)\", which uses two steps that are allowed." },
      ],
    },
  ],
  cards: [
    { id: "5.1/meaning", front: "What is a sigma-algebra, in terms of information?", back: "The list of all yes-or-no questions that the information can **settle**, whatever the outcome is." },
    { id: "5.1/rules", front: "Give the three rules of a sigma-algebra.", back: "It holds $\\Omega$. With $A$ it holds $A^c$. With $A_1, A_2, \\dots$ it holds their union, for **countably** many." },
    { id: "5.1/count", front: "How many events does a sigma-algebra with $m$ atoms have, and why?", back: "$2^m$. Every event is a union of atoms, and each atom is in or out." },
    { id: "5.1/vitali", front: "Why can not every set of points on a circle have a size?", back: "One scattered set needs infinitely many turned copies to fill the circle. Equal sizes then add up to **0 or infinity**, never to 1." },
    { id: "5.1/closes", front: "Closing prices never went below a barrier. What do you know about the barrier?", back: "Only that it was not touched **at the closes**. Whether it was touched in between is not settled by the closes. It has a probability." },
    { id: "5.1/rule", front: "When can a trading rule be followed in real time?", back: "When each day's decision is an event in the sigma-algebra of **what is known that day**." },
    { id: "5.1/borel", front: "What are the Borel sets?", back: "The sigma-algebra generated by the intervals: everything you can build from intervals with countably many \"not\", \"and\", \"or\"." },
  ],
  model: {
    title: "Was the level touched between the closes?",
    decision: "How much to book for a contract that pays 10 if the price never touched 90, when only closing prices are known.",
    equation: "V = 10 \\prod_{i=1}^{5}\\Bigl(1 - e^{-2(C_{i-1}-H)(C_i-H)/\\sigma^2}\\Bigr)",
    assumptions: "The closes are correct (reasonable). The price moves without jumps (doubtful). Every day has the same volatility (false).",
    check: "Simulated weeks approach the exact 43.95% as they are followed in finer steps. The error halves when the steps are four times as many.",
    matters: "The lowest close and the size of a day's move. Better estimates only change the chance. More prices of each day, or its low, can settle the question.",
    trust: "That the closes cannot answer the question, and that the chance is far from zero.",
    doubt: "The exact figure. With calm and wild days mixed, the model expected too many touches on quiet days and too few after large moves.",
  },
};
