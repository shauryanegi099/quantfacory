import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "one-appointment", title: "Two prices with one appointment", line: "A share falls on every dividend day. Its forward price knew the days long ago, and the two meet at expiry." },
    { slug: "three-markets-one-curve", title: "Three markets, one curve", line: "Three calls with three prices. Change the axis from today's price to the forward price, and one curve is left." },
    { slug: "price-passes-zero", title: "A price that may pass zero", line: "Two models agree on one call. One of them lets a price difference fall below zero, and the other never does." },
  ],
  terms: [
    { id: "ex-dividend-day", term: "Ex-dividend day", meaning: "The first day on which a buyer of the share no longer gets the next dividend. Other things equal, the share opens lower by about that dividend." },
    { id: "black-76", term: "Black-76", meaning: "The formula for an option on a forward price or a future that moves in percent, with a volatility that is known. The interest rate only discounts." },
    { id: "bachelier-model", term: "Bachelier model", meaning: "An option model in which the forward price moves in points and not in percent. The price at expiry has a bell curve and may be negative." },
    { id: "normal-volatility", term: "Normal volatility", meaning: "The size of the moves in points per square root of a year, used by the Bachelier model. A volatility of 20% on a price of 100 is about 20 points." },
    { id: "futures-delta", term: "Futures delta", meaning: "The number of futures that hedge one option for a small move. It is the change of the option price for one point of the future." },
  ],
  formulas: [
    { name: "The forward price of each market", tex: "F = S\\,e^{(r-q)T}", says: "q is 0 for a share without dividends, the dividend yield of an index, or the interest rate abroad for a currency. For an option on a future, F is the quoted price itself." },
    { name: "Black-76", tex: "\\begin{aligned}C &= D\\,\\bigl[F\\,N(d_1) - K\\,N(d_2)\\bigr] \\\\ P &= D\\,\\bigl[K\\,N(-d_2) - F\\,N(-d_1)\\bigr] \\\\ d_{1,2} &= \\frac{\\log(F/K) \\pm \\tfrac12\\sigma^2T}{\\sigma\\sqrt T}\\end{aligned}", says: "For exercise at expiry only, known interest rates, and a forward price that moves in percent with a known volatility. D is the discount factor." },
    { name: "Bachelier", tex: "\\begin{aligned}C &= D\\,\\bigl[(F-K)\\,N(d) + s\\,\\varphi(d)\\bigr] \\\\ s &= \\sigma_N\\sqrt T, \\qquad d = \\frac{F-K}{s}\\end{aligned}", says: "The forward price moves in points, σ_N of them per square root of a year. F and K may be negative." },
    { name: "The same hedge in two instruments", tex: "\\text{futures} = \\text{shares}\\times e^{-(r-q)T}", says: "A future of the same expiry gains e^{(r−q)T} for each point of the index, if the rates stay where they are." },
    { name: "Points and percent", tex: "\\sigma_N \\approx F\\,\\sigma\\Bigl(1 - \\frac{\\sigma^2T}{24}\\Bigr)", says: "Gives both models the same price for a strike at the forward price, if σ√T is small." },
  ],
};
