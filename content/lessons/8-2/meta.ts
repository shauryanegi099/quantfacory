import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "volatility-drag", title: "Volatility drag", line: "A thousand owners of shares that all grow 8% a year on average. The average owner more than doubles the money, and the middle owner gets nothing." },
    { slug: "share-the-bees", title: "Ten beekeepers share", line: "Alone, most of them lose most of their bees. If they share every autumn, all of them grow." },
    { slug: "one-long-step", title: "One long step, or many short ones", line: "The exact recipe lands in the right place with a single step of ten years. Small percentage steps need patience." },
  ],
  terms: [
    { id: "geometric-brownian-motion", term: "Geometric Brownian motion", meaning: "A price whose percentage moves are a constant growth plus random shocks of constant size. Its logarithm is a Brownian motion with drift." },
    { id: "volatility-drag", term: "Volatility drag", meaning: "The growth that a typical path loses to its own swings: half the squared volatility a year." },
    { id: "rebalancing", term: "Rebalancing", meaning: "Trading back to fixed shares of a portfolio at regular times, by selling some of what rose and buying some of what fell." },
  ],
  formulas: [
    { name: "Geometric Brownian motion", tex: "S_T = S_0\\,e^{(\\mu - \\frac12\\sigma^2)T + \\sigma B_T}", says: "The only solution of dS = μS dt + σS dB. Exact for every T, with one normal draw." },
    { name: "Mean and median of a stock", tex: "\\mathbb E[S_T] = S_0e^{\\mu T}, \\qquad \\operatorname{med}(S_T) = S_0e^{(\\mu - \\frac12\\sigma^2)T}", says: "The average grows at μ, the middle at μ − σ²/2. Their ratio grows for ever." },
    { name: "Growth of a rebalanced portfolio", tex: "\\mu - \\frac{\\sigma^2}{2}\\Bigl(\\rho + \\frac{1-\\rho}{n}\\Bigr)", says: "Typical growth of n equal shares with the same μ, σ and correlation ρ, traded back to equal weights all the time, without costs." },
  ],
};
