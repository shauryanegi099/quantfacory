import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "row-by-row", title: "One row, one profit", line: "Ten days of returns meet one column of holdings, and a short sale takes away about half of the swings." },
    { slug: "stretch-to-fit", title: "What NumPy does when shapes differ", line: "Two tables of different shapes are copied until they match. Sometimes that is what you want." },
    { slug: "line-lets-go", title: "Where the straight line lets go", line: "A linear model says the hedged bank cannot lose. Move the share far enough and look again." },
  ],
  terms: [
    { id: "array", term: "Array", meaning: "A row, a table or a block of numbers that the computer treats as one thing." },
    { id: "array-shape", term: "Shape (of an array)", meaning: "How many rows and columns an array has, such as (250, 3)." },
    { id: "vectorised", term: "Vectorised code", meaning: "Code that works on whole arrays at once, with no loop written out." },
    { id: "broadcasting", term: "Broadcasting", meaning: "NumPy's rule for arrays of different shapes: sides of length 1 are copied until both shapes agree." },
    { id: "pnl", term: "P&L", meaning: "Profit and loss: how much the value of what you hold has changed." },
    { id: "short-sale", term: "Short sale", meaning: "Selling a share you have borrowed, to buy it back later. It earns money when the price falls and loses when it rises." },
  ],
  formulas: [
    { name: "Linear P&L of a portfolio", tex: "P_t = \\sum_j R_{t,j}\\,v_j, \\qquad P = R\\,v", says: "Return times money, added up over the holdings, one row of R per day. Exact for shares with simple returns, a first-order approximation for options." },
    { name: "Risk from the covariance matrix", tex: "\\operatorname{sd}(Rv) = \\sqrt{v^{\\mathsf T} C\\, v}", says: "Exact for the sample covariance matrix C of the same rows, if the holdings v are the same every day." },
    { name: "Best size of a hedge", tex: "h^* = \\frac{\\operatorname{Cov}(P_L, R_H)}{\\operatorname{Var}(R_H)}", says: "The amount to sell short in H that leaves the smallest variance for a portfolio with profit P_L." },
  ],
};
