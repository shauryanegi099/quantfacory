import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Under P the share grows faster than the bank, with $\\theta = 0.35$. The weights $e^{-\\theta B_T - \\theta^2T/2}$ take this extra growth away. Which paths get a weight above 1?",
      options: [
        { text: "Those on which $B_T$ is high, since the share did well there", why: "Those paths swam with the drift. Without a drift they are rarer, so they count less." },
        { text: "Those on which $B_T$ is low enough", correct: true, why: "The weight is above 1 if $B_T < -\\theta T/2$. Without the extra growth such paths are more common than before." },
        { text: "All of them, since $e^x$ is never negative", why: "The weights average 1. If some lie above 1, others must lie below." },
      ],
    },
    {
      question: "What does Novikov's condition do for you?",
      options: [
        { text: "If it holds, the weights average 1 and define probabilities", correct: true, why: "It is a test that is enough. In particular a bounded $\\theta$ passes it for every finite time." },
        { text: "If it fails, the weights average less than 1", why: "It is not necessary. For $\\theta = B$ over two years it fails, and the weights average 1." },
        { text: "It guarantees that the volatility stays the same under Q", why: "That needs no such condition. It holds for every Q whose impossible events include those of P." },
      ],
    },
    {
      question: "A share follows $dS = \\mu S\\,dt + \\sigma S\\,dB$ with one constant $\\sigma$. A colleague wants weights under which the share has the volatility $1.2\\,\\sigma$. What do you answer?",
      options: [
        { text: "Use $\\theta = 0.2$", why: "Any $\\theta$ changes the drift only. The term in front of $dB$ stays $\\sigma S$." },
        { text: "It works for short periods, but the weights get wild", why: "It fails for every period, however short. The volatility can be read off any piece of a path." },
        { text: "It is impossible: every path has the volatility $\\sigma$, and weights do not alter a path", correct: true, why: "Paths with another volatility have probability 0 under P. A weight times 0 is 0." },
      ],
    },
    {
      question: "The realised variance of a price without jumps averages 4.0 under P and 5.3 under Q. What follows?",
      options: [
        { text: "Somebody has measured the variance wrongly", why: "Both worlds agree on the variance of every single path. They count the paths differently." },
        { text: "The variance is random, and it tends to be high where the weight is high", correct: true, why: "The gap is the covariance of weight and variance. It would be 0 if the variance were the same number on every path." },
        { text: "Next year's variance will be 5.3 rather than 4.0", why: "5.3 is an average with pricing weights. A forecast uses P, and there it is 4.0." },
      ],
    },
    {
      question: "Why does Girsanov's theorem speak of a finite time $T$?",
      options: [
        { text: "Because options have an expiry date", why: "The reason is mathematical. Without a last day the two probabilities no longer agree on what is possible." },
        { text: "Because the integral $\\int\\theta\\,dB$ exists for finite times only", why: "It can exist for all times. The trouble comes from the weights: for a constant $\\theta \\neq 0$ they tend to 0 on almost every path." },
        { text: "Because over endless time the average slope of a path tells the two worlds apart with certainty", correct: true, why: "$B_t/t$ tends to 0 under P and to $-\\theta$ under Q. An event that is certain in one world is impossible in the other." },
      ],
    },
    {
      question: "In a model without jumps, which number has to be the same under P and under Q?",
      options: [
        { text: "The correlation between the moves of the share and those of its volatility", correct: true, why: "It can be read off a single path, from products of small moves. Whatever a path shows for certain is the same in both worlds." },
        { text: "The level to which the volatility returns in the long run", why: "That sits in a drift, and drifts may change." },
        { text: "The chance that the share loses 20% in a year", why: "Chances of events between impossible and certain may differ. Only 0 and 1 are fixed." },
      ],
    },
  ],
  cards: [
    { id: "7.8/theorem", front: "State Girsanov's theorem with its condition.", back: "Let $L_T = \\exp(-\\int_0^T\\theta\\,dB - \\frac12\\int_0^T\\theta^2dt)$ with a finite $T$, $\\theta_t$ known at time $t$, and $\\int_0^T\\theta_t^2\\,dt$ finite. **If** $\\mathbb E^{\\mathbb P}[L_T] = 1$, then under $d\\mathbb Q = L_T\\,d\\mathbb P$ the process $B_t + \\int_0^t\\theta_s\\,ds$ is a Brownian motion on $[0,T]$." },
    { id: "7.8/sign", front: "How do you check the sign in Girsanov's weight?", back: "To take an upward drift away, paths that ended *low* must gain weight. So $\\theta > 0$ comes with $e^{-\\theta B_T}$." },
    { id: "7.8/novikov", front: "State Novikov's condition. Is it necessary?", back: "$\\mathbb E^{\\mathbb P}[\\exp(\\frac12\\int_0^T\\theta_t^2\\,dt)] < \\infty$ is enough for the weights to average 1. It is **not** necessary: $\\theta = B$ works for every finite $T$ and fails the condition from $T = \\pi/2$ on." },
    { id: "7.8/proof", front: "Which theorem finishes the proof of Girsanov's theorem?", back: "Lévy's. Under Q the process $B + \\int\\theta\\,dt$ is continuous, a local martingale, and has the clock $t$, because weights do not alter paths." },
    { id: "7.8/changes", front: "What can a change to equivalent probabilities change, and what not?", back: "**Can:** drifts, averages, chances between 0 and 1. **Cannot:** the paths, their volatility and realised variance, and which events are impossible." },
    { id: "7.8/variance", front: "When do P and Q expect the same variance?", back: "When the covariance of weight and realised variance is 0: $\\mathbb E^{\\mathbb Q}[V] - \\mathbb E^{\\mathbb P}[V] = \\operatorname{Cov}^{\\mathbb P}(L_T, V)$. For example if the variance is not random, or is independent of the weight." },
    { id: "7.8/density", front: "What is the density process, and what is it good for?", back: "$L_t = \\mathbb E^{\\mathbb P}[L_T \\mid \\mathcal F_t]$. A process $M$ is a martingale under Q exactly if $L\\,M$ is one under P." },
  ],
  model: {
    title: "Real years, and the years that prices see",
    decision: "Whether a number read off option prices may be used as a forecast of variance.",
    equation: "\\frac{d\\mathbb Q}{d\\mathbb P} = e^{-\\theta B_T - \\lambda B'_T - \\frac12(\\theta^2 + \\lambda^2)T}",
    assumptions: "No jumps (doubtful). Constant pay per unit of risk, θ for the share and λ for volatility (doubtful). Weights average 1 (proved for constants).",
    check: "Under Q the discounted share averages 100, B + θt has the moments of a Brownian motion, and the average variance is 5.28 as computed.",
    matters: "The link ρ between share and volatility, and the pay λ for volatility risk. With a variance that is not random there is no gap.",
    trust: "Averages under Q as costs, and averages under P as forecasts.",
    doubt: "Any single number for the gap. Twenty years of months leave it wide open, and a few stormy months decide.",
  },
};
