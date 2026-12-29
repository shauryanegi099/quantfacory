import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Which of these is a measure on the districts of a country?",
      options: [
        { text: "The average income in a set of districts", why: "Averages do not add up. The average of two districts together lies between the two averages and is not their sum." },
        { text: "The number of voters in a set of districts", correct: true, why: "Voters in two sets of districts that do not overlap add up, and the empty set has none. That is all a measure needs." },
        { text: "The largest town in a set of districts", why: "The largest town of two sets together is the larger of the two, not their sum." },
      ],
    },
    {
      question: "In a model, an event has probability 0. What follows?",
      options: [
        { text: "It holds no outcome", why: "A single point of a line has length 0 and still is a point. Every exact value of a continuous quantity is like that." },
        { text: "It will never happen, whatever model is right", why: "It says something about this model only. A model can give probability 0 to something that then happens." },
        { text: "It plays no part in any probability or average that the model computes", correct: true, why: "Adding or removing an event of probability 0 changes no result. That is why statements hold \"almost surely\"." },
      ],
    },
    {
      question: "The chance of a breach by day $n$ is 3%, 13%, 24%, 33% for growing $n$, and it keeps growing towards 45%. What is the chance of a breach on some day?",
      options: [
        { text: "45%", correct: true, why: "\"On some day\" is the union of the growing events \"by day $n$\", and its probability is the limit of theirs." },
        { text: "100%, because there are infinitely many days", why: "Infinitely many chances are not enough if they shrink fast enough. The later days add less and less." },
        { text: "The sum of all these numbers", why: "The events contain each other. \"By day 100\" is counted again inside \"by day 250\"." },
      ],
    },
    {
      question: "Two analysts use the same scenarios and the same loss in each scenario, but report different average losses. Where do their probability spaces differ?",
      options: [
        { text: "In the outcomes $\\Omega$", why: "They use the same scenarios, so the outcomes are the same." },
        { text: "In the events $\\mathcal F$", why: "With a finite list of scenarios both can use all sets of scenarios as events. That would not change an average." },
        { text: "In the probability $\\mathbb P$", correct: true, why: "Same outcomes and same losses, but other weights. Lesson 5.6 is about moving from one to the other." },
      ],
    },
    {
      question: "You run 100 tests. Each gives a false alarm with probability 0.1%, and nobody knows how the tests are linked. What can you say about at least one false alarm?",
      options: [
        { text: "Its probability is at most 10%", correct: true, why: "This is the union bound: $100 \\times 0.001$. It holds for every kind of link between the tests." },
        { text: "Its probability is exactly 10%", why: "Only if no two false alarms could happen together. Otherwise the sum counts some cases twice." },
        { text: "Nothing, without knowing the links", why: "You do not know the exact value, but the sum of the probabilities is a cap in every case." },
      ],
    },
    {
      question: "Why do all fractions between 0 and 1 together have length 0?",
      options: [
        { text: "Because there are gaps between them", why: "Between any two points of the line there are fractions, so no stretch is free of them. Gaps are not the reason." },
        { text: "Because each one has length 0, and any sum of zeros is 0", why: "This is right only for a list. The line itself also consists of points of length 0, and its length is 1." },
        { text: "Because they form a list, and tiles of any small total width cover the list", correct: true, why: "The first gets half of the width you allow, the second a quarter, and so on. A list is what makes this possible." },
      ],
    },
  ],
  cards: [
    { id: "5.2/measure", front: "What is a measure? Give three examples.", back: "A size for every event, zero for the empty set, that **adds up** over countably many pieces without overlap. Length, a count, a probability." },
    { id: "5.2/space", front: "What are the three parts of a probability space?", back: "The outcomes $\\Omega$, the events $\\mathcal F$ (a sigma-algebra) and the probability $\\mathbb P$ (a measure with $\\mathbb P(\\Omega) = 1$)." },
    { id: "5.2/growing", front: "How do you get the probability of \"ever\"?", back: "As the **limit** of the probabilities of \"by time $n$\". Those events grow, and measures are continuous along growing events." },
    { id: "5.2/shrinking", front: "When may you pass to the limit along shrinking events?", back: "When one of them has **finite** size. For probabilities always. For lengths, $[n, \\infty)$ shows what goes wrong." },
    { id: "5.2/union", front: "State the union bound. What does it assume?", back: "$\\mathbb P(\\bigcup A_n) \\le \\sum \\mathbb P(A_n)$. It assumes **nothing** about how the events are linked." },
    { id: "5.2/null", front: "Why do the fractions have length 0?", back: "Give the first a tile of width $\\varepsilon/2$, the next $\\varepsilon/4$, and so on. All are covered with total width $\\varepsilon$, for every $\\varepsilon > 0$." },
    { id: "5.2/fixes", front: "What do you have to give in order to fix a probability on the number line?", back: "Its distribution function $F$. Then $\\mathbb P((a,b]) = F(b) - F(a)$, and exactly one probability on the Borel sets does that." },
  ],
  model: {
    title: "Will the desk be closed one day?",
    decision: "How much room for losses to give a desk that wins 51% of its trades.",
    equation: "\\mathbb P\\Bigl(\\bigcup_n A_n\\Bigr) = \\lim_{n\\to\\infty}\\mathbb P(A_n) = \\Bigl(\\frac{1-p}{p}\\Bigr)^k",
    assumptions: "Every trade wins or loses the same amount (doubtful). The edge stays the same for ever (doubtful). Trades are independent (false).",
    check: "The step-by-step probabilities rise to the formula, 44.93%. After 20,000 trades 0.0001 is missing. Simulated desks agree.",
    matters: "The chance to win a trade, and then the room for losses. Between 50% and 53% the chance of being closed runs from 100% to 9%.",
    trust: "That a small chance by trade 100 can grow into a large chance of ever, and that it has a limit.",
    doubt: "Any single figure. 2,500 trades leave a range from 9% to 100%, and losses that come in runs make it worse.",
  },
};
