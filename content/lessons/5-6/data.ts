import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What does a Radon-Nikodym derivative do to the outcomes of a model?",
      options: [
        { text: "It moves them", why: "The outcomes and the values of all quantities stay as they are. A payoff of 20 remains a payoff of 20." },
        { text: "It gives each of them a weight", correct: true, why: "Averages under the new probability are averages under the old one, with each outcome counted at its weight." },
        { text: "It removes the unlikely ones", why: "It can give them a weight of 0, but in general it makes some count more and others less." },
      ],
    },
    {
      question: "Under $\\mathbb P$ a price goes up with chance 75%, under $\\mathbb Q$ with chance 50%. What are the weights?",
      options: [
        { text: "Up 2/3, down 2", correct: true, why: "New divided by old: $0.5/0.75$ and $0.5/0.25$. Their average under $\\mathbb P$ is $0.75 \\cdot \\frac23 + 0.25 \\cdot 2 = 1$." },
        { text: "Up 1.5, down 0.5", why: "That is old divided by new. It takes you from $\\mathbb Q$ back to $\\mathbb P$." },
        { text: "Up 0.5, down 0.5", why: "These are the new probabilities. The weights tell how much more or less likely each outcome has become." },
      ],
    },
    {
      question: "Your data holds no month with a fall of more than 15%. Can you weight the months so that they describe a world in which such falls happen?",
      options: [
        { text: "Yes, with large enough weights on the bad months", why: "Then months with falls of 10% count more. A month that is not there cannot get any weight." },
        { text: "Yes, if the weights average 1", why: "That makes them a probability, but only on the months that you have." },
        { text: "No", correct: true, why: "Zero times any weight is zero. The new probability must be absolutely continuous with respect to the old one." },
      ],
    },
    {
      question: "$Z$ is standard normal under $\\mathbb P$, and $L = e^{-Z/2 - 1/8}$. How is $Z$ distributed under $\\mathbb Q$?",
      options: [
        { text: "Normal with mean $-\\frac12$ and variance 1", correct: true, why: "Here $\\theta = -\\frac12$ and $\\theta^2/2 = \\frac18$. The centre moves by $\\theta$ and the width stays." },
        { text: "Normal with mean $+\\frac12$ and variance 1", why: "The weight is larger for negative $z$, so the centre moves to the left." },
        { text: "Normal with mean $-\\frac12$ and a smaller variance", why: "A weight of the form $e^{\\theta z}$ does not change the width. For that you need $z^2$ in the exponent." },
      ],
    },
    {
      question: "Why does a shifted simulation find the price of a cover against a crash with fewer futures?",
      options: [
        { text: "It makes crashes more likely, and so the price higher", why: "The weights take that back exactly. On average both simulations give the same price." },
        { text: "Many futures now reach the place where the cover pays", correct: true, why: "In place of a few hits with a large effect each, there are thousands with a small and similar effect." },
        { text: "It uses better random numbers", why: "They come from the same generator. Only the centre of the bell is different." },
      ],
    },
    {
      question: "Under $\\mathbb Q$ a fall is more likely than under $\\mathbb P$. What does this say about the market?",
      options: [
        { text: "Traders expect prices to fall", why: "$\\mathbb Q$ is not a forecast. It is a set of weights that makes averages come out as prices." },
        { text: "The model is wrong, since only one probability can be true", why: "$\\mathbb P$ describes how often things happen, $\\mathbb Q$ what payments in each case cost today. Both can be right." },
        { text: "Money paid after a fall costs more today than its real chance alone would suggest", correct: true, why: "The weight of an outcome says how much more a payment there costs, compared with its probability." },
      ],
    },
  ],
  cards: [
    { id: "5.6/weight", front: "What is $L = \\frac{d\\mathbb Q}{d\\mathbb P}$, and what is it good for?", back: "The **weight** of each outcome, new probability over old. $\\mathbb E_{\\mathbb Q}[X] = \\mathbb E_{\\mathbb P}[LX]$." },
    { id: "5.6/make", front: "Which $L$ make a new probability?", back: "All with $L \\ge 0$ and $\\mathbb E_{\\mathbb P}[L] = 1$. Then $\\mathbb Q(A) = \\mathbb E_{\\mathbb P}[L\\mathbf 1_A]$." },
    { id: "5.6/theorem", front: "State the Radon-Nikodym theorem for two probabilities.", back: "A weight from $\\mathbb P$ to $\\mathbb Q$ exists **exactly when** $\\mathbb P(A) = 0$ implies $\\mathbb Q(A) = 0$. It is unique almost surely." },
    { id: "5.6/shift", front: "Which weight moves a standard bell to the centre $\\theta$?", back: "$e^{\\theta Z - \\theta^2/2}$. The width stays 1. With drift removed at every moment this becomes Girsanov's theorem." },
    { id: "5.6/draws", front: "How many draws are $n$ draws worth after a shift by $\\theta$?", back: "About $n\\,e^{-\\theta^2}$. In general $\\bigl(\\sum w\\bigr)^2 / \\sum w^2$." },
    { id: "5.6/is", front: "What is importance sampling?", back: "Simulate where the payoff is, and multiply each result by the weight that leads back. **Right on average for every shift** that rules nothing out, precise only for a good one." },
    { id: "5.6/q", front: "What does the risk-neutral weight say about an outcome?", back: "How much a payment there costs **compared with its real chance**. For a share that is expected to earn more than the riskless rate, bad outcomes weigh more than 1." },
  ],
  model: {
    title: "The price of a cover against a crash",
    decision: "Whether 45 is a fair price for one month of cover below 85% on a portfolio of 1 million.",
    equation: "C = e^{-rT}\\,\\mathbb E_{\\text{shifted}}\\bigl[e^{-\\theta z + \\theta^2/2}\\,(K - S_T)^+\\bigr]",
    assumptions: "Prices follow a bell curve in the log return (false in the tail). Volatility 20%, known (doubtful). Weights undo the shift (exact).",
    check: "Weights, share and cover average 1, 100 and the exact 30.07, each within about one standard error. For the share that error is large.",
    matters: "For the error: the shift. Best near −3, where 10,000 futures leave 1.2% and not 29%. For the price: the volatility, by far.",
    trust: "The method. It gives the average of the chosen model, however rare the event is.",
    doubt: "The model. At a volatility of 21% the cover is worth 50, and heavy tails would add more.",
  },
};
