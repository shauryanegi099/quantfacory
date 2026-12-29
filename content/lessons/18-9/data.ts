import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The one-day 99% Value at Risk of a desk is 1,000,000. What does this say?",
      options: [
        { text: "The desk cannot lose more than 1,000,000 in a day", why: "It can. On one day in 100 it loses more, and the number does not say how much more." },
        { text: "On average, on 99 days out of 100 the loss is at most 1,000,000", correct: true, why: "That is the definition of the quantile, if the model behind it is right." },
        { text: "The average loss on a bad day is 1,000,000", why: "That would be the expected shortfall at some level. The Value at Risk is where the bad days begin, not their average." },
      ],
    },
    {
      question: "You have 500 daily profits, gains positive. How do you read the 99% Value at Risk from history?",
      options: [
        { text: "Turn the sign, sort, and take place 495 from the smallest", correct: true, why: "500 × 0.99 = 495. Five losses are larger, which is 1% of the days." },
        { text: "Sort the profits and take place 495 from the smallest", why: "That is one of the best days. The sign has to be turned first." },
        { text: "Take the worst day and multiply by 0.99", why: "The level says how many days are below the limit. It does not scale a loss." },
      ],
    },
    {
      question: "A desk has sold options and hedged the slope to zero. Which way reports a 99% limit of zero?",
      options: [
        { text: "History with today's position", why: "It pushes past moves through the full position, so it sees that large moves cost money." },
        { text: "Simulation of the full position", why: "Each draw is valued with the full position. It sees the bend." },
        { text: "The normal formula with the slope of the position", correct: true, why: "It knows the position only by its slope, and the slope is zero." },
      ],
    },
    {
      question: "A 99% limit is estimated from 250 sorted days. The true risk is the same in two years. The two estimates differ on average by about",
      options: [
        { text: "0.1% of the limit", why: "Only the few worst days decide, and they are different in each year." },
        { text: "11% of the limit", correct: true, why: "One estimate has a standard error of about a tenth of the limit. The average difference of two is about 1.1 times that." },
        { text: "100% of the limit", why: "The estimate is rough, but not that rough: 95% of the years fall between 19,018 and 28,094 for a truth of 23,263." },
      ],
    },
    {
      question: "A one-day limit was measured in calm weeks and multiplied by $\\sqrt{10}$. When is the result most badly too low?",
      options: [
        { text: "When the daily losses have fat tails and are independent", why: "Then the rule is a little too high at 99%, since sums look more normal than single days." },
        { text: "When the position gains a little on average", why: "Then the rule is too high: the average gain grows with the number of days, and the rule scales it with the root." },
        { text: "When a wild spell may start within the ten days", correct: true, why: "The one-day limit knows only the calm. In the example of the lesson the true ten-day limit is about 60% larger." },
      ],
    },
    {
      question: "Simulation with 100,000 draws from a bell curve gives a limit with a tiny error bar. The market has fat tails. The result is",
      options: [
        { text: "precise and wrong", correct: true, why: "More draws remove the error of the draws. The error of the model stays as it is." },
        { text: "right, since 100,000 draws contain all rare events", why: "They contain the rare events of the bell curve, not those of the market." },
        { text: "right on average, but noisy", why: "The noise is small. The trouble is that it is centred on the wrong number." },
      ],
    },
  ],
  cards: [
    { id: "18.9/definition", front: "Define $\\mathrm{VaR}_\\alpha(L)$ for a loss $L$.", back: "$\\inf\\{x : \\mathbb P(L \\le x) \\ge \\alpha\\}$: the smallest level that the loss does not pass with probability $\\alpha$ or more. $L$ is minus the profit." },
    { id: "18.9/history", front: "Which day gives the historical 99% limit in a record of 250 days?", back: "Place $\\lceil 247.5 \\rceil = 248$ from the smallest loss, the third-worst day." },
    { id: "18.9/normal", front: "What is the Value at Risk of a normal profit with average $\\mu$ and standard deviation $\\sigma$?", back: "$-\\mu + z_\\alpha\\sigma$, with $z_{0.99} = 2.326$. For options this needs more than the slope." },
    { id: "18.9/error", front: "How large is the error of an estimated quantile, for independent days?", back: "About $\\sqrt{\\alpha(1-\\alpha)/n}\\,/f(q)$. In the tail the density $f$ is small, so the error is large: a tenth of the limit for 99% and 250 normal days." },
    { id: "18.9/root", front: "When is $\\mathrm{VaR}(h) = \\sqrt h\\,\\mathrm{VaR}(1)$ exact, and when is it dangerous?", back: "Exact for independent normal days with average 0 and the same spread. Dangerous when the one-day limit comes from calm days and a wild spell may start." },
    { id: "18.9/exceptions", front: "How likely is at least one exception in 250 independent days with a correct 99% limit?", back: "$1 - 0.99^{250} = 92\\%$. On average there are 2.5." },
    { id: "18.9/silent", front: "What does Value at Risk not say?", back: "How large the losses beyond it are, when they come, and what happens when risks are combined. Two risks can have a larger limit than the two limits added, though not if the losses are jointly normal and the level is above 50%." },
  ],
  model: {
    title: "Value at Risk",
    decision: "How much cash to hold for the next day, or how large a position may be.",
    equation: "\\mathrm{VaR}_\\alpha(L) = \\inf\\{x : \\mathbb P(L \\le x) \\ge \\alpha\\}",
    assumptions: "The position stays the same for the day (reasonable). Tomorrow is like the days of the record (doubtful). Days are independent (doubtful). The tail is that of a bell curve (false).",
    check: "For shares the exact limit is 23,263, for hedged sold options 56,349. The error of the estimate agrees with its formula within about 2%.",
    matters: "Whether tomorrow is as calm as the record. In the example a calm one-day limit, stretched to ten days, is about 40% too low.",
    trust: "As a common ruler for shares, bonds and options that can be checked by counting exceptions.",
    doubt: "As a worst case, and in the third digit. It is silent about the losses beyond it.",
  },
};
