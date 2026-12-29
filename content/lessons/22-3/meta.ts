import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "one-contract-two-views", title: "One contract, two views", line: "The right to buy euros is the right to sell dollars. Each side sees its own kink." },
    { slug: "strikes-that-move", title: "Strikes that move", line: "A strike quoted in delta is a place in the distribution. If the luck grows, the strike walks away." },
    { slug: "three-quotes-a-smile", title: "Three quotes, a whole smile", line: "The middle, a tilt and a bend. Three options carry the price of every other one, until the tilt is too strong." },
  ],
  terms: [
    { id: "forward-delta", term: "Forward delta", meaning: "How many forwards move like the option. For a call it is N(d₁), for a put N(d₁) − 1." },
    { id: "delta-quote", term: "Quote in delta", meaning: "An option named by its delta and not by its strike: a 25-delta call is the call whose delta is 0.25." },
    { id: "delta-neutral-straddle", term: "Delta-neutral straddle", meaning: "A call and a put with one strike whose deltas cancel. Its volatility is the middle quote of a currency pair." },
    { id: "butterfly-quote", term: "Butterfly quote", meaning: "The average volatility of the 25-delta call and put, less the middle one. A way to quote the bend of a smile." },
    { id: "vanna-volga", term: "Vanna-volga method", meaning: "Pricing an option as its price at one volatility, plus the cost of three quoted options that match its vega, vanna and volga." },
    { id: "premium-adjusted-delta", term: "Premium-adjusted delta", meaning: "The delta after the premium is counted, for options whose premium is paid in the currency that is bought or sold." },
  ],
  formulas: [
    { name: "Strike of a call with forward delta Δ", tex: "K = F\\,\\exp\\bigl(-N^{-1}(\\Delta)\\,\\sigma\\sqrt T + \\tfrac12\\sigma^2 T\\bigr)", says: "For a put with delta −Δ the sign before N⁻¹ changes. σ is the volatility quoted for this delta." },
    { name: "From three quotes to three volatilities", tex: "\\sigma_{c,p} = \\sigma_0 + \\text{BF} \\pm \\tfrac12\\,\\text{RR}", says: "Plus for the 25-delta call, minus for the 25-delta put." },
    { name: "Vanna-volga price", tex: "V(K) = V_0(K) + \\sum_{i=1}^3 x_i\\,\\bigl(V_i^{\\text{mkt}} - V_0(K_i)\\bigr)", says: "V₀ is the price at the middle volatility. The xᵢ match vega, vanna and volga." },
  ],
};
