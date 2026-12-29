import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "speed-counter", title: "A speed from the dashboard", line: "Read a car's speed off a counter that jumps. Wait too short or too long, and you are wrong for two different reasons." },
    { slug: "zoom-breaks", title: "Zoom in until the curve breaks", line: "Enlarge a smooth curve a hundred million million times, and it turns into a staircase." },
    { slug: "three-prices", title: "Three prices and a bump", line: "Measure the bend of an option price from a list in whole cents. Too close, and the cents are all you see." },
  ],
  terms: [
    { id: "finite-difference", term: "Finite difference", meaning: "An estimate of a derivative from values of the function at points a small step apart." },
    { id: "truncation-error", term: "Truncation error", meaning: "The error of a formula that leaves out the higher terms of a Taylor series. It shrinks with the step." },
    { id: "rounding-error", term: "Rounding error", meaning: "The error from storing a number with a limited count of digits." },
    { id: "machine-epsilon", term: "Machine epsilon", meaning: "The gap between 1 and the next number a computer can store, about 2.2 × 10⁻¹⁶ in Python." },
    { id: "cancellation", term: "Cancellation", meaning: "What happens when two nearly equal numbers are subtracted: the leading digits vanish, and the errors in the last digits are what remains." },
    { id: "bump", term: "Bump", meaning: "A small change of one input, used to see how a price reacts to it." },
  ],
  formulas: [
    { name: "Slope from one neighbour", tex: "f'(x) \\approx \\frac{f(x+h)-f(x)}{h}", says: "The error is at most Mh/2 + 2η/h, where M bounds the second derivative and each value is off by at most η." },
    { name: "Slope from both neighbours", tex: "f'(x) \\approx \\frac{f(x+h)-f(x-h)}{2h}", says: "The error is at most Mh²/6 + η/h, where M bounds the third derivative." },
    { name: "Bend from both neighbours", tex: "f''(x) \\approx \\frac{f(x+h)-2f(x)+f(x-h)}{h^2}", says: "The error is at most Mh²/12 + 4η/h², where M bounds the fourth derivative." },
    { name: "Best step for each of them", tex: "2\\sqrt{\\tfrac{\\eta}{M}}, \\qquad \\sqrt[3]{\\tfrac{3\\eta}{M}}, \\qquad \\sqrt[4]{\\tfrac{48\\,\\eta}{M}}", says: "The step where the two errors are in balance. M is the bound that belongs to the rule." },
  ],
};
