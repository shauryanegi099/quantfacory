import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "noise-has-a-shape", title: "Noise has a shape", line: "A hundred assets that have nothing to do with each other. The measured matrix finds large and small eigenvalues all the same, and always in the same pattern." },
    { slug: "a-signal-climbs-out", title: "A signal climbs out", line: "A weak common factor hides inside the noise. Above a sharp limit it steps out, and only then can its direction be seen." },
    { slug: "the-promise-of-a-matrix", title: "The promise of a matrix", line: "The portfolio with the least risk promises too much, because it bets on the errors. Fewer days, larger promise." },
  ],
  terms: [
    { id: "random-matrix", term: "Random matrix", meaning: "A table whose entries are random numbers. When it is large, its eigenvalues follow fixed patterns." },
    { id: "noise-band", term: "Noise band", meaning: "The range in which the eigenvalues of a measured correlation matrix fall when the assets have no relation at all." },
    { id: "marchenko-pastur", term: "Marchenko-Pastur law", meaning: "The curve that the eigenvalues of pure noise follow. It depends only on the number of assets divided by the number of days." },
    { id: "spike", term: "Spike", meaning: "A single eigenvalue outside the noise band, which points to a real common movement." },
    { id: "eigenvalue-cleaning", term: "Eigenvalue cleaning", meaning: "Replacing all eigenvalues inside the noise band by their average, and keeping the ones above it." },
  ],
  formulas: [
    { name: "Edges of the noise band", tex: "\\lambda_\\pm = \\left(1 \\pm \\sqrt{q}\\right)^2, \\qquad q = N/T", says: "N assets, T days. With 100 assets and 250 days: from 0.14 to 2.66, although all true values are 1." },
    { name: "Marchenko-Pastur law", tex: "f(\\lambda) = \\frac{\\sqrt{(\\lambda_+ - \\lambda)(\\lambda - \\lambda_-)}}{2\\pi q\\,\\lambda}", says: "The density of the eigenvalues of pure noise, for large N and T with q < 1." },
    { name: "Promise and truth", tex: "\\frac{\\text{true variance}}{\\text{promised variance}} \\approx \\frac{1}{(1-q)^2}", says: "For the portfolio of least risk, built on a measured matrix. With q = 0.4 the true variance is 2.8 times the promised one." },
  ],
};
