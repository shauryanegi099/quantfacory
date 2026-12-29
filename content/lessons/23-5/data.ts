import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A push comes at time t. For which quantity is the Malliavin derivative the same for all t before the end?",
      options: [
        { text: "The last price", correct: true, why: "A push lifts all later prices by the same factor, and the last price is always later." },
        { text: "The average price", why: "The later the push, the fewer prices it still lifts. The curve falls to 0." },
        { text: "The largest price", why: "It counts a push only if it comes before the peak." },
      ],
    },
    {
      question: "What does integration by parts do for a bet that pays 100 or nothing?",
      options: [
        { text: "It makes the payoff smooth", why: "The payoff stays as it is, with its jump." },
        { text: "It moves the derivative from the payoff to a weight", correct: true, why: "The payoff is then only multiplied, never differentiated. So it may jump." },
        { text: "It makes the simulation unnecessary", why: "The result is still an average over paths." },
      ],
    },
    {
      question: "A contract on an average is simulated with a finer and finer grid. What happens to a weight that uses only the first step?",
      options: [
        { text: "It becomes more exact, like the price", why: "The price becomes more exact. This weight is divided by the spread of a shorter and shorter step." },
        { text: "Nothing, since the step is only one of many", why: "The delta stands on this one step alone, and so it matters which step it is." },
        { text: "Its error grows without a limit", correct: true, why: "The error grows like the root of the number of steps." },
      ],
    },
    {
      question: "How many shares copy a contract on the average price of a year, after three months, with rate 0?",
      options: [
        { text: "One quarter", why: "That is the part of the average that is already fixed. It needs no hedge any more." },
        { text: "Three quarters", correct: true, why: "A price move lifts the part of the average that is still to come." },
        { text: "It depends on the price", why: "Here it does not. The average is a sum of prices, with no strike in it." },
      ],
    },
    {
      question: "You need the delta of a plain call on an average. Which way is best?",
      options: [
        { text: "The slope on each path, or a small bump", correct: true, why: "The payoff has no jump. In the lesson the error is then 2.5 times smaller than with weights." },
        { text: "The weight from the whole path", why: "It is right, but noisier here. Weights pay off when the payoff jumps." },
        { text: "The weight from the first step", why: "It is the noisiest of all on a fine grid." },
      ],
    },
  ],
  cards: [
    { id: "23.5/derivative", front: "What is the Malliavin derivative $D_tF$?", back: "The change of $F$ per unit of a small push that the Brownian path gets at time $t$." },
    { id: "23.5/three", front: "$D_t$ of the last price, of the average, of the largest price?", back: "$\\sigma S_T$; $\\frac{\\sigma}{T}\\int_t^TS_u\\,du$; $\\sigma\\max S$ before the peak and 0 after it." },
    { id: "23.5/parts", front: "Integration by parts on paths?", back: "$\\mathbb E[F\\int u\\,dB] = \\mathbb E\\int D_tF\\,u_t\\,dt$ for $u$ that uses only the past." },
    { id: "23.5/hedge", front: "What does the Clark-Ocone formula say?", back: "The integrand that copies $F$ is $\\mathbb E[D_tF \\mid \\mathcal F_t]$. Divide by $\\sigma S_t$ to get shares." },
    { id: "23.5/weight", front: "When do you use a Malliavin weight?", back: "When the payoff jumps and depends on the whole path. Without a jump, slopes along the path are more exact." },
    { id: "23.5/average", front: "Copy of the average price with rate 0?", back: "Hold $(T-t)/T$ shares. Only the part of the average that is still to come moves with the price." },
  ],
  model: {
    title: "Malliavin weights",
    decision: "How to compute the hedge of a contract that depends on the whole path and may jump.",
    equation: "\\Delta = \\mathbb E[X\\,\\pi], \\qquad \\pi = \\delta(u)",
    assumptions: "The price follows a model driven by Brownian motion, without jumps (doubtful). The volatility is known and constant (false). The payoff is a function of the average (reasonable, by contract).",
    check: "Integration by parts, the copy of the average, and the delta of a contract without a jump, compared with a bump.",
    matters: "The payoff. For one with a jump the weight wins, for one without a jump it loses.",
    trust: "The delta inside the model, for any payoff of the average, also with a jump.",
    doubt: "The hedge near the end of a bet, when a small move decides about everything.",
  },
};
