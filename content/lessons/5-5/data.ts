import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What kind of thing is $\\mathbb E[X \\mid \\mathcal G]$?",
      options: [
        { text: "A number", why: "$\\mathbb E[X]$ is a number. With information the answer depends on what the information says." },
        { text: "A random variable whose value the information settles", correct: true, why: "Before the message arrives it is random. Once you have the message, it is a known number." },
        { text: "A probability", why: "It is one only if $X$ is an indicator. In general it has the unit of $X$." },
      ],
    },
    {
      question: "A payoff is 0 or 20 with equal chances, and the message tells you nothing about it. Which guess has the smallest average squared error?",
      options: [
        { text: "0 or 20, since 10 never happens", why: "With 0 or 20 you are right half of the time and 20 off otherwise: an average of 200. With 10 you are always 10 off: 100." },
        { text: "10", correct: true, why: "The average minimises the squared error, even if it is a value that never occurs." },
        { text: "All guesses are equally good", why: "The average squared error is $100 + (g - 10)^2$, so it depends on the guess $g$." },
      ],
    },
    {
      question: "You guess $X$ from a signal as well as anybody can. What do you know about your errors?",
      options: [
        { text: "They average zero in every group of days that the signal can tell apart", correct: true, why: "Otherwise you could add the average error of the group to your guess and do better." },
        { text: "They are small", why: "They can be huge. The best guess of a very noisy quantity is still a poor one." },
        { text: "They are independent of the signal", why: "Only their average is zero in each group. Their spread may well depend on the signal." },
      ],
    },
    {
      question: "On Monday you form your best guess of what your best guess on Friday will be. What do you get?",
      options: [
        { text: "Something closer to the truth than Monday's guess", why: "Friday's guess will be better, but on Monday you do not know it." },
        { text: "It cannot be said without knowing Friday's news", why: "The average over all possible news can be said, and it is all that a best guess needs." },
        { text: "Monday's best guess", correct: true, why: "This is the tower property. If you expected a change, you would make it today." },
      ],
    },
    {
      question: "What does a straight-line regression of $X$ on a signal $Y$ give?",
      options: [
        { text: "Always $\\mathbb E[X \\mid Y]$", why: "Only if the best guess happens to be a straight line, as it is for joint bell curves." },
        { text: "The best guess among straight lines in $Y$", correct: true, why: "It is a projection too, but onto a smaller set. If the truth bends, the line misses it." },
        { text: "The value of $X$ that is most likely", why: "Squared errors lead to averages, not to the most likely value." },
      ],
    },
    {
      question: "A risk report replaces each simulated loss by its best guess, given the market a week earlier. What happens to the spread of losses?",
      options: [
        { text: "It stays the same, since the average stays the same", why: "The average stays. The spread does not." },
        { text: "It grows", why: "By Pythagoras the best guess is the shorter leg, so its variance cannot be larger." },
        { text: "It gets smaller, so the risk looks too low", correct: true, why: "The variance of the best guess is the total variance less the part that is still open. The open part is risk as well." },
      ],
    },
  ],
  cards: [
    { id: "5.5/definition", front: "Let $\\mathbb E|X| < \\infty$. Which two conditions define $Z = \\mathbb E[X \\mid \\mathcal G]$?", back: "$Z$ is **settled by** $\\mathcal G$, and $\\mathbb E[Z\\mathbf 1_A] = \\mathbb E[X\\mathbf 1_A]$ for **every event** $A$ of $\\mathcal G$." },
    { id: "5.5/best", front: "In what sense is $\\mathbb E[X \\mid \\mathcal G]$ the best guess?", back: "It has the smallest average **squared** error of all guesses made from $\\mathcal G$. Condition: $\\mathbb E[X^2] < \\infty$." },
    { id: "5.5/angle", front: "What is true of the error $X - \\mathbb E[X \\mid \\mathcal G]$?", back: "It is **orthogonal** to every $g$ that $\\mathcal G$ settles: $\\mathbb E[(X - Z)\\,g] = 0$. Condition: $\\mathbb E[X^2]$ and $\\mathbb E[g^2]$ are finite." },
    { id: "5.5/tower", front: "State the tower property for $\\mathcal G \\subseteq \\mathcal H$. What does it look like?", back: "$\\mathbb E[\\mathbb E[X\\mid\\mathcal H]\\mid\\mathcal G] = \\mathbb E[X\\mid\\mathcal G]$. Project onto a plane and then onto a line in it, or onto the line at once." },
    { id: "5.5/unique", front: "How far is $\\mathbb E[X \\mid \\mathcal G]$ determined?", back: "**Almost surely**. Two versions may differ on an event of probability 0. So the value at a single point of probability 0 means nothing by itself." },
    { id: "5.5/regression", front: "What is a regression in the language of this lesson?", back: "A projection onto a **smaller** set of answers: those built from the chosen functions. It is the conditional expectation only if that lies in the set." },
    { id: "5.5/spread", front: "Why must you not use best guesses as scenarios for risk?", back: "They have **less variance** than the thing itself. What the information leaves open is missing." },
  ],
  model: {
    title: "The value in half a year, by projection",
    decision: "Whether to sell an option for 12 if the price stands at 110 in half a year.",
    equation: "V(S_u) = \\mathbb E_{\\mathbb Q}\\bigl[e^{-r(T-u)}(S_T-K)^+ \\mid S_u\\bigr]",
    assumptions: "Only the price matters for the future (reasonable in this model). The value is close to a polynomial (doubtful at the edges). Constant volatility (false).",
    check: "Exact values within 0.3 from 80 to 120. The error is orthogonal to all basis functions. The guesses average back to today's price.",
    matters: "How rich the set of answers is, compared with the number of futures. Too poor bends the curve, too rich chases noise.",
    trust: "The value where many futures pass, near today's price.",
    doubt: "The edges, where few futures pass and the polynomial is free to swing.",
  },
};
