import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "one-rule-finds-the-right-kink", title: "One rule finds the right kink", line: "Many functions have slope 1 or −1. A rule that only compares neighbours ends at the right one from any start." },
    { slug: "touch-the-kink", title: "Touch the kink", line: "Smooth curves touch a peak and a valley. Their slopes decide which kink is allowed." },
    { slug: "the-worst-volatility", title: "The worst volatility", line: "The volatility stays between 15% and 25%. The safe price of a butterfly is higher than the price at either end." },
  ],
  terms: [
    { id: "viscosity-solution", term: "Viscosity solution", meaning: "A continuous function that solves an equation with derivatives although it may have kinks. Smooth curves that touch it from above and from below are tested in its place." },
    { id: "test-function", term: "Test function", meaning: "A smooth function that touches another one at a point and stays on one side of it. Its derivatives take the place of those that are missing." },
    { id: "monotone-scheme", term: "Monotone scheme", meaning: "A calculation on a grid in which a higher value at any point never lowers another value in the next step." },
    { id: "uncertain-volatility", term: "Uncertain volatility", meaning: "A model that knows only two limits for the volatility. The price is the smallest amount that is enough on every path between them." },
  ],
  formulas: [
    { name: "Worst-case price", tex: "V_t + \\tfrac12\\max_{\\sigma\\in[a,b]}\\sigma^2S^2\\,V_{SS} = 0", says: "Where V bends up, the high volatility is the worst, and where it bends down, the low one." },
    { name: "Test from above", tex: "V \\le \\varphi,\\ V = \\varphi \\text{ at } (t,S) \\ \\Rightarrow\\ \\varphi_t + G(S^2\\varphi_{SS}) \\ge 0", says: "A smooth φ touches V from above. The derivatives of φ take the place of those of V." },
    { name: "Test from below", tex: "V \\ge \\varphi,\\ V = \\varphi \\text{ at } (t,S) \\ \\Rightarrow\\ \\varphi_t + G(S^2\\varphi_{SS}) \\le 0", says: "The same from the other side, with the other sign. V must pass both tests at every point." },
    { name: "One step on a grid", tex: "V_i^{\\text{new}} = V_i + \\tfrac{\\Delta t}{2}\\max\\bigl(a^2c_i,\\ b^2c_i\\bigr)", says: "c is the bend at point i. The steps in time must be short enough that a higher neighbour never lowers the result." },
  ],
};
