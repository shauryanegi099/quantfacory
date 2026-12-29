import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "the-order-of-a-walk", title: "The order of a walk", line: "Three blocks east and two north, in any order. The end is the same, but two numbers remember the way." },
    { slug: "who-moves-first", title: "Who moves first?", line: "One share follows another with a delay. The area between their paths shows who leads." },
    { slug: "a-straight-rule-for-a-crooked-payoff", title: "A straight rule for a crooked payoff", line: "Fourteen numbers of the signature, added up with fixed weights, explain 97% of a call on the average price." },
  ],
  terms: [
    { id: "path-signature", term: "Signature of a path", meaning: "The list of all repeated integrals of a path. Level 1 holds the total moves, level 2 the areas, and so on. Together they fix the path." },
    { id: "iterated-integral", term: "Iterated integral", meaning: "An integral of an integral: moves of one coordinate, each weighted by what another one has done before." },
    { id: "signed-area", term: "Signed area", meaning: "The area between a path in the plane and the straight line to its end. Its sign says which coordinate moved first." },
    { id: "shuffle-product", term: "Shuffle product", meaning: "The rule that the product of two numbers of the signature is a sum of numbers from higher levels, over all orders that keep each of the two in its own order." },
  ],
  formulas: [
    { name: "Second level", tex: "S^{ij} = \\int_0^T\\bigl(X^i_t - X^i_0\\bigr)\\,dX^j_t", says: "Each move of the coordinate j counts with what the coordinate i has already done." },
    { name: "Product of two numbers", tex: "S^i\\,S^j = S^{ij} + S^{ji}", says: "Products are sums one level higher. So a linear rule on the signature can also use products." },
    { name: "Two pieces in a row", tex: "S^{ij} = S^{ij}_1 + S^i_1S^j_2 + S^{ij}_2", says: "The signature of a joined path comes from the two pieces. The middle term pairs the first piece with the second." },
    { name: "Signed area", tex: "A = \\tfrac12\\bigl(S^{12} - S^{21}\\bigr)", says: "Positive if the first coordinate tends to move before the second one." },
  ],
};
