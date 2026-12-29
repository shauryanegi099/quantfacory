import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "$X$ is continuous, starts at 0 and is a martingale. At every time $t$ its average square is $t$. Must $X$ be a Brownian motion?",
      options: [
        { text: "Yes, this is Lévy's theorem", why: "The theorem asks for $[X]_t = t$ on every path, up to probability zero. An average square of $t$ says it on average only." },
        { text: "No, the clock must be right on each path and not only on average", correct: true, why: "The path that stands still while $B$ is below 0 has all these properties, and only a third of its paths end above 0." },
        { text: "No, one has to assume as well that the moves are normal", why: "That is not needed. With the right clock on every path, normal moves come out of the theorem." },
      ],
    },
    {
      question: "$N$ is a Poisson process with one event per unit of time on average. $M_t = N_t - t$ starts at 0, is a martingale, and so is $M_t^2 - t$. Why is $M$ not a Brownian motion?",
      options: [
        { text: "It jumps, and Lévy's theorem is about continuous paths", correct: true, why: "For a continuous path, a fair $M^2 - t$ means that the clock is $t$. With jumps it does not." },
        { text: "It has a drift of $-1$ between the events", why: "The drift and the jumps balance, so the average gain is 0 over every period. $M$ is a martingale." },
        { text: "Its variance is not $t$", why: "It is. The number of events up to time $t$ has the variance $t$, and subtracting $t$ changes nothing about it." },
      ],
    },
    {
      question: "What does it mean that $M$ is a local martingale?",
      options: [
        { text: "$M$ is a martingale up to some time and afterwards it may be anything", why: "The stopping times have to grow beyond every limit. In the end they cover the whole path." },
        { text: "There are stopping times that grow to infinity, and $M$ stopped at each of them is a martingale", correct: true, why: "Each stopped game is fair. For $M$ itself, without a stop, the average may move." },
        { text: "The average of $M_t$ stays at its start, but the forecasts from later times can be wrong", why: "Even the average may move. For $dX = X^2\\,dB$ it falls from 1 to 0.68 within one unit of time." },
      ],
    },
    {
      question: "A discounted share price is never negative and is a local martingale under Q. What can you conclude with certainty?",
      options: [
        { text: "Its average under Q stays at today's price", why: "That holds if it is a true martingale, which needs an extra argument, such as a limit on the volatility." },
        { text: "Its average under Q can rise above today's price", why: "For that, large gains would have to appear from nowhere. Fatou's lemma forbids it if the price cannot fall below 0." },
        { text: "Its average under Q cannot be above today's price", correct: true, why: "A local martingale that is never negative is a supermartingale: the average can only stay or fall." },
      ],
    },
    {
      question: "Which condition is enough to make the gain $\\int_0^t H\\,dB$ a true martingale up to time $T$?",
      options: [
        { text: "$\\int_0^T H_t^2\\,dt$ is finite on every path", why: "This makes the integral exist, and it is a local martingale. The average can still move." },
        { text: "$\\mathbb E\\int_0^T H_t^2\\,dt$ is finite", correct: true, why: "This is the condition of lesson 7.3: the clock has a finite average. It is enough and not necessary." },
        { text: "The gain has a finite average square at every time", why: "This looks like the condition above and is weaker. The process $dX = X^2\\,dB$ has it, and leaks." },
      ],
    },
    {
      question: "Your model says $dS = 0.6\\,S\\,(S/100)\\,dB$ under Q, without interest. The average of $S_5$ is 54.4 and the share costs 100. A client asks for a price, fixed today, at which to buy the share in five years. What do you quote?",
      options: [
        { text: "About 54.4, the average under Q", why: "The client would buy from you at 54.4 and sell the share short at 100 today. You would be the one who pays the difference." },
        { text: "About 100, since you can buy the share today and keep it", correct: true, why: "This hedge needs no model. The 54.4 is a warning about the model and not a price." },
        { text: "Halfway between, because both have their merits", why: "Any quote below 100 that you honour can be bought from you and locked in against a short share." },
      ],
    },
  ],
  cards: [
    { id: "7.7/levy", front: "State Lévy's characterisation of Brownian motion.", back: "A **continuous local martingale** that starts at 0 and has $[M]_t = t$ for all $t$, on every path up to probability zero, is a Brownian motion for the same information." },
    { id: "7.7/levy-proof", front: "What is the idea of its proof?", back: "Itô's formula for $e^{iuM_t + u^2t/2}$: the $dt$ terms cancel because $d[M] = dt$. What is left is bounded and fair, so the later move has the characteristic function $e^{-u^2(t-s)/2}$, whatever came before." },
    { id: "7.7/dropped", front: "Give one impostor for each condition of Lévy's theorem.", back: "No continuity: a Poisson count minus $t$, for which $M^2 - t$ is fair too. Not fair: $|B|$ or $B_t + t$. Clock right only on average: move with $\\sqrt2\\,dB$ while $B>0$ and stand still otherwise. Another start: $3 + B$." },
    { id: "7.7/local", front: "Define a local martingale.", back: "An adapted process with stopping times $T_1 \\le T_2 \\le \\dots$ that grow to infinity, such that $M$ stopped at each $T_n$ is a martingale (here: with a fixed start)." },
    { id: "7.7/true", front: "Name two conditions, each enough for a continuous local martingale to be a true martingale on $[0,T]$.", back: "$\\mathbb E\\,[M]_T < \\infty$. Or: $\\lvert M_t\\rvert \\le Y$ for all $t \\le T$, with one random variable $Y$ of finite average." },
    { id: "7.7/super", front: "What happens to the average of a local martingale that is never negative?", back: "It can stay or fall, never rise: the process is a supermartingale, by Fatou's lemma. It is a martingale on $[0,T]$ exactly if $\\mathbb E[M_T] = \\mathbb E[M_0]$." },
    { id: "7.7/bubble", front: "What is a bubble in this mathematical sense?", back: "A model in which the discounted price is a strict local martingale under Q. The price today is above the average of what the share is worth later, in today's money." },
  ],
  model: {
    title: "Does the model keep the average?",
    decision: "Whether a volatility that grows with the price may be used to price contracts by averages under Q.",
    equation: "dS_t = \\sigma S_t\\Bigl(\\frac{S_t}{S_0}\\Bigr)^{\\gamma-1} dB_t",
    assumptions: "No jumps (doubtful). Fair at every instant after discounting (reasonable under Q). The volatility rule holds at every price, however high (false, and decisive if γ is above 1).",
    check: "For γ = 2 the average agrees with 2Φ(1/(σ√T)) − 1, and small steps from four starting prices have mean 0 and the variance σ²x⁴ per unit of time.",
    matters: "σ√T and the power γ together. Up to γ = 1 nothing leaks.",
    trust: "Prices of short contracts with moderate volatility, where the leak is far below a cent.",
    doubt: "Every average over years, once volatility grows faster than in proportion. A history of prices cannot show what happens above its highest price.",
  },
};
