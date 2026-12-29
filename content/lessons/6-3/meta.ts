import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "speed-never-settles", title: "The speed that never settles", line: "Measure a train over shorter and shorter times and its speed settles. Do the same with a wandering dog." },
    { slug: "zoom-without-end", title: "Zoom without end", line: "A smooth curve turns into a line under the microscope. A Brownian path stays as wild as it was, down to a millionth of the time." },
  ],
  terms: [
    { id: "difference-quotient", term: "Difference quotient", meaning: "The move over a short time divided by that time: the average speed over the span. If it settles as the time shrinks, its limit is the derivative." },
    { id: "nowhere-differentiable", term: "Nowhere differentiable", meaning: "Said of a path that has no slope at any time. Zooming in never turns it into a straight line." },
    { id: "self-similar", term: "Self-similar", meaning: "A random path is self-similar if a stretched piece of it has the same law as the whole. For Brownian motion, time is stretched by c and height by the square root of c." },
    { id: "price-range", term: "Range", meaning: "The highest minus the lowest value of a path over a span of time." },
  ],
  formulas: [
    { name: "Self-similarity", tex: "\\left(\\frac{B_{ct}}{\\sqrt c}\\right)_{t\\ge0} \\text{ is again a Brownian motion} \\quad (c > 0)", says: "Time shrunk by c, height shrunk by the square root of c. The picture has the same law at every scale." },
    { name: "Speed over a time h", tex: "\\frac{B_{t+h}-B_t}{h} \\sim N\\!\\left(0, \\tfrac1h\\right)", says: "Its typical size is one over the square root of h. It grows without limit as h shrinks, so there is no derivative." },
    { name: "Average range", tex: "\\mathbb E\\Bigl[\\max_{[0,h]} B - \\min_{[0,h]} B\\Bigr] = \\sqrt{\\tfrac{8h}{\\pi}} \\approx 1.6\\,\\sqrt h", says: "How much height a Brownian path needs, on average, over a time h." },
  ],
};
