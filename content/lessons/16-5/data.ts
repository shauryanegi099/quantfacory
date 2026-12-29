import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Both models have the same pull and the same level. What makes them different?",
      options: [
        { text: "CIR rates return to the level faster", why: "The drift $\\kappa(\\theta - r)$ is the same in both, and so is the average path." },
        { text: "How the size of the luck depends on the rate", correct: true, why: "Constant in Vasicek, proportional to $\\sqrt{r}$ in CIR. Everything else follows from that, including the floor at zero." },
        { text: "Only CIR has a formula for bond prices", why: "Both have one, of the same form $e^{A - Br}$." },
      ],
    },
    {
      question: "The short rate is expected to stay at 4% forever, under $Q$. In the Vasicek model the zero rate of a long bond is",
      options: [
        { text: "below 4%", correct: true, why: "The price is an average of a convex function, so it is higher than the price at the average rate. A higher price means a lower zero rate." },
        { text: "exactly 4%", why: "That holds only without luck. With luck, the average of $e^{-x}$ is larger than $e^{-\\text{average of } x}$." },
        { text: "above 4%, because long bonds carry more risk", why: "Under $Q$ no extra reward for risk is added. It is already inside the level $\\theta$." },
      ],
    },
    {
      question: "A CIR model has $2\\kappa\\theta < \\xi^2$. What follows?",
      options: [
        { text: "The rate can become negative", why: "Never. At zero the luck is zero and the pull is upwards." },
        { text: "The bond formula no longer holds", why: "It holds with or without the condition." },
        { text: "The rate can touch zero", correct: true, why: "The Feller condition fails, so paths reach zero. They leave it upwards at once." },
      ],
    },
    {
      question: "With $\\kappa = 0.5$ the short rate jumps up by one point. What does the ten-year zero rate do in the Vasicek model?",
      options: [
        { text: "It rises by one point", why: "That is a parallel shift. It would need a pull of zero." },
        { text: "It falls, because the pull will bring rates down", why: "The pull brings the short rate back to the level, not below it. The average over ten years is still higher than before." },
        { text: "It rises by about 0.2 points", correct: true, why: "$B(10)/10 = (1 - e^{-5})/5 = 0.20$. The shock has faded long before the ten years are over." },
      ],
    },
    {
      question: "You estimate the usual level from 30 years of past rates and put it into the bond formula. What is the problem?",
      options: [
        { text: "The formula needs the level under $Q$", correct: true, why: "Past rates show the level under $P$. The two differ by the price of risk, $m\\sigma/\\kappa$ in the Vasicek model." },
        { text: "Thirty years are too short to see any level", why: "The estimate is rough, but that is not the main point. Even a perfect estimate would be of the wrong number." },
        { text: "None, if the model is right", why: "The model can be right under both $P$ and $Q$, with two different levels." },
      ],
    },
    {
      question: "Which contract shows the largest difference between the two models?",
      options: [
        { text: "A ten-year bond when rates are near 5%", why: "Far from zero both shapes are close to the same normal curve." },
        { text: "A payment that is made only while the rate is below zero", correct: true, why: "CIR gives it the value zero, by assumption. Vasicek gives it a positive value." },
        { text: "A one-year bond", why: "Over a year there is little luck of either kind in the price." },
      ],
    },
  ],
  cards: [
    { id: "16.5/price", front: "How does a short-rate model price a zero-coupon bond?", back: "$P(t,T) = \\mathbb{E}^Q_t[e^{-\\int_t^T r_s ds}]$, an average over paths under $Q$." },
    { id: "16.5/models", front: "Write the Vasicek and the CIR model.", back: "$dr = \\kappa(\\theta - r)dt + \\sigma\\,dB$ and $dr = \\kappa(\\theta - r)dt + \\xi\\sqrt{r}\\,dB$. Same pull, different luck." },
    { id: "16.5/laws", front: "What are the exact laws of a later rate in the two models?", back: "Vasicek: normal. CIR: $c$ times a noncentral chi-square number with $d = 4\\kappa\\theta/\\xi^2$ degrees of freedom." },
    { id: "16.5/affine", front: "Which form has the bond price in both models?", back: "$e^{A(\\tau) - B(\\tau) r}$. In the Vasicek model $B = (1 - e^{-\\kappa\\tau})/\\kappa$." },
    { id: "16.5/convexity", front: "Forward rate against expected short rate in the Vasicek model?", back: "$f(\\tau) = \\mathbb{E}^Q[r_\\tau] - \\frac12\\sigma^2 B(\\tau)^2$. Convexity makes long forward rates lower." },
    { id: "16.5/feller", front: "Feller condition for a CIR rate, and what if it fails?", back: "$2\\kappa\\theta \\ge \\xi^2$ keeps the rate above zero. If it fails, the rate touches zero but never goes below, and the bond formula still holds." },
    { id: "16.5/limit", front: "Two limits of every model with one short rate?", back: "All rates move together in fixed proportions, and with constant parameters the model's curve misses today's prices." },
  ],
  model: {
    title: "Vasicek and CIR",
    decision: "What to charge for a promise about future interest rates, and how to hedge one bond with another.",
    equation: "P(t,T) = e^{A(\\tau) - B(\\tau)\\,r_t}",
    assumptions: "Rates are pulled to a level (reasonable, hard to measure). One source of luck moves the whole curve (false). The parameters stay the same for years (doubtful).",
    check: "Formula, grid and simulation give the same five-year price: 0.834287 and 0.835234.",
    matters: "For long bonds the level under Q. For payments near zero the kind of luck.",
    trust: "The closed prices, as exact results of the model.",
    doubt: "Either model for a contract that pays when rates are below zero, unless both are shown.",
  },
};
