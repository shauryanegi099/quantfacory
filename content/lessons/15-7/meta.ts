import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "medicine-in-long-steps", title: "Medicine in long steps", line: "The speed at the start of a step, at its end, or the average of both. Only one of them explodes." },
    { slug: "three-schemes-on-every-wave", title: "Long steps on every wave", line: "Two schemes that never explode. One of them forgets the zigzag, the other keeps it." },
    { slug: "the-kink-that-stays", title: "The kink that stays", line: "The price looks right, and gamma jumps from node to node. Four implicit half steps repair it." },
    { slug: "sweep-by-node", title: "Sweep by sweep to the right value", line: "Early exercise inside the time step, against the maximum taken afterwards." },
  ],
  terms: [
    { id: "implicit-scheme", term: "Implicit scheme", meaning: "A step in which the changes are taken at the end of the step. All new values stand in one system of equations. It holds for every length of the step." },
    { id: "crank-nicolson", term: "Crank-Nicolson scheme", meaning: "The average of an explicit and an implicit step. Its time error falls with the square of the step, but with long steps it keeps zigzags alive." },
    { id: "tridiagonal-system", term: "Three-diagonal system", meaning: "Equations in which each unknown stands only with its two neighbours. One pass down and one pass up solve it, so the work grows with the number of nodes." },
    { id: "projected-sor", term: "Projected SOR", meaning: "Successive over-relaxation with a floor: solve the equation of one node after the other, go a little too far each time, and never below the payoff. Repeat until nothing changes." },
  ],
  formulas: [
    { name: "Average of two moments", tex: "\\frac{V^{\\text{new}} - V}{\\Delta\\tau} = \\theta\\,LV^{\\text{new}} + (1-\\theta)\\,LV", says: "θ = 0 is the explicit scheme, θ = 1 the implicit one and θ = ½ Crank-Nicolson. L is the right side of the pricing equation, made from three neighbours." },
    { name: "One step on the shortest wave", tex: "\\text{implicit } \\frac{1}{1+4\\lambda}, \\qquad \\text{Crank-Nicolson } \\frac{1-2\\lambda}{1+2\\lambda}", says: "Both lie between −1 and 1 for every λ. For long steps the first goes to 0 and the second to −1." },
    { name: "Early exercise inside the step", tex: "x \\ge g, \\quad Ax \\ge d, \\quad (x - g)\\cdot(Ax - d) = 0", says: "At each node the option is worth its payoff, or the equation of the scheme holds." },
  ],
};
