import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "area-grows", title: "The area is the distance", line: "Shade the area under a bus's speed, and its growth draws the distance travelled." },
    { slug: "train-refund", title: "What late trains cost", line: "The average train is on time enough for no refund. The average refund is not zero." },
    { slug: "strips-squeeze", title: "Strips that squeeze an area", line: "One strip gives a floor and a cap. More strips leave no room in between." },
  ],
  terms: [
    { id: "integral", term: "Integral", meaning: "The area under a curve between two points, with the parts below zero counted as negative. It adds up something that keeps changing." },
    { id: "midpoint-rule", term: "Midpoint rule", meaning: "Computing an area with strips whose height is taken in the middle. Twice the strips give a quarter of the error on a smooth curve." },
    { id: "antiderivative", term: "Antiderivative", meaning: "A function whose slope is the function you started with. It turns the search for an area into a subtraction." },
    { id: "tail", term: "Tail", meaning: "The part of a distribution far from the middle: rare outcomes, often the expensive ones." },
  ],
  formulas: [
    { name: "Area by slopes", tex: "\\int_a^b f(x)\\,dx = F(b) - F(a) \\quad\\text{when } F' = f", says: "The fundamental theorem of calculus. Find a function with the right slope, then subtract." },
    { name: "Logarithm as an area", tex: "\\log(1+x) = \\int_1^{1+x}\\frac{1}{u}\\,du", says: "The area under 1/u, starting from 1." },
    { name: "Expectation as an area", tex: "\\mathbb E[g(X)] = \\int g(x)\\,p(x)\\,dx", says: "What each outcome costs times how likely it is, added over all outcomes. p is the density." },
    { name: "Average excess over a level", tex: "\\mathbb E[\\max(X-K,0)] = \\int_K^\\infty \\mathbb P(X>x)\\,dx", says: "The area under the tail probabilities, from the level on. Needs a finite mean." },
  ],
};
