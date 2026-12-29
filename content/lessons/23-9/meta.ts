import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "uncross-the-pairs", title: "Uncross the pairs", line: "Two rows of points and lines between them. Remove one crossing after the other, and the way gets shorter." },
    { slug: "carry-one-distribution-to-the-other", title: "Carry one distribution to the other", line: "Six hundred returns move to a new distribution. The average way is the distance between the two." },
    { slug: "all-prices-that-fit", title: "All prices that fit", line: "The same option prices, very different worlds. The price of a contract can be anything from 3.6 to 9.8." },
  ],
  terms: [
    { id: "optimal-transport", term: "Optimal transport", meaning: "Finding the cheapest way to carry one distribution to another, if each way from x to y has a given cost." },
    { id: "transport-distance", term: "Transport distance", meaning: "The average way that the parts of one distribution must go to become another one. Also called Wasserstein distance." },
    { id: "transport-plan", term: "Transport plan", meaning: "A joint distribution of start and goal. Its two sums are the two given distributions." },
    { id: "model-free-bounds", term: "Model-free bounds", meaning: "The lowest and the highest price of a contract over all worlds that agree with the quoted options and offer no free money." },
  ],
  formulas: [
    { name: "The transport problem", tex: "\\min_{\\pi}\\ \\mathbb E_\\pi\\bigl[c(X, Y)\\bigr], \\quad X \\sim \\mu,\\ Y \\sim \\nu", says: "Among all joint distributions with the given two distributions, find the one with the lowest average cost." },
    { name: "Distance in one dimension", tex: "W_1 = \\int_0^1\\bigl|F^{-1}(u) - G^{-1}(u)\\bigr|\\,du = \\int\\bigl|F(x) - G(x)\\bigr|\\,dx", says: "Pair the two distributions in sorted order. The result is the area between the two distribution functions." },
    { name: "Price and hedge", tex: "\\min_\\pi \\mathbb E_\\pi[c] = \\max_{u + w \\le c}\\ \\mathbb E[u(X)] + \\mathbb E[w(Y)]", says: "The lowest price equals the price of the best portfolio that never pays more than the contract." },
    { name: "Square of the move", tex: "\\mathbb E\\bigl[(Y - X)^2\\bigr] = \\mathbb E[Y^2] - \\mathbb E[X^2]", says: "If the later price is on average the earlier one, the way between them does not matter for the square." },
  ],
};
