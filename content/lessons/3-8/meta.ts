import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "one-number-per-worker", title: "One number for each worker", line: "Turn a line through a cloud of workers until their shadows on it spread out the most." },
    { slug: "ten-rates-three-moves", title: "Ten rates, three moves", line: "A day on which ten interest rates change is rebuilt from a level, a slope and a bend." },
    { slug: "a-direction-made-of-luck", title: "A direction made of luck", line: "Twenty shares have nothing in common, and a short sample still finds a strong first direction." },
  ],
  terms: [
    { id: "principal-component", term: "Principal component", meaning: "A direction in which a cloud of data varies the most, given that it stands at a right angle to the stronger ones before it. It is an eigenvector of the covariance matrix." },
    { id: "pca", term: "Principal component analysis (PCA)", meaning: "Replacing many quantities that move together by a few directions that carry most of the variance." },
    { id: "direction-score", term: "Score on a direction", meaning: "The one number that says how far a data point lies along a direction: its shadow on that line, counted from the average." },
    { id: "explained-variance", term: "Explained share of variance", meaning: "The eigenvalue of a direction divided by the sum of all eigenvalues." },
    { id: "level-slope-bend", term: "Level, slope and curvature", meaning: "Three typical moves of an interest rate curve: all rates together, short against long ones, and the middle against both ends." },
  ],
  formulas: [
    { name: "First direction", tex: "\\max_{v^\\top v = 1} v^\\top \\Sigma\\, v \\quad\\Rightarrow\\quad \\Sigma v = \\lambda v", says: "The direction with the largest variance is the eigenvector with the largest eigenvalue, and that eigenvalue is the variance." },
    { name: "Explained share", tex: "\\frac{\\lambda_1 + \\cdots + \\lambda_K}{\\lambda_1 + \\cdots + \\lambda_n}", says: "How much of the total variance the first K directions carry." },
    { name: "Rebuilding a day", tex: "X \\approx \\mu + \\sum_{k=1}^{K} s_k v_k, \\qquad s_k = v_k^\\top (X-\\mu)", says: "K scores in place of n numbers. The average squared miss is the sum of the eigenvalues left out." },
    { name: "Risk of a position by direction", tex: "h^\\top \\Sigma\\, h = \\sum_k \\lambda_k\\,(v_k^\\top h)^2", says: "Scores on different directions are uncorrelated, so the parts of the variance add up." },
  ],
};
