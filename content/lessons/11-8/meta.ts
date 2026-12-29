import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "one-formula-two-planes", title: "Two planes, one wrong formula", line: "Both instruments are wrong by more than 400 metres. The planes are safe from each other, and not from the mountain." },
    { slug: "ledger-of-a-seller", title: "The seller's ledger", line: "A share breaks three rules of the formula. Watch each broken rule write its own line into the account." },
    { slug: "wrong-formula-right-price", title: "One number for each strike", line: "Give every strike its own volatility, and the wrong formula reproduces every price. What is left over is a curve." },
  ],
  terms: [
    { id: "hedge-ledger", term: "Hedge ledger", meaning: "The account of somebody who has sold an option and holds its delta, split into one line for each assumption that failed: volatility, jumps, interest, dividends." },
    { id: "jump-loss", term: "Gap at a jump", meaning: "The distance between the curve of option values and the straight line of the shares held against it, measured at the price after a jump." },
    { id: "break-even-volatility", term: "Break-even volatility", meaning: "The volatility in the price at which a hedged option neither gains nor loses. It is an average of the variances that come, weighted with the gamma." },
  ],
  formulas: [
    { name: "The seller's ledger", tex: "\\frac{E_T}{M_T} = \\int_0^T\\!\\frac{1}{M_t}\\Bigl[\\tfrac12S^2\\Gamma(\\sigma^2-\\sigma_t^2) + (r_t-r)(V-S\\Delta)\\Bigr]dt - \\sum_{\\text{jumps}}\\frac{G}{M}", says: "What is left in the account of a hedged seller, path by path. The growth of the share is not in it." },
    { name: "Gap at a jump from S to S'", tex: "G = V(S') - V(S) - \\Delta(S)\\,(S'-S)", says: "Never negative for a call or a put. A hedged seller loses at every jump, up or down." },
    { name: "Break-even volatility", tex: "\\sigma_{\\text{imp}}^2 = \\frac{\\mathbb E^{\\mathbb Q}\\int_0^T e^{-rt}S_t^2\\Gamma_t\\,\\sigma_t^2\\,dt}{\\mathbb E^{\\mathbb Q}\\int_0^T e^{-rt}S_t^2\\Gamma_t\\,dt}", says: "Without jumps, the quoted variance is an average of the variances to come. The gamma sets the weights." },
  ],
};
