import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What makes a set of plans an equilibrium?",
      options: [
        { text: "The sum of all costs is as small as possible", why: "That is the best common plan. In the lesson it costs 0.60, and the equilibrium 0.75." },
        { text: "All players use the same plan", why: "In the lesson funds of different size have different plans, and it is still an equilibrium." },
        { text: "Nobody can gain by changing only the own plan", correct: true, why: "This is the definition. It says nothing about whether the result is good for all." },
      ],
    },
    {
      question: "Why does each fund look only at the average speed of the crowd?",
      options: [
        { text: "Because the price depends on the total, and a single fund is too small to change it", correct: true, why: "This is what makes the problem easy: one fund against one curve." },
        { text: "Because the orders of the others are secret", why: "Even with full knowledge nothing but the total would enter the cost." },
        { text: "Because all funds have the same size", why: "They need not. The average is enough for different sizes, too." },
      ],
    },
    {
      question: "Trading becomes much cheaper: selling evenly costs 0.02 instead of 0.10. The fall stays 1.00. What does the race cost?",
      options: [
        { text: "Much less than before", why: "The funds use the cheaper trading to race faster, and this eats up the gain." },
        { text: "Nearly the same, 0.75", correct: true, why: "In the limit it costs three quarters of the fall, whatever the cost of speed." },
        { text: "More than 1.00", why: "Selling at once would cost about half of the fall plus the speed. It stays below 1." },
      ],
    },
    {
      question: "What does \"mean field\" stand for?",
      options: [
        { text: "The average effect of all others, which takes the place of single opponents", correct: true, why: "The word comes from physics, where a particle feels the average pull of all others." },
        { text: "The average result of many simulations", why: "Nothing is averaged over chance here. It is an average over the players." },
        { text: "The mean of the price at the end of the day", why: "The price follows from the average speed, but it is not what the word means." },
      ],
    },
    {
      question: "Half of the crowd switches to the best answer in each round. Why not all at once?",
      options: [
        { text: "It would be unfair to the others", why: "Fairness plays no part in the calculation." },
        { text: "The result would be another equilibrium", why: "There is only one here. The question is whether the rounds reach it." },
        { text: "With a large fall the rounds would swing more and more and never settle", correct: true, why: "All jump to the front, then the best answer is to wait, and so on. Small steps calm this down." },
      ],
    },
  ],
  cards: [
    { id: "23.8/definition", front: "What is a mean field game?", back: "Very many small players. Each solves its own problem against the average $\\mu$, and the average of the solutions must be $\\mu$ again." },
    { id: "23.8/two", front: "Which two equations make up a mean field game?", back: "One for the value, backwards from the end (HJB). One for the crowd, forwards from the start." },
    { id: "23.8/speed", front: "How does the crowd sell in equilibrium?", back: "$\\mu_t \\propto e^{-kt}$ with $k = G/(2\\eta)$: fall of the price against cost of speed." },
    { id: "23.8/cost", front: "What does the race cost if trading is very cheap?", back: "Three quarters of the fall $G$. Selling evenly would cost one half." },
    { id: "23.8/finite", front: "With $N$ funds instead of very many?", back: "Replace $k$ by $k\\,(N-1)/N$. The error of the limit is of the size $1/N$." },
    { id: "23.8/compute", front: "How do you compute an equilibrium?", back: "Guess $\\mu$, find the best answer, move $\\mu$ part of the way towards it, repeat until nobody can gain." },
  ],
  model: {
    title: "A race of many sellers",
    decision: "How fast to sell if many others sell the same share today.",
    equation: "\\dot\\mu_t = -k\\,\\mu_t, \\quad k = G/(2\\eta)",
    assumptions: "All funds know that the others must sell, too (doubtful). Costs grow in proportion to the speed (doubtful). A single fund does not move the price for good (reasonable for many funds).",
    check: "The formula agrees with the rounds. None of 2,000 other plans is cheaper.",
    matters: "The fall that the whole crowd causes, compared with the cost of speed.",
    trust: "The direction: a crowd with the same task sells early, and an even plan is then expensive.",
    doubt: "The exact curve. Real funds do not all know the game that they are in.",
  },
};
