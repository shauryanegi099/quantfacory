import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A fair walk starts at 30 and ends at 0 or at 120. How likely is it to reach 120 first?",
      options: [
        { text: "50%, the walk is fair", why: "Each *step* is fair. But the floor is 30 away and the goal is 90 away." },
        { text: "25%", correct: true, why: "For a fair walk the chance is $a/N = 30/120$." },
        { text: "33%, since 30 to 90 is one to three", why: "Those are the odds, 1 against 3. As a chance this is one in four." },
      ],
    },
    {
      question: "Every bet wins with a chance of 49%. You must turn 50 into 100, or lose all. What gives you the best chance?",
      options: [
        { text: "Many bets of 1, so that luck evens out", why: "Luck evening out is what you must avoid here. The disadvantage stays, and the chance falls to 12%." },
        { text: "One bet of 50", correct: true, why: "You face the disadvantage once. The chance is 49%." },
        { text: "It makes no difference, the chance per bet is the same", why: "The number of bets differs: one against almost two thousand on average." },
      ],
    },
    {
      question: "A trader has a real edge and is stopped at a loss of 5%. The trader halves all positions. What happens to the chance to reach +8% first?",
      options: [
        { text: "It falls, since gains are smaller", why: "Losses are smaller too. What changes is how many days the edge has to add up." },
        { text: "It stays, since both barriers move away equally", why: "This would be right without an edge." },
        { text: "It rises", correct: true, why: "More and smaller days let the edge win over luck. With a Sharpe ratio of 1 the chance goes from 58% to 74%." },
      ],
    },
    {
      question: "A fair walk starts at 10. There is a floor at 0 and no goal. What happens?",
      options: [
        { text: "It ends at 0 for certain", correct: true, why: "The chance to reach $N$ first is $10/N$, and this goes to 0 as $N$ grows." },
        { text: "It ends at 0 with a chance of one half", why: "One half would need a goal at 20. Without a goal the walk has unlimited time to come down." },
        { text: "It may go on for ever, since it is fair", why: "The chance of that is 0. Fair does not mean safe." },
      ],
    },
    {
      question: "One candidate in ten has skill and passes with 58%. The others pass with 38.5%. Somebody passes. How likely is skill?",
      options: [
        { text: "58%", why: "This is the chance to pass, given skill. The question goes the other way (lesson 2.2)." },
        { text: "About 14%", correct: true, why: "Of 1,000 candidates, 58 skilled ones and about 347 lucky ones pass. 58 of 405 is 14%." },
        { text: "60%, since 58 is more than 38.5", why: "This compares the two chances and forgets that there are nine times as many candidates without skill." },
      ],
    },
    {
      question: "Why is $h(a) = p\\,h(a+1) + (1-p)\\,h(a-1)$?",
      options: [
        { text: "The walk is fair", why: "The equation holds for every $p$. For a fair walk both weights are one half." },
        { text: "After one step the same question starts again from the new place", correct: true, why: "The next steps do not depend on the past, so only the new place counts. Then average over the two possible steps." },
        { text: "It is the definition of a chance", why: "It has to be derived, and it needs steps that are independent of the past." },
      ],
    },
  ],
  cards: [
    { id: "4.2/fair", front: "A fair walk from $a$: what is the chance to reach $N$ before 0, and how long does it take on average?", back: "$a/N$, and $a(N-a)$ steps." },
    { id: "4.2/unfair", front: "A walk with chance $p$ up: what is the chance from $a$ to reach $N$ before 0?", back: "$\\dfrac{1-r^a}{1-r^N}$ with $r = \\dfrac{1-p}{p}$." },
    { id: "4.2/first-step", front: "What is first-step analysis?", back: "Look at the first step, and ask the same question from the new place: $h(a) = p\\,h(a+1) + (1-p)\\,h(a-1)$." },
    { id: "4.2/size", front: "Against you: few large bets or many small ones? And with an edge?", back: "Against you: few and large. With an edge: many and small. Small steps let the average win over luck." },
    { id: "4.2/no-goal", front: "A walk with a floor and no goal: how likely is ruin from $a$?", back: "1 if $p \\le \\frac12$, even for a fair walk. If $p > \\frac12$, it is $r^a$ with $r = \\frac{1-p}{p}$." },
    { id: "4.2/winners", front: "Why do the winners of a fair game look skilled?", back: "You only see walks that did not hit the floor. Given that they reach the goal, their steps near the floor go up more often than down." },
  ],
  model: {
    title: "Gain 8% before losing 5%",
    decision: "Whether a pass is a reason to give somebody money, and how large to trade under a loss limit.",
    equation: "h(a) = \\frac{1-r^a}{1-r^N}, \\qquad r = \\frac{1-p}{p}",
    assumptions: "Every day moves by the same size (false). Days are independent (reasonable). The edge stays the same (doubtful).",
    check: "A system of equations, the formula and 20,000 simulated candidates.",
    matters: "The edge compared with the size of a day. With no edge the size does not matter at all.",
    trust: "The comparison of two sizes or two rules, and the 38.5% for pure luck.",
    doubt: "The chance for one person, because a year of days hardly tells the edge. And the floor, because a large loss jumps past it.",
  },
};
