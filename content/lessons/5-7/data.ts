import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A filtration is right-continuous. What does that say in plain words?",
      options: [
        { text: "Paths do not jump", why: "It is a statement about information and not about paths. The information of a Poisson process, whose paths jump, can be right-continuous." },
        { text: "What is known at every later moment, however close, is known now", correct: true, why: "$\\mathcal F_t$ is what all the later $\\mathcal F_s$, $s > t$, have in common. No news waits in the instant after $t$." },
        { text: "Tomorrow is known today", why: "Only the instant after now adds nothing. An hour later you may know much more." },
      ],
    },
    {
      question: "$X_t = 1$ if $t = U$ and 0 otherwise, with a hidden $U$ between 0 and 1, all values equally likely. Null events count as known, and nothing else is. What is true?",
      options: [
        { text: "X is not adapted, because U is not known", why: "At each fixed $t$, the event $U = t$ has probability 0. So $X_t = 0$ is known, with probability 1, at every single time." },
        { text: "X is adapted and progressively measurable", why: "Each value is known, but the whole path is not: it shows $U$. The first time with $X = 1$ would be a stopping time, and it is hidden." },
        { text: "X is adapted, but not progressively measurable", correct: true, why: "Every frame of the film is known, and the film is not. That is why the second property was invented." },
      ],
    },
    {
      question: "A price that moves without jumps starts at 100 and falls to 90 for the first time at $T$. A second price falls from 95 to 80 in one jump at $S$. The jumps come at a constant rate. What separates $T$ and $S$?",
      options: [
        { text: "T is announced: the price is at 90.1 before it is at 90. Nothing announces S", correct: true, why: "The first times at 91, at 90.1, at 90.01 climb towards $T$ without reaching it. Before $S$ the chance of a jump within the next minute is what it always was." },
        { text: "T is a stopping time and S is not", why: "Both are. When the jump has happened, you see it. You did not see it coming." },
        { text: "At T you sell at 90, and at S you sell at 90 as well", why: "At $S$ the first price at or below 90 is 80. Between 95 and 80 there was no trade." },
      ],
    },
    {
      question: "Which stake keeps a fair game fair, even if the game can jump?",
      options: [
        { text: "Any stake that is known at time t", why: "The stake that is 1 exactly at the jumps is known at time $t$, and it wins at every jump." },
        { text: "A bounded stake that is fixed just before time t", correct: true, why: "This is called predictable. It cannot react to the jump that it earns or loses." },
        { text: "A stake that never changes, and no other", why: "Stakes may change with everything that has happened before. They only have to be in place before the next move." },
      ],
    },
    {
      question: "What must be done to the information in a Brownian path before it satisfies the usual conditions?",
      options: [
        { text: "Add everything of probability 0", correct: true, why: "After that step it is right-continuous as well. The moves after $t$ are independent of what you learn in the instant after $t$, so this instant holds nothing new." },
        { text: "Nothing", why: "Without the null sets it fails: \"the path goes above 0 at once\" is decided in the first instant, but at time 0 you know only the starting point." },
        { text: "Add a look at the next move", why: "That would destroy the martingale. With knowledge of the future the path is no longer a fair game." },
      ],
    },
    {
      question: "The seller asks 1.80 a year for protection that pays 60, because loans fail at a rate of 0.03 a year. When is this **not** fair?",
      options: [
        { text: "When the loan fails early", why: "Then this buyer wins. Fair is a statement about the average, and not about one contract." },
        { text: "When buyers know more than the seller about when a loan will fail", correct: true, why: "$N_t - \\lambda t$ is a fair game for the seller's information. For a buyer who sees failures coming, the rate is higher at some times than at others." },
        { text: "When the contract lasts longer than five years", why: "The price is paid until the failure. With a constant rate it is fair for every length." },
      ],
    },
  ],
  cards: [
    { id: "5.7/adapted-progressive", front: "What separates adapted from progressively measurable?", back: "**Adapted:** at each single time, the value is known. **Progressively measurable:** at each time, the whole path so far is known as one object. Adapted with right- or left-continuous paths is enough for both." },
    { id: "5.7/usual", front: "Name the two usual conditions, in plain words.", back: "**Complete:** whatever has probability 0 counts as known from the start. **Right-continuous:** the instant after now brings nothing new." },
    { id: "5.7/brownian", front: "Which step gives a Brownian filtration the usual conditions?", back: "Adding all null sets. Then it is right-continuous too, and the later moves are still independent of the past." },
    { id: "5.7/martingale", front: "Define a martingale in continuous time.", back: "$M$ is adapted, $\\mathbb E\\lvert M_t\\rvert < \\infty$ for every $t$, and $\\mathbb E[M_t \\mid \\mathcal F_s] = M_s$ for all $s \\le t$." },
    { id: "5.7/announced", front: "Compare the first time a continuous path reaches a higher level with the first event of a Poisson process.", back: "Both are stopping times. The first is announced by slightly lower levels. The second comes without a sign, and just before it the chance is what it always was." },
    { id: "5.7/before", front: "Why must a stake be known *just before* time $t$ if prices can jump?", back: "A stake that is 1 exactly at the jumps is known at time $t$ and wins every time. It breaks no rule except this one." },
    { id: "5.7/stopping", front: "State optional stopping in continuous time.", back: "For a right-continuous martingale $M$ and a stopping time $T$: $\\mathbb E[M_{T\\wedge t}] = \\mathbb E[M_0]$ for each fixed $t$. If $T$ is certain to come and $M$ stays between limits up to $T$, then $\\mathbb E[M_T] = \\mathbb E[M_0]$." },
  ],
  model: {
    title: "Protection against a sudden failure",
    decision: "What to charge for protection on a loan, and from when the cover may hold.",
    equation: "M_t = 60\\,\\bigl(\\mathbf 1_{\\{T \\le t\\}} - \\lambda\\,(T \\wedge t)\\bigr)",
    assumptions: "The price is paid until the failure, without interest (reasonable for a few years). One constant rate for all loans (doubtful). Buyers know no more than the seller (false).",
    check: "The average gain is 0 at every time, also for loans that are still alive after two years. The average square agrees with 60² times the chance of failure.",
    matters: "The waiting period compared with the time by which buyers see trouble coming.",
    trust: "The price of rate times payment, for buyers who decide in advance and know what we know.",
    doubt: "The first months of every contract, where better informed buyers show up.",
  },
};
