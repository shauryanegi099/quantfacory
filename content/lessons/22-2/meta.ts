import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "price-and-tank", title: "The price and the tank", line: "A store takes away the low prices. The high ones stay, for the months in which it is empty." },
    { slug: "shock-along-the-curve", title: "A shock along the curve", line: "The price for tomorrow falls by 30%. The price for delivery in two years hardly notices." },
    { slug: "a-few-hours-a-year", title: "A few hours a year", line: "A power plant that is too dear for an average hour lives on a handful of wild ones." },
  ],
  terms: [
    { id: "contango", term: "Contango", meaning: "A curve of futures prices that rises with the time to delivery." },
    { id: "backwardation", term: "Backwardation", meaning: "A curve of futures prices that falls with the time to delivery." },
    { id: "convenience-yield", term: "Convenience yield", meaning: "What it is worth per year to have the goods at hand now, and not only a promise of them." },
    { id: "samuelson-effect", term: "Samuelson effect", meaning: "The price of a future moves more, the closer its delivery comes." },
    { id: "price-spike", term: "Price spike", meaning: "A jump of a price far above its usual level that is gone after hours or days." },
    { id: "gas-storage", term: "Storage contract", meaning: "The right to put goods into a store and to take them out later, within limits on speed and size." },
  ],
  formulas: [
    { name: "Futures price with convenience yield", tex: "F(0,T) = S_0\\,e^{(r + c - y)\\,T}", says: "Interest r, storage cost c and convenience yield y, all continuous and per year. If the goods can be stored, y is not negative." },
    { name: "Futures price of a price with pull", tex: "\\ln F(0,T) = e^{-\\kappa T}\\ln S_0 + (1 - e^{-\\kappa T})\\,\\alpha + \\frac{\\sigma^2}{4\\kappa}\\bigl(1 - e^{-2\\kappa T}\\bigr)", says: "The log of the spot price returns to α at speed κ." },
    { name: "Volatility of a future", tex: "\\sigma_F(t,T) = \\sigma\\,e^{-\\kappa(T-t)}", says: "The Samuelson effect in the model with one source of luck." },
  ],
};
