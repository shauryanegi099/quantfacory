import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What does the midpoint reading multiply each small move by?",
      options: [
        { text: "The position before the move", why: "That is Itô's rule, the one for trading." },
        { text: "The average of the position before and after the move", correct: true, why: "And its limit differs from Itô's by half the covariation of position and noise." },
        { text: "The position after the move", why: "That is the backward rule. It adds the full covariation and not half of it." },
      ],
    },
    {
      question: "$\\int_0^T e^{B_t}\\circ dB_t$ is equal to …",
      options: [
        { text: "$e^{B_T} - 1$", correct: true, why: "With the midpoint reading the rule from school holds: a function minus its value at the start." },
        { text: "$e^{B_T} - 1 - \\frac12\\int_0^T e^{B_t}\\,dt$", why: "That is the Itô integral of the same position." },
        { text: "a martingale", why: "Its average is $e^{T/2} - 1$, which grows. The Itô integral is the martingale." },
      ],
    },
    {
      question: "For which equation do the two readings describe the same process?",
      options: [
        { text: "$dS = 0.4\\,S\\,dB$", why: "The noise size has the slope 0.4, so the drifts differ by $\\frac12 \\cdot 0.16\\,S$." },
        { text: "$dv = 0.3\\,\\sqrt v\\,dB$", why: "The slope of the root is not 0. The drifts differ by $\\frac14 \\cdot 0.09$." },
        { text: "$dX = -2X\\,dt + 3\\,dB$", correct: true, why: "The noise size is constant. The drift may depend on $X$ as it likes, it plays no part in this." },
      ],
    },
    {
      question: "Heun's scheme gives an average price that is 8% too high. You take ten times as many steps. The error …",
      options: [
        { text: "becomes ten times smaller", why: "That happens to errors from coarse steps. This one has another cause." },
        { text: "goes away if you also take more paths", why: "More paths remove luck. The average itself is that of another process." },
        { text: "stays, until you correct the drift", correct: true, why: "Take half the noise size times its slope out of the drift. For a price that is $\\frac12\\sigma^2S$." },
      ],
    },
    {
      question: "Why does finance use Itô's reading for the gain from trading?",
      options: [
        { text: "Because the position is fixed before the move that it earns", correct: true, why: "The gain is position times move, in this order. That is a fact about trading and not a matter of taste." },
        { text: "Because the Stratonovich integral gives wrong numbers", why: "It is a correct limit of other sums. It answers another question." },
        { text: "Because the chain rule becomes simpler", why: "It becomes longer by the second-order term. That is what you pay for averages of 0." },
      ],
    },
  ],
  cards: [
    { id: "7.6/convert-integral", front: "Convert $\\int_0^T H\\circ dB$ into an Itô integral. What must hold?", back: "$\\int_0^T H\\,dB + \\frac12\\int_0^T\\beta_t\\,dt$, for a position with $dH = \\alpha\\,dt + \\beta\\,dB$. The extra term is half the covariation of $H$ and $B$." },
    { id: "7.6/convert-equation", front: "Write $dX = a\\,dt + b(X)\\circ dB$ in Itô's reading.", back: "$dX = \\bigl(a + \\frac12b\\,b'\\bigr)dt + b\\,dB$, for $b$ with two continuous derivatives. To go back, subtract." },
    { id: "7.6/when", front: "When do the two readings agree?", back: "When position and noise do not move together: a plan fixed in advance, a noise size that is constant, or a position driven by an independent noise." },
    { id: "7.6/smooth", front: "Real noise is smooth but very fast. Which reading fits?", back: "Stratonovich. For one noise and no drift, the solutions with smooth noise converge to $g(B)$ with $g' = b(g)$, and that follows the ordinary chain rule." },
    { id: "7.6/schemes", front: "Which reading do the Euler and the Heun scheme follow?", back: "Euler reads the noise size at the start of the step: Itô. Heun averages the start and a trial end: Stratonovich. For $dS = \\sigma S\\,dB$ the average drifts apart by $\\frac12\\sigma^2$ a year." },
    { id: "7.6/why-ito", front: "Name two reasons why finance uses the Itô integral.", back: "The position is fixed before the move. And without a $dt$ part the process is a local martingale, so you can see from the equation whether a game is fair." },
  ],
  model: {
    title: "One noise, two readings",
    decision: "Whether a simulated average price may be used to agree on a price for next year.",
    equation: "a_{\\text{Itô}} = a_{\\text{Strat}} + \\tfrac12\\,b\\,b'",
    assumptions: "One source of noise (reasonable here). Smooth noise size (reasonable). Constant volatility (doubtful). The coefficients come with their reading (often false).",
    check: "On one path with 400,000 pieces, the two sums differ by half the integral of beta within 0.01, for five positions.",
    matters: "The volatility, through its square, and the time. The number of steps does nothing.",
    trust: "The translation between the two readings, for one noise and a smooth noise size.",
    doubt: "Any drift that comes without a word on how the noise is read, and any simulated average that was not tested against a known one.",
  },
};
