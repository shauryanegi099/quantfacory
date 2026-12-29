import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A position has a risk contribution of 3 points in a portfolio with a volatility of 10%. You make it larger by 1%. What happens?",
      options: [
        { text: "The volatility rises to about 10.03%", correct: true, why: "The contribution is size times slope. One percent more of the size adds one percent of 3 points." },
        { text: "The volatility rises to 10.1%", why: "That would be so if you made every position larger by 1%." },
        { text: "The volatility rises to 13%", why: "A contribution describes a small change. 3 points is what this position is counted for now." },
      ],
    },
    {
      question: "Shares and bonds have equal risk shares. Now their correlation rises from 0.1 to 0.8. What must you do to keep the risk shares equal?",
      options: [
        { text: "Move money from shares to bonds", why: "With two assets the correlation enters both contributions in the same way." },
        { text: "Move money from bonds to shares", why: "With two assets the correlation enters both contributions in the same way." },
        { text: "Nothing, but the volatility is higher now", correct: true, why: "Both rows of the correlation matrix add up to 1.8. Inverse volatility weights stay right, and the total risk grows." },
      ],
    },
    {
      question: "Why does the function with the logarithms have only one lowest point?",
      options: [
        { text: "Because the weights add up to 1", why: "That condition is not in the problem. The amounts are divided by their sum only at the end." },
        { text: "Because it is strictly convex", correct: true, why: "Its second derivatives form $\\Sigma$ plus a positive diagonal. A strictly convex function cannot have two lowest points." },
        { text: "Because the covariance matrix is diagonal", why: "It need not be. A positive definite matrix is enough." },
      ],
    },
    {
      question: "In which world is the equal risk portfolio also the one with the best ratio?",
      options: [
        { text: "Equal average returns for all assets", why: "Then the safest mix has the best ratio (lesson 18.2)." },
        { text: "Equal ratios for all assets and equal correlations", correct: true, why: "Then every position earns the same amount, and that is the condition." },
        { text: "Every world, because it uses no averages", why: "Leaving averages out does not make them unimportant. It amounts to one particular belief about them." },
      ],
    },
    {
      question: "The hierarchical method has built its tree. How does it use the tree when it hands out the money?",
      options: [
        { text: "Only through the order of the assets", correct: true, why: "The ordered list is cut in the middle, wherever that is. So a cut can go through a family." },
        { text: "It splits the money at each branch of the tree", why: "That would be another method. This one cuts the list in halves and does not look at the branches again." },
        { text: "It gives less to assets that joined late", why: "The heights at which groups join are not used for the weights." },
      ],
    },
  ],
  cards: [
    { id: "18.6/contribution", front: "What is the risk contribution of position $i$, and why do they add up?", back: "$w_i(\\Sigma w)_i/\\sigma(w)$, size times slope. They add up to $\\sigma(w)$ by Euler's theorem, because volatility doubles if all weights double." },
    { id: "18.6/problem", front: "Which convex problem gives the portfolio with the risk budget $b$?", back: "Minimise $\\frac12y^\\top\\Sigma y - \\sum b_i\\ln y_i$ over $y > 0$, then divide $y$ by its sum. There is exactly one solution, if $\\Sigma$ is positive definite and all $b_i > 0$." },
    { id: "18.6/inverse", front: "When are inverse volatility weights the equal risk portfolio?", back: "When all rows of the correlation matrix have the same sum. For two assets that is always so." },
    { id: "18.6/best", front: "In the best mix, what is each position's share of the risk?", back: "Its share of the average gain above cash. So equal risk is best if every position earns the same." },
    { id: "18.6/distance", front: "How does the hierarchical method turn a correlation into a distance?", back: "$d = \\sqrt{\\frac12(1 - \\rho)}$. It is 0 for a correlation of 1, about 0.71 for 0, and 1 for −1." },
    { id: "18.6/cut", front: "How does the hierarchical method split the money between two halves of the list?", back: "The first half gets $1 - V_1/(V_1 + V_2)$, with $V$ the variance of a half under weights $\\propto 1/\\sigma_i^2$. The link between the halves is ignored." },
    { id: "18.6/names", front: "What does equal risk depend on besides the covariance matrix?", back: "On the list of names. Seven share funds among ten bring 70% of the risk from shares." },
  ],
  model: {
    title: "A portfolio from a risk budget",
    decision: "How much of each asset to hold without stating average returns.",
    equation: "w_i(\\Sigma w)_i = b_i\\,w^\\top\\Sigma w",
    assumptions: "Volatilities and correlations can be measured (reasonable). Volatility is the risk that matters (doubtful). The list of assets is a fair picture of the choices (doubtful). Correlations stay as they were (false).",
    check: "100 random starts of a general solver end at the same weights, and slopes measured by tiny steps give the same contributions.",
    matters: "The list of assets, and for the gain the unknown ratios and the cost of the loan.",
    trust: "The risk shares as a description of a portfolio.",
    doubt: "That equal risk means balanced, and that a contest won in one made-up world is won everywhere.",
  },
};
