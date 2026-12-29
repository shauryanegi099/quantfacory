import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "zero-made-of-large-numbers", title: "A zero made of large numbers", line: "The report says gamma 0. The share takes a walk, and the zero does not come along." },
    { slug: "map-of-bad-days", title: "A map of bad days", line: "Twenty-eight days that might come, and what each of them costs. The Greeks draw one map, the prices another." },
    { slug: "hedge-that-is-never-finished", title: "A hedge that is never finished", line: "A thousand sold calls, and a price on the last day that will not leave the strike." },
  ],
  terms: [
    { id: "options-book", term: "Options book", meaning: "All option positions and hedges that are managed together, with one result." },
    { id: "bucket", term: "Bucket", meaning: "A group of positions whose risk is shown as one number, for example all strikes of one expiry." },
    { id: "gross-vega", term: "Gross vega", meaning: "The sizes of the vegas of all buckets, added without their signs. It limits what quotes that move apart can cost." },
    { id: "scenario-table", term: "Scenario table", meaning: "The result of the whole book for a grid of moves of the price and the volatility, each time priced again." },
    { id: "risk-limit", term: "Risk limit", meaning: "A number, agreed in advance, that a book may not pass, for example the largest loss in a scenario table." },
  ],
  formulas: [
    { name: "Greeks add up", tex: "V = \\sum_i n_iV_i \\;\\Rightarrow\\; \\frac{\\partial V}{\\partial x} = \\sum_i n_i\\frac{\\partial V_i}{\\partial x}", says: "For any input x that is the same for all positions. The volatility of different expiries is not one input." },
    { name: "Quotes that move apart", tex: "\\Bigl\\lvert\\sum_j\\mathcal V_j\\,\\delta_j\\Bigr\\rvert \\le m\\sum_j\\lvert\\mathcal V_j\\rvert", says: "If each bucket's volatility moves by at most m. Also for a total vega of zero." },
    { name: "Netting never adds risk", tex: "\\max_s\\sum_iL_i(s) \\le \\sum_i\\max_sL_i(s)", says: "The worst loss of the book in a table is at most the sum of the worst losses of its parts." },
    { name: "Hedge in this order", tex: "\\begin{aligned} n_1\\Gamma_1 + n_2\\Gamma_2 &= -\\Gamma \\\\ n_1\\mathcal V_1 + n_2\\mathcal V_2 &= -\\mathcal V \\\\ \\text{shares} &= -(\\Delta + n_1\\Delta_1 + n_2\\Delta_2) \\end{aligned}", says: "Two options for gamma and vega first, shares last. Shares have a delta and nothing else." },
  ],
};
