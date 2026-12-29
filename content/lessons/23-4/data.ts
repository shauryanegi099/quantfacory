import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Two orders a minute come by themselves. Each order calls 0.5 others on average. How many orders come per minute in all?",
      options: [
        { text: "3", why: "That counts only the first generation, 2 + 1. The called orders call others too." },
        { text: "4", correct: true, why: "2/(1 − 0.5) = 4. Half of all orders are echoes." },
        { text: "2.5", why: "Each order calls 0.5 others, and there are two of them per minute already." },
      ],
    },
    {
      question: "The average number of orders is the same in a Poisson process and in a Hawkes process. What differs?",
      options: [
        { text: "Nothing that matters for planning", why: "In the lesson, the count that is exceeded once in 1,000 periods is 73 in one case and above 200 in the other." },
        { text: "Only the first few minutes", why: "The bursts go on for ever. They come and go all day." },
        { text: "The spread of the counts, and how orders lie in time", correct: true, why: "With 0.8 children the spread over long periods is five times as large." },
      ],
    },
    {
      question: "What is the most frequent size of a family if each order has 0.8 children on average?",
      options: [
        { text: "One member", correct: true, why: "45% of all orders have no child. A few very large families bring the average up to 5." },
        { text: "Five members", why: "Five is the average, and the average is pulled up by a few large families." },
        { text: "There is no most frequent size", why: "There is. The chances fall from size to size." },
      ],
    },
    {
      question: "A fit to one trading day says 0.87 children per order. What should you do first?",
      options: [
        { text: "Report that 87% of the orders are reactions", why: "In the lesson, a day without a single reaction gave this very number." },
        { text: "Take out the pattern of the day and fit again", correct: true, why: "Busy mornings and quiet noons also make orders lie close together. After taking it out, the false echo fell to 0.02." },
        { text: "Use a faster computer to get more digits", why: "The digits are not the problem. The model has no other way to explain busy hours." },
      ],
    },
    {
      question: "How do you test a fitted rate with no other data at hand?",
      options: [
        { text: "Compare the average rate with the number of orders", why: "This fits nearly always, also for wrong models." },
        { text: "Look whether the rate is high when orders come", why: "It is, because each order lifts it. That is built in." },
        { text: "Let a clock run at the fitted rate and look at the waits", correct: true, why: "On this clock the waits must be independent and exponential with mean 1." },
      ],
    },
  ],
  cards: [
    { id: "23.4/rate", front: "What is the rate of a Hawkes process?", back: "$\\mu$ plus a lift $\\alpha e^{-\\beta(t-t_i)}$ from every earlier event." },
    { id: "23.4/ratio", front: "What does the branching ratio $n = \\alpha/\\beta$ mean?", back: "The average number of events that one event causes directly. Also the share of events that are echoes." },
    { id: "23.4/average", front: "Average rate, and average size of a family?", back: "$\\mu/(1-n)$ and $1/(1-n)$. Both need $n < 1$." },
    { id: "23.4/clumping", front: "How much larger is the spread of the counts over long periods?", back: "$1/(1-n)$ times that of independent events with the same average." },
    { id: "23.4/clock", front: "How do you test a fitted intensity?", back: "Run a clock at the fitted rate. The waits on it must be independent and exponential with mean 1." },
    { id: "23.4/trap", front: "What looks like self-excitation and is none?", back: "A base rate that changes, for example over the day. Take the pattern out before you fit." },
  ],
  model: {
    title: "Hawkes process",
    decision: "How many orders, trades or defaults to expect in a short time, and how much room to leave.",
    equation: "\\lambda_t = \\mu + \\sum_{t_i < t}\\alpha\\,e^{-\\beta(t-t_i)}",
    assumptions: "The base rate is constant (false over a trading day). Every event calls equally many others (doubtful: large orders call more). The lift dies out exponentially (doubtful: real echoes have a long tail).",
    check: "Average, variance of the counts, and waits on the clock of the process agree with the theorems.",
    matters: "The number of children n. Near 1 every small change of n changes all results a lot.",
    trust: "That events come in bursts, and that the spread is far above that of independent events.",
    doubt: "The exact n, and every statement about causes.",
  },
};
