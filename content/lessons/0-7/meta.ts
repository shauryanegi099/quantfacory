import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "keep-direction", title: "Arrows that keep their direction", line: "A matrix swings almost every arrow round. Two of them it only stretches." },
    { slug: "three-correlations", title: "Two correlations limit the third", line: "Correlations are angles between arrows, so three of them cannot be chosen freely." },
    { slug: "mixing-luck", title: "Mixing luck to order", line: "Stir one share's luck into another's, and watch the bad years multiply." },
  ],
  terms: [
    { id: "eigenvector", term: "Eigenvector", meaning: "A direction that a matrix does not turn. It only stretches, shrinks or flips it." },
    { id: "eigenvalue", term: "Eigenvalue", meaning: "The factor by which a matrix stretches one of its eigenvectors. For a covariance matrix it is the variance in that direction." },
    { id: "positive-semi-definite", term: "Positive semi-definite", meaning: "Describes a symmetric matrix that never gives any mix a negative variance. All its eigenvalues are zero or more." },
    { id: "cholesky", term: "Cholesky factor", meaning: "A triangular matrix that gives a covariance matrix when multiplied by its own transpose. It turns independent draws into correlated ones." },
  ],
  formulas: [
    { name: "Eigenvector and eigenvalue", tex: "A\\,v = \\lambda\\,v, \\qquad v \\ne 0", says: "The matrix only stretches this direction, by the factor λ." },
    { name: "Eigenvalues of a symmetric 2 × 2 matrix", tex: "\\lambda = \\frac{a+d}{2} \\pm \\sqrt{\\Bigl(\\frac{a-d}{2}\\Bigr)^2 + b^2}", says: "For the matrix with a and d on the diagonal and b beside it. Always two real numbers." },
    { name: "Variance of a mix", tex: "\\operatorname{Var}(w^\\top X) = w^\\top \\Sigma\\, w = \\sum_i \\lambda_i\\,(v_i^\\top w)^2", says: "Each kept direction adds its own variance. No mix may come out below zero." },
    { name: "Correlated draws", tex: "\\Sigma = L L^\\top, \\qquad X = L Z", says: "Independent standard draws Z become draws with covariance matrix Σ." },
    { name: "Limits on a third correlation", tex: "\\rho_{BC} \\ge \\rho_{AB}\\,\\rho_{AC} - \\sqrt{(1-\\rho_{AB}^2)(1-\\rho_{AC}^2)}", says: "The upper limit is the same with a plus sign." },
  ],
};
