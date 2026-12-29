import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Two fits of the same model have very different parameters and miss the quotes by equally little. What does this tell you?",
      options: [
        { text: "One of the two programs has a mistake", why: "Both can be right. Along a valley many sets fit almost equally well." },
        { text: "The quotes do not contain enough to separate the two sets", correct: true, why: "Look for a quote where the two sets disagree. That one would decide." },
        { text: "The model is wrong", why: "It may be, but this is no sign of it. A true model has valleys too." },
      ],
    },
    {
      question: "You move all quotes a little, at random. Along which direction do the fitted parameters move furthest?",
      options: [
        { text: "Along the direction in which the prices react most", why: "That direction is stiff. A small move already costs a lot, so the fit stays put." },
        { text: "Along all directions equally", why: "The fitted quotes move equally along all directions. The parameters do not." },
        { text: "Along the direction in which the prices react least", correct: true, why: "The typical move is one over the root of the curvature, and the curvature is smallest there." },
      ],
    },
    {
      question: "You want the pull of the variance to be better known. Quotes go up to one year. What helps most?",
      options: [
        { text: "One more quote with a much longer expiry", correct: true, why: "At five years the long run stands nearly alone. In our example the error fell to a quarter." },
        { text: "Twice as many quotes in the same year", why: "They help like an average: the error fell from 1.02 to 0.80. The valley stays where it is." },
        { text: "A better search program", why: "The program had already found the lowest point. The valley is in the problem and not in the search." },
      ],
    },
    {
      question: "You add a penalty on the distance from yesterday's parameters. What do you gain, and what do you pay?",
      options: [
        { text: "Better prices on every day", why: "The misses of the quotes can only grow, since the fit now has two aims." },
        { text: "Calmer parameters, and news that arrives late", correct: true, why: "Soft directions keep yesterday's value unless the quotes insist for several days." },
        { text: "The true parameters", why: "It holds the fit near the reference. If the reference is wrong, the fit is wrong in a calm way." },
      ],
    },
    {
      question: "Over sixty days the model's average miss at one month is five times its typical error, always with the same sign. What do you do?",
      options: [
        { text: "Add a penalty, to calm the fit", why: "Calm parameters do not repair a curve that has the wrong shape." },
        { text: "Collect more days", why: "More days make the average miss even more certain. The question is already decided." },
        { text: "Doubt the model: its curve cannot take the shape of the quotes", correct: true, why: "Random errors change their sign. A miss that stays is a shape that the model does not have." },
      ],
    },
  ],
  cards: [
    { id: "15.9/valley", front: "What is a flat valley in a calibration?", back: "A line of parameter sets that all fit the quotes almost equally well. Small errors in the quotes move the fit far along it." },
    { id: "15.9/directions", front: "How far does the fit move along an eigenvector with eigenvalue $\\lambda$, and how far do the fitted quotes move?", back: "For small errors: the parameters by about $1/\\sqrt\\lambda$, the fitted quotes by one unit of their own errors, for every $\\lambda$." },
    { id: "15.9/weights", front: "Which weights belong to quotes with errors $s_i$, and why?", back: "$1/s_i^2$. Then every miss is measured in its own errors, and a bad quote cannot shout down a good one." },
    { id: "15.9/penalty", front: "How large should the penalty $\\mu$ on the distance from a reference be?", back: "$\\mu = 1/r^2$, where $r$ is the typical distance between the reference and the truth. Smaller $r$ means calmer and later." },
    { id: "15.9/pull", front: "Why is the pull $\\kappa$ of a variance badly known from short expiries?", back: "They see only the product $\\kappa(\\theta - v_0)$. A weak pull to a far long run looks like a strong pull to a near one." },
    { id: "15.9/trust", front: "What can you trust in an unstable fit?", back: "Values that are close to combinations of the quotes. Not single parameters, and not prices far from every quote." },
  ],
  model: {
    title: "A calibration with its error bars",
    decision: "Which fitted numbers and prices of a model may be used, and how much width they need.",
    equation: "\\min_p\\sum_i\\Bigl(\\frac{m_i(p)-y_i}{s_i}\\Bigr)^2 + \\sum_j\\mu_j\\,(p_j-p_j^{\\text{ref}})^2",
    assumptions: "The model can take the shape of the quotes. Their errors are independent, and their sizes are known.",
    check: "Quotes made by the model give back its parameters from every start. The spread of refits is the one from the curvature matrix.",
    matters: "Where the quotes lie, more than how many there are. Then the size of their errors, then the penalty.",
    trust: "Prices near the quotes, and combinations of parameters along stiff directions.",
    doubt: "Single parameters along the valley, their changes from day to day, and prices beyond the last expiry or strike.",
  },
};
