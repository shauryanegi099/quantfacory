import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Why is it not enough that a function solves the equation at all points except the kinks?",
      options: [
        { text: "Because then there are many solutions", correct: true, why: "Each function with slope 1 or −1 on every piece does it. Something must decide between them." },
        { text: "Because a function with a kink is never a solution", why: "The right solution may have a kink, like the distance to the nearer door." },
        { text: "Because a computer cannot store a kink", why: "It can. The trouble is in the mathematics, before any computer." },
      ],
    },
    {
      question: "What is a test function?",
      options: [
        { text: "A function that gives the exact solution", why: "It only touches the solution at one point. Elsewhere it may be far away." },
        { text: "A payoff used to test a program", why: "That is a useful habit, but something else." },
        { text: "A smooth function that touches the solution at a point and stays on one side", correct: true, why: "Its derivatives exist, and they are put into the equation instead of those of the solution." },
      ],
    },
    {
      question: "The volatility stays between 15% and 25%. You sold a butterfly. Which volatility is the worst near its peak?",
      options: [
        { text: "25%, because more movement means more risk", why: "Near the peak, movement leads away from the largest payment. That is good for the seller." },
        { text: "15%, because the value bends down there", correct: true, why: "In a calm market the share stays near 100, where the payment is largest." },
        { text: "20%, the middle", why: "The worst value is always at one of the two limits, because the term is linear in the variance." },
      ],
    },
    {
      question: "When is a scheme on a grid monotone?",
      options: [
        { text: "If its values fall from step to step", why: "The word is not about time. It compares two starting points." },
        { text: "If a higher value at one point never lowers any value in the next step", correct: true, why: "Then the grid follows the same order as the true solution, and it cannot settle on a wrong one." },
        { text: "If the time steps are all equal", why: "Equal steps may still be too long, and then the scheme is not monotone." },
      ],
    },
    {
      question: "A seller charges the worst-case price and hedges with it. What is guaranteed in the model?",
      options: [
        { text: "No loss at the end, on every path between the two limits", correct: true, why: "On each path the hedge earns at least what the value loses. With the worst volatility it ends at zero." },
        { text: "A gain on every path", why: "On the worst path nothing is left over." },
        { text: "The highest price that a buyer will pay", why: "The price says what is enough for the seller. Buyers may find it too high." },
      ],
    },
  ],
  cards: [
    { id: "23.7/definition", front: "What is a viscosity solution?", back: "A continuous $V$ that passes two tests at every point: smooth functions touching from above give $\\ge$, those touching from below give $\\le$." },
    { id: "23.7/why", front: "Why not only ask for the equation where $V$ is smooth?", back: "Then many functions pass. For $|V'| = 1$ each zigzag does." },
    { id: "23.7/control", front: "Why is the value of a decision problem a viscosity solution?", back: "Splitting the time gives $V \\le$ best average of $\\varphi$. Itô's lemma is used on the smooth $\\varphi$, not on $V$." },
    { id: "23.7/uncertain", front: "Worst volatility when only limits are known?", back: "The high one where $V_{SS} > 0$, the low one where $V_{SS} < 0$." },
    { id: "23.7/convex", front: "When is one volatility the worst everywhere?", back: "If the value bends the same way everywhere: for calls and puts it is the highest." },
    { id: "23.7/grid", front: "What must a grid do to find the right solution?", back: "Be monotone, stable and consistent. Then finer grids converge to the viscosity solution." },
  ],
  model: {
    title: "Uncertain volatility",
    decision: "What to charge and how to hedge if only limits for the volatility are known.",
    equation: "V_t + \\tfrac12\\max_{\\sigma\\in[a,b]}\\sigma^2S^2V_{SS} = 0",
    assumptions: "The volatility stays between the two limits (doubtful). The hedge changes without pause and without costs (false). The share does not jump (doubtful).",
    check: "Finer grids agree. The scheme is monotone. For a call the worst case is the highest volatility.",
    matters: "The width of the band, and how often the value changes the sign of its bend.",
    trust: "The direction: a mix of long and short options costs more than any single volatility says.",
    doubt: "That a buyer pays this price. It is a limit, not a forecast.",
  },
};
