import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "miss-the-corner", title: "A line that must miss a corner", line: "All trades lie on one line. When it enters the corner without losses, a weight turns negative." },
    { slug: "weights-in-a-triangle", title: "All weights in one triangle", line: "The share leaves a whole line of weights. A second option leaves one point, or none." },
    { slug: "every-quote", title: "Every quote rules out some worlds", line: "Six quotes squeeze the range of a seventh price from 30 down to 2.5, and not to zero." },
  ],
  terms: [
    { id: "fundamental-theorems", term: "Fundamental theorems of asset pricing", meaning: "Two statements. There is no arbitrage exactly when pricing weights Q exist. The market is complete exactly when there is only one Q." },
    { id: "complete-market", term: "Complete market", meaning: "A market in which every claim can be copied with traded instruments. If one claim cannot, the market is incomplete." },
    { id: "separating-hyperplane", term: "Separating hyperplane", meaning: "A line, a plane or its likeness in more dimensions with one set on one side and a second set on the other. Two closed convex sets that do not meet can be separated if one of them is bounded." },
    { id: "super-replication", term: "Super-replication", meaning: "Holding a portfolio that ends worth at least as much as a claim in every outcome. Its cheapest cost is the top of the range of prices without arbitrage." },
  ],
  formulas: [
    { name: "First fundamental theorem", tex: "\\text{no arbitrage} \\iff \\text{some } \\mathbb Q \\text{ with } S_0^i = e^{-rT}\\,\\mathbb E^{\\mathbb Q}[S_T^i]", says: "Finitely many outcomes. Q gives every possible outcome a weight above zero, and one Q must fit all traded instruments i." },
    { name: "Second fundamental theorem", tex: "\\text{complete} \\iff \\text{exactly one } \\mathbb Q", says: "In a market without arbitrage. Complete means that every claim has a copy." },
    { name: "Test for completeness", tex: "\\text{independent instruments} = \\text{number of outcomes}", says: "One period, with the bank counted as an instrument. Over many steps, compare them at each node with its number of branches." },
    { name: "Range of prices", tex: "\\Bigl(\\inf_{\\mathbb Q} e^{-rT}\\,\\mathbb E^{\\mathbb Q}[V],\\ \\sup_{\\mathbb Q} e^{-rT}\\,\\mathbb E^{\\mathbb Q}[V]\\Bigr)", says: "For a claim without a copy. The ends do not belong to it. For a claim with a copy it shrinks to one price." },
  ],
};
