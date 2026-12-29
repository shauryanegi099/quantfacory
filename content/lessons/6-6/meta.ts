import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "full-or-empty", title: "Full or empty, sooner or later", line: "Bike stations wander until they are empty or full. Double the size, and it takes four times as long." },
    { slug: "reflection-pairs", title: "The mirror image splits off", line: "A path touches a level, and its mirror image leaves in the other direction. Counting pairs gives the chance of a touch." },
    { slug: "looks-miss-touches", title: "What happens between two looks", line: "The price touches the barrier and comes back before anybody looks. One touch in ten is missed by a daily check." },
  ],
  terms: [
    { id: "hitting-time", term: "Hitting time", meaning: "The first moment at which a path reaches a given level. Also called first passage time." },
    { id: "strong-markov-property", term: "Strong Markov property", meaning: "A Brownian path starts afresh not only at a fixed time but also at a random moment, if you can tell at every moment, without the future, whether it has come." },
    { id: "reflection-principle", term: "Reflection principle", meaning: "Once a Brownian path without drift has touched a level, its way on and the mirror image of that way are equally likely. So it touches a level twice as often as it ends beyond it." },
    { id: "running-maximum", term: "Running maximum", meaning: "The highest point that a path has reached so far." },
    { id: "discrete-monitoring", term: "Discrete monitoring", meaning: "Checking a level only at certain moments, such as once a day at the close, and not all the time." },
  ],
  formulas: [
    { name: "Reflection principle", tex: "\\mathbb P(M_t \\ge a) = 2\\,\\mathbb P(B_t \\ge a), \\qquad a > 0", says: "For the running maximum M of a Brownian motion without drift that starts at 0." },
    { name: "Leaving a band", tex: "\\mathbb P(b \\text{ before } {-a}) = \\frac{a}{a+b}, \\qquad \\mathbb E[T] = a\\,b", says: "For a Brownian path from 0 without drift and a, b > 0. For the band from −a to a the average time is a²." },
    { name: "First passage time", tex: "\\mathbb P(T_a \\le t) = 2\\,\\Phi\\Bigl(-\\frac{a}{\\sqrt t}\\Bigr), \\qquad \\mathbb E[T_a] = \\infty", says: "The level a > 0 is reached with probability one, and the average time is infinite. The median is about 2.2 a²." },
    { name: "A touch between two known points", tex: "\\mathbb P(\\text{touch } H \\mid a, b) = e^{-2(a-H)(b-H)/\\sigma^2}", says: "For a Brownian path between the values a and b, both on the same side of H, with the standard deviation σ for the time between them." },
  ],
};
