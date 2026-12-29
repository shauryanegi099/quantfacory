import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "canteen-order", title: "A matrix is a table that works", line: "Recipes times orders gives the shopping list, one product at a time." },
    { slug: "risk-arrows", title: "Risks add like arrows", line: "Two risks of 10% make 20%, 14% or nothing. The angle between them decides." },
    { slug: "two-lines-meet", title: "Two hedges at once", line: "Fixing one risk spoils the other. A matrix fixes both, if the two lines meet." },
  ],
  terms: [
    { id: "vector", term: "Vector", meaning: "An ordered list of numbers, such as the amounts of money in each investment. It can also be drawn as an arrow." },
    { id: "dot-product", term: "Dot product", meaning: "Multiply two lists entry by entry and add up. The result is one number." },
    { id: "matrix", term: "Matrix", meaning: "A table of numbers with rows and columns. Multiplying it by a vector gives one dot product for each row." },
    { id: "transpose", term: "Transpose", meaning: "The matrix with its rows and columns swapped, written with a small T at the top." },
    { id: "determinant", term: "Determinant", meaning: "For a 2×2 matrix with rows (a, b) and (c, d) it is ad − bc. If it is zero, the two equations describe lines in the same direction and there is no single solution." },
  ],
  formulas: [
    { name: "Dot product, two ways", tex: "a\\cdot b = \\sum_i a_i b_i = |a|\\,|b|\\cos\\theta", says: "Multiply entry by entry and add. Or: length times length times the cosine of the angle between them." },
    { name: "Portfolio return", tex: "R_p = w\\cdot R = \\sum_i w_i R_i", says: "Weights times simple returns, added. The weights are shares of today's value." },
    { name: "Portfolio variance", tex: "\\sigma_p^2 = w^{\\mathsf T}\\Sigma\\,w = \\sum_i\\sum_j w_i w_j\\,\\sigma_i\\sigma_j\\rho_{ij}", says: "Every investment meets every other one, and itself. Σ is the covariance matrix." },
    { name: "Two equations, two unknowns", tex: "\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}^{-1} = \\frac{1}{ad-bc}\\begin{pmatrix}d&-b\\\\-c&a\\end{pmatrix}", says: "Works only if ad − bc is not zero." },
  ],
};
