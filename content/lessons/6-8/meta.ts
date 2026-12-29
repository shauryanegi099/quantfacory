import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "drift-against-chance", title: "Drift against chance", line: "The average grows like the time, the swing like its root. It takes decades until the first one wins." },
    { slug: "cloud-and-paths", title: "One factor, a cloud and two paths", line: "A round cloud is stretched into an ellipse, and at the same moment two paths begin to move together." },
    { slug: "not-a-leash", title: "Correlation is not a leash", line: "Two shares with a correlation of 0.9. The gap between them grows for sixteen years and never stops." },
  ],
  terms: [
    { id: "correlated-brownian-motions", term: "Correlated Brownian motions", meaning: "Brownian motions whose moves over the same stretch of time are jointly normal with a fixed correlation, and are independent over separate stretches." },
    { id: "covariation", term: "Covariation", meaning: "What the products of the moves of two paths add up to when the time is cut ever finer. For two Brownian paths it is their correlation times the time." },
    { id: "gap-of-two-prices", term: "Gap, or spread, of two prices", meaning: "What you hold when you own one asset and have sold another. It moves with whatever the two do not share." },
  ],
  formulas: [
    { name: "Brownian motion with drift", tex: "X_t = X_0 + \\mu t + \\sigma B_t \\;\\sim\\; \\mathcal N\\bigl(X_0 + \\mu t,\\; \\sigma^2 t\\bigr)", says: "The average grows like the time, the swing like its root." },
    { name: "A new unit of time", tex: "\\mu \\to \\mu c, \\qquad \\sigma \\to \\sigma\\sqrt c", says: "One new unit is c old ones. From years to trading days, c = 1/252." },
    { name: "When the drift wins", tex: "\\mu t = \\sigma\\sqrt t \\iff t = (\\sigma/\\mu)^2", says: "Before this time a typical swing is larger than the average gain." },
    { name: "Error of a measured drift", tex: "\\operatorname{sd}(\\hat\\mu) = \\frac{\\sigma}{\\sqrt T}", says: "Only the length T of the record counts, and not how often you look." },
    { name: "Correlated pair", tex: "B_2 = \\rho\\,B_1 + \\sqrt{1-\\rho^2}\\,Z", says: "B₁ and Z are independent Brownian motions." },
    { name: "Products of moves", tex: "\\sum \\Delta B_1\\,\\Delta B_2 \\to \\rho\\,T", says: "In mean square, when the steps become ever finer." },
    { name: "Any number of paths", tex: "B = L\\,W, \\qquad L L^\\top = R", says: "W holds independent Brownian motions, R is the correlation matrix." },
  ],
};
