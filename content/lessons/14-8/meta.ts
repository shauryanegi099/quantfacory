import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "four-numbers-one-smile", title: "Four numbers, one smile", line: "Turn one knob at a time and watch what it does to the smile, and to the law behind it." },
    { slug: "same-smile-other-habits", title: "The same smile today, another one tomorrow", line: "Two models agree on every price. Then the forward price starts to walk." },
    { slug: "fewer-than-nobody", title: "A chance that falls when the line rises", line: "How likely is a rate below 0.5% in ten years? A famous formula gives an answer that cannot be." },
  ],
  terms: [
    { id: "sabr", term: "SABR", meaning: "A model for one forward price: its moves grow like a power β of the price, and their size α is itself random, with volatility ν and correlation ρ to the price." },
    { id: "backbone", term: "Backbone", meaning: "The curve that the volatility at the forward price follows when the forward moves and nothing else does." },
    { id: "hagan-formula", term: "Hagan's formula", meaning: "A formula that turns the four numbers of SABR into an implied volatility for each strike. It is an approximation for strikes near the forward and a short time." },
    { id: "absorbing-at-zero", term: "Absorbed at zero", meaning: "A price that reaches zero stays there. The law at expiry then has a lump of probability at the point zero." },
  ],
  formulas: [
    { name: "The SABR model", tex: "\\begin{aligned} dF_t &= \\alpha_t\\,F_t^\\beta\\,dW_t \\\\ d\\alpha_t &= \\nu\\,\\alpha_t\\,dZ_t, \\qquad dW_t\\,dZ_t = \\rho\\,dt \\end{aligned}", says: "Under the measure in which the forward price is a fair game. Four numbers: α today, β, ρ and ν." },
    { name: "The volatility for a very short time", tex: "\\begin{aligned} \\sigma(K) &\\approx \\frac{\\nu\\,\\log(K/F)}{x(z)}, \\quad z = \\frac{\\nu}{\\alpha}\\int_F^K\\frac{du}{u^\\beta} \\\\ x(z) &= \\log\\frac{\\sqrt{1 + 2\\rho z + z^2} + z + \\rho}{1 + \\rho} \\end{aligned}", says: "Exact in the limit T → 0. For a finite time a factor 1 + (…)T is added." },
    { name: "Level, slope and bend", tex: "\\begin{aligned} \\sigma(k) &\\approx s\\,(1 + m\\,k + c\\,k^2) \\\\ s &= \\alpha F^{\\beta - 1}, \\qquad \\lambda = \\nu / s \\\\ m &= \\tfrac12\\bigl(\\rho\\lambda - (1 - \\beta)\\bigr) \\\\ c &= \\tfrac1{12}\\bigl((1-\\beta)^2 + (2 - 3\\rho^2)\\lambda^2\\bigr) \\end{aligned}", says: "Near the forward, for a short time. Three numbers are seen, and there are four unknowns." },
    { name: "How the level moves with the forward", tex: "\\mathbb E\\Bigl[\\frac{ds}{s}\\,\\Big|\\,dF\\Bigr] = 2m\\,\\frac{dF}{F}", says: "Twice the slope of the smile, whatever β is. To first order in small moves and a short time." },
  ],
};
