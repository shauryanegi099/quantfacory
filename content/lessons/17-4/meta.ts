import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "wave-of-absence", title: "A hundred teachers and the flu", line: "The average number of absent teachers is five with and without flu waves. Only with waves does the school close." },
    { slug: "loans-fall-together", title: "Loans that fail together", line: "Default times in eighty pools of loans. As the correlation rises, most pools lose less and a few lose a great part." },
    { slug: "two-slices", title: "One correlation, two opposite wishes", line: "The same rise in correlation helps the investor in the low slice and hurts the one in the safe slice." },
  ],
  terms: [
    { id: "common-factor", term: "Common factor", meaning: "One random number that acts on all loans at once, such as the state of the economy." },
    { id: "conditionally-independent", term: "Conditionally independent", meaning: "Independent once a certain number is known. Given the common factor, one loan tells you nothing about another." },
    { id: "asset-correlation", term: "Asset correlation", meaning: "The correlation between the hidden numbers that decide whether two loans fail. The correlation between the defaults themselves is much smaller." },
    { id: "tranche", term: "Tranche", meaning: "A slice of the losses of a pool. The slice from 5% to 10% loses nothing until the pool has lost 5%, and is gone when the pool has lost 10%." },
    { id: "cdo", term: "Collateralised debt obligation", meaning: "A pool of loans or bonds that is sold in slices. Often called a CDO." },
  ],
  formulas: [
    { name: "One-factor model", tex: "X_i = \\sqrt\\rho\\,M + \\sqrt{1-\\rho}\\;\\varepsilon_i, \\qquad \\text{default if } X_i < \\Phi^{-1}(p)", says: "M is shared by all loans, ε belongs to one loan. All are independent standard normal numbers." },
    { name: "Loss of a very large pool", tex: "p(M) = \\Phi\\!\\left(\\frac{\\Phi^{-1}(p) - \\sqrt\\rho\\,M}{\\sqrt{1-\\rho}}\\right)", says: "The share of the loans that fails, once the common factor is known." },
    { name: "Distribution of the loss", tex: "\\mathbb P(L \\le x) = \\Phi\\!\\left(\\frac{\\sqrt{1-\\rho}\\,\\Phi^{-1}(x) - \\Phi^{-1}(p)}{\\sqrt\\rho}\\right)", says: "For infinitely many equal loans with the same p and ρ, and nothing recovered." },
    { name: "Loss of a slice", tex: "\\frac{1}{b-a}\\,\\mathbb E\\bigl[\\min(\\max(L-a,\\,0),\\;b-a)\\bigr]", says: "Average loss of the slice from a to b, as a share of the slice." },
  ],
};
