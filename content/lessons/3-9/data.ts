import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Which of these series is most plausibly stationary?",
      options: [
        { text: "The price of a share over 20 years", why: "It has no usual level to return to, and its spread grows with time. It behaves like a random walk." },
        { text: "The daily returns of that share", correct: true, why: "Returns have no level that wanders off, and their average and spread can stay much the same. Calm and wild spells may still come and go around a usual size." },
        { text: "The number of shares traded since the company was founded", why: "A running total can only grow, so its average changes every day." },
      ],
    },
    {
      question: "Each day keeps 90% of yesterday's distance. What happens to the error bar of the average if you ignore that?",
      options: [
        { text: "It is too short, by a factor of about 4", correct: true, why: "The true variance is about 17 to 19 times larger, and the root of that is a little over 4." },
        { text: "It is too short, by a factor of about 1.1", why: "It is tempting to divide by 0.9. But the links reach over many days, and they add up." },
        { text: "It is right, because the average is still unbiased", why: "The average does aim at the right value. How far it scatters is another question." },
      ],
    },
    {
      question: "The bars of a series are 0.45 at one day, 0.02 at two days and 0.01 at three. Which model fits?",
      options: [
        { text: "AR(1) with a share of 0.45", why: "Then the second bar would be $0.45^2 = 0.20$ and not almost zero." },
        { text: "White noise", why: "White noise has no bar of 0.45, unless the record is very short." },
        { text: "MA(1): shocks shared by neighbouring days", correct: true, why: "One bar and then nothing is the mark of a shared shock. An average of two neighbouring values does this." },
      ],
    },
    {
      question: "A gap keeps 97% each day, in place of 90%. How does its half-life change?",
      options: [
        { text: "It grows by about 8%, like the share", why: "The share kept grows by 8%. What sets the speed is the share *lost*, and that falls from 10% to 3%." },
        { text: "It becomes about 3.5 times as long", correct: true, why: "From 6.6 to 22.8 days. Near 1, tiny differences in the share are large differences in time." },
        { text: "It stays the same, because both are below 1", why: "Both come back to the usual level, but at very different speeds." },
      ],
    },
    {
      question: "You estimate the share from only 50 days. The true value is 0.9. What do you find on average?",
      options: [
        { text: "About 0.9, with a wide scatter", why: "The scatter is wide, but the centre is off as well. The average level is estimated from the same few days." },
        { text: "More than 0.9", why: "It is the other way round. A short record makes a series look more forgetful than it is." },
        { text: "Less than 0.9, about 0.82", correct: true, why: "The estimate is biased by about $-(1+3\\varphi)/n$. So on average, gaps look as if they closed faster than they do." },
      ],
    },
    {
      question: "The bars are all near 0.5, for distances from 1 to 40 days, and hardly fade. What should you check first?",
      options: [
        { text: "Whether the level jumped once during the record", correct: true, why: "Two halves with different levels give a nearly flat row of bars, even if all days are independent." },
        { text: "Whether the shocks are normal", why: "The bars do not depend on the shape of the shocks." },
        { text: "Whether the record is long enough", why: "A short record gives noisy bars. It does not give a steady row at 0.5." },
      ],
    },
  ],
  cards: [
    { id: "3.9/stationary", front: "When is a series (weakly) stationary?", back: "Constant average, constant variance, and a covariance that depends only on **how far apart** two days are." },
    { id: "3.9/ar", front: "What are the variance and the autocorrelation of an AR(1) with share $\\varphi$ and shocks of size $s$?", back: "$\\sigma^2 = s^2/(1-\\varphi^2)$ and $\\rho_\\ell = \\varphi^\\ell$." },
    { id: "3.9/worth", front: "How many independent days are $n$ days of an AR(1) worth?", back: "About $n(1-\\varphi)/(1+\\varphi)$. For $\\varphi = 0.9$ that is $n/19$." },
    { id: "3.9/bars", front: "How do the bars of an AR(1) and an MA(1) differ?", back: "AR(1): a slow fade by the same factor. MA(1): one bar, then nothing." },
    { id: "3.9/half", front: "Give the half-life for a share $\\varphi$, and its value for 0.9.", back: "$\\ln 2/(-\\ln\\varphi)$, which is 6.6 days for 0.9." },
    { id: "3.9/root", front: "When may you turn a daily volatility into a yearly one with $\\sqrt{252}$?", back: "When the returns of different days have the same variance and are **uncorrelated**. Positive links make the true yearly volatility larger." },
    { id: "3.9/jump", front: "Which fault looks like a long memory but is not?", back: "A jump in the level. The bars then stay flat in place of fading." },
  ],
  model: {
    title: "The simplest series with a memory",
    decision: "How long to wait for a gap to close, and how many independent observations a record is worth.",
    equation: "X_t - \\mu = \\varphi\\,(X_{t-1}-\\mu) + \\varepsilon_t",
    assumptions: "Each day keeps the same share (reasonable for one source of memory). The usual level never moves (doubtful for long records). The shocks are equally large every day (false for markets).",
    check: "20,000 simulated ponds agree with the exact formula: 100 days are worth 5.8. Error bars from 100 days are right in 36% of ponds, and those from 5.8 days in 95%.",
    matters: "The share kept, when it is close to 1. From 0.90 to 0.97 the half-life grows from 6.6 to 22.8 days.",
    trust: "Counting how much a linked record is worth, and rough forecasts a few half-lives ahead.",
    doubt: "Short records, levels that have jumped, and series with several memories of different length.",
  },
};
