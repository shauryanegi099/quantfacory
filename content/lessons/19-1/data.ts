import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A column in your file has a correlation of 0.9 with the return of the same row. What do you ask first?",
      options: [
        { text: "Whether 0.9 is significant", why: "With many rows it will be. But a large and useless number can be very significant." },
        { text: "When the number in this column is known", correct: true, why: "If it is known only after the return has been earned, nobody can trade on it. The file does not say so, because all columns stand in the same row." },
        { text: "Whether it also holds for other shares", why: "That comes later. If the column looks ahead, it will look ahead for every share." },
      ],
    },
    {
      question: "You compute a signal from the close of day $t$. In a table where each return stands in the row of the day it ended, which return does the holding earn first?",
      options: [
        { text: "The one in row $t$", why: "That return was over when the signal was computed. Using it is look-ahead." },
        { text: "The one in row $t-1$", why: "That lies even further back. A shift in the wrong direction does this." },
        { text: "The one in row $t+1$", correct: true, why: "It begins after the signal is known. In pandas you write `signal.shift(1) * r`." },
      ],
    },
    {
      question: "A signal has mean 0, spread 1 and a correlation of 0.05 with the next daily return. What is its yearly Sharpe ratio on one share, before costs and if the gains of different days are uncorrelated?",
      options: [
        { text: "About 0.8", correct: true, why: "$0.05 \\times \\sqrt{252} = 0.79$. The average grows with the number of days, the luck with its root." },
        { text: "About 0.05", why: "That is the ratio of a single day. A year adds up 252 of them." },
        { text: "About 12.6", why: "This is $0.05 \\times 252$. The average grows like that, but the spread grows too, by $\\sqrt{252}$." },
      ],
    },
    {
      question: "Why is a signal standardised with the days before today, and not with the whole file?",
      options: [
        { text: "It is faster to compute", why: "It is slower, if anything. Speed is not the reason." },
        { text: "The average and the spread of the whole file contain days that were still to come", correct: true, why: "On day $t$ nobody could compute them. The signal would change if the future changed, and that is the test for a leak." },
        { text: "The whole file has too many days, so the spread is wrong", why: "The spread of the whole file is well measured. It is just not known on day $t$." },
      ],
    },
    {
      question: "Your planned test gives 1.1 standard errors. A version with another window gives 2.3. What do you report?",
      options: [
        { text: "The second, since it is significant", why: "It is the better of at least two tries. With enough versions one passes in a world without any effect." },
        { text: "The average of the two", why: "Nobody planned that either. It is a third version." },
        { text: "The planned one, and that you tried a second", correct: true, why: "The planned test keeps its promise of 5%. The other window is an idea for new data, with a plan of its own." },
      ],
    },
    {
      question: "What does standardising the signal do for a rule in a market with calm and wild spells?",
      options: [
        { text: "It makes the returns of wild days smaller", why: "The returns stay what they are. Only the position changes." },
        { text: "It raises the correlation with the next return in every market", why: "It may or may not. In the lesson it helped a little. That is a question for the data." },
        { text: "It stops wild days from also having the largest positions", correct: true, why: "A move of 3% in a wild spell is then as ordinary as 0.8% in a calm one, and gets the same position. Fewer days dominate the result." },
      ],
    },
  ],
  cards: [
    { id: "19.1/signal", front: "Which two conditions make a number a signal for the next return?", back: "It can be computed from what is known at time $t$, and it is ready early enough to trade before that return begins." },
    { id: "19.1/reason", front: "Which four things do you write down before you look for a formula?", back: "Who pays you and why. What you measure. In which direction and for how long it should work. What result would count against it." },
    { id: "19.1/shift", front: "Why do you write `signal.shift(1) * r`?", back: "Each return stands in the row of the day it ended. The holding for that day was decided one row earlier." },
    { id: "19.1/zscore", front: "How do you standardise a signal without looking ahead?", back: "$z_t = (x_t - m_t)/d_t$, with the average $m_t$ and the spread $d_t$ of a window of **past** values. Never of the whole file." },
    { id: "19.1/worth", front: "A signal with mean 0 and spread 1 has the correlation $\\rho$ with the next return. What does it earn?", back: "$\\rho\\,\\sigma$ a day on average. The yearly ratio is about $\\rho\\sqrt{252}$ for small $\\rho$, if the gains of different days are uncorrelated and signal and return are close to jointly normal." },
    { id: "19.1/plan", front: "What does a test plan fix, and why before the result?", back: "Formula, window, delay, direction, data and the one test that counts. Each choice that stays open is another try, and the best of many tries passes by luck." },
  ],
  model: {
    title: "A standardised signal",
    decision: "Whether an idea about hurried sellers is worth trading, or worth more research.",
    equation: "g_{t+1} = s_t\\,r_{t+1}, \\qquad s_t = -\\frac{x_t - m_t}{d_t}",
    assumptions: "The close of day t is known before day t + 1 earns anything (reasonable). We can still trade at that close (doubtful). The last 60 days show the usual move (doubtful). Shares are unlinked and trading is free (false).",
    check: "The average gain equals the correlation times the spread. Changing the future leaves every past signal as it was.",
    matters: "The delay: one more day costs half of the gain. The window matters less, between 10 and 60 days hardly at all.",
    trust: "The order of the steps: reason, formula, plan, one test.",
    doubt: "The size of the gain, before costs are taken off and the links between the shares are counted.",
  },
};
