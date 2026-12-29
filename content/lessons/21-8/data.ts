import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A desk has sold options and stops hedging. The share has no drift. What happens to its average money?",
      options: [
        { text: "It becomes zero, because the profit came from the hedge", why: "The profit comes from the price of the sale. The hedge earns zero on average." },
        { text: "It stays the same, and the spread becomes much larger", correct: true, why: "Each hedge is chosen before a move that is zero on average. In the cell the spread goes from 4,595 to 58,560." },
        { text: "It becomes larger, because the hedge no longer costs anything", why: "In this model hedging is free. Its average is zero, so leaving it out saves nothing." },
      ],
    },
    {
      question: "A program divides 63 trading days by 365. How far off is the price of an option at the forward?",
      options: [
        { text: "17% too low", correct: true, why: "The price grows with the root of time, and $\\sqrt{252/365} = 0.83$." },
        { text: "31% too low", why: "That is how much time is missing. The price goes with the root of it." },
        { text: "17% too high", why: "Dividing by a larger number gives less time, and less time makes the option cheaper." },
      ],
    },
    {
      question: "Five tests pass on the right program and on the wrong one. What do they tell you about this mistake?",
      options: [
        { text: "That it is small", why: "The mistake changes the price by 17%. The tests do not look at that place." },
        { text: "That the program is probably right", why: "They would have passed anyway. A test that cannot fail says nothing about the mistake." },
        { text: "Nothing", correct: true, why: "Four ask only for a rough bound or the right order of two prices, and one skips the step from days to years." },
      ],
    },
    {
      question: "The desk may lose 10,000 on a day with a move of 10%, and 5,700 options fit. It decides to fear a move of only 5%. How many fit now?",
      options: [
        { text: "About 11,400", why: "The loss of a hedged option grows with the square of the move, not with the move." },
        { text: "About 23,000", correct: true, why: "Half the move is about a quarter of the loss, so about four times as many fit. Nothing about the share has changed." },
        { text: "Still 5,700", why: "The limit is the same, but each option now loses less in the scenario." },
      ],
    },
    {
      question: "A model for the price of short options is right. A bank uses it for ten-year contracts. Is that model risk?",
      options: [
        { text: "Yes: a right model for the wrong purpose", correct: true, why: "The letter of 2011 names wrong use as the second root of model risk, beside errors in the model." },
        { text: "No, since the model has no error", why: "The harm comes from decisions based on its output, and this output does not fit the purpose." },
        { text: "Only if the program has a bug", why: "A bug is one way to be wrong. Using the model outside its purpose is another." },
      ],
    },
    {
      question: "What makes a challenge to a model effective?",
      options: [
        { text: "It comes from the person who built the model and knows it best", why: "That person knows the subject, but is not independent of the result." },
        { text: "It is long and covers every formula", why: "Length is not the point. Somebody must be able to change something because of it." },
        { text: "Knowledge, independence, and enough weight to be heard", correct: true, why: "These are the three conditions in the guidance. If one is missing, the questions change nothing." },
      ],
    },
  ],
  cards: [
    { id: "21.8/average", front: "Average money of a sold option with any hedge, no interest and no drift?", back: "$n\\,(C(\\sigma_{\\text{sold}}) - C(\\sigma_{\\text{real}}))$, about $n \\cdot 0.4\\,S\\sqrt T\\,(\\sigma_{\\text{sold}} - \\sigma_{\\text{real}})$ at the forward." },
    { id: "21.8/hedge", front: "Why does a hedge not change the average?", back: "The number of shares is fixed before the move, and the move is zero on average. The hedge changes the spread." },
    { id: "21.8/clock", front: "A price at the forward is wrong by the factor $f$. How do you find a mistake in the time?", back: "Square it. The time is wrong by $f^2$: 0.83 squared is 0.69 = 252/365." },
    { id: "21.8/quarters", front: "How many independent periods until an average gap $g$ lies 1.96 standard errors from zero?", back: "$(1.96\\,s/g)^2$, with $s$ the standard deviation of one period. A third of the gap needs nine times the data." },
    { id: "21.8/validation", front: "Three parts of a model validation?", back: "Are the ideas sound? Did the results match what happened (outcomes analysis)? Is it still working (monitoring)?" },
    { id: "21.8/challenge", front: "What is effective challenge?", back: "Critical questions from people with knowledge, independence and enough weight to change something." },
    { id: "21.8/letter", front: "Which letter of the Federal Reserve holds its guidance on model risk, and which one did it replace?", back: "SR 26-2 of April 2026. It replaced SR 11-7 of 2011." },
  ],
  model: {
    title: "One trade and four numbers",
    decision: "Whether to sell the options at 22%, and how many.",
    equation: "\\mathbb{E}[\\text{money}] = n\\,\\bigl(C(\\sigma_{\\text{sold}}) - C(\\sigma_{\\text{real}})\\bigr) \\approx n \\cdot 0.4\\,S\\sqrt T\\,(\\sigma_{\\text{sold}} - \\sigma_{\\text{real}})",
    assumptions: "The strike is at the forward price, and there is no interest (true in the example). One constant volatility and no jumps (false). The gap of the last ten years is the gap of the next quarter (doubtful). No drift (reasonable). Trading in the share is free (doubtful).",
    check: "10,000 quarters each with a daily, a weekly and no hedge: the averages are 6,004 ± 90, 6,084 ± 176 and 6,209 ± 1,148, against 5,976 exactly.",
    matters: "The gap between the volatility sold and the one that comes, the step from days to years, and one large move.",
    trust: "The sign and the rough size of the average, if the gap comes with its error.",
    doubt: "The spread of 4,600. It comes from a world without jumps.",
  },
};
