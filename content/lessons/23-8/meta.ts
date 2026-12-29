import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "everybody-sells-first", title: "Everybody sells first", line: "Each fund looks for its best plan against all others. After a few rounds nobody can gain, and each pays 0.75 instead of 0.60." },
    { slug: "from-one-fund-to-very-many", title: "From one fund to very many", line: "One fund sells evenly. Two begin to race. With ten the plan is close to the limit of very many." },
    { slug: "a-crowd-of-different-sizes", title: "A crowd of different sizes", line: "Four hundred funds with orders of different size. Each looks only at the average, and together they make it." },
  ],
  terms: [
    { id: "mean-field-game", term: "Mean field game", meaning: "A game of very many small players. Each one reacts to the average of all and not to single opponents, and the average is made by their decisions." },
    { id: "equilibrium", term: "Equilibrium", meaning: "A set of plans, one for each player, in which nobody can gain by changing only the own plan." },
    { id: "best-response", term: "Best response", meaning: "The best plan of one player if the plans of all others are given." },
    { id: "price-of-anarchy", term: "Price of anarchy", meaning: "What all pay if each does the best for itself, divided by what all would pay under the best common plan." },
  ],
  formulas: [
    { name: "Cost against the crowd", tex: "J = \\int_0^1\\bigl(\\eta v_t^2 + G\\mu_t x_t\\bigr)dt, \\quad \\dot x_t = -v_t", says: "The own speed v costs η v². While the crowd sells at the speed μ, the price falls, and what is still held loses value." },
    { name: "Speed in equilibrium", tex: "\\mu_t = \\frac{k\\,e^{-kt}}{1 - e^{-k}}, \\qquad k = \\frac G{2\\eta}", says: "All race at the start. The larger the fall G compared with the cost of speed η, the harder the race." },
    { name: "Cost of the race", tex: "J = \\frac G2 + \\frac{\\eta k}2\\coth\\frac k2", says: "Half of the fall is lost in any case. Selling evenly would add η, and the race adds more." },
    { name: "The two equations", tex: "V_t + H(x, V_x, m) = 0, \\qquad m_t = \\partial_x\\bigl(v^*m\\bigr)", says: "The value V runs backwards from the end. The distribution m of the crowd runs forwards from the start. Each one needs the other." },
  ],
};
