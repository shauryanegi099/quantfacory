import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "prices-on-a-ring-road", title: "Prices on a ring road", line: "Every station moves towards its neighbours. If all go a little too far, a zigzag takes over." },
    { slug: "one-step-on-every-wave", title: "One step on every wave", line: "What the scheme does to long and short waves. The shortest one decides whether the grid holds." },
    { slug: "one-grid-holds-one-breaks", title: "One grid holds, one breaks", line: "The same put on two grids, one with enough time steps and one with a few too few." },
  ],
  terms: [
    { id: "scheme-stability", term: "Stability of a scheme", meaning: "Errors that are already on the grid do not grow without limit from step to step, however fine the grid is made." },
    { id: "grid-wave", term: "Shortest wave of a grid", meaning: "The pattern in which neighbouring nodes alternate between plus and minus. No shorter wave can be seen on the grid, and an explicit scheme lets this one grow first." },
  ],
  formulas: [
    { name: "Explicit step in the log price", tex: "V_j^{\\text{new}} = (\\lambda - \\mu)V_{j-1} + (1 - 2\\lambda - r\\Delta\\tau)V_j + (\\lambda + \\mu)V_{j+1}", says: "Three old values with weights. λ = σ²Δτ/(2Δx²) comes from the bend, μ = (r − σ²/2)Δτ/(2Δx) from the drift." },
    { name: "When it is stable", tex: "\\Delta\\tau\\Bigl(\\frac{\\sigma^2}{\\Delta x^2} + r\\Bigr) \\le 1, \\qquad \\Delta x \\le \\frac{\\sigma^2}{\\lvert r - \\sigma^2/2\\rvert}", says: "No weight is negative, and that is enough. Half the distance then needs about four times as many time steps." },
    { name: "One step on a wave", tex: "1 - 4\\lambda\\sin^2\\frac{\\theta}{2}", says: "Factor of a wave that turns by θ from node to node, for the heat equation. For the shortest wave it is 1 − 4λ." },
  ],
};
