import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "galton-board", title: "A thousand balls through the pegs", line: "Every ball takes a random path, and together they build a bell." },
    { slug: "sum-finds-its-shape", title: "A sum finds its shape", line: "Add up vehicles, coins or claims, and watch the same curve appear at different speeds." },
    { slug: "many-small-bets", title: "Losing half the trades, winning the year", line: "A tiny edge, repeated 2,500 times a day, leaves only a few losing days." },
  ],
  terms: [
    { id: "central-limit-theorem", term: "Central limit theorem", meaning: "The sum of many independent draws from one distribution with a finite variance is close to normal, whatever the draws themselves look like." },
    { id: "converge-in-distribution", term: "Convergence in distribution", meaning: "The chance of ending at or below any level gets closer and closer to that chance under one fixed distribution. Levels that the fixed distribution hits exactly with positive chance do not count." },
    { id: "standardise", term: "Standardise", meaning: "Take away the mean and divide by the standard deviation, so that the result has mean 0 and standard deviation 1." },
    { id: "skewness", term: "Skewness", meaning: "How lopsided a distribution is: the average cube of the standardised value. Zero for a symmetric shape, negative when large losses are the rare extreme." },
    { id: "coverage", term: "Coverage", meaning: "How often a range that claims to hold the truth 95% of the time really does." },
  ],
  formulas: [
    { name: "The central limit theorem", tex: "\\frac{\\bar X_n - \\mu}{\\sigma/\\sqrt n} \\;\\xrightarrow{\\ d\\ }\\; N(0,1)", says: "For independent draws from one distribution with a finite variance. The shape of the draws does not matter." },
    { name: "The normal size of a sum", tex: "X_1 + \\cdots + X_n \\approx N\\bigl(n\\mu,\\; n\\sigma^2\\bigr)", says: "The average part grows with n, the random part with the square root of n." },
    { name: "How far off the normal can be (Berry-Esseen)", tex: "\\bigl|\\mathbb P(Z_n \\le z) - \\Phi(z)\\bigr| \\le \\frac{C}{\\sqrt n}\\,\\frac{\\mathbb E|X-\\mu|^3}{\\sigma^3}, \\quad C < 0.5", says: "Four times the draws halve the largest possible error. Tail chances can still be wrong by a large factor." },
  ],
};
