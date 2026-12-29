import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Which of these moments is a stopping time, if you know only the prices so far?",
      options: [
        { text: "The day of the year's highest price", why: "On that day you cannot know whether a higher price is still to come." },
        { text: "The day before the first fall of 5%", why: "You recognise it one day too late. The day of the fall itself would be a stopping time." },
        { text: "The first day on which the price is 5% below its highest value so far", correct: true, why: "On each day you can look back and say whether this has happened by now. That is all the definition asks." },
      ],
    },
    {
      question: "You double after each loss, for at most 10 rounds of a fair game. Why is the average evening worth 0?",
      options: [
        { text: "Because play ends after a fixed number of rounds at the latest", correct: true, why: "The stake is known before each round and is at most 512, and the end is fixed. So no rule can move the average. The gain of 1 on most evenings is paid for by the loss of 1,023 on one in 1,024." },
        { text: "Because you win and lose equally often", why: "You do not. You win on 99.9% of evenings. The one loss is as large as all those wins together." },
        { text: "It is not 0. It is about 1", why: "0.999 is only the part that comes from good evenings. The bad one takes 1,023 × 1/1,024 away again." },
      ],
    },
    {
      question: "A fair walk from 0 stops at $+1$. It gets there with certainty, and its steps are 1. Why does optional stopping not give $\\mathbb E[S_T] = 0$?",
      options: [
        { text: "T is not a stopping time", why: "It is one. When the walk is at $+1$, you see it." },
        { text: "The average waiting time is infinite, and the walk has no lower limit", correct: true, why: "Limited steps are half of condition (c). The other half, $\\mathbb E[T] < \\infty$, fails. Condition (b) fails as well, because the walk can fall as far as it likes before it stops." },
        { text: "The walk is not a martingale", why: "It is. Up to every fixed time the stopped walk has average 0." },
      ],
    },
    {
      question: "A share without trend stands at 100 and moves without jumps. The chance to touch 125 before 90 is $10/35$. What changes if the volatility doubles?",
      options: [
        { text: "The chance rises, because large moves become likely", why: "Large moves down become likely too. The average at the end must stay 100, and that fixes the two shares." },
        { text: "The chance falls, because the lower level is closer", why: "It was closer before as well, and that is already in the $10/35$." },
        { text: "Only the time until one of them is touched", correct: true, why: "The price runs through the same places on a faster clock. The end is reached about four times as fast." },
      ],
    },
    {
      question: "A strategy has closed 500 trades, all with a gain. It adds to each position while it loses. What does the record prove?",
      options: [
        { text: "That the average trade makes money", why: "With no edge at all and credit for ten losses, such a record has a chance of 61%." },
        { text: "Little about the average, because the rare large loss may not have come yet", correct: true, why: "A collapse once in 1,024 trades would cancel all gains, and 500 trades cannot rule that out. They only say that the chance is probably below 0.6%." },
        { text: "That a collapse is impossible", why: "Not having seen something in 500 trades says that it is rare, and not that it cannot happen." },
      ],
    },
    {
      question: "$M$ is a martingale, $T$ a stopping time. Which equation holds with no further condition?",
      options: [
        { text: "$\\mathbb E[M_{T \\wedge n}] = \\mathbb E[M_0]$ for every fixed $n$", correct: true, why: "Up to a fixed time, stopping is a stake of 1 and then of 0. Such a rule cannot move the average." },
        { text: "$\\mathbb E[M_T] = \\mathbb E[M_0]$", why: "Doubling and the walk that waits for $+1$ both break it. It needs one of the conditions (a), (b) or (c)." },
        { text: "$M_T = M_0$", why: "The value at the stopping time is random. At most its average is fixed." },
      ],
    },
  ],
  cards: [
    { id: "4.7/stopping-time", front: "What is a stopping time?", back: "A random moment $T$ for which, at every time $n$, you know whether it has come by then: $\\{T \\le n\\} \\in \\mathcal F_n$." },
    { id: "4.7/stopped", front: "What is true for every martingale and every stopping time?", back: "$\\mathbb E[M_{T \\wedge n}] = \\mathbb E[M_0]$ for every fixed $n$. Stopping is a stake that goes from 1 to 0." },
    { id: "4.7/conditions", front: "$T$ is a stopping time that is certain to come. Name three conditions, each enough for $\\mathbb E[M_T] = \\mathbb E[M_0]$.", back: "(a) $T \\le N$ for a fixed $N$. (b) $\\lvert M\\rvert$ stays below a fixed number up to $T$. (c) $\\mathbb E[T]$ is finite and the steps up to $T$ stay below a fixed number." },
    { id: "4.7/doubling", front: "Which condition does doubling without a limit break?", back: "The average time is only 2 rounds, but the steps have no limit, and neither has the debt. The gain is 1 with certainty, and it started from 0." },
    { id: "4.7/ahead", front: "A fair walk waits until it is at $+1$. What goes wrong?", back: "It gets there with certainty, but the average time is infinite. Before that it can be as far down as you like." },
    { id: "4.7/ruin", front: "Find the chance that a fair walk from $a$ reaches $N$ before 0, with a martingale.", back: "The walk is a martingale and stays between 0 and $N$, and the end is certain. So $a = \\mathbb E[S_T] = N \\cdot \\mathbb P(N \\text{ first})$, and the chance is $a/N$." },
    { id: "4.7/touch", front: "A martingale price moves without jumps and is certain to touch $L$ or $U$. What is the chance of $U$ first?", back: "$\\frac{S_0 - L}{U - L}$, whatever the volatility." },
  ],
  model: {
    title: "A strategy that adds to its losses",
    decision: "Whether to give money to a strategy with a perfect record, and what to ask for first.",
    equation: "G = \\sum_{t=0}^{m-1} H_t\\,\\xi_{t+1}, \\quad H_t = 2^t\\,\\mathbf 1_{\\{T > t\\}}, \\qquad \\mathbb E[G] = 1 - (2q)^m",
    assumptions: "The stake is known before each round (reasonable). Rounds are independent with one chance p (doubtful). Credit never fails before round m (false).",
    check: "Simulated average, total stake, ruin chances and waiting times all agree with optional stopping within 3.5 standard errors.",
    matters: "The chance to win a single round. More credit only multiplies what is there, good or bad.",
    trust: "That no way of raising stakes turns a fair game into a good one, as long as credit or time has a limit.",
    doubt: "Any judgement from closed trades alone. The evidence lies in the single rounds and in the largest open loss.",
  },
};
