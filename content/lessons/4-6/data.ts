import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "$M$ is a martingale. It started at 50, and today it is at 80. What is the average of its value next month, given what you know today?",
      options: [
        { text: "50", why: "This was the best guess at the start. The news since then has moved it." },
        { text: "Somewhere between 50 and 80", why: "This would be a pull back towards the start. A martingale has none: from every point the average is level." },
        { text: "80", correct: true, why: "Given what is known now, the average of every later value is the value of now." },
      ],
    },
    {
      question: "On a fair price you sell as soon as you are 3 ahead. You win in 77 of 100 runs. What does that say about your average gain?",
      options: [
        { text: "It is zero, and the other 23 runs lose much more than 3 on average", correct: true, why: "The rule uses only what is known, the stake is limited, and there are 100 steps at most. So the average is 0." },
        { text: "It is positive, since you win more often than you lose", why: "How often you win says nothing about how much. The rare losses here are more than three times the size of the gains." },
        { text: "It is positive, since you never sell at a loss before the end", why: "You carry the loss until the end, and there it counts." },
      ],
    },
    {
      question: "$S$ is a fair walk with steps of 1. Which of these is a martingale?",
      options: [
        { text: "$S_t^2$", why: "Its average grows by 1 with every step. It is a submartingale." },
        { text: "$S_t^2 - t$", correct: true, why: "$t$ is the part of $S_t^2$ that can be expected in advance. Without it a fair game is left." },
        { text: "The highest value so far", why: "It can rise and never falls, so on average it goes up." },
      ],
    },
    {
      question: "An honest forecaster gives the chance of an event. Today it is 30%. Which statement about next week's number is right?",
      options: [
        { text: "It will probably be close to 30%, and its average is 30%", why: "The average is right. Whether it will be close depends on the news. It may well be 5% or 90%." },
        { text: "It is more likely to fall, since the event is unlikely", why: "It may indeed fall more often than it rises. Then the rises are larger, and the average stays." },
        { text: "Its average is 30%, and it can move a lot", correct: true, why: "Fair says nothing about how far it moves. It says that no direction can be expected." },
      ],
    },
    {
      question: "Which player escapes the theorem that no rule earns money on a fair game?",
      options: [
        { text: "One who doubles the stake after each loss, for 10 rounds", why: "The stakes are limited by $2^{10}$, and the number of rounds is fixed. The theorem holds, and the average gain is 0." },
        { text: "One whose stake depends on the next result", correct: true, why: "The stake is not known when the round starts. The theorem needs it to be. This is look-ahead." },
        { text: "One who studies 1,000 past rounds before each stake", why: "All of this is known at the time. In a fair game it does not help." },
      ],
    },
    {
      question: "Why may the price of a share that pays no dividends not be a martingale under real-world probabilities?",
      options: [
        { text: "Prices move in trends that everybody can see", why: "If everybody saw a trend, buyers would move the price today, until little of the trend was left. A reward for risk can stay." },
        { text: "Prices cannot fall below zero", why: "A martingale can stay above zero too. The share of winning tickets at the tombola does." },
        { text: "Holders may demand a reward for waiting and for the risk", correct: true, why: "If they do, the price has to rise on average. Over a day that is tiny next to the swings, and over years it adds up." },
      ],
    },
  ],
  cards: [
    { id: "4.6/definition", front: "What is a martingale?", back: "An adapted process with finite averages and $\\mathbb E[M_{t+1} \\mid \\mathcal F_t] = M_t$. Given all that is known now, it has no direction." },
    { id: "4.6/rule", front: "What does a trading rule earn on a martingale?", back: "0 on average, if each stake is known before its round, the stakes have a limit and the number of rounds is fixed." },
    { id: "4.6/shape", front: "What can a rule change in a fair game?", back: "The shape of the result, such as many small wins and a few large losses. Not the average." },
    { id: "4.6/square", front: "How do you turn $S_t^2$ into a martingale, for a fair walk with steps of 1?", back: "Subtract $t$, the part that can be expected in advance." },
    { id: "4.6/split", front: "How does an adapted process with finite averages split?", back: "$X_t = X_0 + A_t + M_t$: a part $A$ that is known one step ahead, and a martingale $M$." },
    { id: "4.6/price", front: "Under which probabilities is the discounted price of an asset without payouts a martingale?", back: "Under the risk-neutral ones, $\\mathbb Q$. They are used for pricing and are not a forecast." },
  ],
  model: {
    title: "Is a stream of forecasts a fair game?",
    decision: "Whether to follow an analyst's numbers as they are, or to correct them.",
    equation: "\\mathbb E\\Bigl[\\sum_k (F_{k+1} - F_k)^2\\Bigr] = p\\,(1-p) \\quad\\text{if } F \\text{ is honest}",
    assumptions: "The deals are independent of each other (doubtful). The analyst wants to be right (doubtful). The outcome becomes known at the end (reasonable).",
    check: "Fairness at every point of the table, the movement against p(1 − p), and three stakes that should earn nothing.",
    matters: "The share of the last change that is added on top. At 40%, ten deals can be enough to see it.",
    trust: "The two tests that use changes: movement, and betting against the last move.",
    doubt: "The average change. It is zero for the excited analyst as well.",
  },
};
