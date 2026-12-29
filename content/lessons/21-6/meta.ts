import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "half-a-share", title: "Half a share", line: "A contract pays 1 when a share at 100 first stands at 200. Change the volatility, and the price of the contract does not move." },
    { slug: "average-that-fools", title: "The average that fools you", line: "The third power of a Brownian path is zero on average, always. Stand at 1, and the forecast climbs to 4." },
    { slug: "volatility-without-limit", title: "Volatility without limit", line: "Turn the volatility up to 500%. The call stops below the price of the share, and the digital dies." },
  ],
  terms: [
    { id: "touch-contract", term: "Touch contract", meaning: "It pays a fixed amount at the first moment at which a price reaches a given level. Also called a one-touch or American digital." },
    { id: "power-contract", term: "Power contract", meaning: "It pays a power of the share price at expiry, such as the square or the root." },
    { id: "limit-check", term: "Limit check", meaning: "Testing an answer at the ends: volatility zero or without limit, no time left, a strike of zero. A formula that fails there is wrong." },
  ],
  formulas: [
    { name: "One at the first touch of H", tex: "V = \\frac SH \\qquad (S \\le H)", says: "For ever, no dividends, no jumps. Neither the volatility nor the interest rate matters." },
    { name: "Is f(t, B) fair?", tex: "f_t + \\tfrac12 f_{xx} = 0", says: "For all t and x, and if f does not grow too fast. A flat average alone is not enough." },
    { name: "Average time to grow by the factor c", tex: "\\mathbb E[T] = \\frac{\\ln c}{\\nu}, \\qquad \\nu = \\mu - \\tfrac12\\sigma^2 > 0", says: "ν is the typical growth, not the average growth μ." },
    { name: "Contract that pays the power p of the price", tex: "V = S^p\\,e^{(p-1)(r+\\frac12p\\sigma^2)T}", says: "Black-Scholes model, no dividends. For p = 0 it is a bond and for p = 1 the share." },
    { name: "With a dividend yield q", tex: "V = \\Bigl(\\frac SH\\Bigr)^{\\gamma}, \\qquad \\tfrac12\\sigma^2\\gamma(\\gamma-1)+(r-q)\\gamma = r", says: "One at the first touch, for ever. γ is the positive solution, and it is 1 for q = 0." },
  ],
};
