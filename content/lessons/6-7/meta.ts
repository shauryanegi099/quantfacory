import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "home-by-six", title: "Home by six", line: "A cat is seen at two and again at six. In between, its possible places form a lens." },
    { slug: "path-by-halving", title: "A path by halving", line: "Put a random point in the middle of every gap, again and again, until a Brownian path stands there." },
    { slug: "between-two-closes", title: "Between two closing prices", line: "Both closes are above the barrier. Was it touched in between?" },
  ],
  terms: [
    { id: "brownian-bridge", term: "Brownian bridge", meaning: "Brownian motion between two known points: a random path whose start and end are fixed." },
    { id: "bridge-midpoint", term: "Midpoint of a bridge", meaning: "Between two known points of a Brownian path, the middle is normal around their average, with a variance of a quarter of the time between them." },
    { id: "levy-construction", term: "Lévy's construction", meaning: "Building a Brownian path by filling in midpoints, level by level. The changes shrink so fast that the lines settle on a continuous path." },
    { id: "uniform-convergence", term: "Uniform convergence", meaning: "Curves settle on a limit so that the largest gap anywhere goes to zero. If the curves are continuous, the limit is too." },
  ],
  formulas: [
    { name: "The bridge as a tilted path", tex: "b_t = B_t - \\frac tT\\,B_T", says: "Take the straight line to the end point away. What is left starts and ends at 0 and is independent of the end point." },
    { name: "Mean and variance of a bridge", tex: "x + \\frac tT\\,(y - x), \\qquad \\sigma^2\\,\\frac{t\\,(T-t)}{T}", says: "From x at time 0 to y at time T. The variance does not depend on x and y." },
    { name: "Covariance of a bridge", tex: "\\operatorname{Cov}(b_s, b_t) = \\frac{s\\,(T-t)}{T}, \\quad s \\le t", says: "For the standard bridge, with σ = 1." },
    { name: "Midpoint rule", tex: "\\frac{p+q}{2} + \\sigma\\,\\frac{\\sqrt{h}}{2}\\,Z", says: "The middle between p and q, which are a time h apart. Z is a new standard normal." },
    { name: "Chance to touch a barrier in between", tex: "\\exp\\Bigl(-\\frac{2\\,(x-H)(y-H)}{\\sigma^2 T}\\Bigr)", says: "For a bridge from x to y over a time T, with both ends on the same side of the barrier H." },
  ],
};
