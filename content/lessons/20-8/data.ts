import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Why does the Bellman equation start with the last day?",
      options: [
        { text: "Because the last day is the most important one", why: "It often matters least. The reason is what you know there." },
        { text: "Because only there the value of waiting is known without any calculation", correct: true, why: "After the last day nothing follows. Each earlier day then uses the values that are already found." },
        { text: "Because old prices are known and new ones are not", why: "The equation needs no prices of the past. It needs costs and chances." },
      ],
    },
    {
      question: "You know all costs and all chances of a problem with 200 states. What do you use?",
      options: [
        { text: "The Bellman equation", correct: true, why: "It gives the exact rule in a moment. Learning from tries would find the same rule later, with errors." },
        { text: "Q-learning, because it is more modern", why: "It converges to the same answer at best. Its strength is that it needs no known chances." },
        { text: "A neural network, because 200 states are many", why: "200 states fit into a small table. A network is for cases in which no table is possible." },
      ],
    },
    {
      question: "The spread of one bill is 50 times the gap between two actions. About how many tries of each action make the error of the average as small as the gap?",
      options: [
        { text: "50", why: "The error falls with the root of the number of tries, not with the number itself." },
        { text: "100", why: "With 100 tries the error is a tenth of the spread, which is still 5 times the gap." },
        { text: "2,500", correct: true, why: "$s/\\sqrt n = \\Delta$ gives $n = (s/\\Delta)^2 = 50^2$." },
      ],
    },
    {
      question: "You subtract the market's move from each bill before the learner sees it. What must be true so that the best rule stays the same?",
      options: [
        { text: "The average move is zero in every state, whatever you do", correct: true, why: "Then no action value changes, and only the noise disappears." },
        { text: "The moves are normally distributed", why: "The shape does not matter. Only the average move in each state does." },
        { text: "Nothing, one may always subtract what is known", why: "If a state predicts the next move, waiting there has a value, and the subtraction would remove it." },
      ],
    },
    {
      question: "An agent learned to sell from a replay of old prices. What will it do with a very large order?",
      options: [
        { text: "Sell too slowly, because old prices were calm", why: "The replay shows no cost of speed. So there is no reason to be slow." },
        { text: "The right thing, because the prices are real", why: "The prices are real, but they are the prices of a world without this order." },
        { text: "Sell too fast, because its own impact is missing", correct: true, why: "In the replay speed is free and waiting is a risk. In the lesson this costs 170% extra." },
      ],
    },
    {
      question: "A driver believes that the garage always follows, and takes the first free place each evening. Why does this belief last so long?",
      options: [
        { text: "Because each evening confirms it", why: "No evening confirms it. The driver does not see what would have followed." },
        { text: "Because the driver rarely gets to the places where it could be tested", correct: true, why: "What you never try, you never learn. This is why a learner must explore." },
        { text: "Because the weight of new evidence is too large", why: "A larger weight would change the belief faster. The evidence itself is missing." },
      ],
    },
  ],
  cards: [
    { id: "20.8/bellman", front: "Write the Bellman equation for finitely many days, and say how to use it.", back: "$V_i(s) = \\min_a\\{c_i(s,a) + \\mathbb E[V_{i+1}(s') \\mid s, a]\\}$ with $V_N = 0$. Work back from the last day. The action with the smallest bracket is best." },
    { id: "20.8/q", front: "What is the action value $Q(s, a)$, and why is it enough to know it?", back: "The average cost of taking $a$ now and acting in the best way afterwards. The best action is the one with the smallest $Q$, and no chances are needed any more." },
    { id: "20.8/update", front: "What does Q-learning do after one try?", back: "$Q(s,a) \\leftarrow (1-\\alpha)Q(s,a) + \\alpha[C + \\min_{a'}Q(s',a')]$: the old note moves a little towards the new evidence." },
    { id: "20.8/tries", front: "How many tries tell two actions apart?", back: "About $(s/\\Delta)^2$, with the spread $s$ of one bill and the gap $\\Delta$. So take out of the bill what you can see, such as the move of the market." },
    { id: "20.8/converge", front: "When does Q-learning converge, and what does the theorem leave open?", back: "Finite table, bounded costs, every action tried infinitely often in every state, $\\sum\\alpha = \\infty$, $\\sum\\alpha^2 < \\infty$ (Watkins and Dayan 1992). It leaves open how many tries are needed." },
    { id: "20.8/simulator", front: "Why is a replay of old prices a dangerous teacher for large orders?", back: "The prices do not react to your orders. Speed looks free, and the learner sells everything at once. Too little impact in a simulator is dearer than too much." },
  ],
  model: {
    title: "Selling with a view of the market",
    decision: "How many lots to sell today, given what is left, the days left and the kind of day.",
    equation: "V_i(m,x) = \\min_{0 \\le a \\le x}\\bigl\\{\\eta_m a^2 + r(x-a)^2 + \\mathbb E[V_{i+1}(m', x-a)]\\bigr\\}",
    assumptions: "Impact grows with the square of the day's sale and is gone the next day (reasonable). Busy and quiet days are independent and visible in the morning (doubtful). Price moves cannot be predicted (doubtful). Others do not react to you (false).",
    check: "No single change of the rule lowers its cost, a simulation agrees with the exact value, and equal days give the schedule of lesson 19.9.",
    matters: "The size of the impact, above all if it is set too low, and what is counted in the reward.",
    trust: "The exact rule of a small model whose numbers were measured.",
    doubt: "A learned rule whose simulator did not react to its orders, or whose reward contained the moves of the market.",
  },
};
