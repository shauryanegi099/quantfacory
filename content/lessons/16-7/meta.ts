import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "full-tank-on-average", title: "A full tank, and an average", line: "The consumption is uncertain, up or down by the same amount. The range of a full tank is not: on average it grows." },
    { slug: "bonds-stop-being-fair", title: "Bonds that stop being fair", line: "Shake a whole forward curve and give it no direction. Within five years the long bonds give away a fifth of their price." },
    { slug: "one-hand-or-two", title: "One hand or two", line: "Two models give every single rate the same luck. In one the curve can tilt, in the other it cannot." },
  ],
  terms: [
    { id: "hjm-framework", term: "HJM framework", meaning: "Modelling the whole curve of forward rates at once, starting from today's curve. Named after Heath, Jarrow and Morton." },
    { id: "hjm-drift-condition", term: "HJM drift condition", meaning: "The only drift of the forward rates that keeps every bond fair under Q: the volatility of the rate times the volatility of the bond that ends at its date." },
    { id: "bond-price-volatility", term: "Volatility of a bond price", meaning: "How strongly a bond price reacts to a shock, in percent: the volatilities of all forward rates up to its end, added up." },
    { id: "forward-volatility-shape", term: "Volatility structure of forward rates", meaning: "The function that says how strongly each source of chance moves the forward rate of each date. In the HJM framework it is the only thing that is chosen." },
  ],
  formulas: [
    { name: "Forward rates move", tex: "df(t,T) = \\alpha(t,T)\\,dt + \\sum_i \\sigma_i(t,T)\\,dB_i", says: "One equation for each date T. All dates share the same few Brownian motions." },
    { name: "HJM drift condition", tex: "\\alpha(t,T) = \\sum_i \\sigma_i(t,T)\\int_t^T\\!\\sigma_i(t,u)\\,du", says: "Under Q, and for all dates T. With this drift, and with no other, all discounted bonds are martingales." },
    { name: "Bond price in the HJM framework", tex: "\\frac{dP(t,T)}{P(t,T)} = r_t\\,dt - \\sum_i S_i(t,T)\\,dB_i, \\quad S_i = \\int_t^T\\!\\sigma_i(t,u)\\,du", says: "Under Q every bond grows at the short rate on average. S is its volatility." },
    { name: "Hull-White as a case", tex: "\\begin{aligned} \\sigma(t,T) &= \\sigma e^{-\\kappa(T-t)}, \\\\ f(t,T) &= f(0,T) + \\tfrac12\\sigma^2\\bigl[B(T)^2 - B(T-t)^2\\bigr] + e^{-\\kappa(T-t)}x_t \\end{aligned}", says: "One number x describes the whole later curve. B(τ) = (1 − e^(−κτ))/κ." },
  ],
};
