import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A fair walk has made 900 steps. How far from the start is it, typically?",
      options: [
        { text: "About 0, since ups and downs cancel", why: "The *average position* is 0, because left and right balance. A single walk is rarely at 0, as a coin rarely gives exactly 450 heads in 900 flips." },
        { text: "About 30", correct: true, why: "The variances of independent steps add up to 900, and the standard deviation is $\\sqrt{900} = 30$." },
        { text: "About 450", why: "That would need three steps up for every step down. Independent steps cancel far more than that." },
      ],
    },
    {
      question: "Two equally good funds are compared for 1,000 days. One has been ahead on 90% of them. What does this tell you?",
      options: [
        { text: "The leader is probably better", why: "The days are not 1,000 pieces of evidence. Being ahead today is mostly the result of having been ahead yesterday." },
        { text: "The other fund is due for a recovery", why: "Independent days have no memory. Nothing pulls the score back to level." },
        { text: "Next to nothing, since this is common among equals", correct: true, why: "Among equal pairs, one side leads at least 90% of the time in about four cases out of ten. Look at the size of the gap, not at the time in the lead." },
      ],
    },
    {
      question: "The daily moves of a position are independent, with a standard deviation of 2. What is the standard deviation over 16 days?",
      options: [
        { text: "8", correct: true, why: "The variance is $16 \\times 4 = 64$, and its square root is 8. That is 2 times $\\sqrt{16}$." },
        { text: "32", why: "This adds standard deviations. It would be right if all 16 moves always went the same way." },
        { text: "64", why: "That is the variance. It is measured in squared units, so take the square root." },
      ],
    },
    {
      question: "A better player wins 51% of the games. Why do 100 games not show it?",
      options: [
        { text: "The edge only starts after many games", why: "The edge is there from the first game. It is worth 2 games after 100." },
        { text: "The luck in 100 games is about ten times larger than the edge", correct: true, why: "The expected lead is $100 \\times 0.02 = 2$, and 95% of the scores lie within about 20 games of it." },
        { text: "The luck grows faster than the edge", why: "It is the other way round. The edge grows with $n$ and luck with $\\sqrt n$, so the edge wins in the end." },
      ],
    },
    {
      question: "The variance of 10-day moves is only 6 times the variance of one-day moves. What does that suggest?",
      options: [
        { text: "A random walk", why: "For independent steps of equal size the factor would be 10, up to the error of the estimate." },
        { text: "Moves tend to continue", why: "Then the moves would support each other, and the factor would be *above* 10." },
        { text: "Moves tend to be taken back", correct: true, why: "Part of each move is undone by later ones, so ten days bring less than ten times the variance of one." },
      ],
    },
    {
      question: "A fair walk is at +40. What is its average position 100 steps from now?",
      options: [
        { text: "0, it always returns", why: "It does return at some time, but not by any date you can name. Over the next 100 steps the average move is 0." },
        { text: "+40", correct: true, why: "The next 100 steps add 0 on average, whatever came before. This is the starting point of lesson 4.6." },
        { text: "More than 40, it is on a good run", why: "Independent steps have no runs that continue. The next step is up or down with equal chances." },
      ],
    },
  ],
  cards: [
    { id: "4.1/definition", front: "What is the simple random walk?", back: "$S_n = X_1 + \\dots + X_n$ with independent steps that are $+1$ with chance $p$ and $-1$ with chance $q = 1-p$. It is fair if $p = \\frac12$." },
    { id: "4.1/moments", front: "What are the average and the standard deviation of $S_n$?", back: "Average $n(p-q)$, standard deviation $\\sqrt{4pq\\,n}$. For a fair walk: 0 and $\\sqrt n$." },
    { id: "4.1/edge", front: "Why does a small edge need so many games to show?", back: "The edge grows with $n$ and luck with $\\sqrt n$. The number of games needed is proportional to one over the **square** of the edge." },
    { id: "4.1/lead", front: "Two equal players, one long match. How is the time in the lead split?", back: "Very unequally. In half of all pairs one player leads at least 85% of the time (arcsine law)." },
    { id: "4.1/return", front: "Does a fair walk come back to 0?", back: "Yes, with probability 1, and again and again. But the average waiting time is infinite. A walk with an edge may never come back." },
    { id: "4.1/ratio", front: "How do you test whether a price behaves like a random walk?", back: "Compare the variance over $k$ days with $k$ times the variance of one day. Above 1: moves continue. Below 1: moves are taken back." },
  ],
  model: {
    title: "The score between two funds",
    decision: "Whether to move money to the fund that has been ahead for most of the time.",
    equation: "S_n = X_1 + \\cdots + X_n, \\qquad \\mathbb E[S_n] = n(p-q), \\qquad \\operatorname{Var}(S_n) = 4pq\\,n",
    assumptions: "One day says nothing about the next (reasonable for direction). The chance of the better day stays the same (doubtful). Every day counts the same (false, some days move far more than others).",
    check: "Simulated gap and number of ties against exact values. The law of the lead on all 4,096 walks of 12 steps.",
    matters: "The size of the edge, which enters as a square. Then the number of days.",
    trust: "The square-root rule for the typical size of a gap between equals.",
    doubt: "Any conclusion from the time in the lead, and the rule itself when steps remember or change their size.",
  },
};
