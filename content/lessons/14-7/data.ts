import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The variance of a share is random and has nothing to do with the moves of its price: $\\rho = 0$. What does the smile look like?",
      options: [
        { text: "Higher on both sides, the same at $+k$ and $-k$", correct: true, why: "Some futures are wild and some calm. Mixing them makes both ends heavier. Nothing favours one side." },
        { text: "Flat, because the average variance is what counts", why: "The average fixes the middle, roughly. Far options live from the wild futures, and those pay more than the calm ones save." },
        { text: "Tilted to the low strikes", why: "A tilt needs a link between price and variance. That link is $\\rho$." },
      ],
    },
    {
      question: "In a simulation the variance lands at −0.003. What do you do in the next step?",
      options: [
        { text: "Turn it round to +0.003", why: "This adds variance out of nothing. In the example with 12 steps a year it makes a put 21% too dear." },
        { text: "Stop the program: the parameters break Feller's condition", why: "The condition says whether the exact path touches zero. The model is sound without it, only the steps need care." },
        { text: "Use zero in the drift and in the root, and go on from −0.003", correct: true, why: "The debt is remembered, so the average of the variance stays nearly right." },
      ],
    },
    {
      question: "You hold a call and may trade only the share. The correlation is −0.7. How do you choose the number of shares with the least risk left?",
      options: [
        { text: "The derivative by the share price, as always", why: "It treats the variance as if it stood still when the share moves. On average it does not." },
        { text: "Fewer than that, because a rise of the share usually comes with less variance", correct: true, why: "The call loses a part of its gain through the variance. In the example 0.44 shares and not 0.61." },
        { text: "More than that, to cover the variance as well", why: "The correction has the sign of $\\rho$. For a call and a negative correlation it is a deduction." },
      ],
    },
    {
      question: "Two models fit the three-month smile equally well, one with jumps and one with random volatility. Which quote tells you most about which one to use?",
      options: [
        { text: "A one-year option at the forward price", why: "Both models can set the level there. It says little about gaps." },
        { text: "Another three-month option between two strikes that you have", why: "Both models agree there. That was the starting point." },
        { text: "A one-week option 10% below the forward price", correct: true, why: "Without gaps the price hardly gets there in a week. In the example the two implied volatilities are 25% and 38%." },
      ],
    },
    {
      question: "From eight years of monthly measured variances you find a correlation of −0.3 with the returns. What follows for $\\rho$?",
      options: [
        { text: "It is −0.3, give or take the usual error of about 0.1", why: "That error is for a correlation of the two things you measured. Measured variance is not the variance." },
        { text: "It may well be much stronger, because the variance was measured with a lot of noise", correct: true, why: "In the example of this lesson the truth is −0.7, and the records show −0.31 on average." },
        { text: "Nothing, because $\\rho$ belongs to the pricing measure only", why: "In this model $\\rho$ and $\\xi$ are the same in both measures. The record does speak about them, only through a lot of noise." },
      ],
    },
  ],
  cards: [
    { id: "14.7/model", front: "Write down Heston's model.", back: "$dS = rS\\,dt + \\sqrt v\\,S\\,dB$ and $dv = \\kappa(\\theta - v)\\,dt + \\xi\\sqrt v\\,dW$, with correlation $\\rho$ between $B$ and $W$, under $\\mathbb Q$." },
    { id: "14.7/knobs", front: "Which parameter do you see where in the smile?", back: "$v_0$: level of short expiries. $\\theta$: of long ones. $\\kappa$: how fast one becomes the other. $\\rho$: tilt. $\\xi$: bend, and the strength of the tilt." },
    { id: "14.7/tilt", front: "To what does the slope of Heston's smile tend near expiry?", back: "$\\rho\\xi/(4\\sqrt{v_0})$ at the forward price. It stays finite." },
    { id: "14.7/affine", front: "Why does Heston's model have a formula for the characteristic function?", back: "All drifts, variances and covariances are straight-line functions of $v$. So $e^{iuX + A + Bv}$ can be made a martingale by two ordinary equations for $A$ and $B$." },
    { id: "14.7/jumps", front: "How do you tell a random volatility from jumps?", back: "By strikes far out with few days to run. With jumps their implied volatility rises without limit, in Heston's model it stays near a finite value." },
    { id: "14.7/truncation", front: "A simulated variance falls below zero. Which repair do you use?", back: "Zero in the drift and in the root, and the variance itself goes on from its negative value. Setting it to zero or mirroring it adds variance." },
    { id: "14.7/hedge", front: "Why does the share alone not hedge an option if the volatility is random?", back: "Two sources of chance, one share. The number of shares can cover only the part of the variance's moves that comes with the share." },
  ],
  model: {
    title: "Heston's random volatility",
    decision: "How to price and hedge options at strikes and expiries away from the ones that are quoted.",
    equation: "\\begin{aligned}dS_t &= rS_t\\,dt + \\sqrt{v_t}\\,S_t\\,dB_t \\\\ dv_t &= \\kappa(\\theta - v_t)\\,dt + \\xi\\sqrt{v_t}\\,dW_t \\\\ dB_t\\,dW_t &= \\rho\\,dt\\end{aligned}",
    assumptions: "No jumps. The variance is pulled back at one speed to one level. The five parameters are constant and known under the pricing measure.",
    check: "The average price and the average variance against their formulas, the average arrow against the characteristic function, and a known price.",
    matters: "The variance today for short expiries, the usual level for long ones. For strikes above the forward, the correlation.",
    trust: "What bends and what tilts a smile, and the direction of the hedge correction.",
    doubt: "Far strikes in the last days, parameters read from a record of returns, and parameters that must be changed every day.",
  },
};
