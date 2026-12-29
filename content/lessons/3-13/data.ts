import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What does a copula describe?",
      options: [
        { text: "How the ranks of two quantities go together, without saying how each quantity is distributed", correct: true, why: "Each quantity is first turned into its rank between 0 and 1. The joint distribution of the ranks is the copula." },
        { text: "The average size of joint losses", why: "Sizes belong to the single distributions. A copula knows ranks only: how low this day is compared with the other days." },
        { text: "The straight-line link between two quantities", why: "That is the correlation, one number. A copula holds the whole link, also in the corners." },
      ],
    },
    {
      question: "Two quantities take the values 0 and 1 only (a loan fails or not). You know the joint distribution exactly. Is their copula unique?",
      options: [
        { text: "Yes, Sklar's theorem says so", why: "The theorem promises that a copula exists. It is unique only if both single distributions are continuous." },
        { text: "No, many copulas give the same joint distribution", correct: true, why: "With jumps, the joint distribution fixes the copula at a few points of the square only. In between, it can be filled in many ways." },
        { text: "There is no copula, because the values are not continuous", why: "It always exists. Only its uniqueness is lost." },
      ],
    },
    {
      question: "Two funds have a normal link with a correlation of 0.9. What is the chance that B has its worst day in a million, given that A has its own?",
      options: [
        { text: "About 90%", why: "The correlation is not a chance. It describes the whole cloud and not the far corner." },
        { text: "Exactly 0", why: "0 is the limit for ever rarer days. For any fixed day the chance is above 0." },
        { text: "Lower than for the worst day in a hundred", correct: true, why: "With a normal link and a correlation below 1, this chance falls all the way to 0 as the days get rarer." },
      ],
    },
    {
      question: "A Student t copula has a correlation of 0. Are the two quantities independent?",
      options: [
        { text: "Yes, correlation 0 means independent", why: "This holds inside a joint normal only (lesson 2.9)." },
        { text: "No, a wild day is wild for both", correct: true, why: "Both are divided by the same random number. So extreme values come at the same time, although the directions have nothing to do with each other." },
        { text: "Yes, but only on ordinary days", why: "The same common number is at work on ordinary days: they are calm for both. Independence is never true here." },
      ],
    },
    {
      question: "You have 1,500 days of two shares. On 15 of them A was in its worst 1%, and on 4 of these B was as well. What can you say?",
      options: [
        { text: "Tail dependence is 27%, so the link is a Student t", why: "With 15 days, a Student t link gives 2 or fewer in 15% of cases and 7 or more in 11%. And 1% is not yet the limit." },
        { text: "The link is normal, because 4 is a small number", why: "A normal link with a correlation of 0.5 would give about 2. But 4 is not surprising there either: it is 4 or more in 12% of cases." },
        { text: "Very little from these days alone. The whole cloud says more about the link", correct: true, why: "The likelihood uses all 1,500 days and all corners. But it can only choose among the links that you gave it." },
      ],
    },
  ],
  cards: [
    { id: "3.13/sklar", front: "State Sklar's theorem.", back: "Every joint distribution can be written $F(x,y) = C(F_X(x), F_Y(y))$ with a copula $C$. It is unique if $F_X$ and $F_Y$ are continuous. The other way round, any $C$ with any two distributions gives a joint distribution." },
    { id: "3.13/ranks", front: "Which changes of the quantities leave their copula as it is?", back: "Every strictly rising function of each one, such as from log returns to prices. The correlation changes in general." },
    { id: "3.13/lambda", front: "Define tail dependence.", back: "$\\lambda = \\lim_{q\\to0} \\dfrac{C(q,q)}{q}$: the chance that B is in its worst share $q$, given that A is, for ever rarer days." },
    { id: "3.13/gauss", front: "What is the tail dependence of a Gaussian copula?", back: "0 for every correlation with $\\lvert\\rho\\rvert < 1$." },
    { id: "3.13/t", front: "What is the tail dependence of a Student t copula?", back: "$\\lambda = 2\\,t_{\\nu+1}\\left(-\\sqrt{\\frac{(\\nu+1)(1-\\rho)}{1+\\rho}}\\right)$. For $\\rho = 0.5$ and $\\nu = 4$ it is 0.25, and it is above 0 even for $\\rho = 0$." },
    { id: "3.13/2008", front: "What is wrong with pricing safe slices of loan pools by a Gaussian copula with one correlation?", back: "Many failures at once are too rare in it, one fixed number stands for all pairs and all times, and the safe slice reacts strongly to exactly that number." },
  ],
  model: {
    title: "Joint failure with a copula",
    decision: "What to charge for a loan that is lost only if two firms fail.",
    equation: "\\mathbb P(\\text{both}) = C(p, p), \\qquad \\lambda = 2\\,t_{\\nu+1}\\Bigl(-\\sqrt{\\tfrac{(\\nu+1)(1-\\rho)}{1+\\rho}}\\Bigr)",
    assumptions: "The chance of each single failure is known (doubtful). The link has the chosen form as far out as the failures lie (doubtful, and hard to test). The link stays the same in bad times (false).",
    check: "Two million years drawn directly agree with the formula for both links.",
    matters: "Which link is chosen. For rare failures it matters more than the correlation.",
    trust: "The direction: with common shocks, joint disasters can be far more frequent than a normal link says.",
    doubt: "Any single number for a joint failure that nobody has seen often enough to count.",
  },
};
