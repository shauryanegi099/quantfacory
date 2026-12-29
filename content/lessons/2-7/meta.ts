import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "one-event", title: "How much does the largest one matter?", line: "A hundred people make a straight line. A hundred floods make a staircase with one huge step." },
    { slug: "crash-days", title: "The same volatility, two kinds of crash", line: "Twenty years of days from a normal and from a Student t, with the large falls counted." },
    { slug: "moving-cutoff", title: "Does the area ever end?", line: "Count larger and larger moves, and see which averages settle and which never do." },
  ],
  terms: [
    { id: "heavy-tail", term: "Heavy tail", meaning: "The chance of a value beyond x shrinks only like a power of x. Outcomes many times larger than usual then happen now and again." },
    { id: "tail-exponent", term: "Tail exponent", meaning: "The power α in a tail that falls like 1/x^α. The smaller it is, the heavier the tail, and the fewer averages exist." },
    { id: "pareto", term: "Pareto distribution", meaning: "A distribution with a smallest value and a pure power tail. Doubling the size always divides the chance by the same number." },
    { id: "student-t", term: "Student t distribution", meaning: "A bell with heavy tails. One way to make it is a normal whose volatility is itself random." },
    { id: "degrees-of-freedom", term: "Degrees of freedom", meaning: "The number ν that sets how heavy the tails of a Student t are. It is the tail exponent. Large ν means nearly normal." },
    { id: "moment", term: "Moment", meaning: "The average of a power of a random variable: the first gives the mean, the second the variance, the fourth the kurtosis." },
    { id: "kurtosis", term: "Kurtosis", meaning: "The average fourth power of the distance from the mean, counted in standard deviations. It is 3 for a normal and larger when tails are heavy." },
    { id: "expected-shortfall", term: "Expected shortfall", meaning: "The average loss on the days that are worse than the Value at Risk." },
  ],
  formulas: [
    { name: "Pareto tail", tex: "\\mathbb P(X > x) = \\left(\\frac{x_m}{x}\\right)^{\\alpha}, \\qquad x \\ge x_m", says: "Ten times larger is always 10^α times rarer." },
    { name: "Which moments exist", tex: "\\mathbb E[X^k] = \\frac{\\alpha\\, x_m^k}{\\alpha - k} \\quad\\text{if } k < \\alpha, \\qquad \\infty \\text{ otherwise}", says: "For the Pareto. A Student t follows the same rule with ν in place of α." },
    { name: "Average beyond a limit, Pareto", tex: "\\mathbb E[X \\mid X > u] = \\frac{\\alpha}{\\alpha - 1}\\,u, \\qquad \\alpha > 1", says: "However high the limit, a value beyond it is on average the same multiple of it." },
    { name: "Student t", tex: "T = \\frac{Z}{\\sqrt{V/\\nu}}, \\qquad \\operatorname{Var}(T) = \\frac{\\nu}{\\nu-2} \\quad (\\nu > 2)", says: "A normal divided by its own random spread. V is a sum of ν squared normals." },
  ],
};
