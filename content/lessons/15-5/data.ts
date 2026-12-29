import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "At one date the fitted curve says that waiting is worth 9, and the put pays 7. On this path waiting later brings 4, seen from this date. What does the method write down for the path?",
      options: [
        { text: "9, the value of waiting", why: "The curve is there to decide. As a value it brings its own error into every earlier date." },
        { text: "4, the money of the path", correct: true, why: "The curve says wait, so the path gets what waiting brought on it. Over many paths these amounts average to the value." },
        { text: "7, because that is more than 4", why: "This choice knows the future. On the day itself nobody can see the 4." },
      ],
    },
    {
      question: "A rule is learned from 200 paths and tried on a million new ones. What can be said about the average that it brings?",
      options: [
        { text: "It lies below the value of the option, or at it, up to luck", correct: true, why: "On new paths it is a rule like any other, and no rule beats the best one." },
        { text: "It lies above, because the rule was fitted", why: "Fitted to other paths. On the 200 old ones it may well be too high." },
        { text: "It is the value of the option, because a million paths are enough", why: "The million removes the luck. It does not improve a rule that was learned from 200." },
      ],
    },
    {
      question: "The fitted curve is wrong by 2 at every share price below 80, where the put pays about 6 more than waiting is worth. What does this do to the price that the rule brings?",
      options: [
        { text: "It is wrong by 2 for each of these paths", why: "This would be true if the curve were taken as the value." },
        { text: "It gets better, since errors average out", why: "Nothing averages out here. The error has no effect at all." },
        { text: "Nothing", correct: true, why: "With an error of 2 the curve still says act, and that is right. Only a wrong side costs money." },
      ],
    },
    {
      question: "Why are the paths that are out of the money usually left out of the regression?",
      options: [
        { text: "They will never pay anything", why: "Many of them do, later. Their money stays in the average." },
        { text: "There is no decision to take on them, and the curve then has to fit a smaller range of prices", correct: true, why: "Using an option that pays nothing now brings nothing. So the curve is needed only where the option pays." },
        { text: "The prices would be too high otherwise", why: "In the table of this lesson the prices with all paths are a little lower, because the curve fits less well." },
      ],
    },
    {
      question: "Your program gives 7.12 for a put that a tree prices at 6.03. Ten times as many paths give 7.12 again. What is the first thing to look at?",
      options: [
        { text: "What is carried back from one date to the next", correct: true, why: "An error of this size that does not move with the number of paths points to the fitted curve being used as the value." },
        { text: "The random numbers", why: "Luck shrinks with more paths. This error did not." },
        { text: "Whether more dates would help", why: "With the curve carried back, more dates make it worse." },
      ],
    },
  ],
  cards: [
    { id: "15.5/idea", front: "How does least-squares Monte Carlo price an option with early exercise?", back: "From the last date to the first: fit the later money of the paths by a function of the prices now. Where using the option pays at least the fitted amount, stop. The price is the average of the money that this rule brings." },
    { id: "15.5/carry", front: "What is carried back from date to date, and what is not?", back: "The money that each path gets under the later rule. Not the larger of payoff and fitted curve, since that brings the error of the curve into the price at every date." },
    { id: "15.5/low", front: "Why is the price on new paths too low on average?", back: "On new paths the learned rule is an honest rule, and no such rule brings more than the best one." },
    { id: "15.5/high", front: "Why can the price on the same paths be too high?", back: "The rule was chosen after seeing these paths, so it knows a little of their future. In our runs the effect shrinks with more paths and grows with more functions. No proof says that the price is always too high." },
    { id: "15.5/wrong", front: "What does an error in the fitted curve cost?", back: "Only where it leads to the wrong side, and there the distance between payoff and the value of waiting. If the error is at most $\\delta$, the loss at one date is at most $\\delta$ times the chance that the option is in the money and the two differ by at most $\\delta$." },
    { id: "15.5/money", front: "Why use only paths that are in the money in the regression?", back: "Out of the money there is no decision to take. A small set of functions then has to fit a smaller range of prices." },
  ],
  model: {
    title: "Early exercise by regression",
    decision: "What an option with several dates is worth when a tree would be too large, and at which prices its owner should use it.",
    equation: "\\hat W_k = \\sum_j \\beta_{jk}\\,\\psi_j(S_k), \\quad \\text{act if } g_k \\ge \\hat W_k,\\ g_k > 0",
    assumptions: "The prices at a date hold all that matters for the future (reasonable in this model). A few functions can follow the value of waiting near the line (reasonable). The volatility is known and constant (false).",
    check: "On 100,000 new paths the put with 50 dates misses the tree by −0.018, with a standard error of 0.023. With 50 paths a run, the same paths give 7.00 and new ones 5.71. The tree says 6.03.",
    matters: "What is carried back: money or curve. Then the number of paths per function. The kind of functions matters least.",
    trust: "The price on new paths, as a price that a real rule reaches, up to the luck in the printed range.",
    doubt: "Any price from the paths that taught the rule, if they are few, and the fitted curve as a value.",
  },
};
