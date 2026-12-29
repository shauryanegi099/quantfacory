import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "pollen-in-water", title: "A grain in water", line: "Hundreds of tiny hits from all sides, and a rough path that leads nowhere in particular." },
    { slug: "one-divisor-works", title: "Only one divisor works", line: "Divide a long walk by n and it vanishes, by the cube root and it explodes. The square root keeps it alive." },
  ],
  terms: [
    { id: "rescaled-walk", term: "Rescaled walk", meaning: "A random walk squeezed into one unit of time, with its height divided by the square root of the number of steps." },
    { id: "donsker", term: "Donsker's theorem", meaning: "Rescaled walks whose steps are independent, with one distribution, mean 0 and variance 1, turn into Brownian motion, whatever a single step looks like. The central limit theorem for whole paths." },
    { id: "functional", term: "Functional", meaning: "A question about a whole path whose answer is one number, such as its end, its average or its highest point." },
    { id: "tick", term: "Tick", meaning: "The smallest step by which a price can change." },
  ],
  formulas: [
    { name: "Donsker's theorem", tex: "W_n(t) = \\frac{S_{\\lfloor nt\\rfloor}}{\\sqrt n} \\;\\xrightarrow{\\ d\\ }\\; B_t \\quad (0 \\le t \\le 1)", says: "As whole paths. The steps must be independent with one distribution, mean 0 and variance 1. Their shape does not matter." },
    { name: "Spread from steps", tex: "\\text{variance per day} = (\\text{size of a step})^2 \\times (\\text{steps per day})", says: "For independent steps up or down with equal chance. Smaller steps that come more often can give the same spread." },
    { name: "Average of a Brownian path", tex: "\\operatorname{Var}\\Bigl(\\int_0^1 B_t\\,dt\\Bigr) = \\tfrac13", says: "The average over the whole time is less uncertain than the end point, which has variance 1." },
  ],
};
