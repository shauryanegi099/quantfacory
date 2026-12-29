import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You watch a price day by day. Which question belongs to $\\mathcal F_{10}$, what is known on day 10?",
      options: [
        { text: "Is today's price the highest of the month?", why: "On day 10 of a month you do not know the rest of it. In general, the question can only be answered on the last day." },
        { text: "Is today's price the highest so far?", correct: true, why: "It needs the prices of days 0 to 10 and nothing else, so it always has an answer on day 10." },
        { text: "Is today's price above the average of the month?", why: "The average of the month contains the days that are still to come." },
      ],
    },
    {
      question: "After two of four stations the chance on the screen is 75%. What do you expect it to be after the third report, on average?",
      options: [
        { text: "More than 75%, since a yes is likely", why: "If you expect it to rise, 75% is the wrong number now." },
        { text: "75%", correct: true, why: "It will be either 100% or 50%, each with a chance of one half. The average is 75%: the tower property." },
        { text: "50%, since the third report is a coin toss", why: "The *report* is a coin toss. The chance of approval also counts the votes that are already in." },
      ],
    },
    {
      question: "A figure is about January to March. It comes out on 12 May and is corrected on 3 August. Which value may a backtest use on 1 June?",
      options: [
        { text: "The value of 12 May", correct: true, why: "It is the last one that was public on 1 June. A trader on that day could have had it on the desk." },
        { text: "The corrected value, since it is more accurate", why: "Nobody had it on 1 June. More accurate is exactly what the trader could not be." },
        { text: "None, until the correction is out", why: "That is too strict. The first version was public, and traders used it." },
      ],
    },
    {
      question: "A backtest uses the average of the whole file, and it shows no profit. Is it free of look-ahead?",
      options: [
        { text: "Yes, look-ahead would show up as profit", why: "On a single history the false gain can be hidden by noise, or can even look like a loss." },
        { text: "Yes, an average is harmless", why: "The average contains every later price. That is what made the rule win in 96 of 100 random years." },
        { text: "No. Whether it looks ahead depends on the inputs and not on the result", correct: true, why: "Change the later prices and see whether an earlier signal moves. This test does not need a profit." },
      ],
    },
    {
      question: "$S$ is a random walk with fair steps and $s < t$. What is $\\mathbb E[S_t \\mid \\mathcal F_s]$?",
      options: [
        { text: "0", why: "This is the average before anything is known. On day $s$ you have seen the walk move to $S_s$." },
        { text: "$S_t$", why: "This is the value itself, which is only known on day $t$." },
        { text: "$S_s$", correct: true, why: "The steps up to $s$ are known, and the steps after it have an average of 0." },
      ],
    },
    {
      question: "You test 200 rules on ten years of prices. Every signal uses past prices only. You keep the best rule. Is its past profit free of look-ahead?",
      options: [
        { text: "No, the choice of the rule used all ten years", correct: true, why: "In the first year nobody could know which of the 200 would do best. Each signal is honest and the choice is not." },
        { text: "Yes, since every signal is adapted", why: "The signals are, and the *choice* is not. It was made on the last day." },
        { text: "Yes, if the rule is simple", why: "Simple rules are chosen in the same way. What counts is how many were tried." },
      ],
    },
  ],
  cards: [
    { id: "4.5/filtration", front: "What is a filtration?", back: "For each moment, the collection $\\mathcal F_t$ of all yes-or-no questions that can be answered by then. It only grows: $\\mathcal F_s \\subseteq \\mathcal F_t$ for $s \\le t$." },
    { id: "4.5/known", front: "When is an event in $\\mathcal F_t$?", back: "When its answer is known at time $t$ in **every** possible world, and not only in some lucky ones." },
    { id: "4.5/adapted", front: "What does it mean that a process is adapted?", back: "Its value at time $t$ is known at time $t$. A signal that is not adapted looks ahead." },
    { id: "4.5/block", front: "How do you compute $\\mathbb E[X \\mid \\mathcal F_t]$ when there are finitely many worlds?", back: "Average $X$ over the worlds that cannot be told apart from yours at time $t$, weighted by their chances." },
    { id: "4.5/tower", front: "$\\mathbb E\\bigl[\\mathbb E[X \\mid \\mathcal F_t] \\mid \\mathcal F_s\\bigr]$ for $s \\le t$?", back: "$\\mathbb E[X \\mid \\mathcal F_s]$. An average of block averages is the average of the larger block." },
    { id: "4.5/test", front: "How do you test code for look-ahead?", back: "Replace every price after day $t$ by something else. If a signal up to day $t$ changes, it used the future." },
  ],
  model: {
    title: "Buying below the average",
    decision: "Whether the profit of a backtest comes from the rule or from knowing the future.",
    equation: "G = \\sum_{t=0}^{n-1}(M_t - S_t)(S_{t+1} - S_t)",
    assumptions: "Moves cannot be predicted from past prices (reasonable). They have the same size every day (false). We can trade at the price that the signal uses (doubtful).",
    check: "Simulated average gain against the exact formula for six amounts of leaked future.",
    matters: "The number of future days inside the average. Five of 250 already give 15% of the full false gain.",
    trust: "The test that changes the future and looks for changes in the past. It needs no profit and no long history.",
    doubt: "Any verdict from the profit alone. A leak can hide in the noise, and a high win rate can come with an average of zero.",
  },
};
