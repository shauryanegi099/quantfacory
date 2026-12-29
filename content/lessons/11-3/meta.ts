import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "tailwind-rides", title: "Two ways to take out the wind", line: "Move every ride by two minutes, or leave the rides alone and count them differently. The answer is the same." },
    { slug: "weigh-the-futures", title: "A thousand years of the real world, weighed", line: "The weights change from week to week, and the average of a fast-growing share runs along the line of the bank." },
    { slug: "slide-the-bell", title: "The bell that slides", line: "Count each future by the share price it brings, and the bell moves. That is why the formula has two different numbers." },
  ],
  terms: [
    { id: "market-price-of-risk", term: "Market price of risk", meaning: "The extra growth of a share above the bank rate, for each unit of its volatility." },
    { id: "risk-neutral-pricing", term: "Risk-neutral pricing", meaning: "The price as the discounted average payoff, with probabilities under which the share grows at the bank rate on average." },
  ],
  formulas: [
    { name: "The weight of a path", tex: "\\frac{d\\mathbb Q}{d\\mathbb P} = e^{-\\theta B_T - \\frac12\\theta^2T}, \\qquad \\theta = \\frac{\\mu - r}{\\sigma}", says: "B is a Brownian motion under P. With these weights B_t + θt is one, and the share grows at r on average." },
    { name: "The price as an average", tex: "V_0 = e^{-rT}\\,\\mathbb E^{\\mathbb Q}[g(S_T)]", says: "For a payoff g that grows at most like a straight line, in the model of lesson 11.1." },
    { name: "The Black-Scholes formula", tex: "C = S\\,N(d_1) - Ke^{-rT}N(d_2), \\quad d_{1,2} = \\frac{\\log(S/K) + (r \\pm \\frac12\\sigma^2)T}{\\sigma\\sqrt T}", says: "A European call without dividends. N is the standard normal distribution function, and d₁ takes the plus sign." },
  ],
};
