import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Calls come as a Poisson process with 2 a day. The last call was 20 hours ago. What is the average wait from now?",
      options: [
        { text: "12 hours", correct: true, why: "The gaps are exponential, and exponential waits have no memory. The 20 hours are gone and change nothing." },
        { text: "Less than 12 hours, a call is due", why: "Nothing is ever due in a Poisson process. What happened in the last 20 hours is independent of the next ones." },
        { text: "More than 12 hours, it is a quiet day", why: "That would be right if the rate changed from day to day. Here the rate is fixed, so a quiet day says nothing." },
      ],
    },
    {
      question: "A log has 14 calls in a week, and two of them came within 40 minutes. What do you conclude?",
      options: [
        { text: "The calls were connected", why: "With 13 gaps in a week, a very short one is common even for calls that have nothing to do with each other." },
        { text: "The rate is higher than 2 a day", why: "One short gap says little about the rate. The number of calls does, and 14 in a week is exactly 2 a day." },
        { text: "Nothing, random calls do this in many weeks", correct: true, why: "Chance does not spread events out. To show a connection you need *more* close pairs than random calls would give." },
      ],
    },
    {
      question: "Each order is a buy with chance 60%, by an independent coin toss, and orders are a Poisson process. A minute had many more buys than usual. What does that say about the sells in it?",
      options: [
        { text: "There were probably more sells too", why: "That would be the case if busy and quiet minutes had different rates. With one fixed rate they do not." },
        { text: "Nothing", correct: true, why: "Sorting a Poisson process gives two *independent* Poisson processes." },
        { text: "There were probably fewer sells", why: "That would be the case with a fixed number of orders in each minute. A Poisson total is free to be larger." },
      ],
    },
    {
      question: "Jumps come 3 times a year. A jump is $+5\\%$ or $-5\\%$ with equal chances. What do the jumps add to the yearly variance?",
      options: [
        { text: "0, since the average jump is 0", why: "The *average* of the total is 0. Up and down jumps both add to the spread." },
        { text: "$3 \\times 0.05^2 = 0.0075$", correct: true, why: "The variance is the rate times the average *square* of a jump, and every square here is $0.05^2$." },
        { text: "$(3 \\times 0.05)^2 = 0.0225$", why: "This treats three jumps as one jump of 15%. Independent jumps add their variances." },
      ],
    },
    {
      question: "The jumps have average $-4\\%$ and standard deviation 3%. Which number belongs in the formula for the variance of their sum?",
      options: [
        { text: "$0.03^2$", why: "This is the variance of one jump. It forgets that the *number* of jumps is random too, and every extra jump costs 4%." },
        { text: "$0.04^2$", why: "This is the part from the random number of jumps. The random size adds $0.03^2$." },
        { text: "$0.04^2 + 0.03^2$", correct: true, why: "This is $\\mathbb E[J^2]$. The first part comes from the number of jumps, the second from their size." },
      ],
    },
    {
      question: "Two share prices have the same yearly volatility. One jumps, the other does not. Where do you see the largest difference?",
      options: [
        { text: "In moves over one week", correct: true, why: "Over a week there is nearly always no jump, and sometimes a whole one. Over many years, the jumps add up to something close to a bell." },
        { text: "In moves over ten years", why: "Over many years many independent jumps are added, and the central limit theorem hides them." },
        { text: "Nowhere, the volatility is the same", why: "Volatility is one number. It says nothing about whether the risk comes in many small moves or a few large ones." },
      ],
    },
  ],
  cards: [
    { id: "4.4/definition", front: "What defines a Poisson process with rate $\\lambda$?", back: "It starts at 0, counts in separate stretches are independent, and the count in a stretch of length $s$ is Poisson with mean $\\lambda s$." },
    { id: "4.4/gaps", front: "How long are the gaps in a Poisson process?", back: "Independent and exponential, with mean $1/\\lambda$. They have no memory." },
    { id: "4.4/uniform", front: "You know that $n$ events came in a stretch. Where are they?", back: "Anywhere: they are $n$ independent uniform draws. So a close pair is common and proves little on its own." },
    { id: "4.4/sorting", front: "What happens if each event of a Poisson process is sorted into two kinds by a coin toss?", back: "Both kinds are Poisson processes, with rates $p\\lambda$ and $(1-p)\\lambda$, and they are independent." },
    { id: "4.4/compound", front: "What are the average and variance of a sum of random jumps that arrive at rate $\\lambda$?", back: "$\\lambda t\\,\\mathbb E[J]$ and $\\lambda t\\,\\mathbb E[J^2]$. Use the average **square**, not the variance, of a jump." },
    { id: "4.4/horizon", front: "Why do jumps matter most for short horizons?", back: "Over a short time there is mostly no jump, and rarely a whole one: all or nothing. Over a long time many jumps add up to nearly a bell." },
  ],
  model: {
    title: "Ordinary moves plus jumps",
    decision: "How large a cushion a one-week position needs when the price can jump.",
    equation: "R = \\sigma\\sqrt T\\,Z + \\sum_{i=1}^{N} J_i, \\qquad N \\sim \\text{Poisson}(\\lambda T)",
    assumptions: "The number of jumps, their sizes and the ordinary moves are independent (doubtful). Jumps come without warning (reasonable within a few weeks). The rate is steady and a jump does not cause another (false).",
    check: "Average and spread over a year against the formulas, close pairs of calls against the exact chance, and counts built from exponential gaps.",
    matters: "The ordinary volatility for the everyday loss. The jump rate and the average jump for the large one, and those two are hard to measure.",
    trust: "The all-or-nothing picture over short horizons, and the split of the variance.",
    doubt: "A steady rate in a crisis, and any rate that was estimated from the few jumps large enough to be seen.",
  },
};
