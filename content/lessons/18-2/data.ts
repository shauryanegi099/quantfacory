import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Cabbage swings by 3 and tomatoes by 6. You replace a few beds of cabbage by tomatoes. Can the risk of the garden fall?",
      options: [
        { text: "No, tomatoes are riskier", why: "Riskier on their own. What counts is how they move together with what is already there." },
        { text: "Yes, if their correlation is below 0.5", correct: true, why: "At the start the variance falls if the covariance with cabbage is below the variance of cabbage, $\\rho \\times 6 \\times 3 < 9$. That is $\\rho < 0.5$." },
        { text: "Only if their correlation is negative", why: "A negative correlation helps, but it is not needed. Up to 0.5 the first few beds still lower the risk." },
      ],
    },
    {
      question: "Two clients agree on averages, risks and the rate for cash, and both can lend and borrow at it. One is four times as careful. What do their portfolios have in common?",
      options: [
        { text: "The proportions of the risky funds to each other", correct: true, why: "Both hold a multiple of $\\Sigma^{-1}(\\mu - r\\mathbf 1)$. The careful one holds a quarter as much and more cash." },
        { text: "Nothing, the careful one holds more bonds and fewer shares", why: "The careful one holds less of every risky fund, bonds included, and more cash. Changing the mix would lower the average for the same risk." },
        { text: "The amount of cash", why: "The cash is what differs. The careful client holds a quarter of the risky mix." },
      ],
    },
    {
      question: "When does the tangency portfolio have the best ratio of all mixes without cash?",
      options: [
        { text: "Always, that is its definition", why: "The formula divides by a sum that can be zero or negative. Then the weights it gives are not the best mix." },
        { text: "If all weights come out positive", why: "Negative weights are allowed here. A best mix can contain short positions." },
        { text: "If cash earns less than the safest mix does on average", correct: true, why: "Then the raw weights have a positive sum. If cash earns more than that, the line from cash touches the lower part of the curve, and the ratio keeps rising along the upper part." },
      ],
    },
    {
      question: "You have ten years of monthly returns. Which input makes the weights most uncertain?",
      options: [
        { text: "The volatilities", why: "120 months give a volatility to about 6% of its value. In our example that moves a weight by a few points." },
        { text: "The averages", correct: true, why: "Only the number of years helps an average. After ten years its error is of the size of the average itself." },
        { text: "The correlations", why: "Between shares and property the error is about 0.03, and the weights hardly react. With many funds the whole table becomes a problem (lesson 3.12)." },
      ],
    },
    {
      question: "An investor has a quadratic utility. What is true?",
      options: [
        { text: "Average and variance decide, for any returns with a finite variance", correct: true, why: "$\\mathbb E[W - \\frac k2W^2]$ contains only $\\mathbb E[W]$ and $\\mathbb E[W^2]$. The price is a utility that falls once wealth is above $1/k$." },
        { text: "Average and variance decide only if returns are normal", why: "Normal returns are the other way to justify it. With a quadratic utility the shape does not matter." },
        { text: "The investor cares about rare crashes more than the variance shows", why: "A quadratic utility sees a crash only through its square, and so through the variance." },
      ],
    },
  ],
  cards: [
    { id: "18.2/frontier", front: "What is the efficient frontier?", back: "The mixes with the highest average return for their risk. Without cash it is the upper half of a bowl that lies on its side." },
    { id: "18.2/best", front: "Average minus $\\frac\\gamma2$ times the variance, with cash at rate $r$. What are the best holdings?", back: "$w^* = \\frac1\\gamma\\Sigma^{-1}(\\mu - r\\mathbf 1)$, and the rest in cash. It needs a positive definite $\\Sigma$ and allows short positions." },
    { id: "18.2/separation", front: "What does two-fund separation say?", back: "All best portfolios are mixes of the same two funds. With cash they are cash and one risky mix, the same for every risk aversion." },
    { id: "18.2/tangency", front: "When does no best mix without cash exist?", back: "If cash earns as much as the safest mix on average, or more. Then $\\mathbf 1^\\top\\Sigma^{-1}(\\mu - r\\mathbf 1)$ is not positive." },
    { id: "18.2/balance", front: "Which condition holds for every fund at the best mix, if short positions are allowed?", back: "$\\mu_i - r = \\gamma\\operatorname{Cov}(R_i, R_w)$: the same extra return for each unit of covariance with the whole portfolio." },
    { id: "18.2/weak", front: "Why are optimised weights so unstable?", back: "They react strongly to the averages, above all for funds that move alike. And averages can only be measured with an error of $\\sigma/\\sqrt{\\text{years}}$." },
  ],
  model: {
    title: "The best mix of four funds",
    decision: "How to split money between four risky funds and cash.",
    equation: "w^* = \\frac1\\gamma\\,\\Sigma^{-1}(\\mu - r\\mathbf 1)",
    assumptions: "The covariance matrix is positive definite (reasonable). Average and variance are enough (doubtful). Lending and borrowing cost the same, and any amount can be sold short (doubtful). The averages are known (false).",
    check: "None of 300,000 random mixes beats the formula, and a numerical search finds the same frontier.",
    matters: "The averages. One standard error after ten years moves a weight from −93% to 120%. Volatilities and correlations matter far less.",
    trust: "Its structure: one risky mix for everybody, and more or less cash.",
    doubt: "Its weights when the averages come from past returns, and its view of risk when crashes are possible.",
  },
};
