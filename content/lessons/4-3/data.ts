import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A chain has finitely many states and is irreducible. Nothing else is known. Which statement is certain?",
      options: [
        { text: "The chance to be in a state settles, whatever the start", why: "Not certain. If the chain is periodic, the chances go up and down forever. For this statement you need aperiodic as well." },
        { text: "There is exactly one stationary distribution", correct: true, why: "Finitely many states give existence, and irreducible gives uniqueness. A rhythm does not disturb this." },
        { text: "There may be no stationary distribution at all", why: "That can happen only with infinitely many states. With finitely many there is always at least one." },
      ],
    },
    {
      question: "The table is $P = \\begin{pmatrix}0 & 1\\\\ 1 & 0\\end{pmatrix}$. The walker begins in state 1. What is true?",
      options: [
        { text: "$\\pi = (\\frac12, \\frac12)$ is stationary, and the chances settle on it", why: "It is stationary. But from state 1 the chances are $(1,0), (0,1), (1,0), \\dots$ and never settle." },
        { text: "There is no stationary distribution", why: "Put $(\\frac12, \\frac12)$ into $\\pi P = \\pi$: the two entries swap places, and nothing changes." },
        { text: "$\\pi = (\\frac12, \\frac12)$ is stationary. The chances never settle, but the share of time does", correct: true, why: "The chain has period 2. The share of time needs only an irreducible chain with finitely many states." },
      ],
    },
    {
      question: "In an irreducible chain, a state holds a stationary share of $\\pi_i = 4\\%$. How long does it take on average, from one visit to the next?",
      options: [
        { text: "25 steps", correct: true, why: "$m_i = 1/\\pi_i$. If the walker is there in 4 of 100 steps, the visits are 25 steps apart on average." },
        { text: "4 steps", why: "Then the state would be visited in one step of four, and its share would be 25%." },
        { text: "It depends on the start", why: "The average time from a visit to the next one is a property of the state, not of where the chain once began." },
      ],
    },
    {
      question: "Calm days turn stormy with a chance of 2%, stormy days turn calm with a chance of 8%. What share of days is stormy in the long run, and how fast is today forgotten?",
      options: [
        { text: "25%, and the distance shrinks by 0.90 a day", why: "2 divided by 8 is the number of stormy days *per calm day*. The share is $2/(2+8)$." },
        { text: "20%, and the distance shrinks by 0.90 a day", correct: true, why: "$\\pi = 0.02/0.10$ and $\\lambda = 1 - 0.02 - 0.08$. Half of the distance is gone after about 7 days." },
        { text: "20%, and today is forgotten tomorrow", why: "That would need $\\lambda = 0$, so $a + b = 1$. Here a stormy day is followed by another one in 92% of cases." },
      ],
    },
    {
      question: "A fair random walk on all whole numbers returns to 0 with certainty. Does it have a stationary distribution?",
      options: [
        { text: "Yes, because it is recurrent and irreducible", why: "Recurrent is not enough. The average time until the return must be finite, and here it is infinite." },
        { text: "Yes, each number has the same share", why: "Equal shares of infinitely many states cannot add up to 1. They are all 0, or their sum is infinite." },
        { text: "No. The average time until the return is infinite", correct: true, why: "The walk is null recurrent. The chance to be at any fixed number goes to 0." },
      ],
    },
    {
      question: "You measure the share of stormy days in 500 days. Storms last for weeks. How do you get the error of this share?",
      options: [
        { text: "With $\\sqrt{\\pi(1-\\pi)/500}$, as for any share", why: "That holds for independent days. Here the days come in blocks, and the true error is more than five times as large." },
        { text: "With the same formula, times $\\sqrt{(1+\\lambda)/(1-\\lambda)}$", correct: true, why: "This factor counts how strongly neighbouring days repeat each other. For $\\lambda = 0.94$ it is 5.7." },
        { text: "There is no error, because all 500 days were counted", why: "The count is exact for these 500 days. As a statement about the long run it has an error." },
      ],
    },
  ],
  cards: [
    { id: "4.3/stationary", front: "What is a stationary distribution of a chain with table $P$?", back: "A row $\\pi$ of shares with $\\pi_i \\ge 0$, $\\sum_i\\pi_i = 1$ and $\\pi P = \\pi$. In every state, as much flows in as out." },
    { id: "4.3/finite", front: "Finitely many states: what is needed for a stationary distribution to exist, to be unique, and to be reached from every start?", back: "**Exist:** nothing more. **Unique:** irreducible is enough. **Reached:** irreducible and aperiodic is enough." },
    { id: "4.3/infinite", front: "Infinitely many states, irreducible: when is there a stationary distribution?", back: "Exactly when the chain is positive recurrent: the average time until a return is finite. Then it is the only one. If the chain is also aperiodic, it is reached from every start." },
    { id: "4.3/return", front: "What does $\\pi_i = 1/m_i$ say, and when does it hold?", back: "The long-run share of time in $i$ is one over the average number of steps between two visits. It holds for every irreducible chain that is positive recurrent, periodic or not." },
    { id: "4.3/two", front: "Two states, left with chances $a$ and $b$. Share of the second state, and speed?", back: "$\\pi_2 = \\dfrac{a}{a+b}$, where $a$ leads into state 2 and $b$ out of it. The distance from $\\pi$ is multiplied by $\\lambda = 1 - a - b$ in every step." },
    { id: "4.3/error", front: "Why is a share measured from a chain less certain than one from independent draws?", back: "Neighbouring steps repeat each other. For two states the variance is larger by the factor $\\dfrac{1+\\lambda}{1-\\lambda}$." },
  ],
  model: {
    title: "Calm and stormy days",
    decision: "How large a ten-day loss to prepare for, today and in the long run.",
    equation: "\\mu_{n+1} = \\mu_n P, \\qquad \\pi P = \\pi",
    assumptions: "The chances never change (doubtful). A storm of 30 days ends as easily as one of 2 days (doubtful). We know which state we are in (false).",
    check: "The simulated share of stormy days follows 1/6 plus 0.94ⁿ times the distance at the start, and visits are 6 days apart.",
    matters: "Whether today is stormy, and how wild a stormy day is. How often storms begin hardly matters for ten days.",
    trust: "The order of things: today's state rules for days, the long-run shares rule for months.",
    doubt: "Any long-run share from a few years. Eight years hold about 17 storms.",
  },
};
