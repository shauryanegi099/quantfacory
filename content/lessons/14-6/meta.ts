import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "average-on-the-way-down", title: "An average over the way down", line: "The quote at 90 is an average over all places between 100 and 90. The place itself is much louder." },
    { slug: "closer-strikes-worse-answer", title: "Closer strikes, worse answer", line: "Prices that look perfect. One rounding to a tick, and half of the volatilities do not exist." },
    { slug: "smile-that-melts", title: "The smile that melts", line: "One model fits every option of today. Then watch what it says about the smile of next year." },
  ],
  terms: [
    { id: "local-volatility", term: "Local volatility", meaning: "A volatility for each date and each price of the share. If it is read from today's option prices with Dupire's formula, the model with it gives these prices back." },
    { id: "dupire-formula", term: "Dupire's formula", meaning: "It reads the local volatility from option prices: twice the change with the expiry, divided by the strike squared times the bend in the strike." },
  ],
  formulas: [
    { name: "Dupire's formula in forward prices", tex: "\\sigma_{\\text{loc}}^2(T,K) = \\frac{2\\,c_T}{K^2\\,c_{KK}}", says: "c is the undiscounted call price for a forward price without a trend. Needs all strikes and expiries, smooth prices, a density above 0 and no jumps." },
    { name: "With interest and dividends", tex: "C_T = \\tfrac12\\sigma_{\\text{loc}}^2K^2C_{KK} - (r-q)K\\,C_K - q\\,C", says: "The same statement for discounted call prices on a share, with constant r and dividend yield q." },
    { name: "From total implied variance", tex: "\\sigma_{\\text{loc}}^2 = \\frac{\\partial w/\\partial T}{g(k)}", says: "w(k, T) is total implied variance, k = log(K/F) is held fixed in the derivative, and g is the test function of lesson 14.4." },
    { name: "Average over the way", tex: "\\frac{1}{\\sigma_{\\text{imp}}(k)} = \\frac1k\\int_0^k\\frac{dy}{\\sigma_{\\text{loc}}(y)}", says: "For expiries close to zero. So near the forward the slope of the implied volatility is half the slope of the local one." },
  ],
};
