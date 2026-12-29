import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "plate-in-the-lift", title: "The plate in the lift", line: "Two false assumptions about eight people. One changes nothing, the other stops the lift." },
    { slug: "which-is-the-model", title: "Which of these is the model?", line: "Three shares with the same volatility. The price chart hides the difference and the daily moves show it." },
    { slug: "one-broken-assumption", title: "Break one assumption at a time", line: "Three hundred sellers trust the model while one line of it is false. Some errors are free and some are not." },
  ],
  terms: [
    { id: "black-scholes-model", term: "Black-Scholes model", meaning: "A market with one bank and one share. The share has a constant volatility and never jumps, and trading is free and possible at every moment." },
    { id: "model-risk", term: "Model risk", meaning: "The money you can lose because the model behind a price leaves out something that matters for this contract." },
  ],
  formulas: [
    { name: "The Black-Scholes model", tex: "dS_t = \\mu S_t\\,dt + \\sigma S_t\\,dB_t, \\qquad dM_t = r M_t\\,dt", says: "The share S under the real-world probabilities P, and the bank M. Growth μ, volatility σ and rate r are constants." },
    { name: "Log returns in the model", tex: "\\log\\frac{S_t}{S_s} \\sim \\mathcal N\\Bigl((\\mu - \\tfrac12\\sigma^2)(t-s),\\ \\sigma^2(t-s)\\Bigr)", says: "Normal under P, and independent of everything up to time s." },
    { name: "How well history shows the growth rate", tex: "\\operatorname{sd}(\\hat\\mu) = \\frac{\\sigma}{\\sqrt T}", says: "T is the length of the history in years. More frequent prices do not help." },
    { name: "Volatility that changes in a known way", tex: "\\bar\\sigma^2 = \\frac1T\\int_0^T \\sigma(t)^2\\,dt", says: "Average the variances. The final price then has the same distribution as with the constant volatility σ̄." },
  ],
};
