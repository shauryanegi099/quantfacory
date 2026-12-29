import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "cloud-that-leans", title: "The cloud that leans", line: "Nine hundred futures of price and volatility. Give the two a correlation, and the smile tilts with the cloud." },
    { slug: "five-knobs", title: "Five knobs on one sheet", line: "Today, the usual level, the speed, the luck and the correlation. See which knob moves which part of the surface." },
    { slug: "twins-for-three-months", title: "Twins for three months", line: "One share jumps, the other has a restless volatility. Their smiles agree for three months and part in the last week." },
  ],
  terms: [
    { id: "stochastic-volatility", term: "Stochastic volatility", meaning: "A model in which the volatility is a random process of its own, with its own source of chance." },
    { id: "heston-model", term: "Heston model", meaning: "A share whose variance follows a square-root process, with a correlation between the two sources of chance. It has five parameters." },
    { id: "vol-of-vol", term: "Volatility of the variance", meaning: "The number ξ that sets how strongly the variance itself moves. It bends the smile, and with a correlation it also tilts it. Often called vol of vol." },
    { id: "variance-premium", term: "Variance risk premium", meaning: "The reward for carrying the risk that the variance changes. It is why the variance may drift differently under the pricing measure and in the real world." },
    { id: "affine-model", term: "Affine model", meaning: "A model whose drifts, variances and covariances are straight-line functions of its state. Then the logarithm of its characteristic function is one, too." },
    { id: "full-truncation", term: "Full truncation", meaning: "A repair for simulated variances below zero: use zero in the drift and in the root, but let the variance itself go on from where it is." },
  ],
  formulas: [
    { name: "Heston's model under Q", tex: "\\begin{aligned}dS_t &= rS_t\\,dt + \\sqrt{v_t}\\,S_t\\,dB_t \\\\ dv_t &= \\kappa(\\theta - v_t)\\,dt + \\xi\\sqrt{v_t}\\,dW_t \\\\ dB_t\\,dW_t &= \\rho\\,dt\\end{aligned}", says: "v is the variance per year, so √v is the volatility. All five parameters v₀, κ, θ, ξ, ρ are those of the pricing measure." },
    { name: "Characteristic function of Heston's model", tex: "\\begin{aligned}\\mathbb E^{\\mathbb Q}[e^{iuX_T}] &= e^{A(T) + B(T)v_0} \\\\ B' &= \\tfrac{\\xi^2}2B^2 + (iu\\rho\\xi - \\kappa)B - \\tfrac{u^2+iu}2 \\\\ A' &= \\kappa\\theta B, \\quad A(0) = B(0) = 0\\end{aligned}", says: "X is the log of the price at expiry over the forward price, u is real. Lesson 15.8 turns it into prices." },
    { name: "Tilt of the smile near expiry", tex: "\\frac{\\partial\\sigma_{\\text{imp}}}{\\partial\\log K} \\to \\frac{\\rho\\,\\xi}{4\\sqrt{v_0}}, \\qquad T \\to 0", says: "In Heston's model, at the forward price. It stays finite, and so does the volatility at any fixed strike." },
    { name: "Shares that leave the least risk", tex: "\\frac{\\partial V}{\\partial S} + \\frac{\\rho\\,\\xi}{S}\\,\\frac{\\partial V}{\\partial v}", says: "If only the share is traded. The second term covers the part of the variance's moves that comes with the share." },
  ],
};
