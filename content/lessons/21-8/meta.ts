import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "wind-at-the-cable-car", title: "Wind at the cable car", line: "One number on a screen, and four people who each ask it something else." },
    { slug: "one-trade-four-people", title: "One trade, four people", line: "The same sale of options in 400 quarters. Let one of the four be wrong, and see what is left of the money." },
    { slug: "how-many-may-we-sell", title: "How many may we sell?", line: "The profit grows with the size of the position. So does the worst day, and the limit decides." },
  ],
  terms: [
    { id: "effective-challenge", term: "Effective challenge", meaning: "Critical questions about a model from people who know the subject, are independent, and have enough weight to change something." },
    { id: "model-validation", term: "Model validation", meaning: "Checking whether a model does what it is used for: its ideas, its results against what happened, and its behaviour over time." },
    { id: "outcomes-analysis", term: "Outcomes analysis", meaning: "Comparing what a model said with what happened afterwards. A backtest is one example." },
  ],
  formulas: [
    { name: "Average of a sold option, with any hedge", tex: "\\mathbb{E}[\\text{money}] = n\\,\\bigl(C(\\sigma_{\\text{sold}}) - C(\\sigma_{\\text{real}})\\bigr)", says: "No interest, a Black-Scholes share without drift and with the constant volatility σ_real, no costs, and a hedge of limited size that uses only what is known before each move." },
    { name: "The same for the head", tex: "\\mathbb{E}[\\text{money}] \\approx n \\cdot 0.4\\,S\\sqrt T\\,(\\sigma_{\\text{sold}} - \\sigma_{\\text{real}})", says: "Strike at the forward price. Within 1.5% while σ√T stays below 0.3." },
    { name: "How long until a gap shows", tex: "m = \\Bigl(\\frac{1.96\\,s}{g}\\Bigr)^2", says: "Independent periods with standard deviation s. After m of them an average of g lies 1.96 standard errors from zero." },
    { name: "Largest position under a limit", tex: "n_{\\max} = \\frac{\\text{limit}}{\\text{loss of one option in the worst scenario}}", says: "For options hedged in the share. The scenario is a choice, and the limit is a choice." },
  ],
};
