import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A control has the correlation 0.9 with the payoff. How many of the paths do you still need, with the best coefficient?",
      options: [
        { text: "10%", why: "This is $1 - \\rho$. The formula has $\\rho$ squared in it." },
        { text: "19%", correct: true, why: "$1 - 0.9^2 = 0.19$. That is about five times fewer paths." },
        { text: "81%", why: "This is $\\rho^2$, the share of the variance that is removed. What is left is 19%." },
        { text: "90%", why: "The correlation itself is not the share of paths. The share is $1 - \\rho^2$." },
      ],
    },
    {
      question: "For which payoff do mirrored paths make things worse?",
      options: [
        { text: "A put with strike 100", why: "The put falls when the share rises, for every draw. A payoff that goes one way gives pairs with a correlation of at most zero." },
        { text: "A call on the average of twelve month ends", why: "It rises with each of the twelve random numbers, so the pairs cannot do harm." },
        { text: "A contract that pays when the share moves far, up or down", correct: true, why: "Both halves of a pair move far at the same time. They mostly pay together or not at all, so the correlation is positive." },
      ],
    },
    {
      question: "You draw from a bell moved by 2 and the draw is z = 3. What is its weight?",
      options: [
        { text: "$e^{-2 \\cdot 3 + 2} = 0.018$", correct: true, why: "The weight is the old density over the new one, $e^{-\\theta z + \\theta^2/2}$. The draw is much more likely now, so it counts for little." },
        { text: "$e^{2 \\cdot 3 - 2} = 54.6$", why: "This is the new density over the old one. It is upside down." },
        { text: "1, because every draw counts the same", why: "Then the average would be the price in a world where the share rises much more. The weights bring it back." },
      ],
    },
    {
      question: "The control's average on your paths lies 8 standard errors from the value that you typed in as known. What now?",
      options: [
        { text: "Good. The larger the difference, the more the control corrects", why: "It does correct, by a large amount and in the wrong direction. Luck of 8 standard errors does not happen." },
        { text: "Run more paths", why: "More paths make the range narrower around a wrong price. The mistake is the same for each path." },
        { text: "Stop, and find out why the known value does not belong to these paths", correct: true, why: "Perhaps it was computed with another volatility, or for other dates. Until that is clear, the corrected price is worth nothing." },
      ],
    },
    {
      question: "Method A has a third of the variance of method B per path, and each path takes twice as long. Which one is better, and by how much?",
      options: [
        { text: "B, because it is faster", why: "Speed alone does not decide. B needs three times as many paths for the same range." },
        { text: "A. It needs two thirds of the time for the same range", correct: true, why: "Time for a given range is variance times time per path: $\\tfrac13 \\times 2 = \\tfrac23$." },
        { text: "A. It needs a third of the time", why: "That counts paths. Each path of A takes twice as long." },
      ],
    },
    {
      question: "The bell is made narrower, with 0.6 of its spread, and the payoffs of a call are weighted. The printed range is ±2.90, and plain paths give ±1.44. What is the matter?",
      options: [
        { text: "The variance is infinite, so even the ±2.90 is not to be believed", correct: true, why: "Below $1/\\sqrt2 = 0.71$ of the spread the weights grow too fast. Only 72% of such ranges held the price in our test, not 95%." },
        { text: "The weights do not average 1", why: "They do on average, for every bell that covers all outcomes. Their spread is the problem." },
        { text: "Nothing. The method is a little less efficient here", why: "A finite variance would mean that. Here the range fails to do what it promises." },
      ],
    },
  ],
  cards: [
    { id: "15.2/why", front: "What do all methods of variance reduction leave unchanged, and what do they change?", back: "The **average** stays the same, exactly or up to an error much smaller than the range. The **spread** of one result gets smaller. A bias stays where it is." },
    { id: "15.2/mirror", front: "When do mirrored paths help, and how do you compute their range?", back: "When payoff and mirrored payoff have a negative correlation $\\rho$. A payoff that goes one way in every random number never gives a positive one. Work: $1 + \\rho$. The range comes from the spread of the **pairs**." },
    { id: "15.2/control", front: "What is the best coefficient of a control variate, and what share of the paths is still needed?", back: "$c^* = \\operatorname{Cov}(X,Y)/\\operatorname{Var}(Y)$, and $1 - \\rho^2$ of the paths." },
    { id: "15.2/weights", front: "Draws come from the density $g$ in the place of $f$. What is the weight, and what does it average?", back: "$f(z)/g(z)$. Its average under $g$ is 1. Every outcome that pays under $f$ must be possible under $g$." },
    { id: "15.2/where", front: "Where should the moved bell stand?", back: "Where **payoff times probability** is largest. Not where the payoff is largest." },
    { id: "15.2/infinite", front: "Which choice of the new bell can make the variance infinite?", back: "One with thinner tails. For normals and a call or put: at most $1/\\sqrt2$ of the true spread. If in doubt, make the bell wider, not narrower." },
    { id: "15.2/work", front: "By which number do you compare two simulation methods?", back: "Variance of one result **times** the time that one result takes. The smaller product wins." },
  ],
  model: {
    title: "Asian call with a control variate",
    decision: "Which method to use so that a quote for a call on an average is ready in time.",
    equation: "\\hat C = \\frac1n\\sum_{i=1}^n \\Bigl(X_i - \\hat c\\,\\bigl(Y_i - \\mathbb E[Y]\\bigr)\\Bigr), \\qquad \\hat c = \\frac{\\widehat{\\operatorname{Cov}}(X, Y)}{\\widehat{\\operatorname{Var}}(Y)}",
    assumptions: "The control's average is known exactly, for the same model and the same inputs (doubtful in daily use). Finite variance (true here). Constant volatility (false).",
    check: "In 2,000 small runs the corrected prices average the reference value, and about 95% of the ranges hold it. The control's own average agrees with its known value.",
    matters: "The correlation between payoff and control. From 0.99 to 0.9996 the saving grows from 50 to 1,250 times.",
    trust: "The control on the geometric average, as long as both are computed with one and the same volatility.",
    doubt: "The third decimal as a statement about the market. The error of the volatility is still there, and it is far larger.",
  },
};
