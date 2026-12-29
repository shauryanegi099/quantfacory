import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "back-from-the-end", title: "Back from the end", line: "The bank pays 2% and asks 6%. Solve the price of a call backwards, and see how much its copy owes on the way." },
    { slug: "two-prices-for-one-contract", title: "Two prices for one contract", line: "The seller needs 11.0, and the buyer can pay 8.9. And two deals hedged together cost less than one by one." },
    { slug: "start-with-too-little", title: "Start with too little", line: "Two sellers, the same shares, the same year. The one who used the usual formula ends 2.2 short." },
  ],
  terms: [
    { id: "backward-sde", term: "Backward stochastic differential equation", meaning: "An equation for a random path whose value at the end is given. Its solution has two parts: the path, and how it reacts to the noise at each moment." },
    { id: "driver", term: "Driver", meaning: "The function that says how much a backward equation adds per unit of time, given the present value and its reaction to the noise." },
    { id: "comparison-theorem", term: "Comparison theorem", meaning: "A larger payment at the end, or a larger driver, gives a larger value at every earlier moment." },
    { id: "nonlinear-pricing", term: "Nonlinear pricing", meaning: "Pricing in which two contracts together do not cost the sum of the two prices, for example because borrowing costs more than lending earns." },
  ],
  formulas: [
    { name: "Backward equation", tex: "Y_t = \\xi + \\int_t^T f(s, Y_s, Z_s)\\,ds - \\int_t^T Z_s\\,dB_s", says: "ξ is given at the end. Both Y and Z are unknown, and both may use only the past." },
    { name: "Driver for two rates", tex: "f(Y, Z) = -rY + (R - r)\\Bigl(\\frac Z\\sigma - Y\\Bigr)^+", says: "Z/σ is the money in shares. What exceeds the value Y is borrowed at R, and everything else earns r." },
    { name: "One step back", tex: "Z = \\frac{\\mathbb E_i[Y_{i+1}\\,\\Delta B]}{\\Delta t}, \\qquad Y_i = \\mathbb E_i[Y_{i+1}] + f(Y, Z)\\,\\Delta t", says: "First the reaction to the noise, then the value. On a tree both are averages of two numbers." },
    { name: "Nonlinear Feynman-Kac", tex: "V_t + rS\\,V_S + \\tfrac12\\sigma^2S^2\\,V_{SS} + f(V, \\sigma S\\,V_S) = 0", says: "The same price as a function of time and share price. If f is linear, this is the usual pricing equation." },
  ],
};
